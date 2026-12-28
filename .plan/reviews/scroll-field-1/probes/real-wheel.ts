// The scroll field (#956), with the built package and a real X server's wheel, which Chromium and Firefox glide, mixed with
// keys, a page's write, a press, a turn back, a hidden and a moved field, a wheel that the page prevents and a CSS zoom.
// WebKit has Playwright's wheel, which glides. From the repository root, with core and material-x built:
//   Xvfb :93 -screen 0 1280x1000x24 &
//   DISPLAY=:93 node .plan/reviews/scroll-field-1/probes/real-wheel.ts <chromium|firefox|webkit> [runs of a row] [a part of the rows' titles]
// @ts-nocheck
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { rolldown } from 'rolldown';

const name = process.argv[2];
const bundle = await rolldown({
  input: resolve('packages/material-x/scroll-field/scroll-field.js'),
  platform: 'browser',
});
const { output } = await bundle.generate({ format: 'esm' });
const code = output.map((chunk) => chunk.code ?? '').join('\n');
const PY = `
import ctypes, sys, time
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
const headless = name === 'webkit';
let send = async () => {};
if (!headless) {
  const py = spawn('python3', ['-u', '-c', PY]);
  let waiter;
  py.stdout.on('data', () => waiter?.());
  await new Promise((r) => {
    waiter = r;
  });
  send = (line) =>
    new Promise((r) => {
      waiter = r;
      py.stdin.write(line + '\n');
    });
  process.on('exit', () => py.kill());
}
const type = { chromium, firefox, webkit }[name];
const browser = await type.launch({
  headless,
  ...(name === 'chromium' ? { channel: 'chromium' } : {}),
});
console.log(
  '# ' +
    name +
    ' ' +
    browser.version() +
    (headless ? ', headless' : ', headed'),
);
const page = await (
  await browser.newContext({ viewport: { width: 900, height: 600 } })
).newPage();
await page.setContent(
  '<!doctype html><html lang="en"><body style="margin:0"><div id="box" style="padding:100px"></div><div id="other"></div>',
);
await page.addScriptTag({ content: code, type: 'module' });
await page.waitForFunction(() => customElements.get('mx-scroll-field'));

const wait = (ms) => page.waitForTimeout(ms);
let at;
const make = async (attributes, css = '') => {
  at = await page.evaluate(
    async ([attrs, style]) => {
      const box = document.getElementById('box');
      box.style.cssText = 'padding:100px;' + style;
      box.replaceChildren();
      const f = document.createElement('mx-scroll-field');
      for (const [k, v] of Object.entries(attrs)) f.setAttribute(k, v);
      box.append(f);
      window.f = f;
      window.s = f.shadowRoot.querySelector('.scroller');
      window.log = [];
      window.frames_ = [];
      for (const t of ['input', 'change'])
        f.addEventListener(t, () => log.push(t + ' ' + f.value));
      await new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(r)),
      );
      const tick = () => {
        if (window.f !== f) return;
        frames_.push([performance.now(), s.scrollTop]);
        requestAnimationFrame(tick);
      };
      tick();
      const b = s.getBoundingClientRect();
      const x = b.x + b.width / 2;
      const y = b.y + b.height / 2;
      return {
        page: [x, y],
        screen: [
          (window.mozInnerScreenX ?? screenX + (outerWidth - innerWidth) / 2) +
            x,
          (window.mozInnerScreenY ?? screenY + outerHeight - innerHeight) + y,
        ],
      };
    },
    [attributes, css],
  );
  if (headless) await page.mouse.move(...at.page);
  else await send('move ' + at.screen.map(Math.round).join(' '));
  await wait(250);
  await page.evaluate(() => {
    frames_.length = 0;
  });
};
const notch = async (direction = 1) => {
  if (headless) await page.mouse.wheel(0, 120 * direction);
  else await send('button ' + (direction > 0 ? 5 : 4));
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
    let from = 0;
    for (let i = 1; i < moves.length; i += 1)
      if (moves[i][0] - moves[i - 1][0] > pause) {
        pause = moves[i][0] - moves[i - 1][0];
        from = moves[i - 1][1];
      }
    let back = 0;
    for (let i = 1; i < frames_.length; i += 1)
      back = Math.max(back, frames_[i - 1][1] - frames_[i][1]);
    return {
      value: f.value,
      middle: Number(c.dataset.text),
      off: Math.round(r.top + r.height / 2 - b.top - b.height / 2),
      pause: Math.round(pause),
      from: Math.round((from / 52) * 100) / 100,
      back: Math.round(back),
      log: [...log],
    };
  });
const tally = (list) =>
  Object.entries(Object.groupBy(list, String))
    .map(([k, v]) => k + (v.length > 1 ? ' x' + v.length : ''))
    .join(', ');
const wrong = ({ value, middle, off }) => value !== middle || Math.abs(off) > 1;
const LIST = { value: '40', max: '1000' };
const only = process.argv[4] ?? '';
async function row(title, times, act, attributes = LIST, css = '') {
  if (!title.includes(only)) return;
  const all = [];
  for (let i = 0; i < times; i += 1) {
    await make(attributes, css);
    await act(i);
    await rest();
    all.push(await read());
  }
  console.log(
    `${title} | ${times} runs | values ${tally(all.map((r) => r.value))} | another number or place drawn ${all.filter(wrong).length} | longest pause ${Math.max(...all.map((r) => r.pause))}ms, over 100ms in ${all.filter((r) => r.pause > 100).length}${all.some((r) => r.pause > 100) ? ' (at row ' + tally(all.filter((r) => r.pause > 100).map((r) => r.from)) + ')' : ''} | back up to ${Math.max(...all.map((r) => r.back))}px | changes ${tally(all.map((r) => r.log.filter((e) => e.startsWith('change')).length))}`,
  );
}
const TIMES = Number(process.argv[3] ?? 10);
await row('one notch', TIMES, () => notch());
await row('8 notches 40ms apart', TIMES, async () => {
  for (let i = 0; i < 8; i += 1) {
    await notch();
    await wait(40);
  }
});
await row('20 notches 165ms apart', TIMES, async () => {
  for (let i = 0; i < 20; i += 1) {
    await notch();
    await wait(165);
  }
});
await row('a notch, and ArrowUp after 60ms', TIMES, async () => {
  await notch();
  await wait(60);
  await page.evaluate(() => f.focus());
  await page.keyboard.press('ArrowUp');
});
await row('a notch, and a write of 500 after 60ms', TIMES, async () => {
  await notch();
  await wait(60);
  await page.evaluate(() => {
    f.value = 500;
  });
});
await row('a write of 500, and a notch at once', TIMES, async () => {
  await page.evaluate(() => {
    f.value = 500;
  });
  await notch();
});
await row('a notch down, and one up after 100ms', TIMES, async () => {
  await notch();
  await wait(100);
  await notch(-1);
});
await row('a notch, hidden after 60ms for 300ms', TIMES, async () => {
  await notch();
  await wait(60);
  await page.evaluate(() => {
    box.style.display = 'none';
  });
  await wait(300);
  await page.evaluate(() => {
    box.style.display = '';
  });
});
await row('a notch, moved after 60ms', TIMES, async () => {
  await notch();
  await wait(60);
  await page.evaluate(() => {
    other.append(f);
  });
});
await row('a notch that the page prevents', TIMES, async () => {
  await page.evaluate(() => {
    box.onwheel = null;
    f.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });
  });
  await notch();
});
for (const zoom of [0.5, 0.75, 1.5, 2])
  await row(
    'one notch, zoom ' + zoom,
    TIMES,
    () => notch(),
    LIST,
    'zoom:' + zoom,
  );
let seed = 11;
const rnd = (n) => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return Math.floor((seed / 2147483648) * n);
};
const bad = [];
await make(LIST);
for (let round = 0; round < ('a mix'.includes(only) ? 40 : 0); round += 1) {
  const did = [];
  for (let k = 0; k < 2 + rnd(4); k += 1) {
    const kind = rnd(6);
    if (kind < 3) {
      const d = rnd(3) ? 1 : -1;
      did.push('notch ' + d);
      await notch(d);
    } else if (kind === 3) {
      did.push('ArrowDown');
      await page.evaluate(() => f.focus());
      await page.keyboard.press('ArrowDown');
    } else if (kind === 4) {
      const v = rnd(900);
      did.push('write ' + v);
      await page.evaluate((n) => {
        f.value = n;
      }, v);
    } else {
      did.push('press');
      await page.mouse.click(at.page[0], at.page[1] + 50);
    }
    const ms = [0, 40, 120, 210, 300][rnd(5)];
    did.push(ms + 'ms');
    await wait(ms);
  }
  await rest();
  const r = await read();
  if (wrong(r)) bad.push({ round, did, ...r, log: r.log.slice(-3) });
}
if ('a mix'.includes(only))
  console.log(
    'a mix of notches, keys, writes and presses | 40 rounds | wrong at rest ' +
      bad.length +
      ' ' +
      JSON.stringify(bad),
  );
await browser.close();
process.exit(0);
