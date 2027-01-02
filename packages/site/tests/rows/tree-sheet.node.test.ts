/**
 * The page tree under 840px, on the spec pages and on the component pages
 * (`repo:RD-294`): its two controls and its side sheet. The rows are those of
 * `.plan/spec-drawer-1/spec-drawer-plan.md`.
 */
import type SideSheet from '@ydinjs/material-x/side-sheet/side-sheet.js';
import { type Browser, chromium, type Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  openWithImages,
  type OpenOptions,
  scrollPage,
} from '../support/open-with-images.ts';
import '../support/require-build.ts';
import { serveSite, type SiteServer } from '../support/serve.ts';
import { DIST, ENGINE, launchBrowser } from '../support/site.ts';

type Box = Readonly<{
  top: number;
  bottom: number;
  left: number;
  right: number;
}>;

const SPEC = { path: 'spec/components/buttons', title: 'Pages' } as const;
const COMPONENT = {
  path: 'components/buttons',
  title: 'Components',
} as const;
const KINDS = [SPEC, COMPONENT] as const;
const WINDOWS = [
  [390, 844],
  [800, 900],
] as const;
const PRESSES = ['mouse', 'Enter'] as const;
type Press = (typeof PRESSES)[number];

const SUMMARY = '.spec-tree > summary';
const BUTTON = '.tree-button a';
const CURRENT = '.tree-sheet a[aria-current="page"]';
const section = (id: string) => `.tree-sheet .tree-sections a[href="#${id}"]`;

let browser: Browser;
let server: SiteServer;

beforeAll(async () => {
  [browser, server] = await Promise.all([launchBrowser(), serveSite(DIST)]);
});

afterAll(async () => {
  await Promise.all([browser.close(), server.close()]);
});

const open = (
  path: string,
  width: number,
  height: number,
  options?: OpenOptions,
): Promise<Page> =>
  openWithImages(browser, server, path, width, height, options);

/** How many times the server has served the sheet's module. */
const countSheetRequests = () =>
  server.requests.filter((request) => request.includes('/tree-sheet')).length;

/** Leaves the page for Home, and comes back to it. */
async function leaveAndReturn(page: Page): Promise<void> {
  await page.goto(`${server.url}material-x/`);
  await page.goBack();
}

const readY = (page: Page) => page.evaluate(() => scrollY);

const isOpen = (page: Page) =>
  page.evaluate(
    () => document.querySelector<SideSheet>('.tree-sheet')?.open ?? false,
  );

async function pressLink(
  page: Page,
  selector: string,
  press: Press,
): Promise<void> {
  if (press === 'mouse') {
    await page.locator(selector).click();
  } else {
    await page.locator(selector).focus();
    await page.keyboard.press('Enter');
  }
}

/** Opens the sheet with the control at `selector`, and waits for its motion. */
async function openSheet(
  page: Page,
  selector: string = BUTTON,
  press: Press = 'mouse',
): Promise<void> {
  await page.locator(selector).waitFor();
  await pressLink(page, selector, press);
  await expect.poll(() => isOpen(page)).toBe(true);
  await expect
    .poll(
      () =>
        page.evaluate(
          () =>
            document
              .querySelector('.tree-sheet')!
              .shadowRoot!.querySelector('dialog')!
              .getAnimations().length,
        ),
      // A busy machine can hold the motion's frames back.
      { timeout: 5000 },
    )
    .toBe(0);
}

/**
 * Waits until the page has stayed in its place for ten frames, so that no
 * movement goes on.
 */
const settle = (page: Page) =>
  page.evaluate(async () => {
    let still = 0;
    let place = scrollY;

    while (still < 10) {
      // oxlint-disable-next-line no-await-in-loop -- one frame at a time
      await new Promise((resolve) => {
        requestAnimationFrame(resolve);
      });
      still = scrollY === place ? still + 1 : 0;
      place = scrollY;
    }
  });

/**
 * Follows a link of the open sheet, and waits until the sheet is closed and the
 * page has moved.
 */
async function follow(
  page: Page,
  selector: string,
  press: Press = 'mouse',
): Promise<void> {
  await pressLink(page, selector, press);
  await expect.poll(() => isOpen(page)).toBe(false);
  await settle(page);
}

/** The boxes of the open sheet's parts and of its displayed links. */
function readSheet(page: Page) {
  return page.evaluate(() => {
    const boxOf = (element: Element): Box => {
      const { top, bottom, left, right } = element.getBoundingClientRect();

      return { top, bottom, left, right };
    };
    const sheet = document.querySelector('.tree-sheet')!;
    const dialog = sheet.shadowRoot!.querySelector('dialog')!;
    const content = sheet.shadowRoot!.querySelector('.content')!;
    const list = sheet.querySelector('.tree-list')!;
    const field = sheet.querySelector('.tree-filter');

    return {
      isModal: dialog.matches(':modal'),
      sheet: boxOf(dialog),
      close: boxOf(
        sheet
          .querySelector('mx-icon-button')!
          .shadowRoot!.querySelector('button')!,
      ),
      field: field && boxOf(field),
      list: boxOf(list),
      overflow: [
        content.scrollWidth - content.clientWidth,
        content.scrollHeight - content.clientHeight,
        list.scrollWidth - list.clientWidth,
      ],
      current: Array.from(
        list
          .querySelector('[aria-current="page"]')!
          .closest('li')!
          .querySelectorAll('a'),
        boxOf,
      ),
      focus: document.activeElement!.getAttribute('aria-label'),
    };
  });
}

