// Fit the overlay: rotation offset, box size and time offset of the prototype against the spec video.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import {
  SHAPE_NAMES,
  scaleFactor,
  shapePoints,
} from '/workspaces/material-x/packages/material-x/src/loading-indicator-proto/geometry.ts';
const { chromium } = createRequire('/workspaces/material-x/package.json')(
  'playwright',
);
const seq = SHAPE_NAMES.slice(0, 7);
const sc = scaleFactor(seq);
const shapes = seq.map((n) => shapePoints(n, sc));
const data = readFileSync(process.argv[2]!);
const server = createServer((req, res) => {
  if (req.url === '/spec.mp4') {
    const m = /bytes=(\d+)-(\d*)/.exec(req.headers.range || '');
    const start = m ? +m[1]! : 0;
    const end = m && m[2] ? +m[2] : data.length - 1;
    res.writeHead(m ? 206 : 200, {
      'content-type': 'video/mp4',
      'accept-ranges': 'bytes',
      'content-range': `bytes ${start}-${end}/${data.length}`,
      'content-length': end - start + 1,
    });
    res.end(data.subarray(start, end + 1));
  } else {
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end('<video id=v src="/spec.mp4" muted preload=auto></video>');
  }
}).listen(0);
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(`http://127.0.0.1:${(server.address() as any).port}/`);
await page.evaluate(
  () =>
    new Promise<void>((r) => {
      const v = document.getElementById('v') as HTMLVideoElement;
      if (v.readyState >= 2) return r();
      v.onloadeddata = () => r();
    }),
);
const TICK = 4666 / 7;
const result = await page.evaluate(
  async ({ shapes, TICK }) => {
    const v = document.getElementById('v') as HTMLVideoElement;
    const seek = (t: number) =>
      new Promise<void>((r) => {
        v.onseeked = () => r();
        v.currentTime = t;
      });
    const CX = 754.5,
      CY = 239.5,
      R = 160; // video crop around the rotation centre
    const N = 160; // raster size
    const c = new OffscreenCanvas(N, N);
    const g = c.getContext('2d', { willReadFrequently: true })!;
    const videoMask = async (t: number) => {
      await seek(t);
      g.clearRect(0, 0, N, N);
      g.drawImage(v, CX - R, CY - R, 2 * R, 2 * R, 0, 0, N, N);
      const d = g.getImageData(0, 0, N, N).data;
      const m = new Uint8Array(N * N);
      for (let i = 0; i < N * N; i++)
        m[i] =
          Math.abs(d[i * 4]! - 247) +
            Math.abs(d[i * 4 + 1]! - 242) +
            Math.abs(d[i * 4 + 2]! - 249) >
          120
            ? 1
            : 0;
      return m;
    };
    const protoMask = (pts: number[][], angle: number, box: number) => {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, N, N);
      g.fillStyle = '#000';
      const k = ((box / (2 * R)) * N) / 100; // percent → raster px
      g.setTransform(1, 0, 0, 1, N / 2, N / 2);
      g.rotate((angle * Math.PI) / 180);
      g.beginPath();
      pts.forEach(([x, y], i) =>
        (i ? g.lineTo : g.moveTo).call(g, (x! - 50) * k, (y! - 50) * k),
      );
      g.fill();
      g.setTransform(1, 0, 0, 1, 0, 0);
      const d = g.getImageData(0, 0, N, N).data;
      const m = new Uint8Array(N * N);
      for (let i = 0; i < N * N; i++) m[i] = d[i * 4 + 3]! > 127 ? 1 : 0;
      return m;
    };
    const iou = (a: Uint8Array, b: Uint8Array) => {
      let i = 0,
        u = 0;
      for (let j = 0; j < a.length; j++) {
        i += a[j]! & b[j]!;
        u += a[j]! | b[j]!;
      }
      return i / u;
    };
    // Rest frames late in each tick, video tick start assumed at 100 ms.
    const rests: { m: Uint8Array; k: number; p: number }[] = [];
    for (let k = 0; k < 6; k++) {
      const p = k * TICK + 560;
      rests.push({ m: await videoMask((100 + p) / 1000), k: k + 1, p });
    }
    let best = { score: -1, sign: 0, theta: 0, box: 0 };
    for (const sign of [1, -1])
      for (let box = 250; box <= 295; box += 5)
        for (let theta = 0; theta < 360; theta += 2) {
          let s = 0;
          for (const r of rests)
            s += iou(
              r.m,
              protoMask(
                shapes[r.k % 7]!,
                sign * (90 + (360 * r.p) / 4666 + 90 * r.k) + theta,
                box,
              ),
            );
          s /= rests.length;
          if (s > best.score) best = { score: s, sign, theta, box };
        }
    // Refine.
    const fine = { ...best };
    for (let box = best.box - 5; box <= best.box + 5; box += 1)
      for (let theta = best.theta - 3; theta <= best.theta + 3; theta += 0.5) {
        let s = 0;
        for (const r of rests)
          s += iou(
            r.m,
            protoMask(
              shapes[r.k % 7]!,
              best.sign * (90 + (360 * r.p) / 4666 + 90 * r.k) + theta,
              box,
            ),
          );
        s /= rests.length;
        if (s > fine.score) Object.assign(fine, { score: s, theta, box });
      }
    const perShape = rests.map(
      (r) =>
        +iou(
          r.m,
          protoMask(
            shapes[r.k % 7]!,
            fine.sign * (90 + (360 * r.p) / 4666 + 90 * r.k) + fine.theta,
            fine.box,
          ),
        ).toFixed(3),
    );
    return { coarse: best, fine, perShape };
  },
  { shapes, TICK },
);
console.log(JSON.stringify(result, null, 1));
await browser.close();
server.close();
