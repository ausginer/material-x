// A real wheel with Shift held over the scroll field (#956) and over a plain scroll container. From the repository root:
//   Xvfb :93 -screen 0 1280x1000x24 &
//   DISPLAY=:93 node .plan/reviews/scroll-field-1/probes/shift-wheel.ts <chromium|firefox>
// @ts-nocheck
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import { chromium, firefox } from 'playwright';
import { rolldown } from 'rolldown';
const name = process.argv[2];
const bundle = await rolldown({
  input: resolve('packages/material-x/scroll-field/scroll-field.js'),
  platform: 'browser',
});
const { output } = await bundle.generate({ format: 'esm' });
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
    if a[0] == 'shift': T.XTestFakeKeyEvent(d, X.XKeysymToKeycode(d, 0xffe1), int(a[1]), 0)
    X.XSync(d, 0)
    print('ok', flush=True)
`.replace(
  'for line in',
  'X.XKeysymToKeycode.argtypes = [ctypes.c_void_p, ctypes.c_ulong]\nfor line in',
);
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
const page = await (
  await browser.newContext({ viewport: { width: 900, height: 600 } })
).newPage();
await page.setContent(
  '<!doctype html><html lang="en"><body style="margin:0"><div id="box" style="padding:100px;display:flex;gap:100px"></div>',
);
await page.addScriptTag({
  content: output.map((c) => c.code ?? '').join('\n'),
  type: 'module',
});
await page.waitForFunction(() => customElements.get('mx-scroll-field'));
console.log(
  '# ' +
    name +
    ' ' +
    browser.version() +
    ', headed, one notch of a real wheel each',
);
for (const shift of [0, 1]) {
  const at = await page.evaluate(async () => {
    box.replaceChildren();
    window.wheels = [];
    window.log = [];
    const f = document.createElement('mx-scroll-field');
    f.setAttribute('value', '40');
    const c = document.createElement('div');
    c.style.cssText =
      'inline-size:96px;block-size:120px;overflow:hidden scroll';
    c.innerHTML = '<div style="block-size:9000px"></div>';
    box.append(f, c);
    c.scrollTop = 2080;
    window.f = f;
    window.c = c;
    for (const e of ['input', 'change'])
      f.addEventListener(e, () => log.push(e + ' ' + f.value));
    addEventListener(
      'wheel',
      (e) => wheels.push([e.deltaX, e.deltaY, e.shiftKey]),
      { passive: true },
    );
    await new Promise((r) => {
      setTimeout(r, 200);
    });
    return [f, c].map((e) => {
      const b = e.getBoundingClientRect();
      return [
        (window.mozInnerScreenX ?? screenX + (outerWidth - innerWidth) / 2) +
          b.x +
          b.width / 2,
        (window.mozInnerScreenY ?? screenY + outerHeight - innerHeight) +
          b.y +
          b.height / 2,
      ];
    });
  });
  if (shift) await send('shift 1');
  for (const p of at) {
    await send('move ' + p.map(Math.round).join(' '));
    await page.waitForTimeout(150);
    await send('button 5');
    await page.waitForTimeout(900);
  }
  if (shift) await send('shift 0');
  console.log(
    (shift ? 'with Shift' : 'without Shift') +
      ' | ' +
      JSON.stringify(
        await page.evaluate(() => ({
          field: f.value,
          log,
          plainContainer: Math.round(c.scrollTop),
          wheels,
        })),
      ) +
      ' (the container begins at 2080)',
  );
}
await browser.close();
process.exit(0);
