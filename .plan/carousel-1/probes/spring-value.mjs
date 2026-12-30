// Does an item's box follow a value that a Web Animation moves, as `Spring` of
// @ydinjs/core does? node spring-value.mjs <engine>. It needs P2's Storybook on port 6010.
// P2's keyframes give the box its place and width, and read the value. The second
// drawing's keyframes give two registered lengths, and the sheet makes the place and
// the width from them and from the value. In the third the keyframes place a box around
// the item's, which the sheet moves by the value inside it. The box is measured in each frame of the
// animation, and Firefox and Chromium are also read from Xvfb's framebuffer.
import { spawn } from 'node:child_process';
import { mkdtempSync, openSync, readSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';

const playwright = createRequire(
  new URL('../../../package.json', import.meta.url),
)('playwright');
const engine = process.argv[2];
const windowed = engine !== 'webkit';
const directory = mkdtempSync('/tmp/spring-value-');
let server;
if (windowed) {
  server = spawn(
    'Xvfb',
    [
      ':77',
      '-screen',
      '0',
      '1200x900x24',
      '-fbdir',
      directory,
      '-nolisten',
      'tcp',
    ],
    { stdio: 'ignore' },
  );
  await new Promise((r) => setTimeout(r, 1500));
}
const browser = await playwright[engine].launch(
  windowed
    ? {
        headless: false,
        env: { ...process.env, DISPLAY: ':77', MOZ_ENABLE_WAYLAND: '0' },
      }
    : {},
);
console.log('== ' + engine + ' ' + browser.version());
let fd, stride, offset;
if (windowed) {
  fd = openSync(directory + '/Xvfb_screen0', 'r');
  const head = Buffer.alloc(100);
  readSync(fd, head, 0, 100, 0);
  stride = head.readUInt32BE(48);
  offset = head.readUInt32BE(0) + head.readUInt32BE(76) * 12;
}
for (const drawing of [
  'in the keyframes',
  'in the sheet',
  'by a box inside the placed one',
])
  for (const owner of ['the host', 'the box']) {
    const page = await (
      await browser.newContext({ viewport: { width: 600, height: 400 } })
    ).newPage();
    await page.addInitScript((drawing) => {
      if (drawing === 'in the keyframes') return;
      if (drawing !== 'in the sheet') {
        // A new box around the item's takes the keyframes, and nothing else does.
        const move = Element.prototype.animate;
        Element.prototype.animate = function (keyframes, options) {
          if (!(options?.timeline instanceof ScrollTimeline))
            return move.call(this, keyframes, options);
          let place = this.parentElement;
          if (!place.matches('.place')) {
            place = document.createElement('div');
            place.className = 'place';
            place.style.cssText =
              'position:absolute;inset-block:0;inset-inline-start:0;inline-size:100%';
            this.replaceWith(place);
            place.append(this);
          }
          return move.call(place, keyframes, options);
        };
        return;
      }
      for (const name of ['--p-start', '--p-size'])
        CSS.registerProperty({
          name,
          syntax: '<length>',
          inherits: false,
          initialValue: '0px',
        });
      const animate = Element.prototype.animate;
      Element.prototype.animate = function (keyframes, options) {
        if (!(options?.timeline instanceof ScrollTimeline))
          return animate.call(this, keyframes, options);
        const clean = (v) =>
          v.replace(/ [+-] var\(--_grow-(start|end), 0px\)/gu, '');
        return animate.call(
          this,
          keyframes.map((k) => ({
            offset: k.offset,
            '--p-start': clean(k.insetInlineStart),
            '--p-size': clean(k.inlineSize),
          })),
          options,
        );
      };
    }, drawing);
    await page.goto(
      'http://127.0.0.1:6010/iframe.html?id=carousel-prototype-p2--playground&viewMode=story',
    );
    await page.waitForSelector('mx-carousel');
    await page.waitForTimeout(800);
    const box = await page.evaluate((drawing) => {
      window.c = document.querySelector('mx-carousel');
      CSS.registerProperty({
        name: '--t-press',
        syntax: '<number>',
        inherits: true,
        initialValue: '0',
      });
      for (const item of c.children) {
        const s = new CSSStyleSheet();
        s.replaceSync(
          ':host{transition:none!important}.host{' +
            (drawing === 'in the keyframes'
              ? '--_grow-start:calc(4px*var(--t-press))!important;--_grow-end:calc(4px*var(--t-press))!important'
              : drawing === 'in the sheet'
                ? 'inset-inline-start:calc(var(--p-start) - 4px*var(--t-press))!important;inline-size:calc(var(--p-size) + 8px*var(--t-press))!important'
                : 'inset-inline-start:calc(-4px*var(--t-press))!important;inline-size:calc(100% + 8px*var(--t-press))!important') +
            '}',
        );
        item.shadowRoot.adoptedStyleSheets.push(s);
      }
      const { x, y } = c.getBoundingClientRect();
      const m = document.createElement('i');
      m.id = 'mark';
      m.style.cssText =
        'position:fixed;left:0;top:0;width:8px;height:8px;background:#f0f';
      document.body.append(m);
      return { x, y };
    }, drawing);
    await page.waitForTimeout(400);
    let at;
    if (windowed) {
      const screen = Buffer.alloc(stride * 900);
      readSync(fd, screen, 0, screen.length, offset);
      find: for (let y = 0; y < 900; y++)
        for (let x = 0; x < 1200; x++) {
          const i = y * stride + x * 4;
          if (
            screen[i] === 255 &&
            screen[i + 1] === 0 &&
            screen[i + 2] === 255
          ) {
            at =
              offset +
              Math.round(y + box.y + 41) * stride +
              Math.round(x + box.x) * 4;
            break find;
          }
        }
    }
    // The second item's width on the screen: its neighbours stand still here.
    const drawn = () => {
      const row = Buffer.alloc(340 * 4);
      readSync(fd, row, 0, row.length, at);
      const same = (i) =>
        Math.abs(row[i * 4] - row[270 * 4]) < 12 &&
        Math.abs(row[i * 4 + 1] - row[270 * 4 + 1]) < 12;
      let a = 270,
        b = 270;
      while (a > 0 && same(a - 1)) a--;
      while (b < 339 && same(b + 1)) b++;
      return b - a + 1;
    };
    const rest = windowed ? drawn() : undefined;
    const measuring = page.evaluate(async (onHost) => {
      const item = c.children[1];
      const b = item.shadowRoot.querySelector('.host');
      const animation = (onHost ? item : b).animate(
        [{ '--t-press': 0 }, { '--t-press': 1 }],
        { duration: 600, fill: 'both' },
      );
      const widths = new Set();
      while (animation.playState !== 'finished') {
        await new Promise((r) => requestAnimationFrame(r));
        widths.add(b.getBoundingClientRect().width.toFixed(1));
      }
      const end = b.getBoundingClientRect().width.toFixed(1);
      return { widths: widths.size, end };
    }, owner === 'the host');
    const seen = new Set();
    let done = false;
    void measuring.then(() => (done = true));
    while (!done) {
      if (windowed) seen.add(drawn());
      await new Promise((r) => setTimeout(r, 4));
    }
    const { widths, end } = await measuring;
    await page.waitForTimeout(200);
    // And a scroll of 60px with the value held at 1, back to the start.
    const scrolled = await page.evaluate(async () => {
      const b = c.children[1].shadowRoot.querySelector('.host');
      const f = () =>
        new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(r)),
        );
      c.style.scrollSnapType = 'none';
      c.scrollLeft = 97;
      await f();
      await f();
      return b.getBoundingClientRect().width.toFixed(1);
    });
    // The value moves again while the carousel scrolls by 194px, one stop.
    const both = await page.evaluate(async (onHost) => {
      const item = c.children[1];
      const b = item.shadowRoot.querySelector('.host');
      c.scrollLeft = 0;
      for (let i = 0; i < 3; i++)
        await new Promise((r) => requestAnimationFrame(r));
      const animation = (onHost ? item : b).animate(
        [{ '--t-press': 0 }, { '--t-press': 1 }],
        { duration: 600, fill: 'both' },
      );
      let worst = 0;
      while (animation.playState !== 'finished') {
        await new Promise((r) => requestAnimationFrame(r));
        const press = animation.effect.getComputedTiming().progress;
        const right =
          122 + (Math.min(194, c.scrollLeft) / 194) * 64 + 8 * press;
        worst = Math.max(
          worst,
          Math.abs(b.getBoundingClientRect().width - right),
        );
        c.scrollLeft += 5;
      }
      return worst.toFixed(1);
    }, owner === 'the host');
    console.log(
      'the value is read ' +
        drawing +
        ' and moves on ' +
        owner +
        ': ' +
        widths +
        ' different widths, ' +
        end +
        ' at the end (130 is right)' +
        (windowed
          ? '; on the screen ' + rest + ' at rest, then ' + [...seen].join(' ')
          : '') +
        '; halfway to the next stop ' +
        scrolled +
        ' (162 is right); moving and scrolling, off by up to ' +
        both +
        'px',
    );
    await page.context().close();
  }
await browser.close();
server?.kill();
rmSync(directory, { recursive: true });
