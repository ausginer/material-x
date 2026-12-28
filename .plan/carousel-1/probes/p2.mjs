// The readings that prototype P2 adds to p1.mjs, on prototypes P3 and P2, in the
// stories of a running Storybook: node p2.mjs <engine> [origin] [directory for
// images]. P2's stories come from its source at 4f1648ee6, copied beside P3's to
// packages/material-x/src/carousel-p2 while this runs.
import { createRequire } from 'node:module';
import { join } from 'node:path';

const playwright = createRequire(
  new URL('../../../package.json', import.meta.url),
)('playwright');
const [engine = 'chromium', origin = 'http://127.0.0.1:6012', images] =
  process.argv.slice(2);
const browser = await playwright[engine].launch();
console.log('== ' + engine + ' ' + browser.version());

async function open(drawing, args = '', options = {}) {
  const context = await browser.newContext({
    viewport: { width: 700, height: 500 },
    ...options,
  });
  const page = await context.newPage();
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  await page.goto(
    `${origin}/iframe.html?id=carousel-prototype-${drawing.toLowerCase()}--playground&viewMode=story&args=${args}`,
  );
  await page.waitForSelector('mx-carousel');
  await page.evaluate(() => {
    globalThis.c = document.querySelector('mx-carousel');
    globalThis.boxOf = (item) => item.shadowRoot.querySelector('.host');
    globalThis.frame = () =>
      new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    globalThis.rest = async () => {
      let last = NaN;
      let same = 0;
      while (same < 12) {
        await new Promise(requestAnimationFrame);
        same = c.scrollLeft === last ? same + 1 : 0;
        last = c.scrollLeft;
      }
      // The items may still move to new places.
      const slots = [...c.shadowRoot.querySelectorAll('slot')];
      await Promise.all(
        slots
          .flatMap((slot) => slot.getAnimations())
          .map((animation) => animation.finished.catch(() => {})),
      );
    };
    globalThis.pitch = () =>
      c.children[1].offsetLeft - c.children[0].offsetLeft;
    globalThis.go = async (stop) => {
      c.scrollTo({ left: stop * pitch(), behavior: 'instant' });
      await rest();
    };
    globalThis.text = () => {
      const view = c.getBoundingClientRect();
      return (
        '@' +
        (c.scrollLeft / pitch()).toFixed(2) +
        ' [' +
        [...c.children]
          .flatMap((item, i) => {
            const b = boxOf(item).getBoundingClientRect();
            return b.right > view.left + 11 && b.left < view.right - 11
              ? [i + ':' + b.width.toFixed(0)]
              : [];
          })
          .join(' ') +
        ']'
      );
    };
  });
  await page.waitForTimeout(500);
  return page;
}

for (const drawing of ['P3', 'P2']) {
  const page = await open(drawing);

  // 1. An item that isn't shown, by the browser's focus() alone, by focus() with
  // the carousel's own reveal, and by scrollIntoView().
  for (const how of ['focus() alone', 'focus()', 'scrollIntoView() nearest']) {
    console.log(
      drawing,
      how + ':',
      await page.evaluate(async (way) => {
        const stop = (event) => event.stopImmediatePropagation();
        if (way === 'focus() alone')
          document.addEventListener('focusin', stop, true);
        const lines = [];
        for (const [from, index] of [
          [0, 3],
          [0, 6],
          [0, 9],
          [9, 5],
          [9, 2],
          [9, 0],
        ]) {
          document.activeElement.blur();
          await go(from);
          if (way.startsWith('focus')) c.children[index].focus();
          else
            c.children[index].scrollIntoView({
              inline: 'nearest',
              block: 'nearest',
            });
          await frame();
          await rest();
          lines.push('@' + from + ' to item ' + index + ' ' + text());
        }
        document.removeEventListener('focusin', stop, true);
        document.activeElement.blur();
        await go(0);
        return lines.join('; ');
      }, how),
    );
  }

  // 2. A box while the carousel scrolls and its animation is held.
  console.log(
    drawing,
    'a box, with its animation held, moves over a scroll of 300px by',
    await page.evaluate(async () => {
      c.style.scrollSnapType = 'none';
      const boxes = [...c.children].map(boxOf);
      const held = boxes.flatMap((box) => [
        ...box.getAnimations(),
        ...box.parentElement.getAnimations(),
      ]);
      for (const animation of held) animation.pause();
      await Promise.all(held.map((animation) => animation.ready));
      const before = boxes.map((box) => box.getBoundingClientRect().left);
      c.scrollLeft = 300;
      await frame();
      const moved = boxes.map((box, i) =>
        Math.abs(box.getBoundingClientRect().left - before[i]),
      );
      for (const animation of held) animation.play();
      c.scrollLeft = 0;
      c.style.scrollSnapType = '';
      return Math.max(...moved).toFixed(2) + 'px';
    }),
  );

  // 3. largemaxwidth.
  console.log(
    drawing,
    'largemaxwidth:',
    await page.evaluate(async () => {
      const lines = [];
      for (const [name, change] of [
        ['none', () => {}],
        ['attribute 120', () => c.setAttribute('largemaxwidth', '120')],
        ['property 150', () => (c.largemaxwidth = 150)],
        ['attribute removed', () => c.removeAttribute('largemaxwidth')],
        ['property 120', () => (c.largemaxwidth = 120)],
        ['property null', () => (c.largemaxwidth = null)],
      ]) {
        change();
        await frame();
        await rest();
        lines.push(name + ' ' + text() + ' (' + c.largemaxwidth + ')');
      }
      return lines.join('; ');
    }),
  );
  await page.context().close();
}

