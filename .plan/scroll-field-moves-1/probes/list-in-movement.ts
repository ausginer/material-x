// #1271: a page that changes the list in each `input` of a user's movement and keeps the value.
// It reads the built package, so build material-x first. With DISPLAY, the wheel in Chromium and Firefox is the X server's.
//   Xvfb :97 -screen 0 1280x1000x24 &
//   DISPLAY=:97 node .plan/scroll-field-moves-1/probes/list-in-movement.ts <chromium|firefox|webkit> [runs] [a part of the user's act] [a part of the page's]
// @ts-nocheck
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { rolldown } from 'rolldown';

const [, , name, runs = '3', user = '', title = ''] = process.argv;
const bundle = await rolldown({
  input: resolve('packages/material-x/scroll-field/scroll-field.js'),
  platform: 'browser',
});
const { output } = await bundle.generate({ format: 'esm' });
const code = output.map((chunk) => chunk.code ?? '').join('\n');
const PY = `
import ctypes, sys
X = ctypes.CDLL('libX11.so.6'); T = ctypes.CDLL('libXtst.so.6')
X.XOpenDisplay.restype = ctypes.c_void_p
d = ctypes.c_void_p(X.XOpenDisplay(None))
print('ready', flush=True)
for line in sys.stdin:
    a = line.split()
    if a[0] == 'move': T.XTestFakeMotionEvent(d, -1, int(a[1]), int(a[2]), 0)
    if a[0] == 'button': T.XTestFakeButtonEvent(d, int(a[1]), 1, 0); T.XTestFakeButtonEvent(d, int(a[1]), 0, 0)
    X.XSync(d, 0)
    print('ok', flush=True)
`;
const isReal = name !== 'webkit' && !!process.env.DISPLAY;
let py;
let send;
if (isReal) {
  py = spawn('python3', ['-I', '-u', '-c', PY]);
  let waiter;
  py.stdout.on('data', () => waiter?.());
  await new Promise((r) => (waiter = r));
  send = (line) =>
    new Promise((r) => {
      waiter = r;
      py.stdin.write(line + '\n');
    });
}
const browser = await { chromium, firefox, webkit }[name].launch({
  headless: !isReal,
  ...(name === 'chromium' ? { channel: 'chromium' } : {}),
});
const page = await (
  await browser.newContext({
    viewport: { width: 900, height: 600 },
    hasTouch: name === 'chromium',
  })
).newPage();
await page.setContent(
  '<!doctype html><html lang="en"><body style="margin:0"><div id="box" style="padding:200px"></div>',
);
await page.addScriptTag({ content: code, type: 'module' });
await page.waitForFunction(() => customElements.get('mx-scroll-field'));
console.log(
  '# ' + name + ' ' + browser.version() + (isReal ? ', a real wheel' : ''),
);
const wait = (ms) => page.waitForTimeout(ms);
const cdp = name === 'chromium' && (await page.context().newCDPSession(page));

const make = (attributes, act) =>
  page.evaluate(
    async ([all, text]) => {
      const f = document.createElement('mx-scroll-field');
      for (const [key, value] of Object.entries(all))
        f.setAttribute(key, value);
      box.replaceChildren(f);
      window.f = f;
      window.s = f.shadowRoot.querySelector('.scroller');
      window.log = [];
      const run = new Function('f', 'n', text);
      let n = 0;
      f.addEventListener('input', () => {
        const before = f.value;
        log.push('input ' + before);
        run(f, (n += 1));
        if (f.value !== before) log.push('LOST ' + before + ' for ' + f.value);
      });
      f.addEventListener('change', () => log.push('change ' + f.value));
      await new Promise((r) => setTimeout(r, 400));
      const b = s.getBoundingClientRect();
      return {
        x: b.x + b.width / 2,
        y: b.y + b.height / 2,
        sx:
          (window.mozInnerScreenX ?? screenX + (outerWidth - innerWidth) / 2) +
          b.x +
          b.width / 2,
        sy:
          (window.mozInnerScreenY ?? screenY + outerHeight - innerHeight) +
          b.y +
          b.height / 2,
      };
    },
    [attributes, act],
  );