/** Which of the two controls is in view, and is what a press there reaches. */
function readControls(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    ['.spec-tree > summary', '.tree-button'].filter((selector) => {
      const control = document.querySelector(selector)!;
      const box =
        control.shadowRoot?.querySelector('a') ??
        document.querySelector(selector)!;

      if (!box.checkVisibility()) {
        return false;
      }

      const { left, right, top, bottom } = box.getBoundingClientRect();

      return (
        document
          .elementFromPoint((left + right) / 2, (top + bottom) / 2)
          ?.closest(selector) === control
      );
    }),
  );
}

/** Marks the document, so that a row can tell whether it was loaded again. */
const markDocument = (page: Page) =>
  page.evaluate(() => {
    document.documentElement.dataset['mark'] = '';
  });

const isMarked = (page: Page) =>
  page.evaluate(() => 'mark' in document.documentElement.dataset);

const areApart = (first: Box, second: Box) =>
  first.bottom <= second.top ||
  second.bottom <= first.top ||
  first.right <= second.left ||
  second.right <= first.left;

describe('The two controls (repo:RD-294)', () => {
  for (const { path, title } of KINDS) {
    for (const [width, height] of WINDOWS) {
      it(`should have one of them in view at each place of /material-x/${path}/, in a window of ${width}×${height}`, async () => {
        const page = await open(path, width, height);

        try {
          await expect(readControls(page)).resolves.toEqual([SUMMARY]);

          for (const place of [200, 1500, 1e9]) {
            // oxlint-disable-next-line no-await-in-loop -- one place at a time
            await scrollPage(page, place);
            // oxlint-disable-next-line no-await-in-loop -- one place at a time
            await expect
              .poll(() => readControls(page))
              .toEqual(['.tree-button']);
          }

          await expect(
            page
              .getByRole('link', { name: title, exact: true })
              .and(page.locator(BUTTON))
              .count(),
          ).resolves.toBe(1);
          await scrollPage(page, 0);
          await expect.poll(() => readControls(page)).toEqual([SUMMARY]);
          await expect(
            page
              .locator(SUMMARY)
              .evaluate((summary) => [
                summary.textContent.trim(),
                summary
                  .querySelector('[data-icon]')!
                  .getAttribute('aria-hidden'),
              ]),
          ).resolves.toEqual([title, 'true']);
        } finally {
          await page.context().close();
        }
      });
    }

    for (const width of [320, 390, 800]) {
      it(`should cover no link or control with the button at the end of /material-x/${path}/, nor lie under a message, at ${width}px`, async () => {
        const isSpec = path === SPEC.path;
        // The component's tokens have the buttons that say what they copied.
        const page = await open(isSpec ? path : `${path}#tokens`, width, 844);

        try {
          await scrollPage(page, 1e9);
          await page.locator(BUTTON).waitFor();
          const read = () =>
            page.evaluate(() => {
              const boxOf = (element: Element): Box => {
                const { top, bottom, left, right } =
                  element.getBoundingClientRect();

                return { top, bottom, left, right };
              };
              const others: Box[] = [];
              const collect = (root: ParentNode) => {
                for (const element of root.querySelectorAll('*')) {
                  if (element.matches('.tree-button')) {
                    continue;
                  }

                  if (
                    element.matches('a, button, input, summary') &&
                    element.checkVisibility()
                  ) {
                    others.push(boxOf(element));
                  }

                  if (element.shadowRoot) {
                    collect(element.shadowRoot);
                  }
                }
              };
              collect(document);
              const bar = document.querySelector('body > mx-navigation-bar')!;

              return {
                button: boxOf(
                  document
                    .querySelector('.tree-button')!
                    .shadowRoot!.querySelector('a')!,
                ),
                message: boxOf(
                  document
                    .querySelector('.copy-status')!
                    .shadowRoot!.querySelector('[part="impl"]')!,
                ),
                others: others.filter(
                  ({ top, bottom }) => bottom > 0 && top < innerHeight,
                ),
                end: bar.checkVisibility()
                  ? bar.getBoundingClientRect().top
                  : innerHeight,
              };
            });
          const { button, others, end } = await read();

          expect([end - button.bottom, width - button.right]).toEqual([16, 16]);
          expect(others.length).toBeGreaterThan(5);
          expect(others.filter((other) => !areApart(button, other))).toEqual(
            [],
          );

          await page.locator('[data-token]').first().click();
          await expect
            .poll(() => page.locator('.copy-status').textContent())
            .toContain('Copied ');
          await page.locator(BUTTON).waitFor();
          const { button: later, message } = await read();

          expect(message.bottom).toBeGreaterThan(message.top);
          expect(areApart(later, message)).toBe(true);
        } finally {
          await page.context().close();
        }
      });
    }

    it(`should open the tree in place and lead to the page's start without scripts, on /material-x/${path}/`, async () => {
      const page = await open(path, 390, 844, { javaScriptEnabled: false });

      try {
        await expect(page.locator(BUTTON).isVisible()).resolves.toBe(true);
        // No frame callback runs with scripts disabled.
        await page.evaluate(() => {
          scrollTo(0, 1500);
        });
        await page.locator(BUTTON).click();
        await expect.poll(() => readY(page)).toBe(0);
        await page.keyboard.press('Tab');
        await expect(
          page.evaluate(
            (selector) => document.activeElement!.matches(selector),
            SUMMARY,
          ),
        ).resolves.toBe(true);
        await page.keyboard.press('Enter');
        await expect(
          page.locator('.spec-tree [aria-current="page"]').isVisible(),
        ).resolves.toBe(true);
      } finally {
        await page.context().close();
      }
    });

    it(`should open the tree in place while the scripts of /material-x/${path}/ are held`, async () => {
      const page = await open(path, 390, 844, { scripts: 'held' });

      try {
        await page.evaluate((selector) => {
          document.querySelector<HTMLElement>(selector)!.click();
        }, SUMMARY);
        await expect(
          page
            .locator('.spec-tree [aria-current="page"]')
            .evaluate((link) => link.checkVisibility()),
        ).resolves.toBe(true);
      } finally {
        await page.context().close();
      }
    });

    it(`should open the tree in place and lead to the page's start when the sheet of /material-x/${path}/ can't be loaded`, async () => {
      const page = await open(path, 390, 844);

      try {
        await page
          .context()
          .route('**/tree-sheet*.js', (request) => request.abort());
        await scrollPage(page, 1500);
        await page.locator(BUTTON).click();
        await expect.poll(() => readY(page)).toBe(0);
        await page.keyboard.press('Tab');
        await expect(
          page.evaluate(
            (selector) => document.activeElement!.matches(selector),
            SUMMARY,
          ),
        ).resolves.toBe(true);

        const isShown = () =>
          page.locator('.spec-tree [aria-current="page"]').isVisible();
        await page.keyboard.press('Enter');
        await expect.poll(isShown).toBe(true);
        await page.keyboard.press('Enter');
        await expect.poll(isShown).toBe(false);
      } finally {
        await page.context().close();
      }
    });
  }

  for (const { path } of KINDS) {
    it(`should show no round button on /material-x/${path}/ from 840px`, async () => {
      const page = await open(path, 840, 900);

      try {
        await scrollPage(page, 1e9);
        await page.waitForTimeout(300);
        await expect(readControls(page)).resolves.toEqual([]);
        await page.setViewportSize({ width: 800, height: 900 });
        await expect.poll(() => readControls(page)).toEqual(['.tree-button']);
      } finally {
        await page.context().close();
      }
    });

    it(`should request the sheet's module of /material-x/${path}/ at the first opening`, async () => {
      const requests = countSheetRequests();
      const page = await open(path, 390, 844);

      try {
        await scrollPage(page, 1500);
        await page.waitForTimeout(300);
        expect(countSheetRequests()).toBe(requests);
        await openSheet(page);
        expect(countSheetRequests()).toBe(requests + 1);
      } finally {
        await page.context().close();
      }
    });
  }
});

