// The readings of prototype P1, on the elements themselves, repeated on prototype
// P3, in the stories of a running Storybook: node p1.mjs <engine> [origin]. One engine at a time.
import { createRequire } from 'node:module';

const playwright = createRequire(
  new URL('../../../package.json', import.meta.url),
)('playwright');
const [engine = 'chromium', origin = 'http://127.0.0.1:6012'] =
  process.argv.slice(2);
const browser = await playwright[engine].launch();
console.log('== ' + engine + ' ' + browser.version());

async function open(story, options = {}, args = '') {
  const context = await browser.newContext({
    viewport: { width: 1200, height: 900 },
    ...options,
  });
  const page = await context.newPage();
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  await page.goto(
    `${origin}/iframe.html?id=carousel-prototype-p3--${story}&viewMode=story&args=${args}`,
  );
  await page.waitForSelector('mx-carousel');
  await page.evaluate(() => {
    globalThis.frame = () =>
      new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    // The visible boxes, from the start of the room, and the scroll in stops.
    globalThis.read = (c) => {
      const view = c.getBoundingClientRect();
      const rtl = getComputedStyle(c).direction === 'rtl';
      const items = [...c.children].filter((i) => !i.hidden);
      const boxes = items.map((item) => {
        const b = item.shadowRoot
          .querySelector('.host')
          .getBoundingClientRect();
        return {
          start: (rtl ? view.right - b.right : b.left - view.left) - 16,
          width: b.width,
        };
      });
      const room = view.width - 32;
      const pitch =
        items.length > 1
          ? Math.abs(items[1].offsetLeft - items[0].offsetLeft)
          : 1;
      return {
        stop: Math.abs(c.scrollLeft) / pitch,
        pitch,
        last: Math.round((c.scrollWidth - c.clientWidth) / pitch),
        room,
        boxes,
        shown: boxes
          .map((b, i) => ({ ...b, i }))
          .filter((b) => b.start + b.width > -5 && b.start < room + 5),
      };
    };
    globalThis.text = (c) => {
      const r = read(c);
      return (
        '@' +
        r.stop.toFixed(2) +
        ' [' +
        r.shown.map((b) => b.i + ':' + +b.width.toFixed(1)).join(' ') +
        ']'
      );
    };
    globalThis.rest = async (c) => {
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
  });
  await page.waitForTimeout(500);
  return page;
}

// 1. Each layout's first stop, and the gaps at each quarter between two stops.
for (const [story, dir] of [
  ['layouts', 'ltr'],
  ['right-to-left', 'rtl'],
  ['wide-layouts', 'ltr'],
]) {
  const page = await open(story);
  for (const line of await page.evaluate(async () => {
    const lines = [];
    for (const c of document.querySelectorAll('mx-carousel')) {
      const label = c.getAttribute('layout');
      if (label === 'uncontained' || label === 'full-screen') {
        const vertical = label === 'full-screen';
        lines.push(
          label +
            ': ' +
            [...c.children]
              .slice(0, 3)
              .map((i) => {
                const b = i.shadowRoot
                  .querySelector('.host')
                  .getBoundingClientRect();
                return b.width.toFixed(0) + 'x' + b.height.toFixed(0);
              })
              .join(' ') +
            ', scroll ' +
            (vertical
              ? c.scrollHeight - c.clientHeight
              : c.scrollWidth - c.clientWidth),
        );
        continue;
      }
      const start = text(c);
      const { pitch, last } = read(c);
      const rtl = getComputedStyle(c).direction === 'rtl';
      c.style.scrollSnapType = 'none';
      let gap = 0;
      let edge = 0;
      for (let q = 0; q <= last * 4; q++) {
        c.scrollLeft = ((rtl ? -1 : 1) * q * pitch) / 4;
        await frame();
        const { shown, room } = read(c);
        for (let i = 1; i < shown.length; i++) {
          gap = Math.max(
            gap,
            Math.abs(
              shown[i].start - shown[i - 1].start - shown[i - 1].width - 8,
            ),
          );
        }
        if (q % 4 === 0) {
          edge = Math.max(
            edge,
            Math.abs(shown[0].start),
            Math.abs(shown.at(-1).start + shown.at(-1).width - room),
          );
        }
      }
      const end = text(c);
      c.style.scrollSnapType = '';
      const rests = [];
      for (let s = 0; s <= last; s++) {
        c.scrollLeft = (rtl ? -1 : 1) * s * pitch;
        await rest(c);
        rests.push(read(c).stop.toFixed(2));
      }
      lines.push(
        label +
          ': starts ' +
          start +
          ', ends ' +
          end +
          ', greatest gap error ' +
          gap.toFixed(2) +
          'px, edge error at a stop ' +
          edge.toFixed(2) +
          'px, rests ' +
          [...new Set(rests)].join(' '),
      );
    }
    return lines;
  })) {
    console.log(dir, line);
  }
  await page.context().close();
}

// 2. Keys and presses, with the scroll position in each frame.
for (const layout of ['multi-browse', 'hero', 'center-aligned-hero']) {
  const page = await open('playground', {}, 'layout:' + layout);
  const act = async (name, action) => {
    await page.evaluate(() => {
      const c = document.querySelector('mx-carousel');
      globalThis.track = [];
      globalThis.on = true;
      const tick = () => {
        track.push(read(c).stop);
        if (on) requestAnimationFrame(tick);
      };
      tick();
    });
    await action();
    await page.waitForTimeout(100);
    console.log(
      layout,
      name,
      await page.evaluate(async () => {
        const c = document.querySelector('mx-carousel');
        await rest(c);
        on = false;
        const steps = track.slice(1).map((v, i) => v - track[i]);
        const i = [...c.children].indexOf(document.activeElement);
        const width =
          i < 0 ? '' : ' width ' + read(c).boxes[i].width.toFixed(0);
        return (
          'focus ' +
          (i < 0 ? document.activeElement.localName : 'item ' + i) +
          width +
          ' ' +
          text(c) +
          ', greatest step in a frame ' +
          Math.max(0, ...steps.map(Math.abs)).toFixed(2) +
          ', turns ' +
          steps.filter((v, k) => k && v * steps[k - 1] < 0).length
        );
      }),
    );
  };
  // From the checkbox above the carousel.
  await page.locator('input').focus();
  await act('Tab', () => page.keyboard.press('Tab'));
  if (
    await page.evaluate(
      () => document.activeElement.localName === 'mx-carousel',
    )
  ) {
    await act('Tab again', () => page.keyboard.press('Tab'));
  }
  await act('ArrowRight', () => page.keyboard.press('ArrowRight'));
  await act('ArrowRight x3', async () => {
    for (let i = 0; i < 3; i++) {
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(60);
    }
  });
  await act('End', () => page.keyboard.press('End'));
  await act('ArrowRight at the end', () => page.keyboard.press('ArrowRight'));
  await act('ArrowLeft', () => page.keyboard.press('ArrowLeft'));
  await act('Home', () => page.keyboard.press('Home'));
  await act('Tab out', () => page.keyboard.press('Tab'));
  await act('press on the second item', async () => {
    const b = await page.evaluate(() => {
      const r = document
        .querySelector('mx-carousel')
        .children[1].shadowRoot.querySelector('.host')
        .getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    });
    await page.mouse.click(b.x, b.y);
  });
  await page.context().close();
}

// 3. The tab stop of the host, and hits on every shown box at the last stop.
{
  const page = await open('item-kinds');
  console.log(
    'host tabindex: mixed, plain',
    await page.evaluate(() =>
      [...document.querySelectorAll('mx-carousel')]
        .map((c) => c.getAttribute('tabindex'))
        .join(', '),
    ),
  );
  console.log(
    'hits at each stop go to the item under the pointer',
    await page.evaluate(async () => {
      const c = document.querySelector('mx-carousel');
      const { last, pitch } = read(c);
      let wrong = 0;
      for (let s = 0; s <= last; s++) {
        c.scrollLeft = s * pitch;
        await rest(c);
        const view = c.getBoundingClientRect();
        for (const b of read(c).shown) {
          const hit = document.elementFromPoint(
            view.left + 16 + b.start + b.width / 2,
            view.top + 60,
          );
          if (!c.children[b.i].contains(hit)) wrong++;
        }
      }
      return wrong + ' wrong';
    }),
  );
  await page.context().close();
}

// 4. Items added and removed on both sides of the first large one.
{
  const page = await open('changing-items');
  const label = () =>
    page.evaluate(async () => {
      const c = document.querySelector('mx-carousel');
      await rest(c);
      const r = read(c);
      const first = Math.min(Math.round(r.stop), r.last);
      return c.children[first].textContent.trim() + ' ' + text(c);
    });
  await page.evaluate(async () => {
    const c = document.querySelector('mx-carousel');
    c.scrollLeft = 4 * read(c).pitch;
    await rest(c);
  });
  console.log('items: scrolled to the fifth:', await label());
  for (const name of [
    'Add at the end',
    'Remove the last',
    'Add at the start',
    'Remove the first',
    'Remove the first',
  ]) {
    await page.getByRole('button', { name, exact: true }).click();
    console.log('items:', name + ':', await label());
  }
  await page.context().close();
}

// 5. Reduced motion.
{
  const page = await open('layouts', { reducedMotion: 'reduce' });
  console.log(
    'reduced motion',
    await page.evaluate(async () => {
      const c = document.querySelector('mx-carousel');
      const start = text(c);
      c.scrollLeft = 1e5;
      await rest(c);
      const { boxes, room } = read(c);
      const end = boxes.at(-1);
      return (
        'starts ' +
        start +
        ', the last item ends ' +
        (room - end.start - end.width).toFixed(1) +
        'px before the end of the room'
      );
    }),
  );
  await page.context().close();
}

// 7. A resize, and a press.
{
  const page = await open('playground');
  console.log(
    'resize from the fourth item:',
    await page.evaluate(async () => {
      const c = document.querySelector('mx-carousel');
      c.scrollLeft = 3 * read(c).pitch;
      await rest(c);
      const lines = [text(c)];
      for (const width of [600, 1000, 412.5]) {
        c.parentElement.style.inlineSize = width + 'px';
        await frame();
        await rest(c);
        lines.push(width + ' ' + text(c));
      }
      c.scrollLeft = 0;
      await rest(c);
      return lines.join('; ');
    }),
  );
  const at = await page.evaluate(() => {
    const { x, y } = document
      .querySelector('mx-carousel')
      .children[1].shadowRoot.querySelector('.host')
      .getBoundingClientRect();
    return { x: x + 40, y: y + 60 };
  });
  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  await page.waitForTimeout(400);
  console.log(
    'pressed, held:',
    await page.evaluate(() => text(document.querySelector('mx-carousel'))),
  );
  await page.mouse.up();
  await page.waitForTimeout(400);
  console.log(
    'released:',
    await page.evaluate(() => text(document.querySelector('mx-carousel'))),
  );
  await page.context().close();
}

// 6. The label at each width, and the page's container query.
{
  const page = await open('adaptive-label');
  console.log(
    'labels',
    await page.evaluate(() =>
      [...document.querySelector('mx-carousel').children]
        .slice(0, 3)
        .map(
          (i) =>
            Number(
              getComputedStyle(i.shadowRoot.querySelector('.label')).opacity,
            ).toFixed(2) +
            ' ' +
            getComputedStyle(i.querySelector('.place-more')).display,
        )
        .join(', '),
    ),
  );
  await page.context().close();
}
await browser.close();
