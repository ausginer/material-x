/**
 * The rows of the pages on a small phone that enlarges them, ET1 to ET8, ET10
 * and ET11 (`repo:RD-292`, #1339), read from the built pages in the engine of the
 * project. Every text is enlarged with `text-size-adjust`, which acts only in
 * Chromium's emulation of a phone, so those rows run in Chromium alone.
 */
import type { Browser, Locator, Page } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import '../support/require-build.ts';
import { serveSite, type SiteServer } from '../support/serve.ts';
import {
  DIST,
  ENGINE,
  launchBrowser,
  openPage,
  openPicker,
  waitForChrome,
} from '../support/site.ts';

const HOME = 'material-x/';
const NAVIGATION_BAR = 'material-x/components/navigation-bar/';
const SPEC_PAGE = 'material-x/spec/components/buttons/';
const GET_STARTED = 'material-x/get-started/';

/** The pages that show every cause of a page that is wider than its window. */
const PAGES = [
  HOME,
  'material-x/components/',
  NAVIGATION_BAR,
  'material-x/components/buttons/',
  SPEC_PAGE,
  GET_STARTED,
  'roadmap/',
] as const;

/** A way to enlarge a page. */
type Case = Readonly<{
  name: string;
  width: number;
  isPhone: boolean;
  style: string;
}>;

const NARROW: Case = {
  name: 'at 240px',
  width: 240,
  isPhone: false,
  style: '',
};
const ENLARGED: Case = {
  name: 'at 320px with every text at 200%',
  width: 320,
  isPhone: true,
  style: 'html { text-size-adjust: 200% !important; }',
};
const CASES = ENGINE === 'chromium' ? [NARROW, ENLARGED] : [NARROW];
/** Here, columns of Home's size chart are only as wide as their longest word. */
const WIDER: Case = {
  ...ENLARGED,
  name: 'at 340px with every text at 200%',
  width: 340,
};

let browser: Browser;
let server: SiteServer;

beforeAll(async () => {
  [browser, server] = await Promise.all([launchBrowser(), serveSite(DIST)]);
});

afterAll(async () => {
  await Promise.all([browser.close(), server.close()]);
});

/** Opens a page in the case, with every section of a component page shown. */
async function open(
  path: string,
  { width, isPhone, style }: Case,
): Promise<Page> {
  const page = await openPage(browser, {
    viewport: { width, height: 800 },
    reducedMotion: 'reduce',
    ...(isPhone && { isMobile: true, hasTouch: true }),
  });
  await page.goto(server.url + path);
  await waitForChrome(page);
  await page.addStyleTag({
    content: `${style} .component-section { display: block !important; }`,
  });
  await page.waitForFunction(
    () => !document.querySelector('main :not(:defined)'),
  );

  return page;
}

/** How much wider the document is than its window. */
function readOverflow(page: Page): Promise<number> {
  return page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
}

/** The words of an element that are on more than one line. */
function readDividedWords(element: Locator): Promise<string[]> {
  return element.evaluate((root) => {
    const texts = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    const divided: string[] = [];

    while (texts.nextNode()) {
      const text = texts.currentNode as Text;

      for (const { 0: word, index } of text.data.matchAll(/\S+/gu)) {
        range.setStart(text, index);
        range.setEnd(text, index + word.length);

        if (
          new Set([...range.getClientRects()].map(({ top }) => top)).size > 1
        ) {
          divided.push(word);
        }
      }
    }

    return divided;
  });
}

for (const [group, current] of [
  ['ET1', NARROW],
  ['ET2', ENLARGED],
] as const) {
  describe.runIf(CASES.includes(current))(
    `${group}: the page's width ${current.name}`,
    () => {
      for (const path of PAGES) {
        it(`should not be wider than the window on /${path}`, async () => {
          const page = await open(path, current);

          try {
            await expect(readOverflow(page)).resolves.toBe(0);
          } finally {
            await page.context().close();
          }
        });
      }
    },
  );
}

