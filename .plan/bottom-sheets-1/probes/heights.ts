// Probe for the bottom sheets plan (#682), P1: the two heights as a mechanism, in Playwright's Chromium, Firefox and
// WebKit.
//
// node .plan/bottom-sheets-1/probes/heights.ts
//
// A 412×800 window and a sheet fixed at its bottom, with 200 list rows of 56px in its content, which scrolls. The
// expanded height is the window less 72px, 728px; the collapsed limit is half the window, 400px. Two candidates:
//   translate: the sheet is always as tall as its expanded height, and the collapsed sheet is translated down by
//              max(0px, 100% - 400px), its height less the limit;
//   height:    the sheet's max-block-size is the collapsed limit or the expanded height.
// Readings, for each candidate:
//   end:    collapsed, the content scrolled to its end: whether the last row's bottom is inside the window;
//   frame:  the time of one step of a drag, a change of the dragged value followed by a read of a visible row's
//           box, which forces style and layout: 1000 steps timed together, after 50 untimed ones, five times, and the
//           least and the greatest of the five means;
//   spring: the change from collapsed to expanded, transitioned on the expressive default spatial spring as a
//           linear() easing: the running transitions, the sheet's top at a quarter, half and three quarters of the
//           spring's time and after it, and whether the top passes its target, which the spring's overshoot does.
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { chromium, firefox, webkit } from 'playwright';

const EASING = motionEffects['expressive.default-spatial'];
const DURATION = motionEffects['expressive.default-spatial.duration'];

type Candidate = 'translate' | 'height';

const html = (candidate: Candidate) => `<style>
  body { margin: 0; }
  .sheet { position: fixed; inset: auto 0 0 0; display: flex; flex-direction: column; background: #ddd;
    max-block-size: calc(100vh - 72px); }
  .content { overflow: auto; overscroll-behavior: contain; flex: 1 1 auto; min-block-size: 0; }
  .row { block-size: 56px; box-sizing: border-box; border-bottom: 1px solid #999; }
  .translate { block-size: calc(100vh - 72px); translate: 0 max(0px, 100% - 400px); }
  .translate.expanded { translate: 0 0; }
  .height { max-block-size: 400px; }
  .height.expanded { max-block-size: calc(100vh - 72px); }
  .animate.translate { transition: translate ${DURATION} ${EASING}; }
  .animate.height { transition: max-block-size ${DURATION} ${EASING}; }
</style>
<div class="sheet ${candidate}"><div class="content">${'<div class="row"></div>'.repeat(200)}</div></div>`;

for (const type of [chromium, firefox, webkit]) {
  const browser = await type.launch();
  console.log(`${type.name()} ${browser.version()}`);
  const p = await browser.newPage({ viewport: { width: 412, height: 800 } });

  for (const candidate of ['translate', 'height'] as const) {
    await p.setContent(html(candidate));
    const end = await p.evaluate(() => {
      const content = document.querySelector('.content')!;
      content.scrollTop = content.scrollHeight;
      const last = content.lastElementChild!.getBoundingClientRect();
      const sheet = document.querySelector('.sheet')!.getBoundingClientRect();
      return `sheet top ${sheet.top}, bottom ${sheet.bottom}; last row bottom ${last.bottom}, inside the window ${last.bottom <= innerHeight}`;
    });
    console.log(`  ${candidate}: end: ${end}`);

    const steps = await p.evaluate((candidate) => {
      const sheet = document.querySelector<HTMLElement>('.sheet')!;
      const content = document.querySelector('.content')!;
      content.scrollTop = 0;
      const row = content.children[3]!;
      const step = (i: number) => {
        if (candidate === 'translate') {
          sheet.style.translate = `0 ${328 - (i % 300)}px`;
        } else {
          sheet.style.maxBlockSize = `${400 + (i % 300)}px`;
        }
        row.getBoundingClientRect();
      };
      for (let i = 0; i < 50; i++) step(i);
      const means: number[] = [];
      for (let run = 0; run < 5; run++) {
        const start = performance.now();
        for (let i = 0; i < 1000; i++) step(i);
        means.push((performance.now() - start) / 1000);
      }
      return means;
    }, candidate);
    console.log(
      `  ${candidate}: frame: ${(Math.min(...steps) * 1000).toFixed(1)} to ${(Math.max(...steps) * 1000).toFixed(1)} µs a step`,
    );

    await p.setContent(html(candidate));
    const spring = await p.evaluate(async (duration) => {
      const sheet = document.querySelector<HTMLElement>('.sheet')!;
      sheet.getBoundingClientRect();
      sheet.classList.add('animate');
      sheet.getBoundingClientRect();
      const from = sheet.getBoundingClientRect().top;
      sheet.classList.add('expanded');
      const animations = sheet
        .getAnimations()
        .map(
          (a) =>
            `${a.constructor.name} ${(a as CSSTransition).transitionProperty} ${(a.effect!.getTiming().easing as string).slice(0, 7)}`,
        );
      const ms = parseFloat(duration);
      const tops: number[] = [];
      let min = from;
      const start = performance.now();
      await new Promise<void>((resolve) => {
        const frame = () => {
          const top = sheet.getBoundingClientRect().top;
          min = Math.min(min, top);
          const t = performance.now() - start;
          if (tops.length < 3 && t >= (ms * (tops.length + 1)) / 4)
            tops.push(Math.round(top));
          if (t < ms + 100) requestAnimationFrame(frame);
          else resolve();
        };
        requestAnimationFrame(frame);
      });
      const to = sheet.getBoundingClientRect().top;
      return `transitions [${animations.join(', ')}], top ${Math.round(from)} → ${tops.join(', ')} → ${Math.round(to)}, passes the target ${min < to - 0.5} (least ${Math.round(min)})`;
    }, DURATION);
    console.log(`  ${candidate}: spring: ${spring}`);
  }

  await browser.close();
}
