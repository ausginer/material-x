// The trials for the recheck's findings on the scroll field (#956), written into the built package on its way to the browser. It is
// the reviewer's `recheck-traces.ts` with other changes and more rows. "Plain" is a scroll container without the field's code.
//   Xvfb :95 -screen 0 1280x1000x24 &
//   TRIAL=hold,ratio,least DISPLAY=:95 node .plan/scroll-field-1/probes/recheck-repair.ts <chromium|firefox|webkit> [runs] [a part of the titles]
// @ts-nocheck
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { rolldown } from 'rolldown';

const [, , name, runs = '5', only = ''] = process.argv;
const RUNS = Number(runs);

/** Each is a text of the built script and what the trial has in its place. TRIAL=<names, by commas>, or none for the field as it is. */
const TRIALS = {
  // What the field puts in the middle by itself stays there while the browser goes on with an older scroll.
  hold: [
    [
      'let rest;',
      'let rest; let held = 0; const isHeld = () => performance.now() < held; const hold = () => { held = performance.now() + REST_MS; };',
    ],
    [
      'const present = () => {\n\t\tplace(index);',
      'const present = () => {\n\t\tplace(index); hold();',
    ],
    ['if (scroller.inert) {', 'if (scroller.inert || isHeld()) { hold();'],
    [
      'destination = next;\n\t\tnearest',
      'held = 0; destination = next;\n\t\tnearest',
    ],
    [
      'dropPrevented();\n\t\tstep = {',
      'held = 0; dropPrevented();\n\t\tstep = {',
    ],
    ['isTouched = true;', 'isTouched = true; held = 0;'],
  ],
  // As `hold`, and after a change of the zoom a wheel doesn't end it, because the browser adds the notch to
  // the older scroll, and a key puts its number in the middle at once.
  strict: [
    [
      'let rest;',
      'let rest; let held = 0; let isScaled = false; const isHeld = () => performance.now() < held; const hold = () => { held = performance.now() + REST_MS; };',
    ],
    [
      'const present = () => {\n\t\tplace(index);',
      'const present = () => {\n\t\tplace(index); hold(); isScaled = false;',
    ],
    [
      'present();\n\t\twait();\n\t\trequestAnimationFrame',
      'present(); isScaled = true;\n\t\twait();\n\t\trequestAnimationFrame',
    ],
    ['if (scroller.inert) {', 'if (scroller.inert || isHeld()) { hold();'],
    [
      'destination = next;\n\t\tnearest',
      'if (isScaled && isHeld()) { take(indexAt(next)); place(index); hold(); wait(); return; } held = 0; destination = next;\n\t\tnearest',
    ],
    [
      'dropPrevented();\n\t\tstep = {',
      'if (isScaled && isHeld()) return; held = 0; dropPrevented();\n\t\tstep = {',
    ],
    ['isTouched = true;', 'isTouched = true; held = 0;'],
  ],
  // The scroll container can't scroll for two frames, which could end the browser's scroll.
  kill: [
    [
      'const present = () => {\n\t\tplace(index);',
      'const present = () => {\n\t\tplace(index); scroller.style.overflowY = "hidden"; requestAnimationFrame(() => requestAnimationFrame(() => { scroller.style.overflowY = ""; }));',
    ],
  ],
  // Two parts of the repairs without a reading of their own.
  less: [
    ['requestAnimationFrame(() => {\n\t\t\tfollowZoom();\n\t\t});', ''],
    ['destination === null && !scroller.inert', 'destination === null'],
  ],
  // The page's zoom changes the pixels too, and only the ratio of the screen's pixels tells of it.
  ratio: [
    ['readZoom() === zoom', 'readZoom() * devicePixelRatio === zoom'],
    ['zoom = readZoom();', 'zoom = readZoom() * devicePixelRatio;'],
  ],
  // What a notch asks for is known only without a zoom and in pixels. Else it is the least that it can be, and the field
  // goes by the browser's place once it has stood still.
  least: [
    [
      'const delta = event.deltaY / readZoom();',
      'const { deltaY } = event; const isLeast = readZoom() !== 1 || event.deltaMode !== 0; const delta = event.deltaMode ? Math.sign(deltaY) * rowHeight() : deltaY / Math.max(1, readZoom());',
    ],
    ['delta,\n\t\t\tisOnOwnWay', 'delta, isLeast,\n\t\t\tisOnOwnWay'],
    [
      'isNotch(current) && !isLeap(current) &&',
      'isNotch(current) && !current.isLeast && !isLeap(current) &&',
    ],
  ],
};
const changes = (process.env.TRIAL ?? '')
  .split(',')
  .filter(Boolean)
  .flatMap((key) => TRIALS[key]);
