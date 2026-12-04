import { afterEach, describe, expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import {
  expectedColor,
  nextFrame,
  paintedColor,
  pixels,
  resolveComputed,
} from '../browser.ts';
import { focusFirst } from '../focus-indicator.ts';
import {
  addBadge,
  anchorOf,
  createBar,
  fillScale,
  iconOf,
  indicatorOf,
  part,
} from './navigation.fixtures.ts';

/** Values that no token gives, each with where it comes from. */
const LITERALS = {
  horizontalItemPadding: {
    value: 24,
    source:
      'https://m3.material.io/components/navigation-bar/specs, Measurements, the horizontal item’s figure (specs-7): 140dp around a 92dp indicator',
    reviewed: '2026-12-04',
    reason: 'no token or text gives a horizontal item’s width',
  },
  selectedIconVariation: {
    value: '"FILL" 1',
    source:
      'https://m3.material.io/components/navigation-bar/accessibility, Visual indicators: “Use a filled icon with a bold label for selected destinations”',
    reviewed: '2026-12-04',
    reason: 'no token gives the icon’s fill',
  },
  smallBadgeOffset: {
    value: { inline: 6, block: 6 },
    source:
      'https://m3.material.io/components/badges/specs, Measurements: “Small badge: distance from top trailing icon corner to bottom leading badge corner (HxW) 6x6dp”',
    reviewed: '2026-12-04',
    reason: 'no token gives a badge’s place on its icon',
  },
  largeBadgeOffset: {
    value: { inline: 12, block: 14 },
    source:
      'https://m3.material.io/components/badges/specs, Measurements: “Large badge: distance from top trailing icon corner to bottom leading badge corner (HxW) 14x12dp”',
    reviewed: '2026-12-04',
    reason: 'no token gives a badge’s place on its icon',
  },
} as const;

/** The selected label's weight, which the bar names by hand. */
const SELECTED_WEIGHT = 'md.sys.typescale.emphasized.label-medium.weight';

type Layout = 'vertical' | 'horizontal';

async function resolveBar(
  state: 'default' | 'item',
  tokens: readonly string[],
): Promise<Readonly<Record<string, string | number>>> {
  const { values } = await commands.resolveTokenContract({
    contract: 'navigation-bar',
    state,
    tokens,
  });
  return values;
}

async function resolveItemSet(
  layout: Layout,
  tokens: readonly string[],
): Promise<Readonly<Record<string, string | number>>> {
  const { values } = await commands.resolveTokenContract({
    contract: `navigation-bar.item.${layout}`,
    state: 'default',
    tokens,
  });
  return values;
}

async function resolveMaterialToken(token: string): Promise<string | number> {
  const { values } = await commands.resolveMaterialTokens({ tokens: [token] });
  return values[token]!;
}

function layoutOption(layout: Layout): 'horizontal' | undefined {
  return layout === 'horizontal' ? layout : undefined;
}

/**
 * Layout units per pixel in the engine with the coarsest one: Firefox's is
 * 1/60px, and Chromium's and WebKit's are 1/64px.
 */
const COARSEST_LAYOUT_UNITS = 60;

/**
 * A length rounded to the coarsest engine's layout unit. A whole length that is
 * a layout unit off in any engine stays off by one.
 */
function toCoarsestLayoutUnit(value: number): number {
  return Math.round(value * COARSEST_LAYOUT_UNITS) / COARSEST_LAYOUT_UNITS;
}

/** The inline span of a box, from the start of `frame` in its direction. */
function span(
  element: Element,
  frame: Element,
): readonly [start: number, end: number] {
  const box = frame.getBoundingClientRect();
  const rect = element.getBoundingClientRect();
  return getComputedStyle(frame).direction === 'rtl'
    ? [box.right - rect.right, box.right - rect.left]
    : [rect.left - box.left, rect.right - box.left];
}

function center(element: Element): readonly [x: number, y: number] {
  const { left, top, width, height } = element.getBoundingClientRect();
  return [left + width / 2, top + height / 2];
}

/** The text of the label, which is the item's text node. */
function labelTextRect(item: HTMLElement): DOMRect {
  const range = document.createRange();
  range.selectNodeContents(
    [...item.childNodes].find((node) => node.nodeType === Node.TEXT_NODE)!,
  );
  return range.getBoundingClientRect();
}

describe('mx-navigation-bar container contract', () => {
  it.each(['vertical', 'horizontal'] as const)(
    'should be the container height with a one-line label, %s',
    async (layout) => {
      const values = await resolveBar('default', ['container.height']);
      const { bar } = await createBar({ layout: layoutOption(layout) });

      expect(bar.getBoundingClientRect().height).toBe(
        pixels(values['container.height']!),
      );
    },
  );

  it('should be as wide as its containing block', async () => {
    const wrapper = document.createElement('div');
    wrapper.style.inlineSize = '517px';
    document.body.append(wrapper);
    const { bar } = await createBar();
    wrapper.append(bar);

    expect(bar.getBoundingClientRect().width).toBe(517);
  });

  it('should render the container color', async () => {
    const values = await resolveBar('default', ['container.color']);
    const { bar } = await createBar();

    expect(getComputedStyle(bar).backgroundColor).toBe(
      resolveComputed('background-color', String(values['container.color'])),
    );
  });

  it('should draw no shadow', async () => {
    const { bar } = await createBar();

    expect(
      [undefined, '::before', '::after'].map(
        (pseudo) => getComputedStyle(bar, pseudo).boxShadow,
      ),
    ).toEqual(['none', 'none', 'none']);
  });

  it.each([
    ['top-left', 'border-top-left-radius'],
    ['top-right', 'border-top-right-radius'],
    ['bottom-right', 'border-bottom-right-radius'],
    ['bottom-left', 'border-bottom-left-radius'],
  ] as const)('should render the %s corner', async (corner, property) => {
    const token = `container.shape.${corner}`;
    const values = await resolveBar('default', [token]);
    const { bar } = await createBar();

    expect(getComputedStyle(bar).getPropertyValue(property)).toBe(
      values[token],
    );
  });

  it('should render --md-navigation-bar-container-color', async () => {
    const { bar } = await createBar();
    bar.style.setProperty(
      '--md-navigation-bar-container-color',
      'rgb(1, 2, 3)',
    );

    expect(getComputedStyle(bar).backgroundColor).toBe('rgb(1, 2, 3)');
  });
});

describe('mx-navigation-bar vertical items', () => {
  const LABELS = ['Home', 'Search', 'Inbox', 'More', 'Profile'];

  describe.each([3, 4, 5])('%i items', (count) => {
    const create = async () =>
      await createBar({ labels: LABELS.slice(0, count), width: 400 });

    it('should share the bar’s width equally', async () => {
      const { bar, items } = await create();
      const share = bar.getBoundingClientRect().width / count;

      expect(
        items.map((item) => {
          const [start, end] = span(anchorOf(item), bar);
          // A share isn't a whole number of layout units.
          return Math.abs(end - start - share) < 1 / 32;
        }),
      ).toEqual(items.map(() => true));
    });

    it('should size the indicator and center it on the icon', async () => {
      const values = await resolveItemSet('vertical', [
        'active-indicator.width',
        'active-indicator.height',
      ]);
      const { icon } = await resolveBar('item', ['item.icon.size']).then(
        (bar) => ({ icon: pixels(bar['item.icon.size']!) }),
      );
      const { items } = await create();

      expect(
        items.map((item) => {
          const { width, height } = indicatorOf(item).getBoundingClientRect();
          const glyph = iconOf(item).getBoundingClientRect();
          return [
            width,
            height,
            glyph.width,
            glyph.height,
            center(indicatorOf(item)),
          ];
        }),
      ).toEqual(
        items.map((item) => [
          pixels(values['active-indicator.width']!),
          pixels(values['active-indicator.height']!),
          icon,
          icon,
          center(iconOf(item)),
        ]),
      );
    });

    it('should place the indicator and the label on the block axis', async () => {
      const values = await resolveItemSet('vertical', [
        'container.between-space',
        'active-indicator.icon-label-space',
      ]);
      const { items } = await create();

      expect(
        items.map((item) => {
          const box = anchorOf(item).getBoundingClientRect();
          const indicator = indicatorOf(item).getBoundingClientRect();
          const label = part(item, '.label').getBoundingClientRect();
          return [
            indicator.top - box.top,
            label.top - indicator.bottom,
            box.bottom - label.bottom,
          ];
        }),
      ).toEqual(
        items.map(() => [
          pixels(values['container.between-space']!),
          pixels(values['active-indicator.icon-label-space']!),
          pixels(values['container.between-space']!),
        ]),
      );
    });

    it('should center the label', async () => {
      const { items } = await create();

      expect(
        items.map((item) => {
          const text = labelTextRect(item);
          const [x] = center(anchorOf(item));
          return Math.abs(text.left + text.width / 2 - x) < 1 / 32;
        }),
      ).toEqual(items.map(() => true));
    });
  });
});

describe('mx-navigation-bar horizontal items', () => {
  const tokens = [
    'active-indicator.height',
    'active-indicator.leading-space',
    'active-indicator.trailing-space',
    'active-indicator.icon-label-space',
  ];

  describe.each(['ltr', 'rtl'] as const)('%s', (dir) => {
    it.each([600, 900])(
      'should place the icon and the label in the indicator at %ipx',
      async (width) => {
        const values = await resolveItemSet('horizontal', tokens);
        const { items } = await createBar({
          layout: 'horizontal',
          width,
          dir,
        });

        expect(
          items.map((item) => {
            const indicator = indicatorOf(item);
            const [start, end] = span(iconOf(item), indicator);
            const [labelStart, labelEnd] = span(
              part(item, '.label'),
              indicator,
            );
            return [
              start,
              labelStart - end,
              indicator.getBoundingClientRect().width - labelEnd,
            ].map(toCoarsestLayoutUnit);
          }),
        ).toEqual(
          items.map(() => [
            pixels(values['active-indicator.leading-space']!),
            pixels(values['active-indicator.icon-label-space']!),
            pixels(values['active-indicator.trailing-space']!),
          ]),
        );
      },
    );

    it.each([600, 900])(
      'should center the indicator in the bar’s block size at %ipx',
      async (width) => {
        const values = await resolveItemSet('horizontal', tokens);
        const { bar, items } = await createBar({
          layout: 'horizontal',
          width,
          dir,
        });

        expect(
          items.map((item) => {
            const { height } = indicatorOf(item).getBoundingClientRect();
            return [height, center(indicatorOf(item))[1]];
          }),
        ).toEqual(
          items.map(() => [
            pixels(values['active-indicator.height']!),
            center(bar)[1],
          ]),
        );
      },
    );

    it.each([600, 900])(
      'should make each item wider than its indicator on each side at %ipx',
      async (width) => {
        const { items } = await createBar({ layout: 'horizontal', width, dir });

        expect(
          items.map((item) => {
            const anchor = anchorOf(item);
            const [start, end] = span(indicatorOf(item), anchor);
            return [start, anchor.getBoundingClientRect().width - end];
          }),
        ).toEqual(
          items.map(() => [
            LITERALS.horizontalItemPadding.value,
            LITERALS.horizontalItemPadding.value,
          ]),
        );
      },
    );

    it('should keep the items’ widths and center them as the bar widens', async () => {
      const { bar, items } = await createBar({
        layout: 'horizontal',
        width: 600,
        dir,
      });
      const narrow = items.map(
        (item) => anchorOf(item).getBoundingClientRect().width,
      );
      bar.style.inlineSize = '900px';
      await nextFrame();
      const [first] = span(anchorOf(items[0]!), bar);
      const [, last] = span(anchorOf(items.at(-1)!), bar);

      expect([
        items.map((item) => anchorOf(item).getBoundingClientRect().width),
        // The two ends' space can differ by a layout unit when it halves.
        Math.round(Math.abs(first - (900 - last)) * COARSEST_LAYOUT_UNITS) <= 1,
      ]).toEqual([narrow, true]);
    });
  });
});

describe.each(['vertical', 'horizontal'] as const)(
  'mx-navigation-bar %s selection',
  (layout) => {
    const create = async () =>
      await createBar({ layout: layoutOption(layout), selected: 1 });

    it('should paint the indicator of the selected item only', async () => {
      const values = await resolveBar('item', ['item.active.indicator.color']);
      const { items } = await create();

      expect([
        getComputedStyle(indicatorOf(items[1]!), '::before').backgroundColor,
        fillScale(items[1]!),
        fillScale(items[0]!),
      ]).toEqual([
        resolveComputed(
          'background-color',
          String(values['item.active.indicator.color']),
        ),
        [1, 1],
        [0, 1],
      ]);
    });

    it.each([
      [1, 'active'],
      [0, 'inactive'],
    ] as const)(
      'should color the icon and the label of item %i with the %s tokens',
      async (index, selection) => {
        const icon = `item.${selection}.icon.color`;
        const label = `item.${selection}.label-text.color`;
        const values = await resolveBar('item', [icon, label]);
        const { items } = await create();

        expect([
          getComputedStyle(iconOf(items[index]!)).color,
          getComputedStyle(part(items[index]!, '.label')).color,
        ]).toEqual([
          resolveComputed('color', String(values[icon])),
          resolveComputed('color', String(values[label])),
        ]);
      },
    );

    it('should fill the selected icon and bold its label', async () => {
      const weight = await resolveMaterialToken(SELECTED_WEIGHT);
      const { items } = await create();

      expect([
        getComputedStyle(iconOf(items[1]!)).fontVariationSettings,
        getComputedStyle(part(items[1]!, '.label')).fontWeight,
      ]).toEqual([
        LITERALS.selectedIconVariation.value,
        resolveComputed('font-weight', String(weight)),
      ]);
    });

    it('should give an unselected item the variation and weight of its type', async () => {
      const values = await resolveItemSet(layout, [
        'label-text.font.font-weight',
      ]);
      const { items } = await create();

      expect([
        getComputedStyle(iconOf(items[0]!)).fontVariationSettings,
        getComputedStyle(part(items[0]!, '.label')).fontWeight,
      ]).toEqual([
        'normal',
        resolveComputed(
          'font-weight',
          String(values['label-text.font.font-weight']),
        ),
      ]);
    });

    it('should render --md-navigation-item-selected-icon-variation', async () => {
      const { items } = await create();
      items[1]!.style.setProperty(
        '--md-navigation-item-selected-icon-variation',
        "'wght' 700",
      );

      expect(getComputedStyle(iconOf(items[1]!)).fontVariationSettings).toBe(
        '"wght" 700',
      );
    });
  },
);

/** The ripple, which draws the state layers, in the item's indicator. */
function rippleOf(item: HTMLElement): HTMLElement {
  return part(item, '.indicator > .ripple');
}

async function enterState(
  item: HTMLElement,
  bar: HTMLElement,
  state: 'hovered' | 'focused' | 'pressed',
): Promise<void> {
  if (state === 'hovered') {
    await userEvent.hover(anchorOf(item));
  } else if (state === 'focused') {
    // The first item is the first tab stop.
    await focusFirst(bar);
  } else {
    item.addEventListener('click', (event) => event.preventDefault());
    const [x, y] = center(anchorOf(item));
    await commands.pointerPress(x, y);
  }

  await nextFrame();
  // The state layer fades in over a short transition, which the rows read at
  // its end.
  await Promise.all(
    item
      .shadowRoot!.getAnimations()
      .filter((animation) => animation instanceof CSSTransition)
      .map(async (animation) => {
        animation.finish();
        await animation.finished;
      }),
  );
}

describe('mx-navigation-bar state layers', () => {
  afterEach(async () => {
    // A row that fails mid-press leaves the button down.
    await commands.pointerRelease().catch(() => {});
  });

  const CASES = [
    ['vertical', 'hovered', 'active'],
    ['vertical', 'hovered', 'inactive'],
    ['vertical', 'focused', 'active'],
    ['vertical', 'focused', 'inactive'],
    ['vertical', 'pressed', 'active'],
    ['vertical', 'pressed', 'inactive'],
    ['horizontal', 'hovered', 'active'],
    ['horizontal', 'hovered', 'inactive'],
    ['horizontal', 'focused', 'active'],
    ['horizontal', 'focused', 'inactive'],
  ] as const;

  /*
   * The hovered and focused layers are the ripple's `::before`. The pressed one
   * is the press wave, its `::after`.
   */
  it.each(CASES)(
    'should draw the %s %s state layer of an %s item',
    async (layout, state, selection) => {
      const color = `item.${selection}.${state}.state-layer.color`;
      const opacity = `item.${state}.state-layer.opacity`;
      const values = await resolveBar('item', [color, opacity]);
      const { bar, items } = await createBar({
        layout: layoutOption(layout),
        selected: selection === 'active' ? 0 : undefined,
      });
      const item = items[0]!;
      await enterState(item, bar, state);

      expect(
        paintedColor(
          rippleOf(item),
          'background-color',
          state === 'pressed' ? '::after' : '::before',
        ),
      ).toEqual(expectedColor(values[color]!, values[opacity]));
    },
  );

  it.each(CASES)(
    'should draw the %s %s state layer of an %s item in the indicator’s box and shape',
    async (layout, state, selection) => {
      const { bar, items } = await createBar({
        layout: layoutOption(layout),
        selected: selection === 'active' ? 0 : undefined,
      });
      const item = items[0]!;
      await enterState(item, bar, state);
      const indicator = indicatorOf(item).getBoundingClientRect();
      const ripple = rippleOf(item);

      // The full shape's radius is half the indicator's block size.
      expect([
        ripple.getBoundingClientRect().toJSON(),
        getComputedStyle(ripple).borderTopLeftRadius,
        getComputedStyle(ripple).overflow,
      ]).toEqual([indicator.toJSON(), `${indicator.height / 2}px`, 'hidden']);
    },
  );

  it.each(['vertical', 'horizontal'] as const)(
    'should draw the focus indicator around the %s indicator',
    async (layout) => {
      const { bar, items } = await createBar({ layout: layoutOption(layout) });
      await focusFirst(bar);

      expect([
        getComputedStyle(indicatorOf(items[0]!)).outlineStyle,
        getComputedStyle(anchorOf(items[0]!)).outlineStyle,
      ]).toEqual(['solid', 'none']);
    },
  );
});

describe('mx-navigation-bar label', () => {
  it('should wrap a long label in a narrow bar, uncut, and grow the bar', async () => {
    const values = await resolveBar('default', ['container.height']);
    const lineHeight = await resolveItemSet('vertical', [
      'label-text.font.line-height',
    ]);
    const { bar, items } = await createBar({
      labels: ['Home', 'Notifications and messages', 'Inbox', 'More'],
      width: 240,
    });
    const label = part(items[1]!, '.label');
    const style = getComputedStyle(label);

    expect({
      wraps:
        label.getBoundingClientRect().height >
        pixels(lineHeight['label-text.font.line-height']!),
      cut: label.scrollWidth > label.clientWidth,
      overflow: style.textOverflow,
      grows:
        bar.getBoundingClientRect().height >
        pixels(values['container.height']!),
    }).toEqual({ wraps: true, cut: false, overflow: 'clip', grows: true });
  });
});

/*
 * The badge's bottom leading corner, from the icon's top trailing corner:
 * inward on the inline axis and down on the block axis.
 */
function badgeOffset(
  badge: Element,
  icon: Element,
): Readonly<{ inline: number; block: number }> {
  const b = badge.getBoundingClientRect();
  const i = icon.getBoundingClientRect();
  return {
    inline:
      getComputedStyle(badge).direction === 'rtl'
        ? b.right - i.left
        : i.right - b.left,
    block: b.bottom - i.top,
  };
}

const BADGES = [
  { size: 'small', text: '', offset: LITERALS.smallBadgeOffset.value },
  { size: 'large', text: '3', offset: LITERALS.largeBadgeOffset.value },
] as const;

describe('mx-navigation-bar badge', () => {
  describe.each(['vertical', 'horizontal'] as const)('%s', (layout) => {
    it.each(
      BADGES.flatMap((badge) =>
        (['ltr', 'rtl'] as const).map((dir) => ({ ...badge, dir })),
      ),
    )(
      'should place a $size badge at its offset from the icon in $dir',
      async ({ text, dir, offset }) => {
        const { items } = await createBar({
          layout: layoutOption(layout),
          dir,
        });
        const badge = addBadge(items[0]!, text);
        await nextFrame();

        expect(badgeOffset(badge, iconOf(items[0]!))).toEqual(offset);
      },
    );
  });
});
