// The scroll field (#956) under a zoom, with the built package: a CSS zoom of an ancestor, set before the field is drawn and
// changed after it, and the page zoom that a user makes. From the repository root, with core and material-x built:
//   Xvfb :93 -screen 0 1280x1000x24 &
//   DISPLAY=:93 node .plan/reviews/scroll-field-1/probes/zoom.ts <chromium|firefox|webkit>
// WebKit's page zoom is by the protocol of Playwright's engine. The other two get Control with minus or plus from the X
// server. "off" is how far the value's number is from the field's middle, in the page's pixels.
// @ts-nocheck
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { chromium, firefox, webkit } from 'playwright';
import { rolldown } from 'rolldown';

const name = process.argv[2];
const bundle = await rolldown({
  input: resolve('packages/material-x/scroll-field/scroll-field.js'),
  platform: 'browser',
});
const { output } = await bundle.generate({ format: 'iife' });
const code = output.map((chunk) => chunk.code ?? '').join('\n');
const HTML =
  '<!doctype html><html lang="en"><body style="margin:0"><div id="box" style="padding:40px"></div>';
const KEY = `
import ctypes, sys, time
X = ctypes.CDLL('libX11.so.6'); T = ctypes.CDLL('libXtst.so.6')
X.XOpenDisplay.restype = ctypes.c_void_p
d = ctypes.c_void_p(X.XOpenDisplay(None))
X.XKeysymToKeycode.argtypes = [ctypes.c_void_p, ctypes.c_ulong]
c = X.XKeysymToKeycode(d, 0xffe3); k = X.XKeysymToKeycode(d, int(sys.argv[1]))
T.XTestFakeKeyEvent(d, c, 1, 0); T.XTestFakeKeyEvent(d, k, 1, 0); T.XTestFakeKeyEvent(d, k, 0, 0); T.XTestFakeKeyEvent(d, c, 0, 0)
X.XSync(d, 0)
`;
const FIELDS = [
  ['0 to 100', { value: 40 }],
  ['0 to 59 with loop', { value: 40, max: 59, loop: '' }],
  ['0 to 10000', { value: 9000, max: 10000 }],
];

const make = (page, attributes) =>
  page.evaluate((attrs) => {
    const box = document.getElementById('box');
    box.replaceChildren();
    const field = document.createElement('mx-scroll-field');
    for (const [key, value] of Object.entries(attrs))
      field.setAttribute(key, value);
    window.log = [];
    for (const type of ['input', 'change'])
      field.addEventListener(type, () =>
        window.log.push(type + ' ' + field.value),
      );
    box.append(field);
    window.field = field;
  }, attributes);
const look = async (page) => {
  await page.waitForTimeout(900);
  return page.evaluate(() => {
    const { field, log } = window;
    const s = field.shadowRoot.querySelector('.scroller');
    const b = s.getBoundingClientRect();
    const c = s.querySelector('.chosen');
    const r = c.getBoundingClientRect();
    const seen = [...s.children].filter((e) => {
      const q = e.getBoundingClientRect();
      return q.height > 0 && q.bottom > b.top + 1 && q.top < b.bottom - 1;
    }).length;
    return `value ${field.value}, off ${Math.round(r.top + r.height / 2 - b.top - b.height / 2)}, numbers seen ${seen}, offsetHeight ${c.offsetHeight}, events [${log.join(', ')}]`;
  });
};
const setPageZoom = async (page, zoomFactor) => {
  const { delegate } = page._connection.toImpl(page);
  await delegate._browserContext._browser._browserSession.send(
    'Playwright.setPageZoomFactor',
    {
      pageProxyId: delegate._pageProxySession.sessionId,
      zoomFactor,
    },
  );
};
const dpr = (page) => page.evaluate(() => devicePixelRatio.toFixed(2));

const type = { chromium, firefox, webkit }[name];
const browser = await type.launch({
  headless: name === 'webkit',
  ...(name === 'chromium' ? { channel: 'chromium' } : {}),
});
console.log('# ' + name + ' ' + browser.version());
const open = async () => {
  const context = await browser.newContext({ viewport: null });
  const page = await context.newPage();
  await page.setContent(HTML);
  await page.addScriptTag({ content: code });
  return page;
};

for (const [field, attributes] of FIELDS) {
  const page = await open();
  for (const zoom of [0.5, 0.67, 0.75, 0.8, 0.9, 1.1, 1.25, 1.5, 2]) {
    await page.evaluate((z) => {
      document.getElementById('box').style.zoom = z;
    }, zoom);
    await make(page, attributes);
    console.log(`css zoom ${zoom} before | ${field} | ${await look(page)}`);
    await page.evaluate(() => {
      document.getElementById('box').style.zoom = 1;
    });
    await make(page, attributes);
    await look(page);
    await page.evaluate((z) => {
      document.getElementById('box').style.zoom = z;
    }, zoom);
    console.log(`css zoom 1 to ${zoom} | ${field} | ${await look(page)}`);
  }
  await page.context().close();

  if (name === 'webkit') {
    for (const zoom of [
      0.5, 0.67, 0.75, 0.8, 0.85, 0.9, 1.1, 1.15, 1.25, 1.5, 1.75, 2,
    ]) {
      const zoomed = await open();
      await setPageZoom(zoomed, zoom);
      await make(zoomed, attributes);
      console.log(
        `page zoom ${zoom} before, dpr ${await dpr(zoomed)} | ${field} | ${await look(zoomed)}`,
      );
      await setPageZoom(zoomed, 1);
      await make(zoomed, attributes);
      await look(zoomed);
      await setPageZoom(zoomed, zoom);
      console.log(
        `page zoom 1 to ${zoom}, dpr ${await dpr(zoomed)} | ${field} | ${await look(zoomed)}`,
      );
      await zoomed.context().close();
    }
  } else {
    for (const [sign, key] of [
      ['minus', 0x2d],
      ['plus', 0x2b],
    ]) {
      const zoomed = await open();
      await zoomed.bringToFront();
      await make(zoomed, attributes);
      await look(zoomed);
      for (let step = 1; step <= 5; step += 1) {
        execFileSync('python3', ['-c', KEY, String(key)]);
        await zoomed.waitForTimeout(300);
        console.log(
          `page zoom by ${sign} ${step}, dpr ${await dpr(zoomed)} | ${field} | ${await look(zoomed)}`,
        );
        const kept = await zoomed.evaluate((a) => a, attributes);
        await make(zoomed, kept);
        console.log(
          `page zoom at dpr ${await dpr(zoomed)} before | ${field} | ${await look(zoomed)}`,
        );
      }
      execFileSync('python3', ['-c', KEY, String(0x30)]);
      await zoomed.waitForTimeout(300);
      await zoomed.context().close();
    }
  }
}
await browser.close();
