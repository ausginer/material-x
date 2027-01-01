// Probe for the time pickers' plan (#939): the prototype's dialogs and its picker in the page with every text enlarged, as
// a phone's browser does it. Each scroll field and each of the dial's hour and minute buttons can keep its size
// (`repo:RD-293` gives that to `mx-scroll-field`), and so can the dial's numbers. No source is changed. A Storybook
// with the prototype's `src/time-picker/` has to run first (prototype-p1.md).
//
// node .plan/time-pickers-1/probes/enlarged-text.ts [port] [folder for screenshots]
import { chromium } from 'playwright';

const port = process.argv[2] ?? '6006';
const shots = process.argv[3];
const browser = await chromium.launch();
console.log('chromium', browser.version());

/** What keeps its size. The prototype's fields stand for `mx-scroll-field`. */
const WAYS = {
  'everything grows': '',
  'the scroll fields keep their size': '.scroller, .text',
  'the hour and the minute of the dial too': '.scroller, .text, .unit',
  'and the numbers of the dial': '.scroller, .text, .unit, .dial',
} as const;

async function read(
  story: string,
  selector: string,
  [width, height]: readonly [number, number],
  size: number,
  way: keyof typeof WAYS,
): Promise<void> {
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: true,
    hasTouch: true,
  });
  page.on('pageerror', (error) => console.log('PAGE ERROR', error.message));
  await page.goto(
    `http://127.0.0.1:${port}/iframe.html?viewMode=story&id=time-picker-prototype-p1--${story}`,
  );
  await page.waitForSelector(selector, { state: 'attached' });
  await page.addStyleTag({
    content: `html { -webkit-text-size-adjust: ${size}% !important; text-size-adjust: ${size}% !important; }`,
  });
  const line = await page.evaluate(
    async ([name, kept]) => {
      const host = document.querySelector<any>(name!)!;
      const root: ShadowRoot = host.shadowRoot;
      const sheet = new CSSStyleSheet();
      if (kept) {
        sheet.replaceSync(
          `${kept} { -webkit-text-size-adjust: none; text-size-adjust: none; }`,
        );
      }
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
      host.showModal?.();
      await document.fonts.ready;
      await new Promise((resolve) => setTimeout(resolve, 900));
      const n = (value: number) => Math.round(value * 10) / 10;
      const textBox = (element: Element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return range.getBoundingClientRect();
      };
      const parts: string[] = [];
      const dialog = root.querySelector<HTMLElement>('dialog');
      if (dialog) {
        const box = dialog.getBoundingClientRect();
        parts.push(
          `dialog ${n(box.width)}x${n(box.height)}, content ${dialog.scrollWidth}x${dialog.scrollHeight}${dialog.scrollHeight > dialog.clientHeight || dialog.scrollWidth > dialog.clientWidth ? ' SCROLLS' : ''}`,
          dialog.classList.contains('dial-view') ? 'dial' : 'scroll fields',
        );
      } else {
        const box = host.getBoundingClientRect();
        parts.push(
          `picker ${n(box.width)}x${n(box.height)}, content ${host.scrollWidth}`,
        );
      }
      const units = [...root.querySelectorAll('.unit')].filter(
        (e) => e.getClientRects().length,
      );
      for (const unit of units) {
        const box = unit.getBoundingClientRect();
        const text = textBox(unit);
        parts.push(
          `${unit.textContent} ${n(text.width)}x${n(text.height)} in ${n(box.width)}x${n(box.height)}`,
        );
      }
      for (const choice of root.querySelectorAll(
        '.period:not([hidden]) .choice',
      )) {
        const box = choice.getBoundingClientRect();
        const text = textBox(choice.querySelector('span')!);
        parts.push(
          `${choice.textContent!.trim()} ${n(text.width)}x${n(text.height)} in ${n(box.width)}x${n(box.height)}`,
        );
      }
      const numbers = [...root.querySelectorAll('.dial > .ring i')]
        .filter((e) => e.getClientRects().length && e.textContent)
        .map((e) => [e.textContent!, textBox(e)] as const);
      if (numbers.length) {
        const overlaps: string[] = [];
        numbers.forEach(([a, x], i) => {
          numbers.slice(i + 1).forEach(([b, y]) => {
            const w = Math.min(x.right, y.right) - Math.max(x.left, y.left);
            const h = Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top);
            if (w > 0.5 && h > 0.5) overlaps.push(`${a}/${b} ${n(w)}x${n(h)}`);
          });
        });
        const widest = numbers.reduce((p, c) =>
          c[1].width > p[1].width ? c : p,
        );
        const face = root.querySelector('.dial')!.getBoundingClientRect();
        const out = numbers.filter(([, r]) => {
          const reach = [r.left, r.right].flatMap((x) =>
            [r.top, r.bottom].map((y) =>
              Math.hypot(
                x - face.left - face.width / 2,
                y - face.top - face.height / 2,
              ),
            ),
          );
          return Math.max(...reach) > face.width / 2;
        });
        parts.push(
          `number ${widest[0]} ${n(widest[1].width)}x${n(widest[1].height)}`,
          `boxes that overlap: ${overlaps.join(', ') || 'none'}`,
          `boxes past the face: ${out.map(([t]) => t).join(' ') || 'none'}`,
        );
      }
      const buttons = [...root.querySelectorAll('mx-button')].map((e) => {
        const box = e
          .shadowRoot!.querySelector('.host, button')!
          .getBoundingClientRect();
        return `${n(box.width)}x${n(box.height)}`;
      });
      if (buttons.length) parts.push(`buttons ${buttons.join(', ')}`);
      return parts.join('; ');
    },
    [selector, WAYS[way]] as const,
  );
  console.log(`${story} ${width}x${height} at ${size}%: ${line}`);
  if (shots) {
    await page.screenshot({
      path: `${shots}/${story}-${width}x${height}-${size}-${Object.keys(WAYS).indexOf(way)}.png`,
    });
  }
  await page.close();
}

for (const way of Object.keys(WAYS) as (keyof typeof WAYS)[]) {
  for (const size of [100, 130, 200]) {
    if (size === 100 && way !== 'everything grows') continue;
    console.log(`\n[${way}]`);
    for (const story of ['in-dialog-12-hours', 'in-dialog-24-hours']) {
      for (const window of [
        [412, 915],
        [320, 640],
        [915, 500],
      ] as const) {
        await read(story, 'mx-modal-time-picker', window, size, way);
      }
    }
    for (const story of ['in-page-12-hours', 'in-page-24-hours']) {
      await read(story, 'mx-time-picker', [412, 915], size, way);
      await read(story, 'mx-time-picker', [320, 640], size, way);
    }
  }
}
await browser.close();
