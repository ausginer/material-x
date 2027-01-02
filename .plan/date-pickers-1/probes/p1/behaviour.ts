import type { Page } from 'playwright';
import { engine, focus, launch, openStory } from './shared.ts';

const browser = await launch();
const report = (name: string, value: unknown) => {
  console.log(
    `${name}: ${typeof value === 'string' ? value : JSON.stringify(value)}`,
  );
};
console.log(`# ${engine} ${browser.version()}`);

const MODAL = 'mx-modal-date-picker';
const DOCKED = 'mx-docked-date-picker';
const RANGE = 'mx-modal-date-range-picker';

const monthOf = async (page: Page) =>
  await page.locator(`${MODAL} .month-label`).textContent();
/** The month at the container's start, whatever the label says. */
const drawn = async (page: Page) =>
  await page.evaluate(() => {
    const root = document.querySelector('mx-modal-date-picker')!.shadowRoot!;
    const box = root.querySelector('.months')!.getBoundingClientRect();
    return [...root.querySelectorAll('.month')]
      .filter((month) => {
        const { left, right } = month.getBoundingClientRect();
        return right > box.left + 1 && left < box.right - 1;
      })
      .map((month) => month.getAttribute('aria-label'))
      .join(' + ');
  });
const isOpen = async (page: Page) =>
  await page.evaluate(() =>
    document
      .querySelector('mx-docked-date-picker')!
      .shadowRoot!.querySelector('.popup')!
      .matches(':popover-open'),
  );
const openModal = async (args = '') => {
  const page = await openStory(browser, 'modal', args);
  await page.locator('mx-button').first().click();
  await page.waitForTimeout(400);
  return page;
};

// A1
for (const lang of ['en-US', 'ar-EG']) {
  const page = await openModal(`lang:${lang}`);
  const before = await monthOf(page);
  const next = page.locator(`${MODAL} .next`);
  for (let i = 0; i < 5; i++) {
    await next.click({ delay: 0 });
  }
  await page.waitForTimeout(1500);
  report(`A1 five presses, ${lang}`, [
    before,
    await monthOf(page),
    await drawn(page),
    await focus(page),
  ]);
  const previous = page.locator(`${MODAL} .previous`);
  for (let i = 0; i < 5; i++) {
    await previous.click({ delay: 0 });
  }
  await page.waitForTimeout(1500);
  report(`A1 five back, ${lang}`, [await monthOf(page), await drawn(page)]);
  // The user's own scroll: a wheel over the months, and a press while it runs.
  if (lang === 'en-US') {
    const box = (await page.locator(`${MODAL} .months`).boundingBox())!;
    await page.mouse.move(box.x + 180, box.y + 150);
    await page.mouse.wheel(300, 0);
    await page.waitForTimeout(40);
    const during = [
      await drawn(page),
      await monthOf(page),
      await next.getAttribute('aria-label'),
    ];
    await page.evaluate(() => {
      const root = document.querySelector('mx-modal-date-picker')!.shadowRoot!;
      root.querySelector<HTMLElement>('.next')!.click();
    });
    await page.waitForTimeout(1800);
    report('A1 wheel of 300px, and a press 40ms on', [
      during,
      await monthOf(page),
      await drawn(page),
    ]);
    await page.mouse.wheel(1500, 0);
    await page.waitForTimeout(1800);
    report('A1 wheel of 1500px', [await monthOf(page), await drawn(page)]);
  }
  await page.context().close();
}

