// Probe for the owner's condition on Q7 (b) of the time pickers' plan (#939): the low dialog with long texts of its two
// buttons, and how the picker learns that a wider dialog doesn't fit. The prototype's own dialog, with the low layout and
// the measured room laid over it. No source is changed. A Storybook of this branch has to run first (prototype-p1.md).
//
// The way that is tried: the picker reads the width that its dialog needs from its own shadow tree, and compares it with
// the window in a media query. An observer of the box around the two buttons reads it again when a text changes. Nothing
// listens to the window.
//
// node .plan/time-pickers-1/probes/long-texts.ts <chromium|firefox|webkit> [port] [folder for screenshots]
import { chromium, firefox, webkit, type Page } from 'playwright';

const name = process.argv[2] as 'chromium' | 'firefox' | 'webkit';
const port = process.argv[3] ?? '6006';
const shots = process.argv[4];
const browser = await { chromium, firefox, webkit }[name].launch();
console.log(name, browser.version());

const TEXTS = {
  English: ['en', 'Cancel', 'OK'],
  Russian: ['ru', 'Отмена', 'Подтвердить'],
  'Russian, both long': ['ru', 'Отменить', 'Подтвердить'],
  German: ['de', 'Abbrechen', 'Bestätigen'],
  'German, both long': ['de', 'Abbrechen', 'Übernehmen'],
  'Mixed, both long': ['ru', 'Abbrechen', 'Подтвердить'],
  'Two words each': ['ru', 'Отменить изменения', 'Подтвердить выбор'],
} as const;

const LOW = `
  .actions { grid-template-columns: 1fr auto; }
  .buttons { display: flex; gap: var(--_gap-actions); }
  @media (height < 376px) {
    .host.dial-view.horizontal {
      padding-block: 12px;
      row-gap: 0;
      align-items: stretch;
      .time { grid-area: 1 / 1; align-self: start; }
      .period { align-self: stretch; }
      .choice { flex: 1; inline-size: auto; }
      .dial { grid-area: 1 / 2 / 3; align-self: center; }
      .actions { grid-area: 2 / 1; align-self: end; }
    }
  }
  .host.measured { inline-size: max-content; max-inline-size: none; }
`;