const bundle = await rolldown({
  input: resolve('packages/material-x/scroll-field/scroll-field.js'),
  platform: 'browser',
  plugins: [
    {
      name: 'variant',
      transform(source, id) {
        if (!id.endsWith('useScrolling.js')) return null;
        let next = source;
        for (const [from, to] of changes) {
          if (!next.includes(from)) throw new Error('not found: ' + from);
          next = next.replace(from, () => to);
        }
        return next;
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
const LIST = { value: 40, max: 1000 };
const make = (attributes = LIST, css = '') =>
  page.evaluate(
    async ([attrs, style]) => {
      scrollTo(0, 0);
      set.disabled = false;
      box.style.cssText = 'padding:100px;' + style;
      const f = document.createElement('mx-scroll-field');
      for (const [k, v] of Object.entries(attrs)) f.setAttribute(k, v);
      box.replaceChildren(f);
      window.f = f;
      window.s = f.shadowRoot.querySelector('.scroller');
      window.log = [];
      window.frames_ = [];
      for (const t of ['input', 'change'])
        f.addEventListener(t, () => log.push(t + ' ' + f.value));
      await new Promise((r) => setTimeout(r, 200));
      const tick = () => {
        if (window.f !== f) return;
        frames_.push([performance.now(), s.scrollTop]);
        requestAnimationFrame(tick);
      };
      tick();
    },
    [attributes, css],
  );
const middle = () =>
  page.evaluate(() => {
    const b = s.getBoundingClientRect();
    const x = b.x + b.width / 2;
    const y = b.y + b.height / 2;
    return {
      page: [x, y],
      height: b.height,
      screen: [
        (window.mozInnerScreenX ?? screenX + (outerWidth - innerWidth) / 2) + x,
        (window.mozInnerScreenY ?? screenY + outerHeight - innerHeight) + y,
      ],
    };
  });
const point = async (at) => {
  at ??= await middle();
  if (isReal) await send('move ' + at.screen.map(Math.round).join(' '));
  else await page.mouse.move(...at.page);
  await wait(150);
};
const notch = async (direction = 1) => {
  if (isReal) await send('button ' + (direction > 0 ? 5 : 4));
  else await page.mouse.wheel(0, 120 * direction);
};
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
const read = () =>
  page.evaluate(() => {
    const b = s.getBoundingClientRect();
    const c = s.querySelector('.chosen');
    const r = c.getBoundingClientRect();
    const moves = frames_.filter(([, y], i) => i && y !== frames_[i - 1][1]);
    let pause = 0;
    let back = 0;
    for (let i = 1; i < moves.length; i += 1)
      pause = Math.max(pause, moves[i][0] - moves[i - 1][0]);
    for (let i = 1; i < frames_.length; i += 1)
      back = Math.max(back, frames_[i - 1][1] - frames_[i][1]);
    const off = Math.round(r.top + r.height / 2 - b.top - b.height / 2);
    return {
      value: f.value,
      isWrong: f.value !== Number(c.dataset.text) || Math.abs(off) > 1,
      off,
      pause: Math.round(pause),
      back: Math.round(back),
      log: [...log],
    };
  });
const tally = (list) =>
  Object.entries(Object.groupBy(list, String))
    .map(([k, v]) => k + (v.length > 1 ? ' x' + v.length : ''))
    .join(', ');
async function row(
  title,
  act,
  { attributes = LIST, css = '', times = RUNS } = {},
) {
  if (!title.includes(only)) return;
  const all = [];
  for (let i = 0; i < times; i += 1) {
    await make(attributes, css);
    await point();
    await act();
    await rest();
    all.push(await read());
  }
  console.log(
    `${title} | ${times} runs | values ${tally(all.map((r) => r.value))} | not in the middle ${all.filter((r) => r.isWrong).length}${all.some((r) => r.isWrong) ? ' (off ' + tally(all.map((r) => r.off)) + ')' : ''} | longest pause ${Math.max(...all.map((r) => r.pause))}ms, over 100ms in ${all.filter((r) => r.pause > 100).length} | back up to ${Math.max(...all.map((r) => r.back))}px | events ${tally(all.map((r) => (r.log.length > 6 ? r.log.length + ' ending ' + r.log.at(-1) : r.log.join(', ') || 'none')))}`,
  );
}

const trace = async (
  title,
  css,
  act,
  { attributes = LIST, plain = false, setup, after = 0 } = {},
) => {
  if (!title.includes(only)) return;
  const out = [];
  for (let i = 0; i < RUNS; i += 1) {
    await make(attributes, css);
    if (plain)
      await page.evaluate((v) => {
        const p = document.createElement('div');
        p.style.cssText =
          'height:120px;width:100px;font-size:16px;overflow:hidden scroll';
        p.innerHTML = '<div style="height:600000px"></div>';
        box.replaceChildren(p);
        p.scrollTop = v * 52;
        window.s = p;
      }, attributes.value);
    if (setup) await page.evaluate(setup);
    await point();
    await page.evaluate(() => {
      frames_.length = 0;
      window.t0 = performance.now();
    });
    await act();
    await wait(after);
    await rest();
    out.push(
      await page.evaluate((isPlain) => {
        const rows = [];
        let last;
        for (const [t, y] of isPlain ? [] : frames_) {
          const r = (y / 52).toFixed(2);
          if (r !== last) rows.push(Math.round(t - t0) + ':' + r);
          last = r;
        }
        return {
          end: (s.scrollTop / 52).toFixed(2),
          value: isPlain ? null : f.value,
          log: isPlain ? '' : log.join(', '),
          rows: rows
            .filter(
              (_, k, a) =>
                k % Math.ceil(a.length / 40) === 0 || k === a.length - 1,
            )
            .join(' '),
          back: isPlain
            ? 0
            : Math.round(
                Math.max(
                  0,
                  ...frames_.map(([, y], k) => (k ? frames_[k - 1][1] - y : 0)),
                ),
              ),
        };
      }, plain),
    );
  }
  console.log(
    '# ' +
      title +
      (plain ? ' | plain' : ' | field') +
      '\n  ends ' +
      tally(
        out.map((o) =>
          plain ? 'at row ' + o.end : o.value + ' at row ' + o.end,
        ),
      ) +
      (plain
        ? ''
        : ' | back up to ' +
          Math.max(...out.map((o) => o.back)) +
          'px\n  events ' +
          tally(out.map((o) => o.log)) +
          (process.env.TRACE
            ? '\n  ' + out.toSorted((a, b) => b.back - a.back)[0].rows
            : '')),
  );
};
const zoomTo = (z) =>
  page.evaluate((v) => {
    box.style.zoom = v;
  }, z);
const LONG = { value: 5000, max: 10000 };
for (const plain of [true, false]) {
  for (const gap of [300, 340, 380, 420, 460, 500])
    await trace(
      'two: zoom 0.5, 2 notches ' + gap + 'ms apart',
      'zoom:0.5',
      async () => {
        await notch();
        await wait(gap);
        await notch();
      },
      { plain },
    );
  for (const gap of [300, 700, 1200, 1700, 2500])
    await trace(
      'kept: the page prevents the second of 2 notches, ' + gap + 'ms apart',
      '',
      async () => {
        await notch();
        await wait(gap);
        await notch();
      },
      {
        plain,
        setup: () => {
          let n = 0;
          (f.isConnected ? f : s).addEventListener(
            'wheel',
            (e) => {
              n += 1;
              if (n === 2) {
                e.preventDefault();
                log.push(
                  'PREVENTED ' + e.cancelable + ' ' + e.defaultPrevented,
                );
              }
            },
            { passive: false },
          );
          return new Promise((r) => setTimeout(r, 150));
        },
      },
    );
  for (const ms of [30, 60, 120, 200])
    for (const z of [0.8, 1.5])
      await trace(
        'during: the zoom becomes ' + z + ' ' + ms + 'ms after a notch',
        '',
        async () => {
          await notch();
          await wait(ms);
          await zoomTo(z);
        },
        { plain, attributes: LONG, after: 400 },
      );
}
for (const ms of [20, 60, 120])
  await trace(
    'during: the zoom becomes 1.5 ' + ms + 'ms after ArrowDown',
    '',
    async () => {
      await page.evaluate(() => f.focus());
      await page.keyboard.press('ArrowDown');
      await wait(ms);
      await zoomTo(1.5);
    },
    { attributes: LONG, after: 400 },
  );
await trace(
  'during: a transition to 1.5 of 400ms from 60ms after a notch',
  'zoom:1;transition:zoom 400ms',
  async () => {
    await notch();
    await wait(60);
    await zoomTo(1.5);
  },
  { attributes: LONG, after: 800 },
);
await trace(
  'during: the page writes the zoom in the first input of a notch',
  '',
  () => notch(),
  {
    attributes: LONG,
    after: 400,
    setup: () => {
      f.addEventListener(
        'input',
        () => {
          box.style.zoom = 1.5;
        },
        { once: true },
      );
    },
  },
);
for (const ms of [30, 60, 120])
  await trace(
    'write: 500 at ' + ms + 'ms after a notch, no zoom',
    '',
    async () => {
      await notch();
      await wait(ms);
      await page.evaluate(() => {
        f.value = 500;
      });
    },
    { after: 400 },
  );
for (const css of ['zoom:0.5', ''])
  await trace(
    'three: ' + (css || 'no zoom') + ', 3 notches 440ms apart',
    css,
    async () => {
      for (let k = 0; k < 3; k += 1) {
        await notch();
        await wait(440);
      }
    },
  );
if (isReal && 'page zoom'.includes(only.split(':')[0]))
  for (const plain of [true, false])
    for (const ms of [null, 60, 120, 400]) {
      const press = async (key) => {
        await send('key ffe3 1');
        await send('key ' + key + ' 1');
        await send('key ' + key + ' 0');
        await send('key ffe3 0');
      };
      const before = await page.evaluate(() => devicePixelRatio);
      let during = 0;
      const title = only;
      await trace(
        (title || 'page zoom') +
          ': by Control and =, ' +
          (ms === null ? 'at rest' : ms + 'ms after a notch'),
        '',
        async () => {
          await send('focus');
          if (ms !== null) {
            await notch();
            await wait(ms);
          }
          await press('3d');
          await wait(700);
          during = await page.evaluate(() => devicePixelRatio);
          // Back to 100% after the reading's rest.
        },
        { attributes: LONG, plain, after: 300 },
      );
      console.log('  devicePixelRatio ' + before + ' to ' + during);
      await press('30');
      await wait(500);
    }
for (const [list, attributes] of [
  ['0 to 10000', LONG],
  ['loop', { value: 40, max: 59, loop: '' }],
]) {
  for (const z of [1.01, 0.6, 1.5])
    await trace(
      'rest: the zoom becomes ' + z + ', ' + list,
      '',
      () => zoomTo(z),
      { attributes, after: 300 },
    );
  await trace(
    'rest: a transition of 400ms to 1.5, ' + list,
    'zoom:1;transition:zoom 400ms',
    () => zoomTo(1.5),
    { attributes, after: 700 },
  );
  await trace(
    'rest: a transition of 3s to 1.1, ' + list,
    'zoom:1;transition:zoom 3s linear',
    () => zoomTo(1.1),
    { attributes, after: 3300 },
  );
  await trace(
    'rest: a zoom of 1.5 and ArrowDown in one task, ' + list,
    '',
    () =>
      page.evaluate(() => {
        const r = f.shadowRoot.querySelector('.range');
        r.focus();
        box.style.zoom = 1.5;
        r.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'ArrowDown',
            bubbles: true,
            cancelable: true,
            composed: true,
          }),
        );
      }),
    { attributes, after: 400 },
  );
}
const lock = () => {
  f.addEventListener(
    'input',
    () => {
      log.push('LOCK');
      f.disabled = true;
      window.held = s.scrollTop;
      window.away = 0;
      const t = performance.now();
      const tick = () => {
        away = Math.max(away, Math.abs(s.scrollTop - held));
        if (performance.now() - t < 900) requestAnimationFrame(tick);
      };
      tick();
    },
    { once: true },
  );
};
for (const [title, act] of [
  ['one notch', () => notch()],
  [
    '3 notches 40ms apart',
    async () => {
      for (let k = 0; k < 3; k += 1) {
        await notch();
        await wait(40);
      }
    },
  ],
  [
    'ArrowDown',
    async () => {
      await page.evaluate(() => f.focus());
      await page.keyboard.press('ArrowDown');
    },
  ],
]) {
  await trace('lock: ' + title, '', act, { setup: lock, after: 900 });
  if (('lock: ' + title).includes(only))
    console.log(
      '  the last run was ' +
        (await page.evaluate(() => Math.round(away))) +
        'px from its number at most',
    );
}
if (name === 'chromium' && 'lock: finger'.includes(only)) {
  const cdp = await page.context().newCDPSession(page);
  await make(LIST);
  await page.evaluate(lock);
  const {
    page: [x, y],
  } = await middle();
  const touch = (type, dy) =>
    cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x, y: y - dy }],
    });
  await touch('touchStart', 0);
  for (let k = 1; k <= 10; k += 1) {
    await touch('touchMove', k * 15);
    await wait(16);
  }
  await wait(600);
  const held = await page.evaluate(
    () =>
      log.join(', ') + ', at most ' + Math.round(away) + 'px from its number',
  );
  await touch('touchEnd', 0);
  await wait(600);
  console.log(
    '# lock: a finger that stays for 600ms | before its release: ' +
      held +
      ' | in the end: ' +
      (await page.evaluate(() => log.join(', '))) +
      ', ' +
      JSON.stringify((await read()).off),
  );
}
await trace(
  'lines: deltaMode read first in a capture listener, one notch',
  '',
  () => notch(),
  {
    setup: () => {
      window.addEventListener(
        'wheel',
        (e) => {
          void e.deltaMode;
          log.push('deltaY ' + e.deltaY + ' mode ' + e.deltaMode);
        },
        { capture: true, passive: true, once: true },
      );
    },
  },
);
for (const gap of [60, 100, 250])
  await trace(
    'each: the page writes another zoom in each input, 4 notches ' +
      gap +
      'ms apart',
    '',
    async () => {
      for (let k = 0; k < 4; k += 1) {
        await notch();
        await wait(gap);
      }
    },
    {
      attributes: LONG,
      after: 400,
      setup: () => {
        f.addEventListener('input', () => {
          box.style.zoom = 1 + (f.value % 5) / 10;
        });
      },
    },
  );
