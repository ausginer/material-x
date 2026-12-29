// Each act that meets each state of the scroll field (#956), on the built package without changes. It prints the value, the number in
// the middle and the events of each pair, and marks a pair that ends wrongly by _When the rechecks end_ of the plan.
//   Xvfb :95 -screen 0 1280x1000x24 &
//   DISPLAY=:95 node .plan/scroll-field-1/probes/pairs.ts <chromium|firefox|webkit> [runs] [a part of the pairs' titles]
// Chromium and Firefox have a real X server's wheel, WebKit has Playwright's. Small steps are Playwright's in each engine.
// @ts-nocheck
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { rolldown } from 'rolldown';

const [, , name, runs = '3', only = ''] = process.argv;
const RUNS = Number(runs);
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

// `way` is how many numbers the state can still add by itself after the act: what a user's act before it asked for.
const STATES = [
  { state: 'at rest', way: 0, isRest: true, enter: async () => {} },
  {
    state: 'glide',
    way: 3,
    enter: async () => {
      await notch();
      await wait(40);
    },
  },
  {
    state: '200ms, between two numbers',
    way: 1,
    enter: async () => {
      await page.mouse.wheel(0, 20);
      await wait(100);
    },
  },
  {
    state: '200ms, on a number',
    way: 0,
    enter: async () => {
      await page.keyboard.press('ArrowDown');
      await wait(isReal ? 320 : 380);
    },
  },
  {
    state: 'own way, after a step',
    way: 1,
    enter: async () => {
      await page.mouse.wheel(0, 20);
      await whenOwnWay();
    },
  },
  {
    state: 'own way, after a key',
    way: 0,
    enter: async () => {
      await page.keyboard.press('ArrowDown');
      await wait(30);
    },
  },
  {
    state: 'holding, after a write',
    way: 0,
    holds: 'act',
    enter: async () => {
      await notch();
      await wait(40);
      await page.evaluate((v) => {
        f.value = v;
      }, WRITTEN);
      await wait(20);
    },
  },
  {
    state: 'holding, after a zoom',
    way: 0,
    holds: 'rest',
    enter: async () => {
      await notch();
      await wait(40);
      await page.evaluate(() => {
        box.style.zoom = 1.25;
      });
      await point();
    },
  },
];
// `adds` is the least and the most numbers that the act asks for. A page's act has the value that it gives, or none for the one it meets.
const ACTS = [
  { act: 'notch', adds: [1, 3], isWheel: true, run: () => notch() },
  {
    act: 'small step',
    adds: [0, 1],
    atRest: [1, 1],
    isWheel: true,
    run: () => page.mouse.wheel(0, 8),
  },
  {
    act: 'finger',
    adds: [1, 3],
    isMissing: name !== 'chromium' && 'only Chromium takes a dispatched touch',
    run: async () => {
      const {
        page: [x, y],
      } = await middle();
      const touch = (type, dy) =>
        cdp.send('Input.dispatchTouchEvent', {
          type,
          touchPoints: type === 'touchEnd' ? [] : [{ x, y: y - dy }],
        });
      await touch('touchStart', 0);
      for (let k = 1; k <= 6; k += 1) {
        await touch('touchMove', k * 15);
        await wait(16);
      }
      await touch('touchEnd', 0);
    },
  },
  { act: 'key', adds: [1, 1], run: () => page.keyboard.press('ArrowDown') },
  {
    act: 'press',
    isPress: true,
    run: async () => {
      const {
        page: [x, y],
      } = await middle(1);
      await page.mouse.click(x, y);
    },
  },
  {
    act: 'adjustment',
    adds: [1, 1],
    isMarked: true,
    text: "const r = f.shadowRoot.querySelector('.range'); r.value = Number(r.value) + 1; r.dispatchEvent(new Event('input', { bubbles: true, composed: true })); r.dispatchEvent(new Event('change', { bubbles: true }));",
  },
  { act: 'write', value: WRITTEN + 100, text: 'f.value = ' + (WRITTEN + 100) },
  { act: 'disabling', text: 'f.disabled = true' },
  {
    act: 'CSS zoom',
    text: "box.style.zoom = box.style.zoom ? '0.8' : '1.5'",
  },
  {
    act: "the page's zoom",
    isMissing: !isReal && 'Playwright gives WebKit no key for it',
    run: async () => {
      await send('focus');
      await press('3d');
    },
    after: async () => {
      const [from, to] = await page.evaluate(() => [ratio, devicePixelRatio]);
      await press('30');
      await wait(300);
      return from === to && "the engine doesn't take the keys";
    },
  },
  {
    act: 'hidden and shown',
    text: 'box.hidden = true; setTimeout(() => { box.hidden = false; }, 60)',
  },
];
const cdp =
  name === 'chromium' ? await page.context().newCDPSession(page) : undefined;

const tally = (list) =>
  Object.entries(Object.groupBy(list, String))
    .map(([k, v]) => k + (v.length > 1 ? ' x' + v.length : ''))
    .join('; ');