async function open(
  width: number,
  height: number,
  clock: string,
  [lang, cancel, confirm]: readonly string[],
  orientation = 'horizontal',
): Promise<Page> {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  await page.addInitScript(() => {
    const own = window.matchMedia.bind(window);
    // The room of an orientation: its height is fixed, and its width is what the picker measures.
    class Room extends EventTarget {
      #query: MediaQueryList;
      readonly #height: number;
      constructor(least: number, height: number) {
        super();
        this.#height = height;
        this.#query = own(
          `(min-width: ${least}px) and (min-height: ${height}px)`,
        );
        this.#query.addEventListener('change', this.#tell);
      }
      readonly #tell = () => this.dispatchEvent(new Event('change'));
      get matches() {
        return this.#query.matches;
      }
      need(least: number) {
        this.#query.removeEventListener('change', this.#tell);
        this.#query = own(
          `(min-width: ${least}px) and (min-height: ${this.#height}px)`,
        );
        this.#query.addEventListener('change', this.#tell);
        this.#tell();
      }
    }
    const rooms = {
      vertical: new Room(304, 472),
      horizontal: new Room(572, 280),
    };
    (window as any).rooms = rooms;
    window.matchMedia = (query) =>
      (query.includes('min-height: 472px')
        ? rooms.vertical
        : query.includes('min-height: 376px')
          ? rooms.horizontal
          : own(query)) as MediaQueryList;
  });
  await page.goto(
    `http://localhost:${port}/iframe.html?viewMode=story&id=time-picker-prototype-p1--orientation`,
  );
  const picker = page.locator('mx-modal-time-picker').nth(2);
  await picker.waitFor({ state: 'attached', timeout: 90_000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  await picker.evaluate(
    (element: any, given) => {
      const root = element.shadowRoot;
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(given.css);
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
      const dialog = root.querySelector('dialog');
      const buttons = document.createElement('div');
      buttons.className = 'buttons';
      buttons.append(
        root.querySelector('.cancel'),
        root.querySelector('.confirm'),
      );
      root.querySelector('.actions').append(buttons);
      element.lang = given.lang;
      element.setAttribute('hourcycle', given.clock);
      element.setAttribute('orientation', given.orientation);
      element.querySelector('[slot=cancel]').textContent = given.cancel;
      element.querySelector('[slot=confirm]').textContent = given.confirm;
      const room = (window as any).rooms[given.orientation];
      const w = window as any;
      w.measured = 0;
      // The width that the dialog needs with its dial, read in one task, so nothing of it is drawn.
      const measure = () => {
        const before = dialog.className;
        dialog.classList.add('dial-view', 'measured');
        dialog.classList.toggle(
          'horizontal',
          given.orientation === 'horizontal',
        );
        w.needs = dialog.getBoundingClientRect().width;
        dialog.className = before;
        w.measured += 1;
        room.need(w.needs);
      };
      w.show = () => {
        element.showModal();
        measure();
      };
      new ResizeObserver(() => {
        if (dialog.open) {
          measure();
        }
      }).observe(buttons);
      w.show();
    },
    { css: LOW, lang, cancel, confirm, clock, orientation },
  );
  await page.waitForTimeout(500);
  return page;
}
const read = (page: Page) =>
  page
    .locator('mx-modal-time-picker')
    .nth(2)
    .evaluate((element: any) => {
      const root = element.shadowRoot;
      const dialog = root.querySelector('dialog');
      const box = (node: Element) => {
        const { width, height } = node.getBoundingClientRect();
        return `${Math.round(width * 10) / 10}x${Math.round(height)}`;
      };
      const view = !dialog.classList.contains('dial-view')
        ? 'scroll fields'
        : innerHeight < 376 && dialog.classList.contains('horizontal')
          ? 'low dial'
          : 'dial';
      const { left, right, top, bottom } = dialog.getBoundingClientRect();
      const isInside =
        left >= 0 && top >= 0 && right <= innerWidth && bottom <= innerHeight;
      const isScrolled =
        dialog.scrollWidth > dialog.clientWidth ||
        dialog.scrollHeight > dialog.clientHeight;
      return `needs ${Math.round((window as any).needs * 10) / 10}px, ${view}, dialog ${box(dialog)}, dial ${box(root.querySelector('.dial'))}, actions ${box(root.querySelector('.actions'))}, ${isInside && !isScrolled ? 'whole' : 'NOT WHOLE'}`;
    });

// 1. The texts, in the owner's windows and in the narrowest and the lowest of Playwright's table.
for (const [text, words] of Object.entries(TEXTS)) {
  for (const clock of ['h12', 'h23']) {
    for (const [width, height] of [
      [865, 303],
      [871, 361],
      [640, 293],
      [568, 320],
    ] as const) {
      const page = await open(width, height, clock, words);
      console.log(`${text}, ${clock}, ${width}x${height}: ${await read(page)}`);
      if (shots && height === 303)
        await page.screenshot({
          path: `${shots}/long-${name}-${clock}-${text.replaceAll(/\W+/g, '-')}.png`,
        });
      await page.close();
    }
  }
}

// 2. Material's own two layouts with the same texts.
for (const [text, words] of Object.entries(TEXTS)) {
  for (const [orientation, width, height] of [
    ['horizontal', 1200, 800],
    ['vertical', 412, 780],
    ['vertical', 360, 640],
  ] as const) {
    const page = await open(width, height, 'h12', words, orientation);
    console.log(
      `${text}, ${orientation}, ${width}x${height}: ${await read(page)}`,
    );
    await page.close();
  }
}

// 3. The window and the texts change under an open dialog.
{
  const page = await open(865, 303, 'h12', TEXTS['Two words each']);
  const needs = await page.evaluate(() => (window as any).needs as number);
  console.log(`open at 865: ${await read(page)}`);
  for (const width of [
    Math.ceil(needs),
    Math.ceil(needs) - 1,
    600,
    Math.ceil(needs) - 1,
    Math.ceil(needs),
  ]) {
    await page.setViewportSize({ width, height: 303 });
    await page.waitForTimeout(300);
    console.log(`turned to ${width}: ${await read(page)}`);
  }
  await page.setViewportSize({ width: 640, height: 303 });
  await page.waitForTimeout(300);
  console.log(`turned to 640: ${await read(page)}`);
  const write = (cancel: string, confirm: string) =>
    page
      .locator('mx-modal-time-picker')
      .nth(2)
      .evaluate(
        (element: any, [one, two]) => {
          element.querySelector('[slot=cancel]').firstChild.data = one;
          element.querySelector('[slot=confirm]').firstChild.data = two;
        },
        [cancel, confirm],
      );
  await write('Отмена', 'OK');
  await page.waitForTimeout(300);
  console.log(`short texts at 640: ${await read(page)}`);
  await write('Отменить изменения', 'Подтвердить выбор');
  await page.waitForTimeout(300);
  console.log(`long texts again at 640: ${await read(page)}`);
  console.log(
    `measured ${await page.evaluate(() => (window as any).measured as number)} times`,
  );
  await page.close();
}
await browser.close();