const notches = async (at, count, gap) => {
  if (isReal) {
    await send('move ' + Math.round(at.sx) + ' ' + Math.round(at.sy));
    await wait(100);
  } else await page.mouse.move(at.x, at.y);
  for (let i = 0; i < count; i += 1) {
    await (isReal ? send('button 5') : page.mouse.wheel(0, 120));
    await wait(gap);
  }
};
const USERS = {
  ArrowDown: async () => {
    await page.evaluate(() => f.focus());
    await page.keyboard.press('ArrowDown');
  },
  '4 quick ArrowDown': async () => {
    await page.evaluate(() => f.focus());
    for (let i = 0; i < 4; i += 1) await page.keyboard.press('ArrowDown');
  },
  '1 notch': (at) => notches(at, 1, 0),
  '3 quick notches': (at) => notches(at, 3, 20),
  '5 notches, 120ms apart': (at) => notches(at, 5, 120),
  ...(cdp && {
    'a fling': async ({ x, y }) => {
      const start = Date.now();
      for (let i = 0; i <= 8; i += 1) {
        await wait(Math.max(0, start + i * 8 - Date.now()));
        await cdp.send('Input.dispatchTouchEvent', {
          type: i ? 'touchMove' : 'touchStart',
          touchPoints: [{ x, y: y - i * 12 }],
          timestamp: (start + i * 8) / 1000,
        });
      }
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: [],
        timestamp: (start + 64) / 1000,
      });
    },
  }),
};
const LIST = { value: '40', max: '1000' };
const LOOP = { value: '40', max: '59', loop: '' };
const PAGES = {
  'no act': [LIST, ''],
  'another max': [LIST, 'f.max = f.value + 50 + n;'],
  'another min': [LIST, 'f.min = n % 2 ? 7 : 0;'],
  'loop, set and removed': [LIST, 'f.loop = n % 2 === 1;'],
  'a repeating list, no act': [LOOP, ''],
  'a repeating list, another max': [LOOP, 'f.max = n % 2 ? 79 : 69;'],
};
for (const [does, act] of Object.entries(USERS)) {
  if (!does.includes(user)) continue;
  console.log(does);
  for (const [does, [attributes, text]] of Object.entries(PAGES)) {
    if (!does.includes(title)) continue;
    const all = [];
    for (let i = 0; i < Number(runs); i += 1) {
      const at = await make(attributes, text);
      await act(at);
      let top;
      for (let still = 0; still < 6;) {
        await wait(100);
        const next = await page.evaluate(() => s.scrollTop);
        still = next === top ? still + 1 : 0;
        top = next;
      }
      all.push(
        await page.evaluate(() => {
          const b = s.getBoundingClientRect();
          const near = [...s.children]
            .filter((c) => !c.hidden)
            .map((c) => {
              const r = c.getBoundingClientRect();
              return [
                Math.abs(r.y + r.height / 2 - b.y - b.height / 2),
                c.dataset.text,
              ];
            })
            .toSorted((p, n) => p[0] - n[0])[0];
          const changes = log.filter((e) => e.startsWith('change'));
          const lost = log.filter((e) => e.startsWith('LOST'));
          const values = log
            .filter((e) => e.startsWith('input'))
            .map((e) => Number(e.slice(6)));
          const back = values.flatMap((value, i) =>
            i && value < values[i - 1] ? [values[i - 1] + ' to ' + value] : [],
          );
          return (
            f.value +
            ', drawn ' +
            near[1] +
            (near[0] < 1 ? '' : ' at ' + near[0].toFixed(1) + 'px') +
            ', ' +
            log.filter((e) => e.startsWith('input')).length +
            ' input, ' +
            (changes.join(' + ') || 'no change') +
            (log.at(-1)?.startsWith('change') ? '' : ', last ' + log.at(-1)) +
            (lost.length ? ', ' + lost : '') +
            (back.length ? ', back ' + back : '')
          );
        }),
      );
    }
    console.log(
      '  ' +
        does +
        Object.entries(Object.groupBy(all, String))
          .map(([key, { length }]) => '\n    x' + length + ' ' + key)
          .join(''),
    );
  }
}
await browser.close();
py?.kill();
process.exit(0);
