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
  await p.waitForTimeout(120);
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
const dur = await p.evaluate(() => document.querySelector('video').duration);
console.log('video duration', dur);
for (const ms of [17, 50, 83, 650, 1300, 3900, 4100, 4500, 4600, 4650]) {
  let best = [1, 0];
  for (let d = -24; d <= 24; d += 1.5) {
    await set({ timeMs: ms, rotationDeg: -83 + d });
    const s = await share();
    if (s < best[0]) best = [s, d];
  }
  await set({ timeMs: ms, rotationDeg: -83 });
  const at0 = await share();
  console.log(
    ms,
    'mismatch at default',
    (at0 * 100).toFixed(2) + '%',
    'best extra rotation',
    best[1],
    '°  →',
    (best[0] * 100).toFixed(2) + '%',
    await p.evaluate(() => document.querySelector('output').value),
  );
}
await b.close();