// A2
{
  const page = await openModal();
  report('A2 opens on', await focus(page));
  const lost: string[] = [];
  const press = async (key: string, times = 1) => {
    for (let i = 0; i < times; i++) {
      await page.keyboard.press(key);
      const now = await focus(page);
      if (!now.includes('.day')) {
        lost.push(`${key} ${i}: ${now}`);
      }
    }
    await page.waitForTimeout(900);
    report(`A2 ${key} ×${times}`, [
      await focus(page),
      await monthOf(page),
      await drawn(page),
    ]);
  };
  await press('ArrowRight', 12);
  await press('ArrowDown', 9);
  await press('PageDown');
  await press('PageDown', 4);
  await press('PageUp', 2);
  await press('Shift+PageDown', 2);
  await press('Home');
  await press('End');
  await press('Shift+PageUp', 30);
  report('A2 presses after which no day had focus', lost);
  await page.keyboard.press('Shift+Y');
  await page.waitForTimeout(100);
  report('A2 Shift+Y', await focus(page));
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('PageDown');
  await page.keyboard.press('PageDown');
  report('A2 years, two pages down', [
    await focus(page),
    await page.evaluate(() => {
      const root = document.querySelector('mx-modal-date-picker')!.shadowRoot!;
      return (root.activeElement as HTMLElement | null)?.textContent;
    }),
  ]);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  report('A2 Enter on a year', [await focus(page), await monthOf(page)]);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(100);
  const selected = await focus(page);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  report('A2 Enter selects, Enter confirms', [
    selected,
    await page.locator('#storybook-root pre').textContent(),
    await focus(page),
  ]);
  await page.context().close();
}

// A2, at the last month: the button that is disabled has the focus.
{
  const page = await openStory(browser, 'docked');
  await page.locator(`${DOCKED} .toggle`).click();
  const next = page.locator(`${DOCKED} .next[data-unit=years]`);
  await next.click();
  await next.click();
  await page.waitForTimeout(200);
  report('A2 docked, next year until its end', await focus(page));
  await page.context().close();
}

// A3. Chromium's own accessibility tree, through its protocol. The other two
// engines give a page no such reading, so there it is what the tree is made of.
{
  type Node = Readonly<{
    ignored: boolean;
    role?: { value: string };
    name?: { value: string };
    properties?: ReadonlyArray<{ name: string; value: { value: unknown } }>;
  }>;
  const say = async (name: string, page: Page) => {
    if (engine === 'chromium') {
      const session = await page.context().newCDPSession(page);
      const { nodes } = (await session.send(
        'Accessibility.getFullAXTree',
      )) as unknown as { nodes: readonly Node[] };
      const shown = nodes.filter(({ ignored }) => !ignored);
      const of = (role: string) =>
        shown.filter((node) => node.role?.value === role);
      report(
        `A3 ${name}, grids in the tree`,
        of('grid').map((node) => node.name?.value),
      );
      report(
        `A3 ${name}, column headers`,
        of('columnheader')
          .slice(0, 7)
          .map((node) => node.name?.value),
      );
      report(`A3 ${name}, cells`, [
        of('gridcell').length,
        ...of('gridcell')
          .filter((node) =>
            node.properties?.some(
              ({ name: key, value }) =>
                (key === 'selected' ||
                  key === 'focused' ||
                  key === 'disabled') &&
                value.value === true,
            ),
          )
          .slice(0, 4)
          .map((node) => [
            node.name?.value,
            ...(node.properties ?? [])
              .filter(({ value }) => value.value === true)
              .map(({ name: key }) => key),
          ]),
      ]);
    }
    report(
      `A3 ${name}, months: name, inert, in view`,
      await page.evaluate(() => {
        const root = document.querySelector(
          'mx-modal-date-picker, mx-modal-date-range-picker',
        )!.shadowRoot!;
        const box = root.querySelector('.months')!.getBoundingClientRect();
        return [...root.querySelectorAll<HTMLElement>('.month')].map(
          (month) => {
            const { left, right, top, bottom } = month.getBoundingClientRect();
            return [
              month.getAttribute('aria-label'),
              month.inert,
              right > box.left + 1 &&
                left < box.right - 1 &&
                bottom > box.top + 1 &&
                top < box.bottom - 1,
            ];
          },
        );
      }),
    );
  };
  let page = await openModal();
  await page.keyboard.press('Enter');
  await say('one-date', page);
  await page.context().close();
  page = await openStory(browser, 'modal-range');
  await page.locator('mx-button').first().click();
  await page.waitForTimeout(400);
  await say('range', page);
  await page.context().close();
}