describe('The sheet (repo:RD-294)', () => {
  const TOOLTIPS = 'spec/components/tooltips';

  it('should open at the current page with its sections and the mark, under the field and the close button, which stay', async () => {
    const page = await open(TOOLTIPS, 390, 844);

    try {
      await scrollPage(page, 9000);
      await openSheet(page);
      await expect(
        page.getByRole('dialog', { name: 'Pages', exact: true }).count(),
      ).resolves.toBe(1);
      const before = await readSheet(page);

      expect(before).toMatchObject({ isModal: true, focus: 'Close' });
      // The page's link and its sections', which are more than one.
      expect(before.current.length).toBeGreaterThan(2);
      expect(
        before.current.filter(
          ({ top, bottom }) =>
            top < before.list.top || bottom > before.list.bottom,
        ),
      ).toEqual([]);
      await expect(
        page.evaluate(() => {
          const read = [...document.querySelectorAll('.tab-heading h2')].filter(
            (heading) => heading.getBoundingClientRect().top <= innerHeight / 4,
          );

          return [
            Array.from(
              document.querySelectorAll('.tree-sections [aria-current="true"]'),
              ({ textContent }) => textContent.trim(),
            ),
            [read.at(-1)!.textContent],
          ];
        }),
      ).resolves.toEqual([['Guidelines'], ['Guidelines']]);

      // The list's start and its end.
      for (const top of [0, 1e6]) {
        // oxlint-disable-next-line no-await-in-loop -- one place at a time
        await page.evaluate((y) => {
          document.querySelector('.tree-list')!.scrollTop = y;
        }, top);
        // oxlint-disable-next-line no-await-in-loop -- one place at a time
        const { list, close, field, current } = await readSheet(page);

        expect({ list, close, field }).toEqual({
          list: before.list,
          close: before.close,
          field: before.field,
        });
        expect(current[0]!.top > list.bottom).toBe(top === 0);
      }
    } finally {
      await page.context().close();
    }
  });

  it('should draw the tree as the column does', async () => {
    /** The look of the current page's link, a section's and the marked one. */
    const readLook = (page: Page) =>
      page.evaluate(() => {
        const list = document.querySelector('.tree-list')!;
        const { left } = list.getBoundingClientRect();

        return [
          'a[aria-current="page"]',
          '.tree-sections a:not([aria-current])',
          '.tree-sections a[aria-current]',
          '.tree-group > summary',
        ].map((selector) => {
          const link = list.querySelector(selector)!;
          const style = getComputedStyle(link);

          return [
            link.getBoundingClientRect().left - left,
            link.getBoundingClientRect().height,
            style.color,
            style.backgroundColor,
            style.paddingInlineStart,
            style.borderInlineStart,
            style.font,
            style.letterSpacing,
            style.textDecorationLine,
            getComputedStyle(link.closest('ul, div')!).listStyleType,
          ];
        });
      });
    const [narrow, wide] = await Promise.all([
      open(`${TOOLTIPS}#guidelines`, 390, 844),
      open(`${TOOLTIPS}#guidelines`, 1000, 844),
    ]);

    try {
      await openSheet(narrow);
      await narrow.mouse.move(5, 5);
      await expect
        .poll(() => wide.locator('.tree-sections a[aria-current]').count())
        .toBe(1);

      await expect(readLook(narrow)).resolves.toEqual(await readLook(wide));
    } finally {
      await Promise.all([narrow.context().close(), wide.context().close()]);
    }
  });

  it('should hide the sections in the Markdown view, as the column does', async () => {
    const page = await open(SPEC.path, 390, 844);

    try {
      await page.locator('mx-switch-button[value="markdown"]').click();
      await openSheet(page, SUMMARY);
      await expect(
        page.locator('.tree-sheet .tree-sections').isVisible(),
      ).resolves.toBe(false);
    } finally {
      await page.context().close();
    }
  });

  it("should keep the page's one tree, with an opened group and the filter's text, from one opening to the next and in the column", async () => {
    const page = await open(SPEC.path, 390, 844);
    const styles = page.locator('.tree-group[data-group="styles"]');
    const isGroupOpen = () =>
      styles.evaluate((group) => (group as HTMLDetailsElement).open);
    const readText = () => page.locator('.tree-filter input').inputValue();
    const readShown = () =>
      page.evaluate(() =>
        Array.from(
          document.querySelectorAll<HTMLElement>('.tree-group > ul > li'),
        )
          .filter((item) => item.checkVisibility())
          .map((item) => item.querySelector('a')!.textContent.trim()),
      );

    try {
      await openSheet(page, SUMMARY);
      await expect(isGroupOpen()).resolves.toBe(false);
      await styles.locator('summary').click();
      await page.keyboard.press('Escape');
      await expect.poll(() => isOpen(page)).toBe(false);
      await openSheet(page, SUMMARY);
      await expect(isGroupOpen()).resolves.toBe(true);

      await page.locator('.tree-filter input').fill('chip');
      await expect.poll(readShown).toEqual(['Chips']);
      await page.keyboard.press('Escape');
      await expect.poll(() => isOpen(page)).toBe(false);
      await openSheet(page, SUMMARY);
      await expect(readText()).resolves.toBe('chip');
      await expect(readShown()).resolves.toEqual(['Chips']);

      await page.setViewportSize({ width: 1000, height: 844 });
      await expect
        .poll(() => page.locator('.spec-tree .tree-list').isVisible())
        .toBe(true);
      await expect(readText()).resolves.toBe('chip');
      await expect(readShown()).resolves.toEqual(['Chips']);
      await expect(
        page.evaluate(() => {
          const links = Array.from(
            document.querySelectorAll('.tree-list a'),
            (link) => link.getAttribute('href'),
          );

          return [
            document.querySelectorAll('.tree-list').length,
            links.length - new Set(links).size,
          ];
        }),
      ).resolves.toEqual([1, 0]);
    } finally {
      await page.context().close();
    }
  });

  for (const { path } of KINDS) {
    it(`should fit the window on /material-x/${path}/ from 240px, and leave 48px of the page beside it from 320px`, async () => {
      const page = await open(path, 240, 844);

      try {
        await openSheet(page, SUMMARY);

        for (const width of [240, 320, 360, 390, 800]) {
          // oxlint-disable-next-line no-await-in-loop -- one width at a time
          await page.setViewportSize({ width, height: 844 });
          // oxlint-disable-next-line no-await-in-loop -- one width at a time
          const { sheet, list, field, overflow, close } = await readSheet(page);

          expect(overflow, `${width}px`).toEqual([0, 0, 0]);
          expect(sheet.right, `${width}px`).toBe(width);
          expect(sheet.left, `${width}px`).toBeGreaterThanOrEqual(
            width < 320 ? 0 : 48,
          );

          for (const part of [list, field ?? list, close]) {
            expect(part.left, `${width}px`).toBeGreaterThanOrEqual(sheet.left);
            expect(part.right, `${width}px`).toBeLessThanOrEqual(sheet.right);
          }
        }
      } finally {
        await page.context().close();
      }
    });
  }

  const CLOSES = ['the close button', 'Escape', 'a press beside it'] as const;

  /** Reads what an open sheet must not change, scrolls, and closes the sheet. */
  async function closeInPlace(
    page: Page,
    control: string,
    close: (typeof CLOSES)[number],
  ): Promise<void> {
    const read = () =>
      page.evaluate(() => ({
        y: scrollY,
        width: document.querySelector('main')!.getBoundingClientRect().width,
        steps: history.length,
        address: location.href,
      }));
    const before = await read();
    await openSheet(page, control);
    const { list } = await readSheet(page);

    // The page's part, and then the list, past its end.
    for (const x of [20, (list.left + list.right) / 2]) {
      // oxlint-disable-next-line no-await-in-loop -- one place at a time
      await page.mouse.move(x, 500);

      for (let turn = 0; turn < 8; turn++) {
        // oxlint-disable-next-line no-await-in-loop -- one turn at a time
        await page.mouse.wheel(0, 500);
      }

      // oxlint-disable-next-line no-await-in-loop -- after the turns
      await page.waitForTimeout(400);
    }

    await page.keyboard.press('End');
    await page.waitForTimeout(200);
    await expect(read()).resolves.toEqual(before);

    if (close === 'Escape') {
      await page.keyboard.press('Escape');
    } else if (close === 'a press beside it') {
      await page.mouse.click(20, 500);
    } else {
      await page.locator('.tree-sheet mx-icon-button').click();
    }

    await expect.poll(() => isOpen(page)).toBe(false);
    await page.waitForTimeout(300);
    await expect(read()).resolves.toEqual(before);
    await expect(
      page.evaluate(
        (selector) => document.activeElement!.matches(selector),
        control === BUTTON ? '.tree-button' : control,
      ),
    ).resolves.toBe(true);
    // The page scrolls again.
    await page.mouse.move(200, 400);
    await page.mouse.wheel(0, 300);
    await expect.poll(() => readY(page)).toBe(before.y + 300);
  }

  for (const { path } of KINDS) {
    for (const close of CLOSES) {
      it(`should leave the reader of /material-x/${path}/ in their place when ${close} closes it`, async () => {
        const page = await open(path, 390, 844);

        try {
          await closeInPlace(page, SUMMARY, close);
          await scrollPage(page, 1000);
          await closeInPlace(page, BUTTON, close);
        } finally {
          await page.context().close();
        }
      });
    }
  }

  // Playwright hides the scrollbars, which take room on a computer.
  it.runIf(ENGINE === 'chromium')(
    'should keep the width of a page whose scrollbar takes room',
    async () => {
      const withScrollbars = await chromium.launch({
        channel: 'chromium',
        ignoreDefaultArgs: ['--hide-scrollbars'],
      });

      try {
        const page = await openWithImages(
          withScrollbars,
          server,
          SPEC.path,
          700,
          844,
        );

        await expect(
          page.evaluate(
            () => innerWidth - document.documentElement.clientWidth,
          ),
        ).resolves.toBeGreaterThan(5);
        await scrollPage(page, 3000);
        await closeInPlace(page, BUTTON, 'the close button');
      } finally {
        await withScrollbars.close();
      }
    },
  );

  for (const { path } of KINDS) {
    it(`should keep the text of /material-x/${path}/ in its place when it takes a tree that was open in place`, async () => {
      const page = await open(path, 390, 844);

      try {
        // As a reader opens it before the page's scripts have run.
        await page.evaluate(() => {
          document.querySelector<HTMLDetailsElement>('.spec-tree')!.open = true;
        });
        const readTop = () =>
          page.evaluate(() =>
            Math.round(
              document.querySelector('main h1')!.getBoundingClientRect().top,
            ),
          );
        await scrollPage(page, (await readTop()) + 300);
        const before = [await readTop(), await readY(page)] as const;
        await openSheet(page);

        expect(await readTop()).toBe(before[0]);
        expect(await readY(page)).toBeLessThan(before[1] - 100);
      } finally {
        await page.context().close();
      }
    });
  }

  for (const { path } of KINDS) {
    it(`should close, and put the tree of /material-x/${path}/ in its column at the current page, when the window becomes wide`, async () => {
      const page = await open(path, 390, 844);

      try {
        await scrollPage(page, 1500);
        await openSheet(page);
        await page.setViewportSize({ width: 1000, height: 844 });
        await expect.poll(() => isOpen(page)).toBe(false);
        await expect(readControls(page)).resolves.toEqual([]);
        await expect(
          page.evaluate(() => {
            const list = document.querySelector('.spec-tree .tree-list')!;
            const current = list.querySelector('[aria-current="page"]')!;
            const box = list.getBoundingClientRect();
            const link = current.getBoundingClientRect();

            return (
              box.right <=
                document.querySelector('main h1')!.getBoundingClientRect()
                  .left &&
              link.top >= box.top &&
              link.bottom <= box.bottom
            );
          }),
        ).resolves.toBe(true);
        // The page scrolls.
        await scrollPage(page, 500);
        await page.mouse.move(700, 400);
        await page.mouse.wheel(0, 300);
        await expect.poll(() => readY(page)).toBe(800);
      } finally {
        await page.context().close();
      }
    });
  }
});