/** What is wrong with a run, by the plan's list. */
function judge(
  { value, text, off, log, target },
  { way, holds, isRest, isLimit },
  { adds, atRest, isWheel, isPress, value: given, text: script },
) {
  const wrong = [];
  if (Number(text) !== value || Math.abs(off) > 1)
    wrong.push('the middle has ' + text + ', ' + off + 'px off');
  const at = log.findIndex((entry) => entry.startsWith('ACT'));
  const met = Number(log[at].slice(4));
  const later = log
    .slice(at + 1)
    .filter((entry) => !entry.startsWith('PRESSED'));
  if (!adds && !isPress) {
    const due = given ?? met;
    if (value !== due) wrong.push('not ' + due);
    if (later.some((entry) => entry.startsWith('input')))
      wrong.push('an input that no user made');
  } else if (isPress) {
    if (target === null) wrong.push('no press');
    else if (value < target || value > target + way)
      wrong.push('not the pressed ' + target);
  } else {
    const [least, most] =
      isWheel && holds === 'rest' ? [0, 0] : isRest && atRest ? atRest : adds;
    if (value < met + least || value > met + way + most)
      wrong.push('not ' + (met + least) + ' to ' + (met + way + most));
  }
  let isOwed = false;
  for (const entry of log) {
    if (entry.startsWith('input')) isOwed = true;
    else if (entry.startsWith('change')) {
      if (!isOwed) wrong.push('a change without an input');
      isOwed = false;
      if (entry === log.at(-1) && entry !== 'change ' + value)
        wrong.push('the last change has another number');
    } else if (entry.startsWith('ACT') && given) isOwed = false;
  }
  const inputs = log
    .filter((entry) => entry.startsWith('input'))
    .map((entry) => Number(entry.slice(6)));
  if (isLimit && inputs.some((each, i) => i && each < inputs[i - 1]))
    wrong.push('an input goes back');
  if (isOwed && !(holds === 'act' && !later.length)) wrong.push('no change');
  return wrong;
}

/**
 * The state and the act as a known limit of `RD-225` has them, or none. After
 * a page's write, up to 2 numbers of the notch before it are added to the next
 * one, and 1 to a small step, except in WebKit. WebKit doesn't tell a CSS zoom,
 * so there the movement and the act go their way as without one.
 */
function readLimit(state, act) {
  if (name !== 'webkit')
    return (
      state.holds === 'act' &&
      act.isWheel && [{ ...state, way: act.act === 'notch' ? 2 : 1 }, act]
    );
  if (act.act === 'CSS zoom')
    // The rest of the notch or of the step is up to 2 numbers.
    return [state, { ...act, adds: [0, 2] }];
  return (
    state.holds === 'rest' &&
    act.isWheel && [{ ...state, way: 1, holds: undefined }, act]
  );
}

let marked = 0;
for (const state of STATES)
  for (const act of ACTS) {
    const title = state.state + ' x ' + act.act;
    if (!title.includes(only)) continue;
    if (act.isMissing) {
      console.log(title + ' | NOT GIVEN: ' + act.isMissing);
      continue;
    }
    const all = [];
    let missing;
    for (let i = 0; i < RUNS; i += 1) {
      await make();
      await point();
      await page.evaluate(() => f.focus());
      await wait(100);
      await state.enter();
      if (act.text) await mark(act.text);
      else {
        await mark();
        await act.run();
      }
      await wait(250);
      await rest();
      const result = await page.evaluate(() => {
        const b = s.getBoundingClientRect();
        const c = s.querySelector('.chosen');
        const r = c.getBoundingClientRect();
        return {
          value: f.value,
          text: c.dataset.text,
          off: Math.round(r.top + r.height / 2 - b.top - b.height / 2),
          log: [...log],
          target,
        };
      });
      missing = (await act.after?.()) || missing;
      all.push({ ...result, wrong: judge(result, state, act) });
    }
    if (missing) {
      console.log(title + ' | NOT GIVEN: ' + missing);
      continue;
    }
    const limit = readLimit(state, act);
    const isLimit =
      limit &&
      all.every(
        (run) =>
          !run.wrong.length ||
          !judge(run, { ...limit[0], isLimit: true }, limit[1]).length,
      );
    const wrong = isLimit ? [] : all.flatMap((r) => r.wrong);
    if (wrong.length) marked += 1;
    console.log(
      (wrong.length
        ? 'WRONG '
        : isLimit && all.some((r) => r.wrong.length)
          ? 'KNOWN LIMIT '
          : 'right ') +
        title +
        ' | value ' +
        tally(all.map((r) => r.value)) +
        ' | middle ' +
        tally(all.map((r) => r.text + (r.off ? ' (' + r.off + 'px)' : ''))) +
        ' | ' +
        tally(all.map((r) => r.log.join(', '))) +
        (wrong.length ? ' | ' + tally(wrong) : ''),
    );
  }
console.log('# marked: ' + marked);
await browser.close();
py?.kill();
process.exit(0);
