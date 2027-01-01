// The scroll field (#956): the page writes a value, and a notch of a real wheel comes from 40ms before to 40ms after it. A plain
// scroll container, whose page scrolls it at once to the same position, stands beside it for comparison. From the repository root:
//   Xvfb :93 -screen 0 1280x1000x24 &
//   DISPLAY=:93 node .plan/reviews/scroll-field-1/probes/write-and-notch.ts <chromium|firefox> [runs] [gaps in ms, with commas]
// @ts-nocheck
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { chromium, firefox } from 'playwright';
import { rolldown } from 'rolldown';
const name = process.argv[2];
const RUNS = Number(process.argv[3] ?? 20);
const GAPS = (process.argv[4] ?? '-40,-16,0,8,16,40').split(',').map(Number);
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
const py = spawn('python3', ['-u', '-c', PY]);
let waiter;
py.stdout.on('data', () => waiter?.());
await new Promise((r) => {
  waiter = r;
});
const send = (line) =>
  new Promise((r) => {
    waiter = r;
    py.stdin.write(line + '\n');
  });
process.on('exit', () => py.kill());
const browser = await { chromium, firefox }[name].launch({
  headless: false,
  ...(name === 'chromium' ? { channel: 'chromium' } : {}),
});
console.log(
  '# ' +
    name +
    ' ' +
    browser.version() +
    ', headed, ' +
    RUNS +
    ' runs of a row; it starts at 40, the page writes 500, and one notch asks for 2.3 to 2.6 rows',
);
const page = await (
  await browser.newContext({ viewport: { width: 900, height: 600 } })
).newPage();
await page.setContent(
  '<!doctype html><html lang="en"><body style="margin:0"><div id="box" style="padding:100px"></div>',
);
await page.addScriptTag({ content: code, type: 'module' });
await page.waitForFunction(() => customElements.get('mx-scroll-field'));
const wait = (ms) => page.waitForTimeout(ms);
const tally = (list) =>
  Object.entries(Object.groupBy(list, String))
    .map(([k, v]) => k + (v.length > 1 ? ' x' + v.length : ''))
    .join(', ');
async function make(kind) {
  const at = await page.evaluate(async (what) => {
    const box = document.getElementById('box');
    box.replaceChildren();
    window.log = [];
    window.t = {};
    if (what === 'field') {
      const f = document.createElement('mx-scroll-field');
      f.setAttribute('max', '1000');
      f.setAttribute('value', '40');
      box.append(f);
      window.s = f.shadowRoot.querySelector('.scroller');
      for (const e of ['input', 'change'])
        f.addEventListener(e, () => log.push(e + ' ' + f.value));
      window.act = () => {
        f.value = 500;
      };
      window.read = () => f.value;
    } else {
      const c = document.createElement('div');
      c.style.cssText =
        'inline-size:96px;block-size:156px;overflow:hidden scroll;overscroll-behavior:contain';
      c.innerHTML =
        '<div style="block-size:' +
        (1001 * 52 + 104) +
        'px;background:linear-gradient(red,blue)"></div>';
      box.append(c);
      c.scrollTop = 40 * 52;
      window.s = c;
      window.act = () => c.scrollTo({ top: 500 * 52, behavior: 'instant' });
      window.read = () => Math.round((c.scrollTop / 52) * 10) / 10;
    }
    s.addEventListener(
      'wheel',
      () => {
        t.wheel = performance.now();
      },
      { passive: true },
    );
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r)),
    );
    const b = s.getBoundingClientRect();
    return [
      (window.mozInnerScreenX ?? screenX + (outerWidth - innerWidth) / 2) +
        b.x +
        b.width / 2,
      (window.mozInnerScreenY ?? screenY + outerHeight - innerHeight) +
        b.y +
        b.height / 2,
    ];
  }, kind);
  await send('move ' + at.map(Math.round).join(' '));
  await wait(200);
}
for (const kind of ['field', 'plain container'])
  for (const gap of GAPS) {
    const all = [];
    for (let i = 0; i < RUNS; i += 1) {
      await make(kind);
      // The write has a timer in the page, so that the notch comes at the asked time from it, give or take the way of the X event.
      await page.evaluate(() => {
        setTimeout(() => {
          t.write = performance.now();
          act();
        }, 100);
      });
      await new Promise((r) => {
        setTimeout(r, 100 + gap);
      });
      await send('button 5');
      await wait(1100);
      all.push(
        await page.evaluate(() => ({
          value: read(),
          log: log.join(', '),
          gap: Math.round(t.wheel - t.write),
        })),
      );
    }
    const lost = all.filter((r) => r.value < 400);
    console.log(
      `${kind} | notch asked ${gap}ms after the write, its event read ${Math.min(...all.map((r) => r.gap))} to ${Math.max(...all.map((r) => r.gap))}ms after it | ends at ${tally(all.map((r) => r.value))} | the write is lost in ${lost.length} of ${RUNS}${lost.length ? ' (event at ' + tally(lost.map((r) => r.gap)) + 'ms; events ' + tally(lost.map((r) => r.log || 'none')) + ')' : ''}`,
    );
  }
await browser.close();
process.exit(0);
