// Do the items follow the scroll while they move to the places of another arrangement?
// node layout-frozen.mjs [engine] [runs]. It needs the package's Storybook on port 6012. A
// change comes during a smooth scroll of three items. In each frame up to 1300ms after it, the
// box that the scroll's animation places (.place) is compared with what its own keyframes give
// at the frame's scroll position. A scroll itself can be a frame late, so "no change" is the
// control. A gap is read between the drawn boxes in view.
// OUTSIDE=1 keeps the pointer outside the carousel. ONLY=<case> runs one case. REPAIR=1 changes
// the page and not the package: a motion's shifts, which are custom properties, are animated on
// the drawn box and no longer on .place. REPAIR=fresh also gives the places a new animation.
import { createRequire } from 'node:module';

const playwright = createRequire(
  new URL('../../../packages/material-x/package.json', import.meta.url),
)('playwright');
const [engine = 'webkit', runs = '3'] = process.argv.slice(2);
const { REPAIR, OUTSIDE, ONLY } = process.env;
const browser = await playwright[engine].launch();
console.log(
  '== ' +
    engine +
    ' ' +
    browser.version() +
    ', headless, the pointer ' +
    (OUTSIDE ? 'outside' : 'over the carousel') +
    (REPAIR ? ', REPAIR=' + REPAIR : ''),
);

const repair = (isFresh) => {
  const { animate } = Element.prototype;
  const { setKeyframes } = KeyframeEffect.prototype;
  const shifts = new WeakMap();
  const isShift = (k) => Object.keys(k).some((name) => name.startsWith('--'));
  const split = (place, keyframes, options) => {
    shifts.get(place)?.cancel();
    const moving = keyframes.filter(isShift);
    if (moving.length > 0)
      shifts.set(
        place,
        animate.call(place.querySelector('.host'), moving, options),
      );
    return keyframes.filter((k) => !isShift(k));
  };
  const isPlace = (element) => element?.classList.contains('place');
  Element.prototype.animate = function (keyframes, options) {
    return animate.call(
      this,
      isPlace(this) ? split(this, keyframes, options) : keyframes,
      options,
    );
  };
  const fresh = new WeakMap();
  KeyframeEffect.prototype.setKeyframes = function (keyframes) {
    const { target } = this;
    if (!isPlace(target)) return setKeyframes.call(this, keyframes);
    const running =
      fresh.get(target) ??
      target.getAnimations().find((a) => a.effect === this);
    const options = {
      timeline: running.timeline,
      fill: 'both',
      duration: 'auto',
    };
    const places = split(target, keyframes, options);
    if (!isFresh) return setKeyframes.call(this, places);
    running.cancel();
    fresh.set(target, animate.call(target, places, options));
  };
};

