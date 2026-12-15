/**
 * `repo:RD-155`: `mx-tooltip`'s visual contract, rows T1, T4's plain row and
 * T6 of `.plan/tooltip-1/tooltip-plan.md`.
 */
import '../../src/button/split-button.ts';
import { afterEach, describe, expect, it } from 'vitest';
import { commands, page, server } from 'vitest/browser';
import { resolveComputed, settleAnimations } from '../browser.ts';
import {
  createTooltip,
  ICON_BUTTON,
  NATIVE_BUTTON,
  popoverOf,
  type TooltipElement,
  isMisplacedByFirefox,
} from './tooltip.fixtures.ts';

/**
 * The long text of figure `specs-3`, which wraps at the container's maximum
 * width and is taller than its maximum height.
 */
const LONG_TEXT =
  'Grant value is calculated using the closing stock price from the day before the grant date. Amounts do not reflect tax witholdings.';

const SPLIT_BUTTON =
  '<mx-split-button secondarylabel="More">Label</mx-split-button>';

const CONTENTS_SPAN =
  '<span style="display: contents"><button>Save</button></span>';

type Values = Readonly<Record<string, string | number>>;

async function resolve(tokens: readonly string[]): Promise<Values> {
  const { values } = await commands.resolveTokenContract({
    contract: 'plain-tooltip',
    state: 'default',
    tokens,
  });

  return values;
}

/** A token's pixel value as a number. */
function px(values: Values, token: string): number {
  return Number.parseFloat(String(values[token]));
}

/**
 * A layout position within 0.05px of `value`. Firefox returns positions such
 * as 255.99997 for 256, a difference that no engine draws.
 */
function drawn(value: number): unknown {
  return expect.closeTo(value, 1);
}

type Place = Readonly<{
  top?: number;
  left?: number;
  dir?: 'ltr' | 'rtl';
}>;

/**
 * A plain tooltip around `anchor` in a fixed box at `top` and at the
 * window's inline start plus `left`, shown, with its entry settled.
 */
async function showTooltip(
  anchor: string = ICON_BUTTON,
  text = 'Settings',
  { top = 200, left = 400, dir = 'ltr' }: Place = {},
): Promise<TooltipElement> {
  const frame = document.createElement('div');
  frame.dir = dir;
  frame.style.cssText = `position: fixed; top: ${top}px; inset-inline-start: ${left}px;`;
  document.body.append(frame);
  const host = await createTooltip(anchor, text, frame);
  host.show();
  await settleAnimations(host);

  return host;
}

/** The box of the slotted text's line boxes. */
function textBox(element: Element): DOMRect {
  const range = document.createRange();
  range.selectNodeContents(element);

  return range.getBoundingClientRect();
}

function centre(rect: DOMRect): number {
  return rect.left + rect.width / 2;
}

afterEach(async () => {
  await page.viewport(1280, 720);
  await commands.emulateForcedColors(false);
});

/** The tooltip's centre and its gap above `host`'s box, and what T6 asks. */
async function centredAbove(host: TooltipElement) {
  const values = await resolve(['gap.trigger-tooltip']);
  const anchorBox = host.getBoundingClientRect();
  const box = popoverOf(host).getBoundingClientRect();

  return {
    actual: [centre(box), anchorBox.top - box.bottom],
    expected: [
      drawn(centre(anchorBox)),
      drawn(px(values, 'gap.trigger-tooltip')),
    ],
  };
}

