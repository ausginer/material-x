// B3: the one-date dialog in low and narrow windows, in its three views, with long German texts and in Persian.
// The docked calendar's places and the color of a disabled day are read at the end.
//
// PORT=6038 SHOTS=<folder> node .plan/date-pickers-1/probes/p2/low.ts <chromium|firefox|webkit>
import { engine, launch, openStory, shots } from './shared.ts';

const browser = await launch();
console.log('#', engine, browser.version());

for (const window of [
  [871, 361],
  [865, 303],
  [640, 293],
  [568, 320],
  [560, 280],
  [375, 553],
  [360, 452],
  [412, 780],
  [900, 700],
] as const) {
  for (const lang of ['en-US', 'de', 'fa']) {
    const page = await openStory(browser, 'modal', window, `lang:${lang}`);
    const picker = page.locator('mx-modal-date-picker').first();
    await picker.evaluate((element: any, isGerman) => {
      if (isGerman) {
        const text = (slot: string, value: string) => {
          element.querySelector(`[slot=${slot}]`).textContent = value;
        };
        text('label', 'Datum der Abreise auswählen');
        text('empty', 'Kein Datum ausgewählt');
        text('cancel', 'Abbrechen');
        text('confirm', 'Übernehmen');
        text('error', 'Geben Sie ein Datum ein, das Sie auswählen können');
      } else {
        element.value = Temporal.PlainDate.from('2026-08-31');
      }
    }, lang === 'de');
    // German has no date, so its headline is the long text. August 2026 has six weeks there too.
    for (const view of ['calendar', 'years', 'input'] as const) {
      await picker.evaluate(async (element: any, name) => {
        const root = element.shadowRoot;
        if (name === 'calendar') {
          element.showModal();
        } else if (name === 'years') {
          root.querySelector('.menu-button').click();
        } else {
          root.querySelector('.switch').click();
        }
        await new Promise((resolve) => setTimeout(resolve, 500));
        if (name === 'input') {
          // The error is the longest support text.
          const field = root.querySelector('mx-text-field');
          field.value = 'x';
          root.querySelector('.confirm').click();
          await new Promise((resolve) => setTimeout(resolve, 300));
        }
      }, view);
      const text = await picker.evaluate((element: any, name) => {
        const root = element.shadowRoot;
        const dialog = root.querySelector('dialog');
        const box = (node: Element) => node.getBoundingClientRect();
        const part = (selector: string) =>
          root
            .querySelector(selector)
            .shadowRoot.querySelector('button, .container, input');
        const frame = box(dialog);
        const isIn = (node: Element) => {
          const { top, bottom, left, right, height } = box(node);
          return (
            height > 0 &&
            top >= Math.max(0, frame.top) - 0.5 &&
            left >= Math.max(0, frame.left) - 0.5 &&
            bottom <= Math.min(innerHeight, frame.bottom) + 0.5 &&
            right <= Math.min(innerWidth, frame.right) + 0.5
          );
        };
        const cancel = part('.cancel');
        const confirm = part('.confirm');
        const result = [
          `dialog ${Math.round(frame.width)}x${Math.round(frame.height)} at ${Math.round(frame.top)}`,
          dialog.scrollHeight > dialog.clientHeight + 1
            ? `SCROLLS ${dialog.scrollHeight}`
            : 'fits',
          `actions ${isIn(cancel) && isIn(confirm) ? 'in' : 'OUT'}${box(cancel).top === box(confirm).top ? '' : ', stacked'}, end at ${Math.round(box(confirm).bottom)}`,
        ];
        const headline = root.querySelector('.headline');
        if (
          headline.scrollHeight > headline.clientHeight + 1 ||
          headline.scrollWidth > headline.clientWidth + 1
        ) {
          result.push(
            `headline CUT, ${headline.clientWidth}x${headline.clientHeight} of ${headline.scrollWidth}x${headline.scrollHeight}`,
          );
        }
        const header = [
          headline,
          root.querySelector('.switch').shadowRoot.querySelector('button'),
          root.querySelector('.actions'),
        ].map(box);
        if (
          innerWidth >= 560 &&
          innerHeight < 564 &&
          (header[0]!.bottom > header[1]!.top + 0.5 ||
            header[1]!.bottom > header[2]!.top + 0.5)
        ) {
          result.push('header OVERLAPS');
        }
        if (name === 'calendar') {
          const days = [
            ...root.querySelectorAll('.month:not([inert]) .day'),
          ].filter((day: any) => day.textContent);
          const day = box(days[0]!);
          result.push(
            `day ${day.width.toFixed(1)}x${day.height.toFixed(1)}, ${days.filter(isIn).length}/${days.length} days in`,
          );
        } else if (name === 'years') {
          const years = root.querySelector('.years');
          result.push(
            `years ${box(years).height.toFixed(0)} high, ${isIn(years) ? 'in' : 'OUT'}`,
          );
        } else {
          const input = part('mx-text-field');
          result.push(
            `field ${isIn(root.querySelector('mx-text-field').shadowRoot.querySelector('input')) ? 'in' : 'OUT'}, ends at ${Math.round(box(input).bottom)}`,
          );
        }
        return result.join('; ');
      }, view);
      console.log(`${window.join('x')} ${lang} ${view}: ${text}`);
      await page.screenshot({
        path: `${shots}/p2-${engine}-${window.join('x')}-${lang}-${view}.png`,
      });
    }
    await page.context().close();
  }
}