describe.runIf(ENGINE === 'chromium')("ET2: the emulation's text", () => {
  it('should be drawn at twice its size', async () => {
    const page = await open(GET_STARTED, ENLARGED);

    try {
      await expect(
        page.locator('.get-started-lead').evaluate((lead) => {
          const range = document.createRange();
          range.selectNodeContents(lead);

          return range.getClientRects()[0]!.height;
        }),
        // The page sets the text at 16px.
      ).resolves.toBeGreaterThan(32);
    } finally {
      await page.context().close();
    }
  });
});

describe('ET3: what a visitor opens', () => {
  for (const current of CASES) {
    it(`should fit the palette's popover and its content in the window ${current.name}`, async () => {
      const page = await open(GET_STARTED, current);

      try {
        await openPicker(page);
        await expect(readOverflow(page)).resolves.toBe(0);
        await expect(
          page.locator('#picker').evaluate((picker) => {
            const { left, right } = picker.getBoundingClientRect();

            return {
              isInWindow:
                left >= 0 && right <= document.documentElement.clientWidth,
              // The variants scroll in their own area.
              wide: [
                ...picker.querySelectorAll(
                  '*:not(mx-connected-button-group > *)',
                ),
              ]
                .filter(
                  (part) => part.getBoundingClientRect().right > right + 0.5,
                )
                .map(
                  ({ localName, classList }) =>
                    `${localName}.${classList.value}`,
                ),
            };
          }),
        ).resolves.toEqual({ isInWindow: true, wide: [] });
      } finally {
        await page.context().close();
      }
    });

    for (const [name, path, selector] of [
      ['components', NAVIGATION_BAR, '.component-tree'],
      ['pages', SPEC_PAGE, '.spec-tree'],
    ] as const) {
      it(`should fit the list of ${name} in the window ${current.name}`, async () => {
        const page = await open(path, current);

        try {
          const tree = page.locator(selector);
          await tree.locator('summary').first().click();
          await expect(
            tree.evaluate((list) => (list as HTMLDetailsElement).open),
          ).resolves.toBe(true);
          await expect(readOverflow(page)).resolves.toBe(0);
        } finally {
          await page.context().close();
        }
      });
    }

    it(`should fit a spec page's Markdown in the window ${current.name}`, async () => {
      const page = await open(SPEC_PAGE, current);

      try {
        await page.locator('.spec-view [value="markdown"]').click();
        await page.locator('.spec-markdown code:not(:empty)').waitFor();
        await expect(readOverflow(page)).resolves.toBe(0);
      } finally {
        await page.context().close();
      }
    });
  }
});

describe('ET4: the buttons', () => {
  for (const current of CASES) {
    for (const path of PAGES) {
      it(`should hold their labels and icons and not overlap on /${path} ${current.name}`, async () => {
        const page = await open(path, current);

        try {
          await expect(
            page.evaluate(() => {
              const range = document.createRange();
              const faults: string[] = [];
              // A tile's preview is a picture, which cuts what doesn't fit.
              const buttons = [
                ...document.querySelectorAll(
                  'main :is(mx-button, mx-link-button, mx-switch-button)',
                ),
              ]
                .filter((button) => !button.closest('.tile-preview'))
                .map((button) => ({
                  button,
                  name: button.textContent.trim().replaceAll(/\s+/gu, ' '),
                  box: button
                    .shadowRoot!.querySelector('.host')!
                    .getBoundingClientRect(),
                }))
                .filter(({ box }) => box.width > 0);

              for (const [index, { button, name, box }] of buttons.entries()) {
                const label = [...button.childNodes]
                  .filter((node) => node.nodeName !== 'MX-ICON')
                  .flatMap((node) => {
                    range.selectNode(node);

                    return [...range.getClientRects()];
                  });

                // The font's box can be higher than its line by a part of 1px.
                for (const { left, top, right, bottom } of label) {
                  if (
                    left < box.left - 1 ||
                    top < box.top - 1 ||
                    right > box.right + 1 ||
                    bottom > box.bottom + 1
                  ) {
                    faults.push(`the label of "${name}" is out of it`);
                    break;
                  }
                }

                for (const icon of button.querySelectorAll('mx-icon')) {
                  if (!icon.checkVisibility()) {
                    continue;
                  }

                  const { width } = icon.getBoundingClientRect();
                  const size = Number.parseFloat(
                    getComputedStyle(icon).fontSize,
                  );
                  range.selectNodeContents(icon);
                  const { width: drawn } = range.getBoundingClientRect();

                  if (width < Math.max(size, drawn) - 0.5) {
                    faults.push(
                      `the icon of "${name}" is ${width}px wide and drawn ${drawn}px wide`,
                    );
                  }
                }

                for (const other of buttons.slice(index + 1)) {
                  if (
                    Math.min(box.right, other.box.right) -
                      Math.max(box.left, other.box.left) >
                      0.5 &&
                    Math.min(box.bottom, other.box.bottom) -
                      Math.max(box.top, other.box.top) >
                      0.5
                  ) {
                    faults.push(`"${name}" is over "${other.name}"`);
                  }
                }
              }

              return faults;
            }),
          ).resolves.toEqual([]);
        } finally {
          await page.context().close();
        }
      });
    }
  }
});