describe.each(['ltr', 'rtl'] as const)(
  'mx-tooltip container, %s (T1)',
  (dir) => {
    it('should render the container colour and shape, with no shadow', async () => {
      const values = await resolve(['container.color', 'container.shape']);
      const style = getComputedStyle(
        popoverOf(await showTooltip(ICON_BUTTON, 'Settings', { dir })),
      );

      expect([
        style.backgroundColor,
        style.borderTopLeftRadius,
        style.borderTopRightRadius,
        style.borderBottomRightRadius,
        style.borderBottomLeftRadius,
        style.boxShadow,
      ]).toEqual([
        resolveComputed('background-color', String(values['container.color'])),
        ...Array.from({ length: 4 }, () => String(values['container.shape'])),
        'none',
      ]);
    });

    it('should render the supporting text’s type and colour', async () => {
      const values = await resolve([
        'supporting-text.color',
        'supporting-text.type.font-name',
        'supporting-text.type.font-size',
        'supporting-text.type.font-weight',
        'supporting-text.type.line-height',
        'supporting-text.type.font-tracking',
      ]);
      const host = await showTooltip(ICON_BUTTON, 'Settings', { dir });
      const style = getComputedStyle(
        host.querySelector('[slot="supporting-text"]')!,
      );
      const value = (token: string): string =>
        String(values[`supporting-text.${token}`]);

      expect([
        style.color,
        style.fontFamily,
        style.fontSize,
        style.fontWeight,
        style.lineHeight,
        style.letterSpacing,
      ]).toEqual([
        resolveComputed('color', value('color')),
        resolveComputed('font-family', value('type.font-name')),
        resolveComputed('font-size', value('type.font-size')),
        resolveComputed('font-weight', value('type.font-weight')),
        resolveComputed('line-height', value('type.line-height')),
        resolveComputed('letter-spacing', value('type.font-tracking')),
      ]);
    });

    it('should keep its padding around the text, and its minimum height', async () => {
      const values = await resolve([
        'padding.horizontal',
        'padding.vertical',
        'min-height',
      ]);
      const host = await showTooltip(ICON_BUTTON, 'Settings', { dir });
      const popover = popoverOf(host);
      const box = popover.getBoundingClientRect();
      const text = textBox(host.querySelector('[slot="supporting-text"]')!);
      // A text range's box is its glyphs', not its line box, so the block
      // padding is read from the computed style.
      const style = getComputedStyle(popover);

      expect([
        text.left - box.left,
        box.right - text.right,
        style.paddingTop,
        style.paddingBottom,
        box.height,
      ]).toEqual([
        drawn(px(values, 'padding.horizontal')),
        drawn(px(values, 'padding.horizontal')),
        String(values['padding.vertical']),
        String(values['padding.vertical']),
        px(values, 'min-height'),
      ]);
    });

    it('should be at least as wide as its minimum width', async () => {
      const values = await resolve(['min-width']);
      const host = await showTooltip(ICON_BUTTON, 'A', { dir });

      expect(popoverOf(host).getBoundingClientRect().width).toBe(
        px(values, 'min-width'),
      );
    });

    it('should keep a long text within its maximum width and height', async () => {
      const values = await resolve(['max-width', 'max-height']);
      const host = await showTooltip(ICON_BUTTON, LONG_TEXT, { dir });
      const box = popoverOf(host).getBoundingClientRect();

      expect([box.width, box.height]).toEqual([
        px(values, 'max-width'),
        px(values, 'max-height'),
      ]);
    });
  },
);

describe.each(['ltr', 'rtl'] as const)(
  'mx-tooltip placement, %s (T6)',
  (dir) => {
    const itPlaced = isMisplacedByFirefox(dir) ? it.fails : it;

    itPlaced.each([
      ['an mx-icon-button', ICON_BUTTON],
      ['a native button', NATIVE_BUTTON],
      ['the split button', SPLIT_BUTTON],
      ['a span of display: contents around a button', CONTENTS_SPAN],
    ])('should be centred above %s, the gap from it', async (_, anchor) => {
      const { actual, expected } = await centredAbove(
        await showTooltip(anchor, 'Settings', { dir }),
      );

      expect(actual).toEqual(expected);
    });

    itPlaced(
      'should be below an anchor at the window’s top edge, the gap from it',
      async () => {
        const values = await resolve(['gap.trigger-tooltip']);
        const host = await showTooltip(ICON_BUTTON, 'Settings', {
          top: 0,
          dir,
        });
        const anchorBox = host.getBoundingClientRect();
        const box = popoverOf(host).getBoundingClientRect();

        expect([centre(box), box.top - anchorBox.bottom]).toEqual([
          drawn(centre(anchorBox)),
          drawn(px(values, 'gap.trigger-tooltip')),
        ]);
      },
    );

    itPlaced(
      'should stay in the window with an anchor at the window’s start edge',
      async () => {
        const host = await showTooltip(ICON_BUTTON, 'Settings for this page', {
          left: 0,
          dir,
        });
        const box = popoverOf(host).getBoundingClientRect();

        expect([box.left >= 0, box.right <= innerWidth]).toEqual([true, true]);
      },
    );

    itPlaced(
      'should be placed below by a page’s position-area on the part impl',
      async () => {
        const style = document.createElement('style');
        style.textContent = 'mx-tooltip::part(impl) { position-area: bottom; }';
        document.head.append(style);
        const host = await showTooltip(ICON_BUTTON, 'Settings', { dir });
        const anchorBox = host.getBoundingClientRect();
        const box = popoverOf(host).getBoundingClientRect();
        style.remove();

        expect([centre(box), box.top >= anchorBox.bottom]).toEqual([
          drawn(centre(anchorBox)),
          true,
        ]);
      },
    );
  },
);

// A page that is right-to-left throughout, which every engine places right.
describe('mx-tooltip placement in a right-to-left page (T6)', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('dir');
  });

  it('should be centred above an mx-icon-button, the gap from it', async () => {
    document.documentElement.dir = 'rtl';
    const { actual, expected } = await centredAbove(
      await showTooltip(ICON_BUTTON, 'Settings', { dir: 'rtl' }),
    );

    expect(actual).toEqual(expected);
  });
});

// Playwright doesn't emulate forced colors in WebKit.
describe.skipIf(
  server.browser === 'webkit' || server.provider !== 'playwright',
)('mx-tooltip forced colors (T4)', () => {
  it('should draw a 1px CanvasText edge along the container', async () => {
    await commands.emulateForcedColors(true);
    const style = getComputedStyle(popoverOf(await showTooltip()));

    expect([
      style.outlineStyle,
      style.outlineWidth,
      style.outlineOffset,
      style.outlineColor,
    ]).toEqual([
      'solid',
      '1px',
      '-1px',
      resolveComputed('color', 'CanvasText'),
    ]);
  });
});