// A4
{
  const page = await openStory(browser, 'docked');
  const input = page.locator(`${DOCKED} .input`);
  const toggle = page.locator(`${DOCKED} .toggle`);
  const say = async (name: string) => {
    await page.waitForTimeout(250);
    report(`A4 ${name}`, [
      (await isOpen(page)) ? 'open' : 'closed',
      await focus(page),
    ]);
  };
  await page.keyboard.press('Tab');
  await say('Tab to the field');
  await page.evaluate(() => (document.activeElement as HTMLElement).blur());
  await page.evaluate(() =>
    document.querySelector('mx-docked-date-picker')!.focus(),
  );
  await say('focus() by script');
  await input.click();
  await say('press on the field');
  await input.click();
  await say('second press on the field');
  await page.keyboard.press('Escape');
  await say('Escape in the field');
  await toggle.click();
  await say('press on the icon');
  await toggle.click();
  await say('second press on the icon');
  await page.keyboard.press('Enter');
  await say('Enter on the icon');
  await page.keyboard.press('Escape');
  await say('Escape in the calendar');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Shift+M');
  await say('Shift+M');
  await page.keyboard.press('Escape');
  await say('Escape in a list');
  await input.click();
  await page.mouse.click(20, 20);
  await say('press outside, from the field');
  await toggle.click();
  await page.mouse.click(20, 20);
  await say('press outside, from the calendar');
  await toggle.click();
  await page.locator(`${DOCKED} .cancel button`).click();
  await say('Cancel');
  await toggle.click();
  await page
    .locator(`${DOCKED} .day[tabindex]:not([aria-disabled])`)
    .nth(9)
    .click();
  await say('press on a day');
  await page.locator(`${DOCKED} .confirm button`).click();
  await say('OK');
  report('A4 the field’s text', await input.inputValue());
  await toggle.click();
  for (let i = 0; i < 14 && (await isOpen(page)); i++) {
    await page.keyboard.press('Tab');
  }
  await say('Tab out of the calendar');
  // The calendar covers the form's own buttons.
  await page.evaluate(() => {
    const button = document.createElement('button');
    button.textContent = 'Another control';
    button.style.cssText = 'position: fixed; inset: 0 auto auto 0';
    document.body.append(button);
  });
  await input.click();
  await page.getByText('Another control').click();
  await say('press on another control');
  await page.locator('mx-button').first().click();
  await page.waitForTimeout(200);
  report(
    'A4 submitted',
    await page.locator('#storybook-root output').textContent(),
  );
  await page.context().close();
}

// Typing, the page's error, the reset and the language.
{
  const page = await openStory(browser, 'docked', 'lang:de');
  const input = page.locator(`${DOCKED} .input`);
  const read = async () =>
    await page.evaluate(() => {
      const picker = document.querySelector('mx-docked-date-picker')!;
      return [
        String(picker.value),
        picker.text,
        picker.error
          ? picker.querySelector('[slot=support]')?.textContent
          : 'no error',
      ];
    });
  const events = async () =>
    await page.evaluate(() => {
      const w = window as unknown as { log?: string[] };
      if (!w.log) {
        w.log = [];
        const picker = document.querySelector('mx-docked-date-picker')!;
        for (const type of ['input', 'change']) {
          picker.addEventListener(type, () => w.log!.push(type));
        }
      }
      return w.log.splice(0);
    });
  await events();
  for (const text of [
    '30.2.2027',
    '5.1.27',
    '05.01.2027',
    '05012027',
    '2027-01-06',
    '1.1.2035',
    '',
  ]) {
    await input.fill(text);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(80);
    report(`typed “${text}”`, [...(await read()), (await events()).join(' ')]);
  }
  await input.fill('07.01.2027');
  await page.keyboard.press('Enter');
  await page.locator(`${DOCKED} .toggle`).click();
  const change = async (lang: string) => {
    await page.evaluate((value) => {
      document.querySelector('mx-docked-date-picker')!.lang = value;
    }, lang);
    await page.waitForTimeout(80);
    report(`own lang ${lang} in an open calendar`, [
      await input.inputValue(),
      await page.locator(`${DOCKED} .hint`).textContent(),
      await page.locator(`${DOCKED} .month`).getAttribute('aria-label'),
      await focus(page),
    ]);
  };
  await change('ja');
  await change('fa');
  await change('he-u-ca-hebrew');
  await page.keyboard.press('Escape');
  await input.fill('no date');
  await change('en-US');
  await page.context().close();
}
await browser.close();