describe('A link of the sheet that stays on the page (repo:RD-294)', () => {
  const readHeadingTop = (page: Page, id: string) =>
    page.evaluate(
      (name) =>
        Math.round(document.getElementById(name)!.getBoundingClientRect().top),
      id,
    );

  for (const press of PRESSES) {
    it(`should lead to a section by ${press}, from which Tab goes on, and back`, async () => {
      const page = await open(SPEC.path, 390, 844);

      try {
        await scrollPage(page, 3000);
        await openSheet(page, BUTTON, press);
        await follow(page, section('accessibility'), press);
        await expect.poll(() => readHeadingTop(page, 'accessibility')).toBe(64);
        await page.keyboard.press('Tab');
        await expect(
          page.evaluate(() => {
            const first = document
              .getElementById('accessibility')!
              .closest('.tab-heading')!
              .querySelector('a');

            return document.activeElement === first;
          }),
        ).resolves.toBe(true);

        await page.goBack();
        await expect.poll(() => readY(page)).toBe(3000);
      } finally {
        await page.context().close();
      }
    });

    for (const fragment of ['', '#page-start']) {
      it(`should lead to the start of a spec page by ${press} twice, and back to each place, on a page opened ${fragment ? "at the start's address" : 'with no fragment'}`, async () => {
        const page = await open(`${SPEC.path}${fragment}`, 390, 844);

        try {
          await markDocument(page);

          for (const place of [3000, 5000]) {
            // oxlint-disable-next-line no-await-in-loop -- one press at a time
            await scrollPage(page, place);
            // oxlint-disable-next-line no-await-in-loop -- one press at a time
            await openSheet(page);
            // oxlint-disable-next-line no-await-in-loop -- one press at a time
            await follow(page, CURRENT, press);
            // oxlint-disable-next-line no-await-in-loop -- one press at a time
            await expect.poll(() => readY(page)).toBe(0);
          }

          for (const place of [5000, 3000]) {
            // oxlint-disable-next-line no-await-in-loop -- one step at a time
            await page.goBack();
            // oxlint-disable-next-line no-await-in-loop -- one step at a time
            await expect.poll(() => readY(page)).toBe(place);
          }

          await expect(isMarked(page)).resolves.toBe(true);
        } finally {
          await page.context().close();
        }
      });
    }

    // One press, because Chromium's Back is right after a second one.
    for (const [width, height] of WINDOWS) {
      for (const [name, selector] of [
        ["another section's link", section('accessibility')],
        ["the same section's link", section('specs')],
        ["the current page's link", CURRENT],
      ] as const) {
        it(`should lead back to the place of a press on ${name} by ${press}, for a reader who read on from a section's address, in a window of ${width}×${height}`, async () => {
          const page = await open(`${SPEC.path}#specs`, width, height);

          try {
            // Firefox keeps a fraction of a pixel less exactly than a whole one.
            const place = Math.round(await readY(page)) + 1500;
            expect(place).toBeGreaterThan(height + 1500);
            await scrollPage(page, place);
            await openSheet(page);
            await follow(page, selector, press);
            await expect.poll(() => readY(page)).not.toBe(place);

            await page.goBack();
            await expect.poll(() => readY(page)).toBe(place);
          } finally {
            await page.context().close();
          }
        });
      }
    }
  }

  /**
   * The place, the section that is shown and the tab that is selected. Firefox
   * restores a place to half a pixel.
   */
  const readView = (page: Page) =>
    page.evaluate(() => [
      Math.round(scrollY),
      ...[...document.querySelectorAll('.component-section')]
        .filter((each) => each.checkVisibility())
        .map(({ id }) => id),
      ...Array.from(
        document.querySelectorAll('.section-bar mx-link-tab[selected]'),
        (tab) => tab.getAttribute('href'),
      ),
    ]);

  for (const [name, fragment, tab, shown] of [
    ['in Playground, with no fragment', '', null, 'playground'],
    ['in Tokens, opened at its address', '#tokens', null, 'tokens'],
    ['in Tokens, reached by its tab', '', 'tokens', 'tokens'],
  ] as const) {
    describe(`on a component page, ${name}`, () => {
      /** The page, with the reader at a place of their own in the section. */
      async function readOn(): Promise<readonly [page: Page, place: number]> {
        const page = await open(`${COMPONENT.path}${fragment}`, 390, 844);

        if (tab) {
          await page
            .locator(`.section-bar mx-link-tab[href="#${tab}"]`)
            .click();
          await expect.poll(async () => (await readView(page))[1]).toBe(tab);
        }

        const place = Math.round(await readY(page)) + 700;
        await scrollPage(page, place);
        await expect(readView(page)).resolves.toEqual([
          place,
          shown,
          `#${shown}`,
        ]);
        await markDocument(page);

        return [page, place];
      }

      async function goToStart(page: Page): Promise<void> {
        await openSheet(page);
        await follow(page, CURRENT);
        await expect
          .poll(() => readView(page))
          .toEqual([0, 'playground', '#playground']);
      }

      it('should lead to the start with the first section, and back to the place and the section each time', async () => {
        const [page, place] = await readOn();

        try {
          const view = [place, shown, `#${shown}`];
          await goToStart(page);
          await scrollPage(page, 600);
          await goToStart(page);

          await page.goBack();
          await expect
            .poll(() => readView(page))
            .toEqual([600, 'playground', '#playground']);
          await page.goBack();
          await expect.poll(() => readView(page)).toEqual(view);
          // Each time, so also after Forward.
          await page.goForward();
          await expect
            .poll(() => readView(page))
            .toEqual([600, 'playground', '#playground']);
          await page.goBack();
          await expect.poll(() => readView(page)).toEqual(view);
          await expect(isMarked(page)).resolves.toBe(true);
        } finally {
          await page.context().close();
        }
      });

      for (const way of ['a reload', 'a return from another page'] as const) {
        it(`should be at the reader's last place after Back and ${way}`, async () => {
          const [page, place] = await readOn();

          try {
            await goToStart(page);
            await page.goBack();
            await expect
              .poll(async () => (await readView(page))[0])
              .toBe(place);
            await scrollPage(page, place - 300);
            // The place is kept once the scroll has ended.
            await page.waitForTimeout(300);

            if (way === 'a reload') {
              await page.reload();
            } else {
              await leaveAndReturn(page);
            }

            await expect
              .poll(() => readView(page))
              .toEqual([place - 300, shown, `#${shown}`]);
          } finally {
            await page.context().close();
          }
        });
      }
    });
  }
});

