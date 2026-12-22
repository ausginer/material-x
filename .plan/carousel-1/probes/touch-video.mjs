// How far Material's own video widens a tapped item: node touch-video.mjs. It loads
// the video of the carousel page's Accessibility tab, _Touch_, and reads where the
// three items start and end on one row, in the video's pixels, two to a dp.
import { createRequire } from 'node:module';

const playwright = createRequire(
  new URL('../../../package.json', import.meta.url),
)('playwright');
const browser = await playwright.chromium.launch();
const page = await browser.newPage({ viewport: { width: 1352, height: 600 } });
await page.setContent(
  '<body style="margin:0"><video muted style="display:block">',
);
await page.evaluate(async () => {
  const video = document.querySelector('video');
  video.src =
    'https://firebasestorage.googleapis.com/v0/b/design-spec/o/projects%2Fgoogle-material-3%2Fimages%2Flwuu2jae-GM3-Components-Carousel-Accesibility-3-v01.mp4?alt=media';
  await new Promise((r) => (video.onloadeddata = r));
});
const reader = await browser.newPage();
let last = '';
for (let frame = 45; frame < 120; frame++) {
  await page.evaluate(
    async (time) => {
      const video = document.querySelector('video');
      video.currentTime = time;
      await new Promise((r) => (video.onseeked = r));
      await new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(r)),
      );
    },
    (frame + 0.5) / 30,
  );
  const shot =
    'data:image/png;base64,' + (await page.screenshot()).toString('base64');
  const edges = await reader.evaluate(async (source) => {
    const image = new Image();
    image.src = source;
    await image.decode();
    const context = new OffscreenCanvas(1352, 600).getContext('2d');
    context.drawImage(image, 0, 0);
    // Above the finger's mark, and below the corners.
    const { data } = context.getImageData(0, 230, 1352, 1);
    const out = [];
    let run = 0;
    let open = false;
    for (let x = 250; x < 1100; x++) {
      const [r, g, b] = data.subarray(x * 4, x * 4 + 3);
      const ground =
        Math.abs(r - 226) < 6 && Math.abs(g - 222) < 6 && Math.abs(b - 248) < 6;
      if (ground === open) {
        if (++run === 5) {
          open = !open;
          out.push(x - 4);
          run = 0;
        }
      } else run = 0;
    }
    return out;
  }, shot);
  const line = edges.map((x, i) => (i % 2 ? x - edges[i - 1] : x)).join(' ');
  if (line !== last)
    console.log(
      (frame / 30).toFixed(2) + 's, start and width of each: ' + line,
    );
  last = line;
}
await browser.close();
