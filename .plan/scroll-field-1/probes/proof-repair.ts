// A trial of the repairs of proof-1 to proof-3 of the scroll field's feature proof (#956), written into the built package on
// its way to the browser, against the package as it is. From the repository root, with core and material-x built:
//   Xvfb :95 -screen 0 1280x1000x24 &
//   DISPLAY=:95 node .plan/scroll-field-1/probes/proof-repair.ts <chromium|firefox|webkit> <as-it-is|trial> [runs] [a part of the titles]
// Chromium and Firefox get a real X server's wheel, and WebKit Playwright's. With PLAYWRIGHT_WHEEL=1 each gets Playwright's.
// @ts-nocheck
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { rolldown } from 'rolldown';

const [, , name, variant, runs = '5', only = ''] = process.argv;
const RUNS = Number(runs);

/** Each is a text of the built script and what the trial has in its place. */
const CHANGES = {
  'rows.js': [
    // A row is a whole number of pixels, and the computed height is near it at each zoom.
    [
      'rowHeight: () => chosen.offsetHeight,',
      'rowHeight: () => Math.round(parseFloat(getComputedStyle(chosen).height)),',
    ],
  ],
  'useScrolling.js': [
    [
      'const hasPosition =',
      `let zoom;
	const followZoom = () => {
		if (!isPlaced || !scroller.clientHeight || scroller.currentCSSZoom === zoom) return false;
		zoom = scroller.currentCSSZoom;
		present();
		wait();
		requestAnimationFrame(followZoom);
		return true;
	};
	try {
		new ResizeObserver(followZoom).observe(scroller, { box: "device-pixel-content-box" });
	} catch {}
	const hasPosition =`,
    ],
    ['isPlaced = true;', 'isPlaced = true; zoom = scroller.currentCSSZoom;'],
    // A disabled field stays on its number, and a zoom moves none.
    [
      'if (!hasPosition()) return;\n\t\tconst now',
      `if (!hasPosition() || followZoom()) return;
		if (host.matches(":disabled")) {
			if (distanceTo(middle) >= 1) scrollTo(middle, "instant");
			return;
		}
		const now`,
    ],
    // When the field has stood still, it goes on from the place that the browser went to. The one that the wheel's events
    // asked for counts only after a notch that came during the field's own way, whose glide Firefox can drop.
    ['const aim = () => {', 'const aim = (isAtRest = false) => {'],
    [
      'const { start, asked, delta } = turn;',
      'const { start, delta } = turn; const asked = isAtRest && !turn.isFromOwnWay ? scroller.scrollTop : turn.asked; if (isAtRest && Math.abs(scroller.scrollTop - turn.position) < 1 && distanceTo(closest) < 1) return closest;',
    ],
    ['const next = aim();', 'const next = aim(true);'],
    // The 200ms can be over, and a key can come, between a change of the zoom and the observer's call.
    [
      'if (!hasPosition() || isTouched) return;\n\t\tif (destination === null)',
      'if (!hasPosition() || isTouched || followZoom()) return;\n\t\tif (destination === null)',
    ],
    ['if (!delta) return;', 'if (!delta) return; followZoom();'],
    // A wheel that turns out to be prevented gives the field's own way back.
    [
      'if (destination !== null) {\n\t\t\tconst left',
      `if (turn?.event.defaultPrevented && turn.own !== null) {
			destination = turn.own;
			turn = void 0;
		}
		if (destination !== null) {
			const left`,
    ],
    [
      '({ ctrlKey, deltaY }) => {',
      '(event) => { let { ctrlKey, deltaY, shiftKey } = event; if (shiftKey) return;',
    ],
    [
      'delta: deltaY,',
      'delta: deltaY, event, own: destination, isFromOwnWay: destination !== null || turn?.isFromOwnWay === true, position: turn?.position ?? scroller.scrollTop,',
    ],
    [
      'if (ctrlKey || !deltaY) return;',
      'if (ctrlKey || !deltaY) return; deltaY /= scroller.currentCSSZoom ?? 1;',
    ],
    [
      'go(placeAt(clientY - box.top - box.height / 2) - current());',
      'go(placeAt((clientY - box.top - box.height / 2) * scroller.clientHeight / box.height) - current());',
    ],
    [
      'return {\n\t\tshow(',
      'return {\n\t\tstop() { if (isPlaced) { present(); wait(); } },\n\t\tshow(',
    ],
  ],
  'scroll-field.js': [
    [
      /this\.#scroller\.inert = (\w+);/,
      'this.#scroller.inert = $1; if ($1) this.#scrolling.stop();',
    ],
  ],
};
const made = [];
const bundle = await rolldown({
  input: resolve('packages/material-x/scroll-field/scroll-field.js'),
  platform: 'browser',
  plugins: [
    {
      name: 'trial',
      transform(code, id) {
        if (variant !== 'trial' || !id.includes('/scroll-field/')) return null;
        let next = code;
        for (const [from, to] of CHANGES[id.split('/').at(-1)] ?? []) {
          const before = next;
          next =
            typeof from === 'string'
              ? next.replace(from, () => to)
              : next.replace(from, to);
          if (next === before) throw new Error('not found: ' + from);
          made.push(from);
        }
        return next;
      },
    },
  ],
});
const { output } = await bundle.generate({ format: 'esm' });
const code = output.map((chunk) => chunk.code ?? '').join('\n');
if (variant === 'trial' && made.length !== Object.values(CHANGES).flat().length)
  throw new Error('changes made: ' + made.length);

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
console.log(`# ${name} ${browser.version()}, ${variant}`);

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