describe('ET5: nothing is cut off or covered', () => {
  for (const current of CASES) {
    for (const path of PAGES) {
      it(`should not clip a part of a section or a card on /${path} ${current.name}`, async () => {
        const page = await open(path, current);

        try {
          await expect(
            page
              .locator(
                'main, main section, main mx-card, main mx-link-card, main .spec-toolbar, main .spec-body, main .code-card, main .coverage, main .playground, main .spec-excerpt',
              )
              .evaluateAll((areas) =>
                areas
                  .filter(
                    (area) =>
                      getComputedStyle(area).overflowX !== 'visible' &&
                      area.scrollWidth > area.clientWidth,
                  )
                  .map(
                    ({ localName, classList }) =>
                      `${localName}.${classList.value}`,
                  ),
              ),
          ).resolves.toEqual([]);
        } finally {
          await page.context().close();
        }
      });
    }

    for (const [path, selector] of [
      [HOME, '.home-band'],
      [NAVIGATION_BAR, '.component-header'],
    ] as const) {
      it(`should keep the content of ${selector} out of its padding on /${path} ${current.name}`, async () => {
        const page = await open(path, current);

        try {
          await expect(
            page.locator(selector).evaluateAll((cards) => {
              const range = document.createRange();

              return cards.flatMap((card) => {
                const padding = Number.parseFloat(
                  getComputedStyle(card).paddingInlineEnd,
                );
                const end = card.getBoundingClientRect().right - padding;
                const texts = document.createTreeWalker(
                  card,
                  NodeFilter.SHOW_TEXT,
                );
                const parts: Array<
                  Readonly<{ name: string; element: Element; right: number }>
                > = [
                  ...card.querySelectorAll(':scope > *, :scope > div > *'),
                ].map((element) => ({
                  name: `${element.localName}.${element.classList.value}`,
                  element,
                  right: element.getBoundingClientRect().right,
                }));

                while (texts.nextNode()) {
                  const text = texts.currentNode as Text;
                  range.selectNodeContents(text);

                  for (const { right } of range.getClientRects()) {
                    parts.push({
                      name: text.data.trim(),
                      element: text.parentElement!,
                      right,
                    });
                  }
                }

                return parts
                  .filter(({ element }) => !element.closest('.table-scroll'))
                  .map(({ name, element, right }) => {
                    // The parts that may go into the padding, and how far.
                    let limit = 0;

                    if (element.closest('.component-links')) {
                      limit = 4;
                    } else if (element.matches('.why-reasons *')) {
                      limit = 8;
                    } else if (element.matches('.why-size')) {
                      limit = padding;
                    }

                    return { name, past: right - end, limit };
                  })
                  .filter(({ past, limit }) => past > limit + 0.1)
                  .map(({ name, past }) => `${name}: ${past}px`);
              });
            }),
          ).resolves.toEqual([]);
        } finally {
          await page.context().close();
        }
      });
    }
  }

  for (const current of ENGINE === 'chromium' ? [...CASES, WIDER] : CASES) {
    it(`should keep two names of Home's size chart at least 7px apart ${current.name}`, async () => {
      const page = await open(HOME, current);

      try {
        await expect(
          page.locator('.size-chart code').evaluateAll((names) => {
            const lines = names.flatMap((name) => {
              const range = document.createRange();
              range.selectNodeContents(name);

              return [...range.getClientRects()].map((box) => ({ name, box }));
            });

            return lines.flatMap(({ name, box }, index) =>
              lines
                .slice(index + 1)
                .filter(
                  ({ name: otherName, box: other }) =>
                    otherName !== name &&
                    Math.max(box.left, other.left) -
                      Math.min(box.right, other.right) <
                      7 &&
                    Math.min(box.bottom, other.bottom) -
                      Math.max(box.top, other.top) >
                      0,
                )
                .map(
                  (other) =>
                    `${name.textContent} meets ${other.name.textContent}`,
                ),
            );
          }),
        ).resolves.toEqual([]);
      } finally {
        await page.context().close();
      }
    });
  }
});

