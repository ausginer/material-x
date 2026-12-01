import { createRequire } from 'node:module';
const { chromium } = createRequire('/workspaces/material-x/package.json')(
  'playwright',
);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1500, height: 900 } });
await p.goto(
  `http://127.0.0.1:6006/iframe.html?id=prototypes-progress-indicators--overview&args=progress:0.97`,
);
await p.waitForSelector('.circular-progress');
await p.waitForTimeout(1500);
console.log(
  await p.evaluate(() =>
    [...document.querySelectorAll('.circular-progress')].map((e) => {
      const a = e.querySelector('.active'),
        s = getComputedStyle(a);
      return {
        wavy: e.dataset.wavy,
        flat: e.dataset.flat,
        ind: e.dataset.indeterminate,
        dash: s.strokeDasharray,
        off: s.strokeDashoffset,
        len: a.getTotalLength().toFixed(1),
        d: s.d.slice(0, 60),
        anims: a
          .getAnimations()
          .map(
            (x) =>
              x.constructor.name +
              ':' +
              (x.transitionProperty ?? x.animationName) +
              ':' +
              x.playState,
          ),
      };
    }),
  ),
);
await b.close();