console.log('## proof-1, the drawing');
if ('zoom drawing'.includes(only)) {
  for (const [title, attributes] of [
    ['0 to 10000 at 5000', { value: 5000, max: 10000 }],
    ['0 to 59 at 40, loop', { value: 40, max: 59, loop: '' }],
  ]) {
    const wrong = [];
    for (let z = 50; z <= 300; z += 5) {
      await make(attributes, 'zoom:' + z / 100);
      const { isWrong, log } = await read();
      if (isWrong || log.length) wrong.push(z / 100);
    }
    for (const z of [
      0.51, 0.53, 0.55, 0.57, 0.59, 0.68, 0.72, 0.74, 0.76, 0.78,
    ]) {
      await make(attributes, 'zoom:' + z);
      if ((await read()).isWrong) wrong.push(z);
    }
    console.log(
      `zoom before the field, 61 factors | ${title} | wrong at ${wrong.join(', ') || 'none'}`,
    );
    const changed = [];
    for (const z of [0.5, 0.67, 0.75, 0.8, 0.9, 1.1, 1.25, 1.5, 2]) {
      for (const before of [0, 5, 10, 20, 100]) {
        await make(attributes);
        await wait(before);
        await page.evaluate((zoom) => (box.style.zoom = zoom), z);
        await wait(700);
        const r = await read();
        if (r.isWrong || r.log.length)
          changed.push(
            `${z} (value ${r.value}, off ${r.off}, ${r.log.join(', ')})`,
          );
      }
    }
    console.log(
      `zoom from 1 to 9 factors, 5 times each | ${title} | wrong at ${changed.join('; ') || 'none'}`,
    );
    for (const to of [0.7, 1.1, 1.5]) {
      await make(attributes, 'zoom:1;transition:zoom 400ms');
      await page.evaluate((zoom) => (box.style.zoom = zoom), to);
      await wait(1200);
      const r = await read();
      console.log(
        `zoom from 1 to ${to} in a transition | ${title} | value ${r.value}, off ${r.off}, events ${r.log.join(', ') || 'none'}`,
      );
    }
  }
}
console.log('## proof-1, a press on the next number');
for (const css of [
  '',
  'zoom:0.5',
  'zoom:0.8',
  'zoom:2',
  'transform:scale(0.5);transform-origin:0 0',
  'transform:scale(2);transform-origin:0 0',
  'zoom:0.5;transform:scale(3);transform-origin:0 0',
])
  await row(
    'press, ' + (css || 'neither'),
    async () => {
      const {
        page: [x, y],
        height,
      } = await middle();
      await page.mouse.click(x, y + (height * 50) / 120);
    },
    { css, times: 1 },
  );
console.log('## proof-1, a notch');
for (const css of [
  '',
  'zoom:0.5',
  'zoom:0.8',
  'zoom:1.5',
  'zoom:2',
  'transform:scale(0.5);transform-origin:0 0',
  'transform:scale(2);transform-origin:0 0',
])
  await row('one notch, ' + (css || 'neither'), () => notch(), { css });

if ('a plain container'.includes(only))
  for (const css of [
    '',
    'zoom:0.5',
    'zoom:0.8',
    'zoom:1.5',
    'zoom:2',
    'transform:scale(0.5);transform-origin:0 0',
    'transform:scale(2);transform-origin:0 0',
  ]) {
    const all = [];
    for (let i = 0; i < 2; i += 1) {
      await make(LIST, css);
      await page.evaluate(() => {
        const plain = document.createElement('div');
        plain.style.cssText =
          'height:120px;width:100px;font-size:16px;overflow:hidden scroll';
        plain.innerHTML = '<div style="height:9000px"></div>';
        box.replaceChildren(plain);
        plain.scrollTop = 2000;
        window.s = plain;
        window.deltas = [];
        plain.addEventListener(
          'wheel',
          (e) => deltas.push(Math.round(e.deltaY * 10) / 10),
          { passive: true },
        );
      });
      await wait(200);
      await point();
      await notch();
      await rest();
      all.push(
        await page.evaluate(
          () =>
            Math.round(s.scrollTop - 2000) +
            'px for a deltaY of ' +
            deltas.join(', '),
        ),
      );
    }
    console.log(
      'a plain container, one notch, ' +
        (css || 'neither') +
        ' | ' +
        tally(all),
    );
  }