describe('ET6: a row of choices at 240px', () => {
  for (const [name, path, selector] of [
    ["the palette's popover", GET_STARTED, '#picker'],
    ["Home's bar", HOME, '.recolor'],
    ["a spec page's toolbar", SPEC_PAGE, '.spec-toolbar'],
  ] as const) {
    it(`should be one line that shows the last one's focus indicator whole at its end in ${name}`, async () => {
      const page = await open(path, NARROW);

      try {
        if (path === GET_STARTED) {
          await openPicker(page);
        }

        const group = page.locator(`${selector} mx-connected-button-group`);
        await group.locator('mx-switch-button').first().click();
        await page.keyboard.press('End');

        const { lines, scrolls, isLast, indicator, room } =
          await group.evaluate(async (area) => {
            const members = [...area.querySelectorAll('mx-switch-button')];
            const last = members.at(-1)!;
            const button = last.shadowRoot!.querySelector('.host')!;
            await Promise.allSettled(
              button.getAnimations().map(({ finished }) => finished),
            );
            area.scrollTo({ left: area.scrollWidth, behavior: 'instant' });

            const { outlineOffset, outlineStyle, outlineWidth } =
              getComputedStyle(button);
            const outer = area.getBoundingClientRect();
            const inner = button.getBoundingClientRect();

            return {
              lines: new Set(
                members.map(
                  (member) =>
                    member
                      .shadowRoot!.querySelector('.host')!
                      .getBoundingClientRect().top,
                ),
              ).size,
              scrolls: area.scrollWidth > area.clientWidth,
              isLast: document.activeElement === last,
              indicator:
                outlineStyle === 'none'
                  ? 0
                  : Number.parseFloat(outlineWidth) +
                    Number.parseFloat(outlineOffset),
              room: Math.min(
                inner.left - outer.left,
                outer.right - inner.right,
                inner.top - outer.top,
                outer.bottom - inner.bottom,
              ),
            };
          });

        expect({ lines, scrolls, isLast }).toEqual({
          lines: 1,
          scrolls: true,
          isLast: true,
        });
        expect(indicator).toBeGreaterThan(0);
        expect(room).toBeGreaterThanOrEqual(indicator);
      } finally {
        await page.context().close();
      }
    });
  }
});

describe("ET7: Home with the root's font size enlarged", () => {
  for (const width of [320, 440]) {
    for (const size of [150, 200]) {
      it(`should fit the window, with each word of the title whole, at ${width}px with the root at ${size}%`, async () => {
        const page = await open(HOME, {
          name: '',
          width,
          isPhone: false,
          style: `html { font-size: ${size}%; }`,
        });

        try {
          await expect(readOverflow(page)).resolves.toBe(0);
          await expect(
            readDividedWords(page.locator('main h1')),
          ).resolves.toEqual([]);
        } finally {
          await page.context().close();
        }
      });
    }
  }
});

