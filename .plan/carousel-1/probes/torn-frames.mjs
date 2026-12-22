// A control for p1-frames.mjs: does a recording show a box with a part missing on
// a page without a carousel, a scroll or a sticky box? node torn-frames.mjs <engine>
// [directory for images]. Three pictures stand still, and script moves a fourth by
// `left` in each frame. Every one is whole in each right frame.
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const playwright = createRequire(
  new URL('../../../package.json', import.meta.url),
)('playwright');
const [engine = 'firefox', images] = process.argv.slice(2);
const size = { width: 600, height: 400 };
const directory = await mkdtemp(join(tmpdir(), 'torn-'));
const browser = await playwright[engine].launch();
console.log('== ' + engine + ' ' + browser.version());
const reader = await (await playwright.chromium.launch()).newPage();

for (let run = 0; run < 8; run++) {
  const context = await browser.newContext({
    viewport: size,
    recordVideo: { dir: directory, size },
  });
  const page = await context.newPage();
  await page.setContent(`<style>
body { margin: 0 }
img { position: absolute; top: 90px; width: 120px; height: 205px; border-radius: 28px; object-fit: cover }
</style>`);
  await page.evaluate(() => {
    const picture = (hue) =>
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><rect width="400" height="300" fill="hsl(' +
          hue +
          ' 70% 70%)"/><path d="M0 230 90 130l70 70 70-90 80 80 40-40 50 60v120H0Z" fill="hsl(' +
          hue +
          ' 45% 45%)"/></svg>',
      );
    const boxes = [0, 90, 180, 270].map((hue, i) => {
      const image = new Image();
      image.src = picture(hue);
      image.style.left = 20 + i * 140 + 'px';
      document.body.append(image);
      return image;
    });
    const start = performance.now();
    const tick = () => {
      const t = performance.now() - start;
      // The last one goes to and fro, clear of the others.
      boxes[3].style.left = 445 + 10 * Math.sin(t / 150) + 'px';
      requestAnimationFrame(tick);
    };
    setTimeout(tick, 800);
  });
  await page.waitForTimeout(4000);
  const video = page.video();
  await context.close();
  const { count, torn, kept } = await reader.evaluate(
    async (source) => {
      const element = document.createElement('video');
      element.src = source;
      element.muted = true;
      await new Promise((r) => (element.onloadeddata = r));
      element.currentTime = 1e6;
      await new Promise((r) => (element.onseeked = r));
      const { duration } = element;
      const canvas = document.createElement('canvas');
      canvas.width = 600;
      canvas.height = 400;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      const result = { count: 0, torn: 0, kept: [] };
      // After the pictures have loaded.
      for (let t = 1; t < duration; t += 0.04) {
        element.currentTime = t;
        await new Promise((r) => (element.onseeked = r));
        context.drawImage(element, 0, 0, 600, 400);
        result.count++;
        // The colored pixels of three rows, above, in and below the middle.
        const whole = [140, 190, 260].every((y) => {
          const { data } = context.getImageData(0, y, 600, 1);
          let colored = 0;
          for (let i = 0; i < data.length; i += 4) {
            const rgb = data.subarray(i, i + 3);
            if (Math.max(...rgb) - Math.min(...rgb) > 40) colored++;
          }
          return colored > 460;
        });
        if (!whole) {
          result.torn++;
          result.kept.push(canvas.toDataURL('image/png'));
        }
      }
      return result;
    },
    'data:video/webm;base64,' +
      (await readFile(await video.path())).toString('base64'),
  );
  console.log(`run ${run}: ${count} frames, a part missing in ${torn}`);
  if (images)
    for (const [i, image] of kept.entries())
      await writeFile(
        join(images, `${engine}-${run}-${i}.png`),
        Buffer.from(image.split(',')[1], 'base64'),
      );
}
await reader.context().browser().close();
await browser.close();
await rm(directory, { recursive: true });