for (const [width, height, top] of [
  [900, 900, 100],
  [900, 900, 700],
  [900, 700, 320],
  [900, 480, 200],
  [620, 560, 200],
] as const) {
  for (const lang of ['en-US', 'fa']) {
    const page = await openStory(
      browser,
      'form',
      [width, height],
      `lang:${lang}`,
    );
    const picker = page.locator('mx-date-picker').first();
    await picker.evaluate((element: any, y) => {
      Object.assign(element.style, {
        position: 'fixed',
        zIndex: '1',
        insetInlineStart: '40px',
        insetBlockStart: `${y}px`,
        inlineSize: '320px',
      });
      element.max = null;
      element.value = Temporal.PlainDate.from('2026-08-31');
    }, top);
    await picker.locator('.toggle').click();
    await page.waitForTimeout(700);
    console.log(
      `docked, window ${width}x${height}, field at ${top}, ${lang}: ${await picker.evaluate(
        (element: any) => {
          const popup = element.shadowRoot
            .querySelector('.popup')
            .getBoundingClientRect();
          const box = element.shadowRoot
            .querySelector('.input')
            .getBoundingClientRect();
          const isOver =
            popup.left < box.right - 1 &&
            popup.right > box.left + 1 &&
            popup.top < box.bottom - 1 &&
            popup.bottom > box.top + 1;
          const isInside =
            popup.top >= -0.5 &&
            popup.left >= -0.5 &&
            popup.bottom <= innerHeight + 0.5 &&
            popup.right <= innerWidth + 0.5;
          return `${popup.width.toFixed(0)}x${popup.height.toFixed(0)} at ${popup.left.toFixed(0)}, ${popup.top.toFixed(0)}; ${isInside ? 'inside' : 'OUTSIDE'} the window, ${isOver ? 'OVER' : 'beside'} the field (${box.left.toFixed(0)}-${box.right.toFixed(0)}, ${box.top.toFixed(0)}-${box.bottom.toFixed(0)})`;
        },
      )}`,
    );
    await page.screenshot({
      path: `${shots}/p2-${engine}-docked-${width}x${height}-${top}-${lang}.png`,
    });
    await page.context().close();
  }
}

// The story's own form: the third date, with no room for the calendar below or above.
{
  const page = await openStory(browser, 'three-dates', [900, 700]);
  const picker = page.locator('mx-date-picker').nth(2);
  await picker.locator('.input').first().click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${shots}/p2-${engine}-three-dates.png` });
  console.log(
    `three-dates at 900x700, the third date: ${await picker.evaluate(
      (element: any) => {
        const popup = element.shadowRoot
          .querySelector('.popup')
          .getBoundingClientRect();
        const box = element.getBoundingClientRect();
        return `calendar at ${popup.left.toFixed(0)}, ${popup.top.toFixed(0)}, the field ends at ${box.right.toFixed(0)}`;
      },
    )}`,
  );
  await page.context().close();
}

for (const colorScheme of ['light', 'dark'] as const) {
  const page = await openStory(browser, 'form', [900, 700], '', {
    colorScheme,
  });
  const picker = page.locator('mx-date-picker').first();
  await picker.locator('.toggle').click();
  await page.waitForTimeout(500);
  console.log(
    `system ${colorScheme}: ${JSON.stringify(
      await picker.evaluate((element: any) => {
        const color = (query: string) =>
          getComputedStyle(element.shadowRoot.querySelector(query)).color;
        return {
          inherited: getComputedStyle(element).color,
          enabled: color(
            '.day:not([aria-disabled], .selected, [aria-current])',
          ),
          disabled: color('.day[aria-disabled]:not(.outside)'),
        };
      }),
    )}`,
  );
  await page.context().close();
}
await browser.close();
