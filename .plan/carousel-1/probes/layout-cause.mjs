// What freezes the items in WebKit during a rearrangement? node layout-cause.mjs [engine]
// [<directory for images>]. It needs the package's Storybook on port 6012. The layout changes at
// rest from multi-browse to hero at the fourth item. Then the scroll goes to four positions, each
// read 4 frames later: the start of the fourth item's box that the scroll's animation places
// (.place), and of the box that is drawn. Without a motion the first of them is 324px further to
// the left at each next one, until the item is out of view.
import { createRequire } from 'node:module';

const playwright = createRequire(
  new URL('../../../packages/material-x/package.json', import.meta.url),
)('playwright');
const [engine = 'webkit', images] = process.argv.slice(2);
const browser = await playwright[engine].launch();
console.log('== ' + engine + ' ' + browser.version() + ', headless');
for (const what of [
  'no motion: the springs finished at once',
  'the springs held at 80ms',
  'the springs held, and new animations with the same keyframes',
  'the springs held, and new animations without the shifts',
  'the springs held, and new animations of the shifts alone',
  'the springs held, and two animations of the box: its places, and the shifts',
  'the springs held, and the places on the box, the shifts on the drawn box',
]) {
  const page = await browser.newPage({ viewport: { width: 720, height: 400 } });
  await page.goto(
    'http://127.0.0.1:6012/iframe.html?id=containment-carousel--playground&viewMode=story&args=layout:multi-browse',
    { timeout: 180000 },
  );
  await page.waitForSelector('mx-carousel');
  await page.waitForTimeout(900);
  const line = await page.evaluate(async (what) => {
    const c = (window.c = document.querySelector('mx-carousel'));
    const frames = async (count) => {
      for (let i = 0; i < count; i++) await new Promise(requestAnimationFrame);
    };
    const pitch = () => c.children[1].offsetLeft - c.children[0].offsetLeft;
    c.style.scrollSnapType = 'none';
    c.scrollTo({ left: 3 * pitch(), behavior: 'instant' });
    await frames(3);
    c.layout = 'hero';
    const slot = c.shadowRoot.querySelector('slot');
    const springs = slot.getAnimations();
    const places = [...c.children].map((i) =>
      i.shadowRoot.querySelector('.place'),
    );
    const onScroll = (element) =>
      element
        .getAnimations()
        .filter((a) => a.timeline instanceof ScrollTimeline);
    if (what.startsWith('no motion')) for (const s of springs) s.finish();
    else
      for (const s of springs) {
        s.pause();
        s.currentTime = 80;
      }
    await frames(3);
    window.sample = onScroll(places[3])[0]
      .effect.getKeyframes()
      .slice(0, 4)
      .map(({ computedOffset, composite, easing, ...k }) => JSON.stringify(k));
    if (!what.startsWith('no motion') && !what.endsWith('at 80ms'))
      for (const place of places)
        for (const a of onScroll(place)) {
          const keyframes = a.effect.getKeyframes();
          const { timeline } = a;
          const pick = (isShift) =>
            keyframes.map((k) =>
              Object.fromEntries(
                Object.entries(k).filter(
                  ([name]) =>
                    name === 'offset' ||
                    (!['computedOffset', 'composite', 'easing'].includes(
                      name,
                    ) &&
                      name.startsWith('--') === isShift),
                ),
              ),
            );
          const start = (element, frames) =>
            element.animate(frames, {
              timeline,
              fill: 'both',
              duration: 'auto',
            });
          a.cancel();
          if (what.endsWith('the same keyframes')) start(place, keyframes);
          if (what.endsWith('without the shifts')) start(place, pick(false));
          if (what.endsWith('shifts alone')) start(place, pick(true));
          if (what.includes('two animations')) {
            start(place, pick(false));
            start(place, pick(true));
          }
          if (what.endsWith('on the drawn box')) {
            start(place, pick(false));
            start(place.querySelector('.host'), pick(true));
          }
        }
    const o = c.getBoundingClientRect();
    const first = 3 * pitch();
    const out = [];
    for (const stop of [0, 0.5, 1, 1.5]) {
      c.scrollTo({ left: first + stop * pitch(), behavior: 'instant' });
      await frames(4);
      const [place, drawn] = [places[3], places[3].querySelector('.host')].map(
        (e) => {
          const b = e.getBoundingClientRect();
          return (b.x - o.x).toFixed(0) + '+' + b.width.toFixed(0);
        },
      );
      let off = 0;
      const boxes = places.map((p) =>
        p.querySelector('.host').getBoundingClientRect(),
      );
      for (let i = 1; i < boxes.length; i++) {
        const [a, b] = [boxes[i - 1], boxes[i]];
        if (b.x - o.x > o.width - 11 || a.right - o.x < 11) continue;
        off = Math.max(off, Math.abs(b.x - a.right - 8));
      }
      out.push(place + ' / ' + drawn + ', a gap off by ' + off.toFixed(1));
    }
    return out.join(' | ');
  }, what);
  console.log(what + ': ' + line);
  if (what.endsWith('at 80ms'))
    console.log(
      '  the first keyframes of that item: ' +
        (await page.evaluate(() => sample.join(' '))),
    );
  if (images && what.endsWith('at 80ms')) {
    await page.waitForTimeout(500);
    await page.screenshot({ path: images + '/held-' + engine + '.png' });
  }
  await page.close();
}
await browser.close();
