// Where the docked calendar stands in windows of several heights, and whether it can always be wholly inside the window
// (#936, after P1). P1's own field, moved down the window, with a last position laid over it. No source is changed.
//
// PORT=6038 node .plan/date-pickers-1/probes/after-p1/docked-room.ts <chromium|firefox|webkit>
import { engine, launch, openStory } from '../p1/shared.ts';

const VARIANTS = {
  'as P1': '',
  'beside the field before over it': `@position-try --end { position-area: inline-end span-all; }
    @position-try --start { position-area: inline-start span-all; }
    .popup { position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline, --end, --start; }`,
};
const browser = await launch();
console.log(engine, browser.version());

for (const [variant, css] of Object.entries(VARIANTS)) {
  for (const [width, height, top] of [
    [900, 900, 100],
    [900, 900, 420],
    [900, 700, 320],
    [900, 476, 200],
    [900, 476, 20],
    [620, 560, 200],
  ] as const) {
    const page = await openStory(browser, 'docked', 'lang:en-US', {
      viewport: { width, height },
    });
    const picker = page.locator('mx-docked-date-picker').first();
    await picker.evaluate(
      (element: any, [text, y]) => {
        const root = element.shadowRoot;
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(String(text));
        root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
        document.body.append(element);
        Object.assign(element.style, {
          position: 'fixed',
          insetInlineStart: '40px',
          insetBlockStart: `${y}px`,
          inlineSize: '320px',
        });
        element.max = null;
        element.value = Temporal.PlainDate.from('2026-08-31');
      },
      [css, top] as const,
    );
    await picker.locator('.toggle').click();
    await page.waitForTimeout(700);
    console.log(
      `window ${width}x${height}, field at ${top}, ${variant}: `,
      await picker.evaluate((element: any) => {
        const popup = element.shadowRoot
          .querySelector('.popup')
          .getBoundingClientRect();
        const field = element.getBoundingClientRect();
        const outside =
          Math.max(0, -popup.top) + Math.max(0, popup.bottom - innerHeight);
        const covered = Math.max(
          0,
          Math.min(popup.bottom, field.bottom) - Math.max(popup.top, field.top),
        );
        return `calendar ${popup.height.toFixed(0)} high at ${popup.top.toFixed(0)}, ${outside.toFixed(0)}px outside the window, covers ${(popup.left < field.right - 1 && popup.right > field.left + 1 ? covered : 0).toFixed(0)} of the field's ${field.height.toFixed(0)}px, from ${popup.left.toFixed(0)} to ${popup.right.toFixed(0)} across`;
      }),
    );
    await page.context().close();
  }
}

// The color of a disabled day, in a page whose system scheme is dark and whose theme is light.
for (const colorScheme of ['light', 'dark'] as const) {
  const page = await openStory(browser, 'docked', 'lang:en-US', {
    colorScheme,
  });
  const picker = page.locator('mx-docked-date-picker').first();
  await picker.locator('.toggle').click();
  await page.waitForTimeout(500);
  console.log(
    `system ${colorScheme}: `,
    await picker.evaluate((element: any) => {
      const root = element.shadowRoot;
      const color = (query: string) => {
        const node = root.querySelector(query);
        return node && getComputedStyle(node).color;
      };
      return {
        host: getComputedStyle(element).color,
        week: color('.week'),
        enabled: color(
          '.day:not([aria-disabled], .outside, .selected, [aria-current])',
        ),
        disabled: color('.day[aria-disabled]:not(.outside)'),
        calendar: getComputedStyle(root.querySelector('.popup'))
          .backgroundColor,
      };
    }),
  );
  await page.context().close();
}
await browser.close();