// 4. Reduced motion: each box on its cell, over the whole scroll.
for (const layout of ['multi-browse', 'hero', 'center-aligned-hero']) {
  const page = await open('P3', 'layout:' + layout, {
    reducedMotion: 'reduce',
  });
  console.log(
    layout,
    'reduced motion, a box is off its cell by up to',
    await page.evaluate(async () => {
      c.style.scrollSnapType = 'none';
      const range = c.scrollWidth - c.clientWidth;
      let greatest = 0;
      for (let i = 0; i <= 20; i++) {
        c.scrollLeft = (range * i) / 20;
        await frame();
        for (const item of c.children) {
          const a = item.getBoundingClientRect();
          const b = boxOf(item).getBoundingClientRect();
          greatest = Math.max(
            greatest,
            Math.abs(a.left - b.left),
            Math.abs(a.width - b.width),
            Math.abs(a.top - b.top),
            Math.abs(a.height - b.height),
          );
        }
      }
      return greatest.toFixed(2) + 'px';
    }),
  );
  await page.context().close();
}

// 5. The focus indicator and the shadow at each edge. P3 and P2 are
// compared pixel by pixel, and the indicator's columns are looked for.
const reader = await (await browser.newContext()).newPage();
for (const [name, dir, index] of [
  ['focus, first', 'ltr', 0],
  ['focus, last', 'ltr', 9],
  ['focus, first, right to left', 'rtl', 0],
  ['hover, first', 'ltr', 0],
  ['hover, last', 'ltr', 9],
]) {
  const shots = [];
  for (const drawing of ['P3', 'P2']) {
    const page = await open(drawing, 'dir:' + dir);
    const clip = await page.evaluate(
      async ([i, focus]) => {
        // A key first, so that the focus is visible.
        await go(i);
        if (focus) c.children[i].focus();
        await frame();
        await rest();
        const { x, y, width, height } = c.getBoundingClientRect();
        return { x: x - 4, y: y - 4, width: width + 8, height: height + 8 };
      },
      [index, name.startsWith('focus')],
    );
    if (name.startsWith('hover')) {
      const at = await page.evaluate((i) => {
        const b = boxOf(c.children[i]).getBoundingClientRect();
        return { x: b.x + b.width / 2, y: b.y + 80 };
      }, index);
      await page.mouse.move(at.x, at.y);
    }
    await page.waitForTimeout(600);
    const shot = await page.screenshot({
      clip,
      ...(images && {
        path: join(
          images,
          `${engine}-${drawing}-${name.replaceAll(/\W+/gu, '-')}.png`,
        ),
      }),
    });
    shots.push('data:image/png;base64,' + shot.toString('base64'));
    if (name.startsWith('focus')) {
      console.log(
        drawing,
        name + ': indicator',
        await page.evaluate((i) => {
          const box = boxOf(c.children[i]);
          const b = box.getBoundingClientRect();
          const view = c.getBoundingClientRect();
          const s = getComputedStyle(box);
          const out = parseFloat(s.outlineWidth) + parseFloat(s.outlineOffset);
          const { borderLeftWidth, borderRightWidth } = getComputedStyle(c);
          return (
            s.outlineStyle +
            ', reaches ' +
            out +
            'px; room at the left ' +
            (b.left - view.left - parseFloat(borderLeftWidth)).toFixed(1) +
            ', right ' +
            (view.right - parseFloat(borderRightWidth) - b.right).toFixed(1) +
            ', top ' +
            (b.top - view.top).toFixed(1) +
            ', bottom ' +
            (view.bottom - b.bottom).toFixed(1)
          );
        }, index),
      );
    }
    await page.context().close();
  }
  console.log(
    name + ': pixels that differ between P3 and P2',
    await reader.evaluate(async (sources) => {
      const [a, b] = await Promise.all(
        sources.map(async (source) => {
          const image = new Image();
          image.src = source;
          await image.decode();
          const context = new OffscreenCanvas(
            image.width,
            image.height,
          ).getContext('2d');
          context.drawImage(image, 0, 0);
          return context.getImageData(0, 0, image.width, image.height).data;
        }),
      );
      let count = 0;
      let greatest = 0;
      for (let i = 0; i < a.length; i += 4) {
        const d = Math.max(
          ...[0, 1, 2].map((k) => Math.abs(a[i + k] - b[i + k])),
        );
        if (d) count++;
        greatest = Math.max(greatest, d);
      }
      return count + ' of ' + a.length / 4 + ', by up to ' + greatest;
    }, shots),
  );
}
await browser.close();
