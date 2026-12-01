import { createRequire } from 'node:module';
const { chromium } = createRequire('/workspaces/material-x/package.json')(
  'playwright',
);
const [video, curve] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 700, height: 600 } });
await p.goto(
  `http://127.0.0.1:6006/iframe.html?id=prototypes-loading-indicator--overlay&args=mode:difference;paused:!true;size:320;curve:${curve}`,
);
await p.setInputFiles('input[type=file]', video);
await p.waitForTimeout(700);
// Drive the story's args through Storybook's channel to avoid reloads.
const set = (args) =>
  p.evaluate(
    (args) =>
      window.__STORYBOOK_PREVIEW__.channel.emit('updateStoryArgs', {
        storyId: 'prototypes-loading-indicator--overlay',
        updatedArgs: args,
      }),
    args,
  );
const share = async () => {
  await p.waitForTimeout(250);
  const png = await p.locator('canvas').screenshot();
  return p.evaluate(async (b64) => {
    const bmp = await createImageBitmap(
      await (await fetch('data:image/png;base64,' + b64)).blob(),
    );
    const c = new OffscreenCanvas(bmp.width, bmp.height);
    const g = c.getContext('2d');
    g.drawImage(bmp, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let w = 0;
    for (let i = 0; i < d.length; i += 4) w += d[i] / 255;
    return w / (c.width * c.height);
  }, png.toString('base64'));
};
const frames = [];
for (let k = 0; k < 6; k++)
  for (const into of [33, 67, 117, 183, 267])
    frames.push(Math.round(100 + (k * 4666) / 7 + into));
for (const off of [40, 60, 70, 80, 90, 100, 120]) {
  const rot = -81.5 + (360 * (off - 100)) / 4666;
  let sum = 0;
  const per = [];
  for (const ms of frames) {
    await set({ offsetMs: off, rotationDeg: +rot.toFixed(2), timeMs: ms });
    const s = await share();
    sum += s;
    per.push(s);
  }
  const byInto = [0, 1, 2, 3, 4].map((j) =>
    (
      (per.filter((_, i) => i % 5 === j).reduce((a, c) => a + c, 0) / 6) *
      100
    ).toFixed(2),
  );
  console.log(
    curve,
    'offset',
    off,
    'mean mismatch %',
    ((sum / frames.length) * 100).toFixed(2),
    'by ms into tick [33,67,117,183,267]:',
    byInto.join(' '),
  );
}
await b.close();