for (const gap of [60, 100, 250])
  await trace(
    'correct: the page writes the next even number in each input, 4 notches ' +
      gap +
      'ms apart',
    '',
    async () => {
      for (let k = 0; k < 4; k += 1) {
        await notch();
        await wait(gap);
      }
    },
    {
      after: 400,
      setup: () => {
        f.addEventListener('input', () => {
          f.value = Math.ceil(f.value / 2) * 2;
        });
      },
    },
  );
for (const ms of [20, 80])
  await trace(
    'key: the zoom becomes 1.5 60ms after a notch, and ArrowDown ' +
      ms +
      'ms later',
    '',
    async () => {
      await page.evaluate(() => f.focus());
      await notch();
      await wait(60);
      await zoomTo(1.5);
      await wait(ms);
      await page.keyboard.press('ArrowDown');
    },
    { attributes: LONG, after: 400 },
  );
if (isReal && 'wheel zoom'.includes(only.split(':')[0]))
  for (const plain of [true, false])
    for (const ms of [null, 60, 120]) {
      let during = 0;
      await trace(
        'wheel zoom: by Control and the wheel, ' +
          (ms === null ? 'at rest' : ms + 'ms after a notch'),
        '',
        async () => {
          if (ms !== null) {
            await notch();
            await wait(ms);
          }
          await send('key ffe3 1');
          await send('button 4');
          await wait(700);
          await send('key ffe3 0');
          during = await page.evaluate(() => devicePixelRatio);
        },
        { attributes: LONG, plain, after: 300 },
      );
      console.log('  devicePixelRatio at the end ' + during);
      await send('key ffe3 1');
      for (let k = 0; k < RUNS; k += 1) {
        await send('button 5');
        await wait(300);
      }
      await send('key ffe3 0');
      await wait(300);
    }
await browser.close();
py?.kill();
process.exit(0);
