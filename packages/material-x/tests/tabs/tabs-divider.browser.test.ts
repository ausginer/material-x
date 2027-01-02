/**
 * `repo:RD-296` properties 1 to 5 (#1353): the line under the tabs outside
 * forced colors, at each place and CSS `zoom` of the bar and with a page's styles
 * on the part `bar`, and the page around the tabs. The rows of forced colors are
 * in `tabs-reduced-motion.browser.test.ts`.
 */
import { describe, expect, it } from 'vitest';
import { capture } from '../browser.ts';
import {
  addPageStyle,
  barOf,
  colorAt,
  createTabs,
  expectDividerAtEveryPosition,
  implOf,
  LONG_LABELS,
  type TabsOptions,
} from './tabs.fixtures.ts';

/** The page's own color of the divider, which nothing else in a row has. */
const DIVIDER = 'rgb(255, 0, 0)';
const DIVIDER_STYLE = `:is(mx-tabs, mx-link-tabs) { --md-sys-color-outline-variant: ${DIVIDER}; }`;
/** The page's own color of the selected tab, its indicator included. */
const INDICATOR = 'rgb(0, 0, 255)';

const LAYOUTS = [undefined, 'scrollable'] as const;

/** A row of pixels with the divider's color, and how many pixels have it. */
type DividerRow = readonly [y: number, count: number];

/** The divider's pixels in the container's picture. */
async function readDivider(tabs: HTMLElement): Promise<readonly DividerRow[]> {
  const image = await capture(tabs);

  return Array.from({ length: image.height }, (_, y): DividerRow => {
    let count = 0;

    for (let x = 0; x < image.width; x++) {
      if (`rgb(${colorAt(image, x, y).join(', ')})` === DIVIDER) {
        count += 1;
      }
    }

    return [y, count];
  }).filter(([, count]) => count > 0);
}

/** A page's style on the part `bar` that leaves the divider as it is. */
type PageStyle = Readonly<{
  name: string;
  css: string;
  kind?: TabsOptions['kind'];
  dir?: TabsOptions['dir'];
}>;

const PAGE_STYLES: readonly PageStyle[] = [
  { name: 'no style', css: '' },
  { name: 'no style, right to left', css: '', dir: 'rtl' },
  { name: 'no style, in link tabs', css: '', kind: 'link-tabs' },
  {
    name: 'a background on the part',
    css: 'mx-tabs::part(bar) { background: rgb(0, 200, 0); }',
  },
  {
    name: 'no background image on the part',
    css: 'mx-tabs::part(bar) { background-image: none; }',
  },
  {
    name: 'a border on the part',
    css: 'mx-tabs::part(bar) { border-block-end: 4px solid rgb(0, 200, 0); }',
  },
  {
    name: 'an inline padding on the part',
    css: 'mx-tabs::part(bar) { padding-inline: 52px 20px; }',
  },
  {
    // It ends above the divider, which it would otherwise cover.
    name: 'an ::after on the part',
    css: "mx-tabs::part(bar)::after { content: ''; position: absolute; inset: 0 0 1px auto; inline-size: 24px; background: rgb(0, 200, 0); }",
  },
];

describe('mx-tabs divider', () => {
  describe.each(LAYOUTS)('layout %s', (layout) => {
    it.each([0.5, 0.9, 1.1, 1.25])(
      'should draw the divider right below the indicator at every position, zoom %s',
      { tags: ['playwright'] },
      async (zoom) => {
        addPageStyle(
          `${DIVIDER_STYLE} mx-tabs { --md-sys-color-primary: ${INDICATOR}; }`,
        );

        await expectDividerAtEveryPosition(zoom, layout, {
          divider: DIVIDER,
          indicator: INDICATOR,
        });
      },
    );

    it("should draw no divider when the page makes the divider's color transparent on the part", async () => {
      addPageStyle(
        'mx-tabs::part(bar) { --md-sys-color-outline-variant: transparent; }',
      );
      const { tabs } = await createTabs({
        layout,
        width: 300,
        labels: LONG_LABELS,
        panels: 0,
      });
      const image = await capture(tabs);
      const readRow = (y: number) =>
        Array.from({ length: image.width }, (_, x) => colorAt(image, x, y));

      // No tab is selected, so the row above the divider's has no indicator.
      expect(readRow(image.height - 1)).toEqual(readRow(image.height - 2));
    });

    it.each(PAGE_STYLES)(
      'should draw the divider across the bar at both ends of its scroll, with $name',
      async ({ css, kind, dir }) => {
        addPageStyle(`${DIVIDER_STYLE} ${css}`);
        const { tabs } = await createTabs({
          kind,
          layout,
          dir,
          width: 300,
          labels: LONG_LABELS,
          panels: 0,
        });
        const bar = barOf(tabs);
        const start = await readDivider(tabs);
        bar.scrollLeft = (dir === 'rtl' ? -1 : 1) * bar.scrollWidth;
        const end = await readDivider(tabs);
        // The bar is 48px tall, and a border is below that.
        const divider: readonly DividerRow[] = [[47, 300]];

        expect({
          isScrolled: bar.scrollLeft !== 0,
          start,
          end,
        }).toEqual({
          isScrolled: layout === 'scrollable',
          start: divider,
          end: divider,
        });
      },
    );

    it("should keep the place of a page's title on the tabs' baseline", async () => {
      const row = document.createElement('div');
      row.style.cssText = 'display: flex; align-items: baseline';
      const title = document.createElement('span');
      title.textContent = 'Orders';
      row.append(title);
      document.body.append(row);
      const { tabs } = await createTabs({
        layout,
        width: 600,
        panels: 0,
        parent: row,
      });
      const read = () =>
        title.getBoundingClientRect().top - tabs.getBoundingClientRect().top;
      const top = read();
      // What a bar has whose divider is no box of its own.
      addPageStyle(
        'mx-tabs::part(bar) { position: static; contain: none; will-change: auto; }',
      );

      expect(top).toBe(read());
    });

    it('should let the box that scrolls reach tabs that are wider than it', async () => {
      addPageStyle('mx-tab::part(impl) { min-inline-size: 150px; }');
      const box = document.createElement('div');
      box.style.cssText = 'overflow: auto; inline-size: 300px';
      document.body.append(box);
      const { tabs, items } = await createTabs({
        layout,
        panels: 0,
        parent: box,
      });
      const tabsWidth = items.reduce(
        (sum, item) => sum + implOf(item).getBoundingClientRect().width,
        0,
      );
      const distances = [box, barOf(tabs)].map(
        ({ scrollWidth, clientWidth }) => scrollWidth - clientWidth,
      );

      // A fixed bar leaves the scroll to the page's box.
      expect({ tabsWidth, distances }).toEqual({
        tabsWidth: 600,
        distances: layout === 'scrollable' ? [0, 300] : [300, 300],
      });
    });

    it("should leave a page's fixed box in a tab where the page puts it", async () => {
      const { items } = await createTabs({ layout, width: 300, panels: 0 });
      const fixed = document.createElement('span');
      fixed.style.cssText =
        'position: fixed; inset: 7px auto auto 9px; inline-size: 5px; block-size: 5px';
      items[0]!.append(fixed);
      const { left, top } = fixed.getBoundingClientRect();

      expect([left, top]).toEqual([9, 7]);
    });
  });
});
