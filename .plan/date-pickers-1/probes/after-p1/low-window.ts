// How the one-date dialog could fit the window of a phone on its side (#936, after P1's evaluation): P1's own dialog,
// with styles laid over it. No source is changed. A Storybook of this branch has to run first (prototype-p1.md).
//
// PORT=6006 SHOTS=<folder> node .plan/date-pickers-1/probes/after-p1/low-window.ts <chromium|firefox|webkit> [part of a variant's name]
import { engine, launch, openStory, shots } from '../p1/shared.ts';

/** The header beside the calendar, with the actions under the header. */
const BESIDE = `.host[open]:not(.input) {
  inline-size: min(560px, 100%);
  grid-template: 'label label label toolbar' 48px 'headline headline headline view' auto
    'switch switch switch view' auto '. . . view' minmax(0, 1fr) 'space cancel confirm view' auto
    / minmax(0, 1fr) auto auto 336px;
  &::before { grid-area: 1 / 3 / -1 / 4; justify-self: end; align-self: stretch; inline-size: 1px; block-size: auto; }
  .headline { align-self: start; padding-block: 0 4px; white-space: normal; }
  .switch::part(impl) { place-self: start; margin: 0 0 0 12px; }
  .toolbar { padding-inline: 0; }
  .months:not(.vertical), .years { block-size: calc(7 * var(--day)); }
  .months:not(.vertical) .month { padding-inline: 0; }
  .day { block-size: var(--day); line-height: var(--day); --_date-state-layer-height: min(40px, var(--day)); }
  .weekday { line-height: var(--day); }
}`;
const VARIANTS = {
  'as P1': '',
  'header beside, days of 48px': `:host { --day: 48px; } ${BESIDE}`,
  'header beside, days of 32 to 48px': `:host { --day: clamp(32px, (100vh - 56px) / 7, 48px); } ${BESIDE}`,
  'header above, days of 32 to 48px': `:host { --day: clamp(32px, (100vh - 228px) / 7, 48px); }
    .host[open]:not(.input) { .months:not(.vertical), .years { block-size: calc(7 * var(--day)); }
    .day { block-size: var(--day); line-height: var(--day); --_date-state-layer-height: min(40px, var(--day)); } .weekday { line-height: var(--day); } }`,
};
// The owner's phone on its side in Firefox and in Brave, the lowest of Playwright's table, and the narrowest.
const WINDOWS = [
  [871, 361],
  [865, 303],
  [640, 293],
  [568, 320],
] as const;
// Short upright windows.
const UPRIGHT = [
  [375, 553],
  [412, 500],
  [360, 452],
] as const;

const browser = await launch();
console.log(engine, browser.version());

for (const [variant, css] of Object.entries(VARIANTS).filter(([name]) =>
  name.includes(process.argv[3] ?? ''),
)) {
  for (const [width, height] of variant.startsWith('header above')
    ? UPRIGHT
    : WINDOWS) {
    for (const lang of ['en-US', 'de', 'fa']) {
      const page = await openStory(browser, 'modal', `lang:${lang}`, {
        viewport: { width, height },
      });
      const read = await page
        .locator('mx-modal-date-picker')
        .first()
        .evaluate(async (element: any, text) => {
          const root = element.shadowRoot;
          const sheet = new CSSStyleSheet();
          sheet.replaceSync(text);
          root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
          element.value = Temporal.PlainDate.from('2026-08-31');
          element.showModal();
          await new Promise((resolve) => setTimeout(resolve, 700));
          const dialog = root.querySelector('dialog');
          const box = (node: Element) => node.getBoundingClientRect();
          const { width: w, height: h } = box(dialog);
          const inWindow = (node: Element) => {
            const { top, bottom, left, right, height: own } = box(node);
            return (
              own > 0 &&
              top >= -0.5 &&
              left >= -0.5 &&
              bottom <= innerHeight + 0.5 &&
              right <= innerWidth + 0.5
            );
          };
          const month = root.querySelector('.month:not([inert])');
          const days = [...month.querySelectorAll('.day')].filter(
            (day: any) => day.textContent,
          );
          const day = box(days[0]!);
          const button = (name: string) =>
            root.querySelector(name).shadowRoot.querySelector('button');
          return `dialog ${Math.round(w)}x${Math.round(h)}, content ${dialog.scrollHeight}, day ${day.width.toFixed(1)}x${day.height.toFixed(1)}, days in the window ${days.filter(inWindow).length}/${days.length}, cancel ${inWindow(button('.cancel'))}, ok ${inWindow(button('.confirm'))}, ${dialog.scrollHeight > dialog.clientHeight + 1 ? 'SCROLLS' : 'fits'}`;
        }, css);
      console.log(`${width}x${height} ${lang}, ${variant}: ${read}`);
      await page.screenshot({
        path: `${shots}/low-${engine}-${width}x${height}-${lang}-${variant.replaceAll(/\W+/g, '-')}.png`,
      });
      await page.context().close();
    }
  }
}
await browser.close();