const CASES = [
  ['multi-browse to hero', 'multi-browse', { layout: 'hero' }],
  ['hero to center-aligned-hero', 'hero', { layout: 'center-aligned-hero' }],
  [
    'center-aligned-hero to multi-browse',
    'center-aligned-hero',
    { layout: 'multi-browse' },
  ],
  ['412 to 600', 'multi-browse', { width: 600 }],
  ['no change', 'multi-browse', {}],
];
for (const [name, from, change] of CASES) {
  if (ONLY && ONLY !== name) continue;
  const lines = [];
  for (let run = 0; run < +runs; run++) {
    const page = await browser.newPage({
      viewport: { width: 720, height: 400 },
    });
    if (REPAIR) await page.addInitScript(repair, REPAIR === 'fresh');
    await page.goto(
      'http://127.0.0.1:6012/iframe.html?id=containment-carousel--playground&viewMode=story&args=layout:' +
        from,
      { timeout: 180000 },
    );
    await page.waitForSelector('mx-carousel');
    await page.waitForTimeout(900);
    const box = await page.evaluate(async () => {
      const c = (window.c = document.querySelector('mx-carousel'));
      c.parentElement.style.maxInlineSize = 'none';
      c.parentElement.style.overflow = 'clip';
      window.pitch = () => c.children[1].offsetLeft - c.children[0].offsetLeft;
      c.scrollTo({ left: 3 * pitch(), behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 300));
      const px = (calc) => {
        const [, home, delta] = calc.match(/calc\((\S+)px \+ (\S+)px \*/);
        return +home + +delta;
      };
      // The place that the box's keyframes give at the scroll position.
      const due = (place, progress) => {
        const animation = place
          .getAnimations()
          .find(
            (a) =>
              a.timeline instanceof ScrollTimeline &&
              a.effect.getKeyframes().some((k) => k.insetInlineStart),
          );
        const stops = animation.effect
          .getKeyframes()
          .filter((k) => k.insetInlineStart)
          .map((k) => [k.offset, px(k.insetInlineStart), px(k.inlineSize)]);
        const n = Math.max(
          1,
          stops.findIndex(([offset]) => offset >= progress),
        );
        const [a, b] = [stops[n - 1], stops[n]];
        const part = (progress - a[0]) / (b[0] - a[0]);
        return [16 + a[1] + (b[1] - a[1]) * part, a[2] + (b[2] - a[2]) * part];
      };
      window.read = () => {
        const o = c.getBoundingClientRect();
        const left = c.scrollLeft;
        const progress = left / (c.scrollWidth - c.clientWidth);
        const items = [...c.children].map((i) => {
          const place = i.shadowRoot.querySelector('.place');
          const p = place.getBoundingClientRect();
          const d = place.querySelector('.host').getBoundingClientRect();
          const [x, w] = due(place, progress);
          return {
            off: Math.max(Math.abs(p.x - o.x - x), Math.abs(p.width - w)),
            x: d.x - o.x,
            end: d.right - o.x,
          };
        });
        return { time: performance.now(), left, width: o.width, items };
      };
      window.track = [];
      window.on = true;
      const { port1, port2 } = new MessageChannel();
      port1.onmessage = () => track.push(read());
      const tick = () => {
        port2.postMessage(null);
        if (on) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      const { x, y } = c.getBoundingClientRect();
      return { x, y };
    });
    await page.mouse.move(box.x + 30, box.y + (OUTSIDE ? 300 : 190));
    await page.waitForTimeout(280);
    await page.evaluate(() =>
      c.scrollTo({ left: 6 * pitch(), behavior: 'smooth' }),
    );
    await page.waitForTimeout(60);
    await page.evaluate(async ({ layout, width }) => {
      await new Promise(requestAnimationFrame);
      window.changed = performance.now();
      if (layout) c.layout = layout;
      if (width) c.parentElement.style.inlineSize = width + 'px';
    }, change);
    await page.waitForTimeout(1500);
    const frames = await page.evaluate(() => {
      on = false;
      return track
        .filter(({ time }) => time > changed && time < changed + 1300)
        .map((f) => ({ ...f, time: f.time - changed }));
    });
    let worst = 0;
    let late = 0;
    let row = 0;
    let longest = 0;
    let until = 0;
    let gap = 0;
    let wrong = 0;
    for (const { time, width, items } of frames) {
      const off = Math.max(...items.map((i) => i.off));
      worst = Math.max(worst, off);
      row = off > 2 ? row + 1 : 0;
      longest = Math.max(longest, row);
      if (off > 2) {
        late += 1;
        until = time;
      }
      let open = 0;
      for (let i = 1; i < items.length; i++) {
        const [a, b] = [items[i - 1], items[i]];
        if (b.x > width - 11 || a.end < 11) continue;
        open = Math.max(open, Math.abs(b.x - a.end - 8));
      }
      gap = Math.max(gap, open);
      if (open > 1) wrong += 1;
    }
    lines.push(
      late +
        ' of ' +
        frames.length +
        ' frames off their place, up to ' +
        longest +
        ' in a row, until ' +
        until.toFixed(0) +
        'ms, by up to ' +
        worst.toFixed(0) +
        'px; a gap off by ' +
        gap.toFixed(1) +
        'px in ' +
        wrong +
        ' frames',
    );
    await page.close();
  }
  console.log(name + ':\n  ' + lines.join('\n  '));
}
await browser.close();
