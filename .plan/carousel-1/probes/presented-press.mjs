// Does Firefox, with a window, draw a pressed item's change of width, by how the
// value moves? node presented-press.mjs. It needs Xvfb, and P2's Storybook on 6010.
import { spawn } from 'node:child_process';
import { mkdtempSync, openSync, readSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
const playwright = createRequire(
  new URL('../../../package.json', import.meta.url),
)('playwright');
const dir = mkdtempSync('/tmp/xfb-');
const x = spawn(
  'Xvfb',
  [':77', '-screen', '0', '900x800x24', '-fbdir', dir, '-nolisten', 'tcp'],
  { stdio: 'ignore' },
);
await new Promise((r) => setTimeout(r, 1500));
const browser = await playwright.firefox.launch({
  headless: false,
  env: { ...process.env, DISPLAY: ':77', MOZ_ENABLE_WAYLAND: '0' },
});
const fd = openSync(dir + '/Xvfb_screen0', 'r');
const head = Buffer.alloc(100);
readSync(fd, head, 0, 100, 0);
const stride = head.readUInt32BE(48),
  offset = head.readUInt32BE(0) + head.readUInt32BE(76) * 12;
console.log('== firefox ' + browser.version() + ', a window on Xvfb');
for (const variant of [
  'transition on the host',
  'transition on the box',
  'script writes the host',
]) {
  const page = await (
    await browser.newContext({ viewport: { width: 600, height: 400 } })
  ).newPage();
  await page.goto(
    'http://127.0.0.1:6010/iframe.html?id=carousel-prototype-p2--playground&viewMode=story',
  );
  await page.waitForSelector('mx-carousel');
  await page.waitForTimeout(1000);
  const g = await page.evaluate((variant) => {
    const c = document.querySelector('mx-carousel');
    if (variant !== 'script writes the host') c.dataset.p2Press = '';
    for (const item of c.children) {
      const sheet = new CSSStyleSheet();
      if (variant !== 'transition on the host')
        sheet.replaceSync(
          ':host{transition:none!important}' +
            (variant.includes('box')
              ? '.host{transition:--_grow-start 200ms ease-out,--_grow-end 200ms ease-out}'
              : ''),
        );
      item.shadowRoot.adoptedStyleSheets.push(sheet);
    }
    if (variant.startsWith('script'))
      c.addEventListener('pointerdown', () => {
        const start = performance.now();
        const [a, b, d] = c.children;
        const step = () => {
          const p = Math.min(1, (performance.now() - start) / 200) * 4;
          b.style.setProperty('--_grow-start', p + 'px');
          b.style.setProperty('--_grow-end', p + 'px');
          a.style.setProperty('--_grow-end', -p + 'px');
          d.style.setProperty('--_grow-start', -p + 'px');
          if (p < 4) requestAnimationFrame(step);
        };
        step();
      });
    const { x, y } = c.getBoundingClientRect();
    return { x, y, sx: mozInnerScreenX, sy: mozInnerScreenY };
  }, variant);
  const drawn = () => {
    const row = Buffer.alloc(460 * 4);
    readSync(
      fd,
      row,
      0,
      row.length,
      offset +
        Math.round(g.sy + g.y + 41) * stride +
        Math.round(g.sx + g.x) * 4,
    );
    const out = [];
    let open = -1;
    for (let i = 0; i <= 460; i++) {
      const p = i < 460 ? row.subarray(i * 4, i * 4 + 3) : [0, 0, 0];
      const on = Math.max(...p) - Math.min(...p) > 25;
      if (on && open < 0) open = i;
      else if (!on && open >= 0) {
        out.push(open + '+' + (i - open));
        open = -1;
      }
    }
    return out.join(' ');
  };
  const laid = () =>
    page.evaluate(() => {
      const c = document.querySelector('mx-carousel'),
        o = c.getBoundingClientRect().x;
      return [...c.children]
        .slice(0, 3)
        .map((i) => {
          const r = i.shadowRoot.querySelector('.host').getBoundingClientRect();
          return (r.x - o).toFixed(1) + '+' + r.width.toFixed(1);
        })
        .join(' ');
    });
  await page.mouse.move(g.x + 260, g.y + 100);
  await page.waitForTimeout(300);
  const before = drawn();
  await page.mouse.down();
  await page.waitForTimeout(700);
  const held = drawn();
  const box = await laid();
  await page.mouse.up();
  console.log(
    variant +
      ': drawn before ' +
      before +
      '; held ' +
      held +
      '; the box as script reads it ' +
      box,
  );
  await page.context().close();
}
await browser.close();
x.kill();
rmSync(dir, { recursive: true });