describe('ET8: a title at its own size', () => {
  const TITLES = [
    'material-x/components/',
    NAVIGATION_BAR,
    'roadmap/',
    'api/',
    '404.html',
  ] as const;

  for (const [width, paths, size] of [
    [320, [SPEC_PAGE, ...TITLES], { fontSize: '32px', lineHeight: '40px' }],
    [599, [SPEC_PAGE, ...TITLES], { fontSize: '32px', lineHeight: '40px' }],
    [600, TITLES, { fontSize: '57px', lineHeight: '64px' }],
  ] as const) {
    for (const path of paths) {
      it(`should be ${size.fontSize} on /${path} at ${width}px`, async () => {
        const page = await open(path, { ...NARROW, width });

        try {
          await expect(
            page.locator('main h1').evaluate((title) => {
              const { fontSize, lineHeight } = getComputedStyle(title);

              return { fontSize, lineHeight };
            }),
          ).resolves.toEqual(size);
        } finally {
          await page.context().close();
        }
      });
    }
  }

  it("should have each word of Navigation bar's title whole at 320px", async () => {
    const page = await open(NAVIGATION_BAR, { ...NARROW, width: 320 });

    try {
      await expect(readDividedWords(page.locator('main h1'))).resolves.toEqual(
        [],
      );
    } finally {
      await page.context().close();
    }
  });
});

describe('ET10: the previous and next cards at their own size', () => {
  for (const [width, place] of [
    [320, 'one under the other'],
    [350, 'whole'],
    [360, 'side by side'],
  ] as const) {
    it(`should be ${place} and hold each word of their titles at ${width}px`, async () => {
      const page = await open('material-x/spec/styles/', { ...NARROW, width });

      try {
        const { tops, widths, faults } = await page
          .locator('.neighbors')
          .evaluate((row) => {
            const column = row.getBoundingClientRect();
            const range = document.createRange();
            const cards = [...row.querySelectorAll('mx-link-card')].map(
              (card) => {
                const host = card.shadowRoot!.querySelector('.host')!;
                const { paddingLeft, paddingRight } = getComputedStyle(host);
                const box = host.getBoundingClientRect();
                const title = card.querySelector('.neighbor-title')!;
                range.selectNodeContents(title);
                const text = range.getBoundingClientRect();

                return {
                  name: title.textContent,
                  box,
                  isInColumn:
                    box.left >= column.left - 0.5 &&
                    box.right <= column.right + 0.5,
                  isTitleInside:
                    text.left >=
                      box.left + Number.parseFloat(paddingLeft) - 0.5 &&
                    text.right <=
                      box.right - Number.parseFloat(paddingRight) + 0.5,
                };
              },
            );

            return {
              tops: new Set(cards.map(({ box }) => box.top)).size,
              widths: cards.map(({ box }) => box.width),
              faults: cards
                .filter(
                  ({ isInColumn, isTitleInside }) =>
                    !isInColumn || !isTitleInside,
                )
                .map(({ name }) => name),
            };
          });

        expect(faults).toEqual([]);
        await expect(
          readDividedWords(page.locator('.neighbors')),
        ).resolves.toEqual([]);

        if (width !== 350) {
          expect(tops).toBe(width === 320 ? 2 : 1);
        }

        if (tops === 1) {
          expect(Math.abs(widths[0]! - widths[1]!)).toBeLessThanOrEqual(2);
        }
      } finally {
        await page.context().close();
      }
    });
  }
});

describe("ET11: Home's table of packages", () => {
  for (const current of CASES) {
    it(`should have no badge over a package's name, and each link on one line, ${current.name}`, async () => {
      const page = await open(HOME, current);

      try {
        const rows = await page
          .locator('.home-packages tbody tr')
          .evaluateAll((packages) => {
            const range = document.createRange();

            return packages.map((row) => {
              const badge = row
                .querySelector('.label')!
                .getBoundingClientRect();
              range.selectNodeContents(row.querySelector('code')!);
              const isCovered = [...range.getClientRects()].some(
                ({ left, top, right, bottom }) =>
                  Math.min(right, badge.right) > Math.max(left, badge.left) &&
                  Math.min(bottom, badge.bottom) > Math.max(top, badge.top),
              );
              range.selectNodeContents(row.querySelector('.site-link')!);

              return {
                isCovered,
                linkLines: new Set(
                  [...range.getClientRects()].map(({ top }) => top),
                ).size,
              };
            });
          });

        expect(rows.length).toBeGreaterThan(0);
        expect(rows).toEqual(
          rows.map(() => ({ isCovered: false, linkLines: 1 })),
        );
      } finally {
        await page.context().close();
      }
    });
  }
});
