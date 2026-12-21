import { afterEach, describe, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import { expectedColor, paintedColor, pixels } from '../browser.ts';
import { describeButtonColors, describeButtonStates } from './button-colors.ts';
import { control, iconButton, renderToolbar } from './toolbar.fixtures.ts';

afterEach(() => {
  document.body.replaceChildren();
});

/**
 * An item's target in the toolbar's axis.
 *
 * source: https://m3.material.io/components/toolbars/guidelines, Anatomy:
 *   "All elements need a minimum 48x48dp target area", and the figures
 *   specs-7 and specs-10 of /specs, Measurements, which space the items by it.
 * reviewed: 2026-12-20
 * reason: no toolbar token gives the target.
 */
const TARGET = 48;

/** A small icon button's box, 40px, the size the rows' items draw. */
async function iconButtonSize(): Promise<number> {
  const { values } = await commands.resolveTokenContract({
    contract: 'button.size.small',
    state: 'default',
    tokens: ['container.height'],
  });
  return pixels(values['container.height']!);
}

async function docked(
  tokens: readonly string[],
): Promise<Readonly<Record<string, string | number>>> {
  const { values } = await commands.resolveTokenContract({
    contract: 'toolbar.docked',
    state: 'default',
    tokens,
  });
  return values;
}

const FIVE = ['A', 'B', 'C', 'D', 'E'].map((name) => iconButton(name)).join('');

/** Each item's box, as its distance from the toolbar's inline start. */
function boxes(toolbar: Element): Array<readonly [number, number]> {
  const frame = toolbar.getBoundingClientRect();
  const rtl = getComputedStyle(toolbar).direction === 'rtl';

  return [...toolbar.querySelectorAll('mx-icon-button')].map((button) => {
    const box = control(button).getBoundingClientRect();
    return rtl
      ? [frame.right - box.right, frame.right - box.left]
      : [box.left - frame.left, box.right - frame.left];
  });
}

function spaces(spans: ReadonlyArray<readonly [number, number]>): number[] {
  return spans.slice(1).map(([start], index) => start - spans[index]![1]);
}

describe('mx-docked-toolbar box', () => {
  describe.each(['ltr', 'rtl'])('%s', (dir) => {
    it("should be as wide as its containing block and as tall as the set's container height", async () => {
      const values = await docked(['container.height']);
      const toolbar = await renderToolbar(
        'mx-docked-toolbar',
        FIVE,
        `dir="${dir}"`,
        412,
      );
      const { width, height } = toolbar.getBoundingClientRect();

      expect([width, height]).toEqual([
        412,
        pixels(values['container.height']!),
      ]);
    });

    it('should center its items in the block axis', async () => {
      const toolbar = await renderToolbar(
        'mx-docked-toolbar',
        FIVE,
        `dir="${dir}"`,
        412,
      );
      const frame = toolbar.getBoundingClientRect();
      const box = control(
        toolbar.querySelector('mx-icon-button')!,
      ).getBoundingClientRect();

      expect(box.top - frame.top).toBe(frame.bottom - box.bottom);
    });

    it('should put the first and the last target at its leading and trailing spaces, with equal spaces between, when spaced', async () => {
      const values = await docked([
        'container.leading-space',
        'container.trailing-space',
      ]);
      const allowance = (TARGET - (await iconButtonSize())) / 2;
      const toolbar = await renderToolbar(
        'mx-docked-toolbar',
        FIVE,
        `dir="${dir}"`,
        412,
      );
      const spans = boxes(toolbar);
      const between = spaces(spans);

      expect([
        spans[0]![0],
        412 - spans.at(-1)![1],
        between.every((space) => space === between[0]),
      ]).toEqual([
        pixels(values['container.leading-space']!) + allowance,
        pixels(values['container.trailing-space']!) + allowance,
        true,
      ]);
    });

    it('should keep its minimum spacing between targets when its items overflow it', async () => {
      const values = await docked(['container.min-spacing']);
      const allowance = TARGET - (await iconButtonSize());
      const toolbar = await renderToolbar(
        'mx-docked-toolbar',
        FIVE,
        `dir="${dir}"`,
        240,
      );

      expect(spaces(boxes(toolbar))).toEqual(
        Array(4).fill(pixels(values['container.min-spacing']!) + allowance),
      );
    });

    it('should put its targets its maximum spacing apart, with equal distances to both edges, when centered', async () => {
      const values = await docked(['container.max-spacing']);
      const allowance = TARGET - (await iconButtonSize());
      const toolbar = await renderToolbar(
        'mx-docked-toolbar',
        FIVE,
        `dir="${dir}" arrangement="centered"`,
        900,
      );
      const spans = boxes(toolbar);

      expect([spaces(spans), spans[0]![0]]).toEqual([
        Array(4).fill(pixels(values['container.max-spacing']!) + allowance),
        900 - spans.at(-1)![1],
      ]);
    });

    it('should put its first item at its inline start', async () => {
      const toolbar = await renderToolbar(
        'mx-docked-toolbar',
        FIVE,
        `dir="${dir}"`,
        412,
      );
      const [first, second] = toolbar.querySelectorAll('mx-icon-button');
      const a = control(first!).getBoundingClientRect();
      const b = control(second!).getBoundingClientRect();

      expect(dir === 'rtl' ? a.left > b.left : a.left < b.left).toBe(true);
    });
  });

  it("should round its corners by the set's container shape, and draw no shadow", async () => {
    const values = await docked([
      'container.shape.top-left',
      'container.shape.top-right',
      'container.shape.bottom-right',
      'container.shape.bottom-left',
    ]);
    const toolbar = await renderToolbar('mx-docked-toolbar', FIVE);
    const style = getComputedStyle(toolbar);

    expect([
      style.borderTopLeftRadius,
      style.borderTopRightRadius,
      style.borderBottomRightRadius,
      style.borderBottomLeftRadius,
      style.boxShadow,
    ]).toEqual([
      values['container.shape.top-left'],
      values['container.shape.top-right'],
      values['container.shape.bottom-right'],
      values['container.shape.bottom-left'],
      'none',
    ]);
  });

  it.each(['standard', 'vibrant'] as const)(
    "should fill its surface with the %s set's container color",
    async (set) => {
      const { values } = await commands.resolveTokenContract({
        contract: `toolbar.docked.color.${set}`,
        state: 'default',
        tokens: ['container.color'],
      });
      const toolbar = await renderToolbar(
        'mx-docked-toolbar',
        FIVE,
        set === 'vibrant' ? 'color="vibrant"' : '',
      );

      expect(paintedColor(toolbar, 'background-color')).toEqual(
        expectedColor(values['container.color']!),
      );
    },
  );
});

describe('mx-docked-toolbar', () => {
  describeButtonColors('mx-docked-toolbar');
  describeButtonStates('mx-docked-toolbar');
});
