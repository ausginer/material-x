// A finger and a page's write in Chromium (#956, recheck-2-1): what else can move the field when the finger isn't held. The
// finger is a dispatched touch, and the wheel is a real X server's. Run it through finger-trial.ts for the trial.
//   DISPLAY=:96 node .plan/scroll-field-1/probes/finger-after-write.ts
// @ts-nocheck
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { rolldown } from 'rolldown';

const RUNS = Number(process.env.RUNS ?? 5);
const bundle = await rolldown({
  input: resolve('packages/material-x/scroll-field/scroll-field.js'),
  platform: 'browser',
});
const { output } = await bundle.generate({ format: 'esm' });
const code = output.map((chunk) => chunk.code ?? '').join('\n');
const browser = await chromium.launch({ headless: false, channel: 'chromium' });
const page = await (
  await browser.newContext({
    viewport: { width: 900, height: 600 },
    hasTouch: true,
  })
).newPage();
await page.setContent(
  '<!doctype html><html lang="en"><body style="margin:0"><div id="box" style="padding:100px"></div>',
);
await page.addScriptTag({ content: code, type: 'module' });
await page.waitForFunction(() => customElements.get('mx-scroll-field'));
console.log('# chromium ' + browser.version());
const cdp = await page.context().newCDPSession(page);
const wait = (ms) => page.waitForTimeout(ms);
const run = (text) => page.evaluate((t) => (0, eval)(t), text);
/** Real notches, sent by one short process each. */
const PY =
  "import ctypes,sys;X=ctypes.CDLL('libX11.so.6');T=ctypes.CDLL('libXtst.so.6');X.XOpenDisplay.restype=ctypes.c_void_p;d=ctypes.c_void_p(X.XOpenDisplay(None));a=sys.argv\nif a[1]=='move':T.XTestFakeMotionEvent(d,-1,int(a[2]),int(a[3]),0)\nelse:T.XTestFakeButtonEvent(d,5,1,0);T.XTestFakeButtonEvent(d,5,0,0)\nX.XSync(d,0)";
const x11 = (...args) => execFileSync('python3', ['-c', PY, ...args]);

