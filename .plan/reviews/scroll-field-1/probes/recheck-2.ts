// The second recheck's readings (#956): a page that corrects or writes the value under a wheel or a finger that goes on, acts at
// random moments of a glide, a key after a write, and notches under zooms above 1. The rig is pairs.ts's.
//   DISPLAY=:97 node .plan/reviews/scroll-field-1/probes/recheck-2.ts <chromium|firefox|webkit> [before] [a part of the titles]
// With `before`, the field scrolls by `useScrolling.ts` of 52271849e, before the hold. `nodivision` takes the division out.
// @ts-nocheck
import { execFileSync, spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { rolldown } from 'rolldown';

const [, , name, variant = 'head', only = ''] = process.argv;
const OLD = execFileSync(
  'git',
  [
    'show',
    '52271849e:packages/material-x/src/scroll-field/hooks/useScrolling.ts',
  ],
  { encoding: 'utf8' },
)
  .replace("'../rows.ts'", "'../rows.js'")
  .replace('--_places', '--mx-ty')
  .replace('--_middle', '--mx-tz');
const bundle = await rolldown({
  input: resolve('packages/material-x/scroll-field/scroll-field.js'),
  platform: 'browser',
  plugins: [
    {
      name: 'variant',
      load(id) {
        if (variant === 'before' && id.endsWith('/hooks/useScrolling.js'))
          return { code: OLD, moduleType: 'ts' };
      },
      transform(code, id) {
        if (variant === 'nodivision' && id.endsWith('/hooks/useScrolling.js')) {
          const out = code.replace(
            /event\.deltaY \/ Math\.max\(1, cssZoom\)/,
            'event.deltaY',
          );
          if (out === code) throw new Error('not applied');
          return out;
        }
      },
    },
  ],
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
    if a[0] == 'key': T.XTestFakeKeyEvent(d, X.XKeysymToKeycode(d, int(a[1], 16)), int(a[2]), 0)
    if a[0] == 'focus':
        r = ctypes.c_ulong(); c = ctypes.c_ulong(); n = [ctypes.c_int() for _ in range(4)]; m = ctypes.c_uint()
        X.XQueryPointer(d, X.XDefaultRootWindow(d), ctypes.byref(r), ctypes.byref(c), *[ctypes.byref(i) for i in n], ctypes.byref(m))
        X.XSetInputFocus(d, c, 2, 0)
    X.XSync(d, 0)
    print('ok', flush=True)
`;
const isReal = name !== 'webkit' && !process.env.PLAYWRIGHT_WHEEL;
let send;
let py;
if (isReal) {
  py = spawn('python3', ['-u', '-c', PY]);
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
  '<!doctype html><html lang="en"><body style="margin:0"><fieldset id="set" style="border:0;margin:0;padding:0"><div id="box"></div></fieldset>',
);
await page.addScriptTag({ content: code, type: 'module' });
await page.waitForFunction(() => customElements.get('mx-scroll-field'));
console.log(`# ${name} ${browser.version()}`);

const wait = (ms) => page.waitForTimeout(ms);
const START = 40;
const WRITTEN = 500;

const make = () =>
  page.evaluate(async (value) => {
    scrollTo(0, 0);
    box.style.cssText = 'padding:100px;';
    box.hidden = false;
    const f = document.createElement('mx-scroll-field');
    f.setAttribute('value', value);
    f.setAttribute('max', 1000);
    box.replaceChildren(f);
    window.f = f;
    window.s = f.shadowRoot.querySelector('.scroller');
    window.log = [];
    window.target = null;
    window.ratio = devicePixelRatio;
    for (const t of ['input', 'change'])
      f.addEventListener(t, () => log.push(t + ' ' + f.value));
    s.addEventListener(
      'mouseup',
      (e) => {
        target = Number(e.target.dataset.text);
        log.push('PRESSED ' + target);
      },
      true,
    );
    await new Promise((r) => setTimeout(r, 400));
  }, START);
const middle = (rows = 0) =>
  page.evaluate((n) => {
    const b = s.getBoundingClientRect();
    const x = b.x + b.width / 2;
    const y = b.y + b.height / 2 + (b.height / 120) * 52 * n;
    return {
      page: [x, y],
      screen: [
        (window.mozInnerScreenX ?? screenX + (outerWidth - innerWidth) / 2) + x,
        (window.mozInnerScreenY ?? screenY + outerHeight - innerHeight) + y,
      ],
    };
  }, rows);
const point = async (rows = 0) => {
  const at = await middle(rows);
  // Playwright's small steps go to its own pointer.
  await page.mouse.move(...at.page);
  if (isReal) await send('move ' + at.screen.map(Math.round).join(' '));
};
const notch = async () => {
  if (isReal) await send('button 5');
  else await page.mouse.wheel(0, 120);
};
/** Runs in the page, with the act's mark in the log in the same task. */
const mark = (act) =>
  page.evaluate((text) => {
    log.push('ACT ' + f.value);
    // eslint-disable-next-line no-eval
    if (text) (0, eval)(text);
  }, act);
const press = async (key) => {
  await send('key ffe3 1');
  await send('key ' + key + ' 1');
  await send('key ' + key + ' 0');
  await send('key ffe3 0');
};
const whenOwnWay = () =>
  page.evaluate(
    () =>
      new Promise((r) => {
        let top = s.scrollTop;
        let since = performance.now();
        const tick = () => {
          if (s.scrollTop !== top) {
            if (performance.now() - since > 120) return r();
            top = s.scrollTop;
            since = performance.now();
          }
          if (performance.now() - since > 1000) r();
          else requestAnimationFrame(tick);
        };
        tick();
      }),
  );
const rest = () =>
  page.evaluate(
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

const cdp =
  name === 'chromium' ? await page.context().newCDPSession(page) : undefined;
const RUNS = Number(process.env.RUNS ?? 3);
const tally = (list) =>
  Object.entries(Object.groupBy(list, String))
    .map(([k, v]) => k + (v.length > 1 ? ' x' + v.length : ''))
    .join('; ');
const read = () =>
  page.evaluate(() => {
    const b = s.getBoundingClientRect();
    const c = s.querySelector('.chosen');
    const r = c.getBoundingClientRect();
    return {
      value: f.value,
      text: c.dataset.text,
      off: Math.round(r.top + r.height / 2 - b.top - b.height / 2),
      log: [...log],
    };
  });
const start = async () => {
  await make();
  await point();
  await page.evaluate(() => f.focus());
  await wait(150);
};
const finish = async () => {
  await wait(250);
  await rest();
  return read();
};
const show = ({ value, text, off, log }) =>
  value +
  (Number(text) !== value || Math.abs(off) > 1
    ? ' WRONG MIDDLE ' + text + ' ' + off + 'px'
    : '') +
  ' [' +
  log.join(', ') +
  ']';
const print = (title, list) => console.log(title + ' | ' + tally(list));
const has = (title) => title.includes(only);

const PAGES = {
  'a page that does nothing': '',
  'a page that writes the next even number in each input':
    "f.addEventListener('input', () => { f.value = Math.ceil(f.value / 2) * 2; });",
  'a page that keeps the value at 42 or below':
    "f.addEventListener('input', () => { if (f.value > 42) f.value = 42; });",
  'a page that skips 43':
    "f.addEventListener('input', () => { if (f.value === 43) f.value = 44; });",
  'a page that sets the max to 45 at 42':
    "f.addEventListener('input', () => { if (f.value === 42) f.setAttribute('max', 45); });",
  'a page that sets the same max again in each input':
    "f.addEventListener('input', () => { f.setAttribute('max', 1000); });",
  'a page that sets another max in each input':
    "f.addEventListener('input', () => { f.setAttribute('max', 1000 + f.value); });",
  'a page that writes the value back 60ms later':
    "f.addEventListener('input', () => { const v = f.value; setTimeout(() => { f.value = v; }, 60); });",
};
const touch = (type, x, y) =>
  cdp.send('Input.dispatchTouchEvent', {
    type,
    touchPoints: type === 'touchEnd' ? [] : [{ x, y }],
  });
/** A finger that goes through the ways, 5px each 16ms, and then lifts at rest. */
const drag = async (...ways) => {
  const {
    page: [x, y],
  } = await middle();
  let at = y;
  await touch('touchStart', x, at);
  for (const way of ways)
    for (let k = 0; k < Math.abs(way) / 5; k += 1) {
      at -= 5 * Math.sign(way);
      await touch('touchMove', x, at);
      await wait(16);
    }
  await wait(100);
  await touch('touchEnd');
};
for (const [title, script] of Object.entries(PAGES)) {
  const all = {
    ...(cdp && {
      'a finger drags by 5 rows': () => drag(260),
      'a finger drags by 5 rows and back by 8': () => drag(260, -416),
    }),
    'one key': () => page.keyboard.press('ArrowDown'),
    'a finger drags by 5 rows, rests for 400ms and goes on by 3':
      cdp &&
      (async () => {
        const {
          page: [x, y],
        } = await middle();
        let at = y;
        await touch('touchStart', x, at);
        for (const way of [260, 0, 156]) {
          if (!way) await wait(400);
          for (let k = 0; k < way / 5; k += 1) {
            at -= 5;
            await touch('touchMove', x, at);
            await wait(16);
          }
        }
        await wait(100);
        await touch('touchEnd');
      }),
    '5 notches 120ms apart': async () => {
      for (let k = 0; k < 5; k += 1) {
        await notch();
        await wait(120);
      }
    },
    '20 small steps of 8px, 30ms apart': async () => {
      for (let k = 0; k < 20; k += 1) {
        await page.mouse.wheel(0, 8);
        await wait(30);
      }
    },
  };
  for (const [act, run] of Object.entries(all)) {
    const label = 'corrected: ' + act + ' x ' + title;
    if (!run || !has(label)) continue;
    const list = [];
    for (let i = 0; i < RUNS; i += 1) {
      await start();
      await page.evaluate((text) => (0, eval)(text), script);
      await run();
      list.push(show(await finish()));
    }
    print(label, list);
  }
}

// Acts at random moments of a glide. Nothing may follow the act but the change that is due.
const MOMENTS = {
  'a write': { text: 'f.value = 500', value: 500 },
  'a disabling': { text: 'f.disabled = true' },
  'a disabling that ends in the same task': {
    text: 'f.disabled = true; f.disabled = false',
  },
  'a disabling for 50ms': {
    text: 'f.disabled = true; setTimeout(() => { f.disabled = false; }, 50)',
  },
  'a CSS zoom of 1.5': { text: "box.style.zoom = '1.5'" },
  'two CSS zooms 60ms apart': {
    text: "box.style.zoom = '1.5'; setTimeout(() => { box.style.zoom = '0.8'; }, 60)",
  },
  'a write and a CSS zoom at once': {
    text: "f.value = 500; box.style.zoom = '0.8'",
    value: 500,
  },
};
for (const [title, { text, value }] of Object.entries(MOMENTS)) {
  const label = 'moment: ' + title;
  if (!has(label)) continue;
  const wrong = [];
  const times = [];
  const N = Number(process.env.MOMENTS ?? 40);
  for (let i = 0; i < N; i += 1) {
    await start();
    const count = 1 + (i % 5);
    for (let k = 0; k < count; k += 1) {
      await notch();
      if (k < count - 1) await wait(50);
    }
    const ms = Math.round((i * 300) / N);
    await wait(ms);
    const met = await page.evaluate((t) => {
      log.push('ACT ' + f.value);
      (0, eval)(t);
      return f.value;
    }, text);
    const result = await finish();
    const due = value ?? met;
    const later = result.log.slice(
      result.log.findIndex((e) => e.startsWith('ACT')) + 1,
    );
    if (
      result.value !== due ||
      Number(result.text) !== due ||
      Math.abs(result.off) > 1 ||
      later.some((e) => e.startsWith('input'))
    )
      wrong.push(
        count + ' notches, ' + ms + 'ms: due ' + due + ', ' + show(result),
      );
    times.push(ms);
  }
  console.log(
    label +
      ' | ' +
      (N - wrong.length) +
      ' of ' +
      N +
      ' right' +
      wrong.map((w) => '\n    ' + w).join(''),
  );
}

for (const [act, run] of Object.entries({
  key: () => page.keyboard.press('ArrowDown'),
  press: async () => {
    const {
      page: [x, y],
    } = await middle(1);
    await page.mouse.click(x, y);
  },
}))
  for (const ms of (process.env.DELAYS ?? '0,40,80,120')
    .split(',')
    .map(Number)) {
    const label = 'after a write: a ' + act + ' ' + ms + 'ms later';
    if (!has(label)) continue;
    const list = [];
    for (let i = 0; i < Number(process.env.AFTER ?? 6); i += 1) {
      await start();
      for (let k = 0; k < Number(process.env.NOTCHES ?? 3); k += 1) {
        await notch();
        await wait(40);
      }
      await page.evaluate(() => {
        log.length = 0;
        f.value = 500;
      });
      await wait(ms);
      await run();
      list.push(show(await finish()));
    }
    print(label, list);
  }

for (const zoom of [1.25, 2, 2.5, 3])
  for (const [title, gaps] of Object.entries({
    one: [],
    'two 440ms apart': [440],
    'three 440ms apart': [440, 440],
    'five 100ms apart': [100, 100, 100, 100],
  })) {
    const label = 'zoom ' + zoom + ': ' + title;
    if (!has(label)) continue;
    const list = [];
    for (let i = 0; i < 5; i += 1) {
      await start();
      await page.evaluate((z) => {
        box.style.zoom = z;
      }, zoom);
      await point();
      await wait(500);
      await page.evaluate(() => {
        window.tops = [];
        const tick = () => {
          tops.push(s.scrollTop);
          if (window.tops) requestAnimationFrame(tick);
        };
        tick();
      });
      await notch();
      for (const gap of gaps) {
        await wait(gap);
        await notch();
      }
      const result = await finish();
      const back = await page.evaluate(() => {
        const t = tops;
        window.tops = null;
        let most = 0;
        let peak = t[0];
        for (const each of t) {
          peak = Math.max(peak, each);
          most = Math.max(most, peak - each);
        }
        return Math.round(most);
      });
      list.push(
        result.value +
          ', back ' +
          back +
          'px' +
          (Math.abs(result.off) > 1 || Number(result.text) !== result.value
            ? ' WRONG MIDDLE'
            : '') +
          ', ' +
          result.log.filter((e) => e.startsWith('change')).length +
          ' change',
      );
    }
    print(label, list);
  }
await browser.close();
py?.kill();
process.exit(0);