console.log('## proof-2');
const prevent = () =>
  page.evaluate(() => {
    window.isKept = true;
    box.addEventListener('wheel', (e) => window.isKept && e.preventDefault(), {
      passive: false,
    });
    // Chromium scrolls without asking the page until a frame has told it of the listener.
    return new Promise((r) => setTimeout(r, 150));
  });
const free = () => page.evaluate(() => (window.isKept = false));
await row('prevented: one notch', async () => {
  await prevent();
  await notch();
});
await row('prevented: one step of 3px by Playwright', async () => {
  await prevent();
  const m = await middle();
  await page.mouse.move(...m.page);
  await page.mouse.wheel(0, 3);
});
await free();
await row('prevented: the second of two notches, 100ms apart', async () => {
  await page.evaluate(() => {
    let n = 0;
    window.isKept = false;
    f.addEventListener('wheel', (e) => (n += 1) === 2 && e.preventDefault(), {
      passive: false,
    });
  });
  await notch();
  await wait(100);
  await notch();
});
await row('prevented: a notch 60ms after ArrowDown', async () => {
  await prevent();
  await page.evaluate(() => f.focus());
  await page.keyboard.press('ArrowDown');
  await wait(60);
  await notch();
});
await free();
await row('Shift: one notch 60ms after ArrowDown', async () => {
  await page.evaluate(() => f.focus());
  const m = await middle();
  await page.mouse.move(...m.page);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.down('Shift');
  await wait(40);
  await page.mouse.wheel(0, 120);
  await wait(500);
  await page.keyboard.up('Shift');
});
await row('Shift: one notch', async () => {
  await page.keyboard.down('Shift');
  // The keyboard of Playwright doesn't reach a real wheel, so that wheel is Playwright's too.
  const m = await middle();
  await page.mouse.move(...m.page);
  await page.mouse.wheel(0, 120);
  await wait(500);
  await page.keyboard.up('Shift');
});
await row(
  'the page scrolls by 8 notches, 60ms apart, and the field comes under the pointer',
  async () => {
    await page.evaluate(() => {
      box.style.paddingTop = '700px';
      box.style.paddingBottom = '3000px';
    });
    const at = await middle();
    at.page[1] = 300;
    at.screen[1] = at.screen[1] - (await middle()).page[1] + 300;
    await point(at);
    for (let i = 0; i < 8; i += 1) {
      await notch();
      await wait(60);
    }
    await wait(900);
    console.log('   the page is at ' + (await page.evaluate(() => scrollY)));
  },
);

console.log('## proof-3');
for (const [title, how] of [
  ['itself', 'f.disabled = true'],
  ['its fieldset', 'set.disabled = true'],
]) {
  const lock = () =>
    page.evaluate(
      (what) =>
        f.addEventListener(
          'input',
          () => {
            log.push('LOCK');
            eval(what);
          },
          { once: true },
        ),
      how,
    );
  await row(
    'disabled: ' + title + ' in the first input of 3 notches',
    async () => {
      await lock();
      await notch();
      await notch();
      await notch();
    },
  );
  await row(
    'disabled: ' + title + ' in the first input of ArrowDown',
    async () => {
      await lock();
      await page.evaluate(() => f.focus());
      await page.keyboard.press('ArrowDown');
    },
  );
  if (name === 'chromium')
    await row(
      'disabled: ' + title + ' in the first input of a finger that goes on',
      async () => {
        await lock();
        const {
          page: [x, y],
        } = await middle();
        const cdp = await page.context().newCDPSession(page);
        const touch = (type, at) =>
          cdp.send('Input.dispatchTouchEvent', {
            type,
            touchPoints: at === undefined ? [] : [{ x, y: at }],
          });
        await touch('touchStart', y + 50);
        for (let i = 1; i <= 20; i += 1) {
          await touch('touchMove', y + 50 - i * 15);
          await wait(16);
        }
        await touch('touchEnd');
      },
    );
}

console.log('## What the field did before');
await row('8 notches 40ms apart', async () => {
  for (let i = 0; i < 8; i += 1) {
    await notch();
    await wait(40);
  }
});
await row('20 notches 165ms apart', async () => {
  for (let i = 0; i < 20; i += 1) {
    await notch();
    await wait(165);
  }
});
await row('two notches 250ms apart', async () => {
  await notch();
  await wait(250);
  await notch();
});
await row('two notches 440ms apart', async () => {
  await notch();
  await wait(440);
  await notch();
});
await row('a notch down, and one up after 100ms', async () => {
  await notch();
  await wait(100);
  await notch(-1);
});
await row('12 steps of 10px by Playwright, 60ms apart', async () => {
  const m = await middle();
  await page.mouse.move(...m.page);
  for (let i = 0; i < 12; i += 1) {
    await page.mouse.wheel(0, 10);
    await wait(60);
  }
});
await row('one step of 3px by Playwright', async () => {
  const m = await middle();
  await page.mouse.move(...m.page);
  await page.mouse.wheel(0, 3);
});
await browser.close();
py?.kill();
process.exit(0);