let at;
const touch = (type, y) => {
  at.y = y ?? at.y;
  return cdp.send('Input.dispatchTouchEvent', {
    type,
    touchPoints: type === 'touchEnd' ? [] : [{ x: at.x, y: at.y }],
  });
};
const down = () => touch('touchStart');
const up = () => touch('touchEnd');
/** 5px each 16ms, or faster for a fling. */
const go = async (way, step = 5) => {
  for (let k = 0; k < Math.abs(way) / step; k += 1) {
    await touch('touchMove', at.y - step * Math.sign(way));
    await wait(16);
  }
};
const LISTENERS = {
  even: "f.addEventListener('input', () => { f.value = Math.ceil(f.value / 2) * 2; });",
  most: "f.addEventListener('input', () => { if (f.value > 42) f.value = 42; });",
  max: "f.addEventListener('input', () => { f.setAttribute('max', 1000 + f.value); });",
  zoom: "f.addEventListener('input', () => { if (f.value === 42) box.style.zoom = '1.25'; });",
  disable:
    "f.addEventListener('input', () => { if (f.value === 42) f.disabled = true; });",
};
const CASES = {
  'a notch glides, a finger comes down after 40ms, the page writes 500, the finger rests | 500, no input':
    async () => {
      x11('notch');
      await wait(40);
      await down();
      await wait(20);
      await run("log.push('ACT'); f.value = 500");
      await wait(400);
      await up();
    },
  'the same, and the finger goes on by 3 rows | 503': async () => {
    x11('notch');
    await wait(40);
    await down();
    await wait(20);
    await run("log.push('ACT'); f.value = 500");
    await go(172);
    await wait(100);
    await up();
  },
  'a finger rests on the field, the page writes 500, the finger lifts | 500, no input':
    async () => {
      await down();
      await wait(50);
      await run("log.push('ACT'); f.value = 500");
      await wait(50);
      await up();
    },
  'a finger drags by 2 rows, the page writes 500, the finger lifts at once | 500, no input':
    async () => {
      await down();
      await go(130);
      await wait(100);
      await run("log.push('ACT'); f.value = 500");
      await up();
    },
  'a finger flings, the page writes 500 60ms after it left | 500, no input':
    async () => {
      await down();
      await go(150, 15);
      await up();
      await wait(60);
      await run("log.push('ACT'); f.value = 500");
    },
  'a finger drags by 1 row, the page writes 500, the finger goes on and flings | past 500':
    async () => {
      await down();
      await go(70);
      await run("log.push('ACT'); f.value = 500");
      await go(150, 15);
      await up();
    },
  'a finger flings x the next even number in each input | what the page wrote last':
    async () => {
      await run(LISTENERS.even);
      await down();
      await go(150, 15);
      await up();
    },
  'a finger flings x 42 or below | 42': async () => {
    await run(LISTENERS.most);
    await down();
    await go(150, 15);
    await up();
  },
  'a finger flings x another max in each input | as without a page':
    async () => {
      await run(LISTENERS.max);
      await down();
      await go(150, 15);
      await up();
    },
  'a finger flings, no page | the browser': async () => {
    await down();
    await go(150, 15);
    await up();
  },
  'a finger drags by 5 rows, the page changes the CSS zoom at 42 | 42':
    async () => {
      await run(LISTENERS.zoom);
      await down();
      await go(260);
      await wait(100);
      await up();
    },
  'a finger drags by 5 rows, the page disables the field at 42 | 42, one change':
    async () => {
      await run(LISTENERS.disable);
      await down();
      await go(260);
      await wait(100);
      await up();
    },
};
for (const [title, act] of Object.entries(CASES)) {
  const all = [];
  for (let i = 0; i < RUNS; i += 1) {
    at = await page.evaluate(async () => {
      box.style.zoom = '';
      const f = document.createElement('mx-scroll-field');
      f.setAttribute('value', 40);
      f.setAttribute('max', 1000);
      box.replaceChildren(f);
      window.f = f;
      window.s = f.shadowRoot.querySelector('.scroller');
      window.log = [];
      for (const t of ['input', 'change'])
        f.addEventListener(t, () => log.push(t + ' ' + f.value));
      await new Promise((r) => setTimeout(r, 400));
      const b = s.getBoundingClientRect();
      const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
      return {
        x,
        y,
        screen: [
          screenX + (outerWidth - innerWidth) / 2 + x,
          screenY + outerHeight - innerHeight + y,
        ],
      };
    });
    x11('move', ...at.screen.map((n) => String(Math.round(n))));
    await wait(150);
    await act();
    await wait(300);
    await page.evaluate(
      () =>
        new Promise((r) => {
          let top = s.scrollTop;
          let since = performance.now();
          const tick = () => {
            if (s.scrollTop !== top) {
              top = s.scrollTop;
              since = performance.now();
            }
            if (performance.now() - since > 600) r();
            else requestAnimationFrame(tick);
          };
          tick();
        }),
    );
    all.push(
      await page.evaluate(() => {
        const b = s.getBoundingClientRect();
        const c = s.querySelector('.chosen');
        const r = c.getBoundingClientRect();
        const off = Math.round(r.top + r.height / 2 - b.top - b.height / 2);
        const from = log.indexOf('ACT');
        const later = log.slice(from + 1);
        const inputs = later.filter((e) => e.startsWith('input'));
        return (
          f.value +
          (Number(c.dataset.text) !== f.value || Math.abs(off) > 1
            ? ' WRONG MIDDLE ' + c.dataset.text + ' ' + off + 'px'
            : '') +
          ' [' +
          (from < 0 ? '' : 'after the write: ') +
          inputs.length +
          ' input, ' +
          (later.filter((e) => e.startsWith('change')).join(', ') ||
            'no change') +
          ']'
        );
      }),
    );
  }
  console.log(
    title +
      ' | ' +
      Object.entries(Object.groupBy(all, String))
        .map(([k, v]) => k + ' x' + v.length)
        .join('; '),
  );
}
await browser.close();
process.exit(0);