describe('The movement to a place on the page (repo:RD-294)', () => {
  const COLUMN = [1280, 900] as const;
  const PHONE = [390, 844] as const;
  const inColumn = (id: string) => `.spec-tree .tree-sections a[href="#${id}"]`;

  /**
   * Starts to record the distance of the element with `id` from the window's
   * top, after each frame that changes it. The distance and not the page's place,
   * because an image that loads can move the element.
   */
  const recordTops = (page: Page, id: string) =>
    page.evaluate((name) => {
      const target = document.getElementById(name)!;
      const tops: number[] = [];
      const read = () => {
        const { top } = target.getBoundingClientRect();

        if (top !== tops.at(-1)) {
          tops.push(top);
        }
      };
      const record = () => {
        // After the frame's other callbacks, and after it is drawn.
        setTimeout(read);
        requestAnimationFrame(record);
      };
      read();
      record();
      Object.assign(window, { __tops: tops });
    }, id);

  const readTops = (page: Page) =>
    page.evaluate(() => (window as unknown as { __tops: number[] }).__tops);

  /**
   * The tops that a press gives, once the page is still. The first is the one
   * before the press, and the last is the element's place.
   */
  async function readMovement(
    page: Page,
    id: string,
    press: () => Promise<void>,
  ): Promise<readonly number[]> {
    await recordTops(page, id);
    await press();
    await expect
      .poll(async () => (await readTops(page)).length)
      .toBeGreaterThan(1);
    await settle(page);

    return await readTops(page);
  }

  /** Expects a movement of at most two windows, which only gets nearer. */
  function expectMovement(tops: readonly number[], height: number): void {
    const end = tops.at(-1)!;
    const way = tops.slice(1).map((top) => Math.abs(top - end));

    expect(way.length, String(tops)).toBeGreaterThan(1);
    expect(way[0], String(tops)).toBeLessThanOrEqual(2 * height + 1);
    expect(
      way.filter((distance, index) => index > 0 && distance >= way[index - 1]!),
      String(tops),
    ).toEqual([]);
    expect(
      new Set(tops.slice(0, -1).map((top) => Math.sign(top - end))).size,
      String(tops),
    ).toBe(1);
  }

  for (const [start, place] of [
    ['top', 0],
    ['end', 1e9],
  ] as const) {
    it(`should lead from the ${start} of a spec page to a section, by a link of the sheet`, async () => {
      const page = await open(SPEC.path, ...PHONE);

      try {
        await scrollPage(page, place);
        await openSheet(page, place ? BUTTON : SUMMARY);
        const tops = await readMovement(page, 'guidelines', () =>
          follow(page, section('guidelines')),
        );

        expectMovement(tops, PHONE[1]);
        expect(Math.round(tops.at(-1)!)).toBe(64);
      } finally {
        await page.context().close();
      }
    });

    it(`should lead from the ${start} of a spec page to a section, by a link of the column`, async () => {
      const page = await open(SPEC.path, ...COLUMN);

      try {
        await scrollPage(page, place);
        const tops = await readMovement(page, 'guidelines', () =>
          page.locator(inColumn('guidelines')).click(),
        );

        expectMovement(tops, COLUMN[1]);
        expect(Math.round(tops.at(-1)!)).toBe(64);
        expect(new URL(page.url()).hash).toBe('#guidelines');
      } finally {
        await page.context().close();
      }
    });
  }

  it('should lead to a section by a link of a tree that is open in place', async () => {
    const page = await open(SPEC.path, ...PHONE);

    try {
      await page.evaluate(() => {
        document.querySelector<HTMLDetailsElement>('.spec-tree')!.open = true;
      });
      const tops = await readMovement(page, 'guidelines', () =>
        page.locator(inColumn('guidelines')).click(),
      );

      expectMovement(tops, PHONE[1]);
      expect(Math.round(tops.at(-1)!)).toBe(64);
    } finally {
      await page.context().close();
    }
  });

  for (const path of [SPEC.path, COMPONENT.path, `${COMPONENT.path}#tokens`]) {
    it(`should lead to the start of /material-x/${path} by the current page's link and by the round button alone`, async () => {
      const page = await open(path, ...PHONE);

      try {
        await scrollPage(page, 1e9);
        await openSheet(page);
        expectMovement(
          await readMovement(page, 'page-start', () => follow(page, CURRENT)),
          PHONE[1],
        );
        await expect(readY(page)).resolves.toBe(0);

        // The sheet can't be loaded, so the button leads to the start.
        await page
          .context()
          .route('**/tree-sheet*.js', (request) => request.abort());
        await page.reload();
        await page.waitForFunction(() =>
          customElements.get('mx-link-icon-button'),
        );
        await scrollPage(page, 1500);
        await page.locator(BUTTON).waitFor();
        expectMovement(
          await readMovement(page, 'page-start', () =>
            page.locator(BUTTON).click(),
          ),
          PHONE[1],
        );
        await expect(readY(page)).resolves.toBe(0);
      } finally {
        await page.context().close();
      }
    }, 60_000);
  }

  for (const component of ['date-pickers', 'icon-buttons', 'badges']) {
    for (const id of ['specs', 'guidelines', 'accessibility']) {
      for (const [start, place] of [
        ['top', 0],
        ['end', 1e9],
      ] as const) {
        it(`should end at #${id} of the ${component} page from its ${start}, also when images without a height load on the way`, async () => {
          const page = await open(`spec/components/${component}`, ...COLUMN);

          try {
            let images = 0;
            await page.context().route('**/*', async (request) => {
              if (request.request().resourceType() === 'image') {
                images += 1;
                const delay = 150 + 100 * (images % 4);
                await new Promise((resolve) => {
                  setTimeout(resolve, delay);
                });
              }

              await request.fallback();
            });
            await scrollPage(page, place);
            await page.locator(inColumn(id)).click();
            await page.waitForTimeout(1500);
            await settle(page);
            expect(
              Math.abs(
                (await page
                  .locator(`[id="${id}"]`)
                  .evaluate((heading) => heading.getBoundingClientRect().top)) -
                  64,
              ),
            ).toBeLessThanOrEqual(1);
          } finally {
            await page.context().close();
          }
        });
      }
    }
  }

  it('should jump with reduced motion', async () => {
    const [narrow, wide] = await Promise.all([
      open(SPEC.path, ...PHONE, { reducedMotion: 'reduce' }),
      open(SPEC.path, ...COLUMN, { reducedMotion: 'reduce' }),
    ]);

    try {
      await openSheet(narrow, SUMMARY);

      for (const [page, press] of [
        [narrow, () => follow(narrow, section('guidelines'))],
        [wide, () => wide.locator(inColumn('guidelines')).click()],
      ] as const) {
        // oxlint-disable-next-line no-await-in-loop -- one page at a time
        const tops = await readMovement(page, 'guidelines', press);

        expect(tops, String(tops)).toHaveLength(2);
        expect(Math.round(tops[1]!)).toBe(64);
      }
    } finally {
      await Promise.all([narrow.context().close(), wide.context().close()]);
    }
  });

  /**
   * Presses the link at `selector`, runs `act` in the page `delay` ms later, and
   * returns the place at that time. The times are the page's own, because a
   * message to a busy browser can take longer than the movement.
   */
  const interrupt = (
    page: Page,
    selector: string,
    delay: number,
    act: 'back' | 'open' | 'wheel' | 'touchstart' | 'keydown',
  ) =>
    page.evaluate(
      async ([link, ms, name]) => {
        document.querySelector<HTMLElement>(link)!.click();
        await new Promise((resolve) => {
          setTimeout(resolve, ms);
        });
        const place = scrollY;

        if (name === 'back') {
          history.back();
        } else if (name === 'open') {
          document.querySelector<HTMLElement>('.tree-button')!.click();
        } else {
          document.body.dispatchEvent(new Event(name, { bubbles: true }));
        }

        return place;
      },
      [selector, delay, act] as const,
    );

  for (const [name, path, size, link, id] of [
    [
      'in the sheet of a spec page',
      SPEC.path,
      PHONE,
      section('accessibility'),
      'accessibility',
    ],
    [
      'in the column of a spec page',
      SPEC.path,
      COLUMN,
      inColumn('accessibility'),
      'accessibility',
    ],
    [
      'in the sheet of a component page',
      `${COMPONENT.path}#tokens`,
      PHONE,
      CURRENT,
      'page-start',
    ],
  ] as const) {
    it(`should end at Back, which leads to the place of the press, ${name}`, async () => {
      const page = await open(path, size[0], size[1]);
      const readPlace = async () => Math.round(await readY(page));

      try {
        for (const delay of [60, 250]) {
          // oxlint-disable-next-line no-await-in-loop -- one press at a time
          await scrollPage(page, 3000);

          if (size === PHONE) {
            // oxlint-disable-next-line no-await-in-loop -- one press at a time
            await openSheet(page);
          }

          // oxlint-disable-next-line no-await-in-loop -- one press at a time
          const way = await interrupt(page, link, delay, 'back');

          // The page was on its way.
          expect(way).not.toBe(3000);
          // oxlint-disable-next-line no-await-in-loop -- one press at a time
          await expect.poll(readPlace).toBe(3000);
          // oxlint-disable-next-line no-await-in-loop -- one press at a time
          await page.waitForTimeout(1000);
          // oxlint-disable-next-line no-await-in-loop -- one press at a time
          await expect(readPlace()).resolves.toBe(3000);
        }

        // After a movement that has ended, Back jumps.
        if (size === PHONE) {
          await openSheet(page);
          await follow(page, link);
        } else {
          await page.locator(link).click();
          await settle(page);
        }

        const tops = await readMovement(page, id, async () => {
          await page.goBack();
        });

        expect(tops, String(tops)).toHaveLength(2);
        await expect(readPlace()).resolves.toBe(3000);
      } finally {
        await page.context().close();
      }
    });
  }

  const readHeading = (page: Page) =>
    page.evaluate(
      () => document.getElementById('guidelines')!.getBoundingClientRect().top,
    );

  for (const act of ['wheel', 'touchstart', 'keydown'] as const) {
    it(`should end at the reader's ${act}, and leave the page to them`, async () => {
      const page = await open(SPEC.path, ...COLUMN);

      try {
        const place = await interrupt(page, inColumn('guidelines'), 100, act);
        await page.waitForTimeout(1000);
        const top = await readHeading(page);

        expect(top).toBeGreaterThan(65);
        await expect(readY(page)).resolves.toBe(place);

        await page.mouse.move(700, 400);
        await page.mouse.wheel(0, -200);
        await expect
          .poll(async () => Math.round(await readHeading(page)))
          .toBe(Math.round(top + 200));
      } finally {
        await page.context().close();
      }
    });
  }

  it('should end when the sheet opens, and leave the page where it is', async () => {
    const page = await open(SPEC.path, ...PHONE);

    try {
      await scrollPage(page, 3000);
      await openSheet(page);
      const place = await interrupt(page, section('guidelines'), 100, 'open');
      await expect.poll(() => isOpen(page)).toBe(true);
      const opened = await readY(page);
      expect(opened).toBeGreaterThanOrEqual(place);
      expect(await readHeading(page)).toBeGreaterThan(65);

      await page.waitForTimeout(1000);
      await expect(readY(page)).resolves.toBe(opened);
      await page.keyboard.press('Escape');
      await expect.poll(() => isOpen(page)).toBe(false);
      await settle(page);
      await expect(readY(page)).resolves.toBe(opened);
    } finally {
      await page.context().close();
    }
  });

  it('should not start at a load, a reload, a return, a link from another page or an edited address', async () => {
    const page = await open(SPEC.path, ...COLUMN);

    try {
      // In each document, from its first frame on.
      await page.context().addInitScript(() => {
        const places: number[] = [];
        const record = () => {
          if (scrollY !== places.at(-1)) {
            places.push(scrollY);
          }

          requestAnimationFrame(record);
        };
        record();
        Object.assign(window, { __places: places });
      });
      const address = `${server.url}material-x/${SPEC.path}/`;
      const steps: ReadonlyArray<readonly [string, () => Promise<unknown>]> = [
        // From another page, so that the address isn't a step on this one.
        ['load', () => page.goto(`${address}#specs`)],
        ['reload', () => page.reload()],
        ['return', () => leaveAndReturn(page)],
        [
          'link from another page',
          async () => {
            await page.goto(`${server.url}material-x/`);
            await page.evaluate((href) => {
              const link = document.createElement('a');
              link.href = href;
              document.body.append(link);
              link.click();
            }, `${address}#specs`);
            await page.waitForURL(/#specs$/u);
          },
        ],
        [
          'edited address',
          () =>
            page.evaluate(() => {
              location.hash = '#guidelines';
            }),
        ],
      ];
      await page.goto(`${server.url}material-x/`);

      for (const [name, step] of steps) {
        // oxlint-disable-next-line no-await-in-loop -- one step at a time
        await step();
        // oxlint-disable-next-line no-await-in-loop -- one step at a time
        await page.waitForLoadState();
        // oxlint-disable-next-line no-await-in-loop -- one step at a time
        await page.waitForTimeout(800);
        // oxlint-disable-next-line no-await-in-loop -- one step at a time
        const places = await page.evaluate(() => {
          const { __places } = window as unknown as { __places: number[] };

          return __places.splice(0, __places.length, scrollY);
        });
        const [start, end] = [places[0]!, places.at(-1)!];

        expect(end, name).toBeGreaterThan(1000);
        // The page's layout can change by some pixels while it loads.
        expect(
          places.filter(
            (place) =>
              Math.abs(place - start) > 64 && Math.abs(place - end) > 64,
          ),
          `${name}: ${String(places)}`,
        ).toEqual([]);
      }
    } finally {
      await page.context().close();
    }
  }, 60_000);
});
