// The feature proof of #1354 (#1291, #1271). It reads the built package, so build material-x first.
//   Xvfb :98 -screen 0 1280x1000x24 &
//   DISPLAY=:98 node .plan/reviews/scroll-field-moves-1/probes/feature-proof.ts <chromium|firefox|webkit> <part> [runs] [variant]
// Parts: after-rest, at-change, loop, far, far-trace, far-plain, fieldset, drag, rest, once, each, start, glide, height, trace, back. Variants: head; before, with useScrolling.ts of 8259bc0b1;
// rested, in which the place where the last movement ended moves with the first number; noend, in which the field
// takes no `scrollend` for the browser's within 30ms of its own move to the new places. The two are diagnostic, and no code to copy.
// @ts-nocheck
import { execFileSync, spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { rolldown } from 'rolldown';

const [, , name, part, runs = '5', variant = 'head'] = process.argv;
const RUNS = Number(runs);
const ROW = 52;
const old = execFileSync(
  'git',
  [
    'show',
    '8259bc0b1:packages/material-x/src/scroll-field/hooks/useScrolling.ts',
  ],
  { encoding: 'utf8' },
)
  .replace("'../rows.ts'", "'../rows.js'")
  .replaceAll('--_places', '@P@')
  .replaceAll('--_middle', '@M@');
const bundle = await rolldown({
  input: resolve('packages/material-x/scroll-field/scroll-field.js'),
  platform: 'browser',
  plugins: [
    {
      name: 'variant',
      async transform(code, id) {
        if (!id.endsWith('/hooks/useScrolling.js')) return;
        const names = [...code.matchAll(/setProperty\("(--[^"]+)"/g)].map(
          (m) => m[1],
        );
        if (variant === 'before')
          return {
            code: old.replaceAll('@P@', names[0]).replaceAll('@M@', names[1]),
            moduleType: 'ts',
          };
        if (variant === 'noend') {
          const out = code
            .replace(
              /top \+= way;/,
              'top += way; window.shifted = performance.now();',
            )
            .replace(
              'addEventListener("scrollend", () => {',
              'addEventListener("scrollend", () => { if (performance.now() - (window.shifted ?? -99) < 30) return;',
            );
          if (out.split('window.shifted').length !== 3)
            throw new Error('not applied');
          return out;
        }
        if (variant === 'rested') {
          const out = code.replace(
            /top \+= way;/,
            'top += way; rested += shift;',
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
const PY = [
  'import ctypes, sys',
  "X = ctypes.CDLL('libX11.so.6'); T = ctypes.CDLL('libXtst.so.6')",
  'X.XOpenDisplay.restype = ctypes.c_void_p',
  'd = ctypes.c_void_p(X.XOpenDisplay(None))',
  "print('ready', flush=True)",
  'for line in sys.stdin:',
  '    a = line.split()',
  "    if a[0] == 'move': T.XTestFakeMotionEvent(d, -1, int(a[1]), int(a[2]), 0)",
  "    if a[0] == 'button': T.XTestFakeButtonEvent(d, int(a[1]), 1, 0); T.XTestFakeButtonEvent(d, int(a[1]), 0, 0)",
  '    X.XSync(d, 0)',
  "    print('ok', flush=True)",
].join('\n');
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
  '# ' +
    name +
    ' ' +
    browser.version() +
    (isReal ? ', a real wheel' : '') +
    ', ' +
    variant +
    ', ' +
    part,
);
const wait = (ms) => page.waitForTimeout(ms);
const cdp = name === 'chromium' && (await page.context().newCDPSession(page));

const make = (attributes, act = '', inFieldset = false) =>
  page.evaluate(
    async ([all, text, isIn]) => {
      const f = document.createElement('mx-scroll-field');
      for (const [key, value] of Object.entries(all))
        f.setAttribute(key, value);
      const set = document.createElement('fieldset');
      set.style.cssText = 'border:0;margin:0;padding:0';
      if (isIn) {
        set.append(f);
        box.replaceChildren(set);
      } else box.replaceChildren(f);
      window.f = f;
      window.set = set;
      window.s = f.shadowRoot.querySelector('.scroller');
      window.log = [];
      const run = new Function('f', 'n', 'set', text);
      let n = 0;
      f.addEventListener('input', () => {
        log.push('input ' + f.value);
        run(f, (n += 1), set);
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
    [attributes, act, inFieldset],
  );
const hover = async (at) => {
  if (isReal) await send('move ' + Math.round(at.sx) + ' ' + Math.round(at.sy));
  else await page.mouse.move(at.x, at.y);
  await wait(60);
};
const notch = (sign = 1) =>
  isReal
    ? send('button ' + (sign > 0 ? 5 : 4))
    : page.mouse.wheel(0, 120 * sign);
const still = async (what = 's') => {
  let top;
  for (let count = 0; count < 6;) {
    await wait(100);
    const next = await page.evaluate((w) => window[w].scrollTop, what);
    count = next === top ? count + 1 : 0;
    top = next;
  }
};
const read = () =>
  page.evaluate(() => {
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
    const values = log
      .filter((e) => e.startsWith('input'))
      .map((e) => Number(e.slice(6)));
    const back = values.flatMap((v, i) =>
      i && v < values[i - 1] ? [values[i - 1] + ' to ' + v] : [],
    );
    return (
      f.value +
      (near[1] === String(f.value) && near[0] < 1
        ? ''
        : ' DRAWN ' + near[1] + ' off ' + near[0].toFixed(1)) +
      ', ' +
      (log.filter((e) => e.startsWith('change')).join(' + ') || 'no change') +
      (back.length ? ', back ' + back : '')
    );
  });
const print = (title, all) =>
  console.log(
    title +
      Object.entries(Object.groupBy(all, String))
        .map(([k, v]) => '\n    x' + v.length + ' ' + k)
        .join(''),
  );
let at;
const touch = (type, y = at.y) => {
  at.y = y;
  return cdp.send('Input.dispatchTouchEvent', {
    type,
    touchPoints: type === 'touchEnd' ? [] : [{ x: at.x, y }],
  });
};
const go = async (way) => {
  for (let left = Math.abs(way); left > 0; left -= 4) {
    await touch('touchMove', at.y - Math.sign(way) * Math.min(4, left));
    await wait(16);
  }
};
const fling = async ({ x, y }) => {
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
};
const note = (text) =>
  page.evaluate(
    (n) => log.push(n + ' at ' + (s.scrollTop / 52).toFixed(2)),
    text,
  );

if (part === 'after-rest') {
  // The field rests on 40 and the page changes the first number. A notch comes some time after it.
  for (const sign of [1, -1])
    for (const min of [5, 4, 3, 6, 7])
      for (const gap of [20, 60, 120]) {
        const all = [];
        for (let i = 0; i < RUNS; i += 1) {
          at = await make({ value: '40', max: '1000', min: '5' });
          await hover(at);
          await page.evaluate((m) => {
            f.min = m;
          }, min);
          await wait(gap);
          await notch(sign);
          await still();
          all.push(await read());
        }
        print(
          'a notch ' +
            (sign > 0 ? 'down' : 'up') +
            ' ' +
            gap +
            'ms after min 5 became ' +
            min,
          all,
        );
      }
}
if (part === 'at-change') {
  // The page changes the first number in `change`, and the user's next notch comes some time after it.
  for (const min of [5, 4, 3])
    for (const gap of [20, 60, 120]) {
      const all = [];
      for (let i = 0; i < RUNS; i += 1) {
        at = await make({ value: '40', max: '1000', min: '5' });
        await hover(at);
        await page.evaluate((m) => {
          window.changed = new Promise((r) =>
            f.addEventListener(
              'change',
              () => {
                f.min = m;
                r();
              },
              { once: true },
            ),
          );
        }, min);
        await notch();
        await page.evaluate(() => changed);
        await wait(gap);
        await notch();
        await still();
        all.push(await read());
      }
      print(
        'a notch, min ' +
          min +
          ' for 5 in its change, and a notch ' +
          gap +
          'ms after that',
        all,
      );
    }
}
if (part === 'loop') {
  // Notches while the list begins and ends to repeat. FAR marks a value that is more than 20 from the start.
  for (const [title, act] of Object.entries({
    'set and removed in each input': 'f.loop = n % 2 === 1;',
    'set at the 2nd input': 'if (n === 2) f.loop = true;',
    'removed at the 2nd input': 'if (n === 2) f.loop = false;',
  })) {
    const all = [];
    for (let i = 0; i < RUNS; i += 1) {
      at = await make(
        {
          value: '40',
          max: '1000',
          ...(title.startsWith('removed') ? { loop: '' } : {}),
        },
        act,
      );
      await hover(at);
      for (let k = 0; k < 5; k += 1) {
        await notch();
        await wait(120);
      }
      await still();
      const far = await page.evaluate(() =>
        log
          .filter((e) => Math.abs(Number(e.split(' ')[1]) - 40) > 20)
          .slice(0, 6)
          .join(' '),
      );
      all.push((await read()) + (far && ' FAR ' + far));
    }
    print('5 notches, 120ms apart, loop ' + title, all);
  }
}
if (part === 'far') {
  // Notches while the list gets 1000 more numbers at its start.
  for (const [title, act] of Object.entries({
    '-1000 and 0 in turn, in each input': 'f.min = n % 2 ? -1000 : 0;',
    '-1000, at the 2nd input': 'if (n === 2) f.min = -1000;',
    '100 less in each input': 'f.min = -100 * n;',
  })) {
    const all = [];
    for (let i = 0; i < RUNS; i += 1) {
      at = await make({ value: '40', max: '1000' }, act);
      await hover(at);
      for (let k = 0; k < 5; k += 1) {
        await notch();
        await wait(120);
      }
      await still();
      const far = await page.evaluate(() =>
        log
          .filter((e) => Math.abs(Number(e.split(' ')[1]) - 40) > 20)
          .slice(0, 6)
          .join(' '),
      );
      all.push((await read()) + (far && ' FAR ' + far));
    }
    print('5 notches, 120ms apart, min ' + title, all);
  }
}
if (part === 'far-trace') {
  // The first series of `far` whose value goes back by more than 3: what the browser and the field did in it.
  for (let i = 0; i < RUNS; i += 1) {
    at = await make(
      { value: '40', max: '1000' },
      'if (n === 2) f.min = -1000;',
    );
    await hover(at);
    await page.evaluate(() => {
      const start = performance.now();
      const add = (text) =>
        log.push(
          Math.round(performance.now() - start) +
            ' ' +
            text +
            ' at place ' +
            (s.scrollTop / 52).toFixed(2),
        );
      const scrollTo = s.scrollTo.bind(s);
      s.scrollTo = (options) => {
        add(
          'FIELD ' +
            options.behavior +
            ' to ' +
            (options.top / 52).toFixed(2) +
            ' from',
        );
        scrollTo(options);
      };
      for (const type of ['scroll', 'scrollend', 'wheel'])
        s.addEventListener(type, () => add(type), {
          capture: true,
          passive: true,
        });
    });
    for (let k = 0; k < 5; k += 1) {
      await notch();
      await wait(120);
    }
    await still();
    const lines = await page.evaluate(() => log);
    const values = lines
      .filter((e) => e.startsWith('input'))
      .map((e) => Number(e.slice(6)));
    if (values.some((v, k) => k && v < values[k - 1] - 3)) {
      console.log('series ' + (i + 1) + '\n    ' + lines.join('\n    '));
      break;
    }
    if (i === RUNS - 1) console.log('none in ' + RUNS);
  }
}
if (part === 'far-plain') {
  // A plain scroll container that its page moves by 9960 rows and back at each row. FAR has the positions, less what the page moved, that are more than 20 rows from the start.
  const all = [];
  for (let i = 0; i < RUNS; i += 1) {
    at = await page.evaluate(async () => {
      box.innerHTML =
        '<div id="p" style="width:80px;height:120px;overflow:hidden scroll;overscroll-behavior:contain"><div style="height:1040000px"></div></div>';
      const p = document.getElementById('p');
      window.p = p;
      p.scrollTop = 40 * 52;
      window.moved = 0;
      window.far = [];
      let last = 40;
      let n = 0;
      await new Promise((r) => setTimeout(r, 200));
      p.addEventListener('scroll', () => {
        const row = Math.round((p.scrollTop - moved) / 52);
        if (Math.abs(row - 40) > 20) far.push(row);
        if (row !== last) {
          last = row;
          n += 1;
          const by = n % 2 ? 9960 : -9960;
          moved += by * 52;
          p.scrollTo({ top: p.scrollTop + by * 52, behavior: 'instant' });
        }
      });
      const b = p.getBoundingClientRect();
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
    });
    await hover(at);
    for (let k = 0; k < 5; k += 1) {
      await notch();
      await wait(120);
    }
    await still('p');
    all.push(
      await page.evaluate(
        () =>
          ((p.scrollTop - moved) / 52 - 40).toFixed(1) +
          ' rows' +
          (far.length ? ' FAR ' + far.slice(0, 6).join(' ') : ''),
      ),
    );
  }
  print(
    'a plain scroll container, 5 notches 120ms apart, moved by 9960 rows and back at each row',
    all,
  );
}
if (part === 'fieldset') {
  const cases = {
    'the page does nothing': ['', true],
    'the fieldset is disabled for 50ms at 42': [
      'if (f.value === 42 && !window.done) { window.done = true; set.disabled = true; setTimeout(() => { set.disabled = false; }, 50); }',
      true,
    ],
    'the fieldset and the field are disabled at 42, and enabled after 50 and 100ms':
      [
        'if (f.value === 42 && !window.done) { window.done = true; set.disabled = true; f.disabled = true; setTimeout(() => { set.disabled = false; }, 50); setTimeout(() => { f.disabled = false; }, 100); }',
        true,
      ],
    'the fieldset is disabled for 50ms at 42, and the finger rests at once': [
      'if (f.value === 42 && !window.done) { window.done = true; set.disabled = true; setTimeout(() => { set.disabled = false; }, 50); }',
      false,
    ],
    'the fieldset is disabled at 42 and stays so': [
      'if (f.value === 42) set.disabled = true;',
      true,
    ],
    'the fieldset is disabled at 42 for 600ms': [
      'if (f.value === 42 && !window.done) { window.done = true; set.disabled = true; setTimeout(() => { set.disabled = false; }, 600); }',
      true,
    ],
  };
  for (const [title, [act, isGoingOn]] of Object.entries(cases)) {
    const all = [];
    for (let i = 0; i < RUNS; i += 1) {
      await page.evaluate(() => {
        window.done = false;
      });
      at = await make({ value: '40', max: '1000' }, act, true);
      await touch('touchStart');
      await go(1.9 * ROW);
      for (const way of isGoingOn ? [1.8 * ROW, 1.4 * ROW] : [0]) {
        await go(way);
        await note('RESTS');
        await wait(500);
        await note('RESTED');
      }
      await touch('touchEnd');
      await page.evaluate(() => log.push('LIFTED'));
      await wait(900);
      await note('END');
      all.push(await page.evaluate(() => log.join(', ')));
    }
    print(title, all);
  }
}
const CHANGES = {
  'no act': '',
  'another max': 'f.max = f.value + 50 + n;',
  'another min': 'f.min = n % 2 ? 7 : 0;',
  'loop, set and removed': 'f.loop = n % 2 === 1;',
  'another max, and the value one farther':
    'f.max = f.value + 50 + n; f.value += 1;',
};
if (part === 'drag') {
  // Each input changes the list. The finger goes 5 rows.
  for (const [title, act] of Object.entries(CHANGES)) {
    const all = [];
    for (let i = 0; i < RUNS; i += 1) {
      at = await make({ value: '40', max: '1000' }, act);
      await touch('touchStart');
      await go(5 * ROW);
      await wait(100);
      await touch('touchEnd');
      await still();
      all.push(await read());
    }
    print('a finger drags by 5 rows: ' + title, all);
  }
}
if (part === 'rest') {
  // The page changes the list while the finger rests between two numbers.
  for (const [title, act] of Object.entries({
    'max 900': 'f.max = 900',
    'min 7': 'f.min = 7',
    loop: 'f.loop = true',
  })) {
    const all = [];
    for (let i = 0; i < RUNS; i += 1) {
      at = await make({ value: '40', max: '1000' });
      await touch('touchStart');
      await go(2.7 * ROW);
      const part = () =>
        page.evaluate(() => ((s.scrollTop / 52) % 1).toFixed(2));
      const before = await part();
      await page.evaluate(act);
      await wait(500);
      const after = await part();
      await go(1 * ROW);
      await touch('touchEnd');
      await still();
      all.push(
        'in the row ' + before + ' then ' + after + ', ' + (await read()),
      );
    }
    print('a finger rests, and the page sets ' + title, all);
  }
}
if (part === 'once') {
  // One change of the list, at the second input of the movement.
  const once = {
    'no act': '',
    'max once': 'if (n === 2) f.max = 900;',
    'min once, 7 for 0': 'if (n === 2) f.min = 7;',
    'loop once': 'if (n === 2) f.loop = true;',
  };
  const users = {
    '1 notch': async () => {
      await notch();
    },
    '5 notches, 120ms apart': async () => {
      for (let i = 0; i < 5; i += 1) {
        await notch();
        await wait(120);
      }
    },
    ...(cdp && { 'a fling': () => fling(at) }),
  };
  for (const [user, does] of Object.entries(users))
    for (const [title, act] of Object.entries(once)) {
      const all = [];
      for (let i = 0; i < RUNS; i += 1) {
        at = await make({ value: '40', max: '1000' }, act);
        await hover(at);
        await does();
        await still();
        all.push(await read());
      }
      print(user + ': ' + title, all);
    }
}
if (part === 'each') {
  const users = {
    '1 notch': async () => {
      await notch();
    },
    '3 quick notches': async () => {
      for (let i = 0; i < 3; i += 1) {
        await notch();
        await wait(20);
      }
    },
    '5 notches, 120ms apart': async () => {
      for (let i = 0; i < 5; i += 1) {
        await notch();
        await wait(120);
      }
    },
    ...(cdp && { 'a fling': () => fling(at) }),
  };
  for (const [user, does] of Object.entries(users))
    for (const title of ['no act', 'another min', 'loop, set and removed']) {
      const all = [];
      for (let i = 0; i < RUNS; i += 1) {
        at = await make({ value: '40', max: '1000' }, CHANGES[title]);
        await hover(at);
        await does();
        await still();
        all.push(await read());
      }
      print(user + ': ' + title, all);
    }
}
if (part === 'start') {
  // A page that makes its list longer at its start, once, when the user comes near it. The fling goes towards the start.
  for (const [title, min, act] of [
    ['the list begins at 0', '0', ''],
    ...[37, 35, 33, 32].map((v) => [
      'the list begins at 20, and at 0 from ' + v + ' on',
      '20',
      'if (f.value === ' + v + ') f.min = 0;',
    ]),
  ]) {
    const all = [];
    for (let i = 0; i < RUNS; i += 1) {
      at = await make({ value: '40', max: '1000', min }, act);
      const start = Date.now();
      for (let k = 0; k <= 8; k += 1) {
        await wait(Math.max(0, start + k * 8 - Date.now()));
        await cdp.send('Input.dispatchTouchEvent', {
          type: k ? 'touchMove' : 'touchStart',
          touchPoints: [{ x: at.x, y: at.y + k * 12 }],
          timestamp: (start + k * 8) / 1000,
        });
      }
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: [],
        timestamp: (start + 64) / 1000,
      });
      await still();
      all.push(
        await page.evaluate(
          () =>
            f.value +
            ', ' +
            (log.filter((e) => e.startsWith('change')).join(' + ') ||
              'no change'),
        ),
      );
    }
    print('a fling towards the start: ' + title, all);
  }
}
if (part === 'height') {
  // A plain scroll container whose content gets another height at each row, below what is seen.
  for (const [title, isChanged] of [
    ['the same height', false],
    ['another height at each row', true],
  ]) {
    const all = [];
    for (let i = 0; i < RUNS; i += 1) {
      at = await page.evaluate(async (changes) => {
        box.innerHTML =
          '<div id="p" style="width:80px;height:120px;overflow:hidden scroll;overscroll-behavior:contain"><div style="height:52000px"></div></div>';
        const p = document.getElementById('p');
        window.p = p;
        p.scrollTop = 40 * 52;
        let last = 40;
        await new Promise((r) => setTimeout(r, 200));
        p.addEventListener('scroll', () => {
          const row = Math.round(p.scrollTop / 52);
          if (row !== last) {
            last = row;
            if (changes) p.firstChild.style.height = (row + 50) * 52 + 'px';
          }
        });
        const b = p.getBoundingClientRect();
        return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
      }, isChanged);
      await hover(at);
      for (let k = 0; k < 5; k += 1) {
        await notch();
        await wait(120);
      }
      await still('p');
      all.push(
        await page.evaluate(() => (p.scrollTop / 52 - 40).toFixed(1) + ' rows'),
      );
    }
    print('a plain scroll container, 5 notches 120ms apart: ' + title, all);
  }
}
if (part === 'glide') {
  // A plain scroll container whose page moves the scroll position by some rows, and adds them up. How far does the browser go?
  const plain = (act) =>
    page.evaluate(async (text) => {
      box.innerHTML =
        '<div id="p" style="width:80px;height:120px;overflow:hidden scroll;overscroll-behavior:contain"><div style="height:104000px"></div></div>';
      const p = document.getElementById('p');
      window.p = p;
      p.scrollTop = 40 * 52;
      window.moved = 0;
      let last = 40;
      let n = 0;
      await new Promise((r) => setTimeout(r, 200));
      const run = new Function('n', text);
      p.addEventListener('scroll', () => {
        const row = Math.round((p.scrollTop - moved) / 52);
        if (row !== last) {
          last = row;
          n += 1;
          const by = run(n);
          if (by) {
            moved += by * 52;
            p.scrollTo({ top: p.scrollTop + by * 52, behavior: 'instant' });
          }
        }
      });
      const b = p.getBoundingClientRect();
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
    }, act);
  const users = {
    '1 notch': async () => {
      await notch();
    },
    '3 quick notches': async () => {
      for (let i = 0; i < 3; i += 1) {
        await notch();
        await wait(20);
      }
    },
    ...(cdp && { 'a fling': () => fling(at) }),
  };
  for (const [user, does] of Object.entries(users))
    for (const [title, act] of Object.entries({
      'not moved': 'return 0',
      'moved by 7 rows at each row': 'return n % 2 ? -7 : 7',
      'moved once': 'return n === 2 ? -7 : 0',
    })) {
      const all = [];
      for (let i = 0; i < RUNS; i += 1) {
        at = await plain(act);
        await hover(at);
        await does();
        await still('p');
        all.push(
          await page.evaluate(
            () => ((p.scrollTop - moved) / 52 - 40).toFixed(1) + ' rows',
          ),
        );
      }
      print('a plain scroll container, ' + user + ': ' + title, all);
    }
}
if (part === 'trace') {
  // What the browser and the field do in one fling. SCROLL has the way of a scroll event in rows, less what the field moved by itself.
  for (const [title, act] of Object.entries({
    'no act': '',
    'min once, 7 for 0, at the 8th input': 'if (n === 8) f.min = 7;',
  })) {
    at = await make({ value: '40', max: '1000' }, act);
    await page.evaluate(() => {
      let last = s.scrollTop;
      const start = performance.now();
      const scrollTo = s.scrollTo.bind(s);
      s.scrollTo = (options) => {
        log.push(
          Math.round(performance.now() - start) +
            ' FIELD ' +
            options.behavior +
            ' ' +
            ((options.top - s.scrollTop) / 52).toFixed(2),
        );
        scrollTo(options);
        if (options.behavior === 'instant') last = s.scrollTop;
      };
      s.addEventListener(
        'scroll',
        () => {
          log.push(
            Math.round(performance.now() - start) +
              ' SCROLL ' +
              ((s.scrollTop - last) / 52).toFixed(2),
          );
          last = s.scrollTop;
        },
        true,
      );
      s.addEventListener(
        'scrollend',
        () => log.push(Math.round(performance.now() - start) + ' SCROLLEND'),
        true,
      );
      s.addEventListener(
        'touchend',
        () => log.push(Math.round(performance.now() - start) + ' LIFTED'),
        true,
      );
    });
    await fling(at);
    await still();
    console.log(
      title + '\n    ' + (await page.evaluate(() => log.join('\n    '))),
    );
  }
}
if (part === 'back') {
  // Notches while the page changes the highest number in each input.
  for (const [title, act] of Object.entries({
    'no act': '',
    'another max': CHANGES['another max'],
  })) {
    const all = [];
    for (let i = 0; i < RUNS; i += 1) {
      at = await make({ value: '40', max: '1000' }, act);
      await hover(at);
      for (let k = 0; k < 5; k += 1) {
        await notch();
        await wait(120);
      }
      await still();
      all.push(await read());
    }
    print('5 notches, 120ms apart: ' + title, all);
  }
}
await browser.close();
py?.kill();
process.exit(0);
