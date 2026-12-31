// Whether an animation of a scroll timeline ever comes to rest, and what holds an item's
// place without one: node rest.mjs. It needs no server.
// 1. The site's own rest check (packages/site/src/snapshot/page.ts), in Chromium, which the
//    site's build uses: on a page with such an animation, and on one without.
// 2. In each engine: the animation's playState at the start of the scroll, and whether the box
//    still follows the scroll after finish(), which the tests' settleAnimations() calls.
// 3. In each engine: whether a place that stays in the box's inline style, or in custom
//    properties that its sheet reads, changes what the animation draws, at five scroll
//    positions, before and after new keyframes.
import { createRequire } from 'node:module';
import { checkRest } from '../../../packages/site/src/snapshot/page.ts';

const playwright = createRequire(
  new URL('../../../package.json', import.meta.url),
)('playwright');

const page = (animated) => `<!doctype html><style>
  .scroller { inline-size: 380px; block-size: 100px; overflow: auto hidden; scrollbar-width: none }
  .content { position: relative; inline-size: 1900px; block-size: 100% }
  .pin { position: sticky; inset-inline-start: 0; inline-size: 0; block-size: 100% }
  .place { position: absolute; inset-block: 0; inset-inline-start: 0; inline-size: 100% }
  #sheet { inset-inline-start: var(--start, 0); inline-size: var(--width, 100%) }
</style><div class="scroller"><div class="content"><div class="pin">
  <div class="place" id="none"></div><div class="place" id="inline"></div><div class="place" id="sheet"></div>
</div></div></div><script>
  const scroller = document.querySelector('.scroller');
  const timeline = ${animated} ? new ScrollTimeline({ source: scroller, axis: 'inline' }) : undefined;
  const frames = (extra) => [
    { offset: 0, insetInlineStart: '194px', inlineSize: 122 + extra + 'px' },
    { offset: 0.5, insetInlineStart: '0px', inlineSize: 186 + extra + 'px' },
    { offset: 1, insetInlineStart: '-194px', inlineSize: '186px' },
  ];
  inline.style.cssText = 'inset-inline-start: 194px; inline-size: 122px';
  sheet.style.cssText = '--start: 194px; --width: 122px';
  const animations = timeline
    ? [none, inline, sheet].map((box) => box.animate(frames(0), { timeline, fill: 'both', duration: 'auto' }))
    : [];
</script>`;

// Each page has a tab of its own, because setContent() keeps the window and its declarations.
const open = async (browser, animated) => {
  const tab = await browser.newPage();
  await tab.setContent(page(animated));
  return tab;
};
const frame = (tab) =>
  tab.evaluate(
    () =>
      new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
  );
const boxes = (tab) =>
  tab.evaluate(() =>
    [none, inline, sheet].map((box) => {
      const { left, width } = box.getBoundingClientRect();
      return left.toFixed(2) + '+' + width.toFixed(2);
    }),
  );

for (const engine of ['chromium', 'firefox', 'webkit']) {
  const browser = await playwright[engine].launch();
  console.log('== ' + engine + ' ' + browser.version());

  if (engine === 'chromium') {
    for (const animated of [false, true]) {
      const { runningAnimations } = await (
        await open(browser, animated)
      ).evaluate(checkRest, 2000);
      console.log(
        'rest check, ' +
          (animated ? 'with' : 'without') +
          ' a scroll timeline: running ' +
          JSON.stringify(runningAnimations),
      );
    }
  }

  const tab = await open(browser, true);
  await frame(tab);
  console.log(
    'playState at the start: ' +
      (await tab.evaluate(() => animations.map((a) => a.playState).join(' '))),
  );

  for (const pass of ['first keyframes', 'new keyframes']) {
    if (pass === 'new keyframes') {
      await tab.evaluate(() => {
        for (const a of animations) a.effect.setKeyframes(frames(10));
      });
    }
    for (const share of [0, 0.25, 0.5, 0.75, 1]) {
      await tab.evaluate((s) => {
        scroller.scrollLeft = s * (scroller.scrollWidth - scroller.clientWidth);
      }, share);
      await frame(tab);
      const [a, b, c] = await boxes(tab);
      console.log(
        pass +
          ', at ' +
          share +
          ': ' +
          a +
          (a === b && a === c
            ? ', all three the same'
            : ', inline ' + b + ', sheet ' + c),
      );
    }
  }

  await tab.evaluate(() => {
    scroller.scrollLeft = 0;
  });
  await frame(tab);
  const before = (await boxes(tab))[0];
  await tab.evaluate(() => animations[0].finish());
  await frame(tab);
  const finished = (await boxes(tab))[0];
  await tab.evaluate(() => {
    scroller.scrollLeft = 760;
  });
  await frame(tab);
  console.log(
    'finish() at the start: ' +
      before +
      ' became ' +
      finished +
      ', and at the middle of the scroll ' +
      (await boxes(tab))[0],
  );
  await browser.close();
}
