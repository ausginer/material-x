import { afterEach, describe, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import {
  expectedColor,
  nextFrame,
  paintedColor,
  pixels,
  resolveComputed,
  settleAnimations,
} from '../browser.ts';
import { focusFirst } from '../focus-indicator.ts';
import {
  addBadge,
  anchorOf,
  createRail,
  fillScale,
  iconOf,
  indicatorOf,
  part,
  widthTransition,
} from './navigation.fixtures.ts';

/** Values that no token gives, each with where it comes from. */
const LITERALS = {
  menuRow: {
    value: 56,
    source:
      'https://m3.material.io/components/navigation-rail/specs, Common layouts, figures specs-8 and specs-9: with a menu and a FAB, the menu’s row spans 44dp to 100dp',
    reviewed: '2026-12-04',
    reason: 'no token gives the menu’s row',
  },
  menuFabSpace: {
    value: 4,
    source:
      'https://m3.material.io/components/navigation-rail/specs, Common layouts, figures specs-8 and specs-9: the FAB starts at 104dp, below the menu’s row',
    reviewed: '2026-12-04',
    reason: 'no token gives the space between the menu and the FAB',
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

const SET = 'md.comp.nav-rail';

const RAILS = ['collapsed', 'expanded'] as const;

/** Resolves tokens of the rail's sets, named from `md.comp.nav-rail`. */
async function resolveRail(
  tokens: readonly string[],
): Promise<Readonly<Record<string, number>>> {
  const { values } = await commands.resolveMaterialTokens({
    tokens: tokens.map((token) => `${SET}.${token}`),
  });
  return Object.fromEntries(
    tokens.map((token) => [token, pixels(values[`${SET}.${token}`]!)]),
  );
}

async function resolveMaterialToken(token: string): Promise<string | number> {
  const { values } = await commands.resolveMaterialTokens({ tokens: [token] });
  return values[token]!;
}

async function resolveRailContract(
  contract: string,
  state: 'default' | 'item',
  tokens: readonly string[],
): Promise<Readonly<Record<string, string | number>>> {
  const { values } = await commands.resolveTokenContract({
    contract: `navigation-rail${contract}`,
    state,
    tokens,
  });
  return values;
}

/** The inset of a collapsed item's indicator, which the column starts at. */
async function resolveInset(): Promise<number> {
  const values = await resolveRail([
    'collapsed.container.width',
    'item.vertical.active-indicator.width',
  ]);
  return (
    (values['collapsed.container.width']! -
      values['item.vertical.active-indicator.width']!) /
    2
  );
}

/**
 * Layout units per pixel in the engine with the coarsest one: Firefox's is
 * 1/60px, and Chromium's and WebKit's are 1/64px.
 */
const COARSEST_LAYOUT_UNITS = 60;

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

/** The inline centre of a box, from the start of `frame` in its direction. */
function inlineCenter(element: Element, frame: Element): number {
  const [start, end] = span(element, frame);
  return (start + end) / 2;
}

function center(element: Element): readonly [x: number, y: number] {
  const { left, top, width, height } = element.getBoundingClientRect();
  return [left + width / 2, top + height / 2];
}

/** The box of a slotted button, which is its shadow tree's `.host`. */
function buttonBox(button: HTMLElement): HTMLElement {
  return button.shadowRoot!.querySelector<HTMLElement>('.host')!;
}

async function settleWidth(rail: HTMLElement): Promise<void> {
  widthTransition(rail)?.finish();
  await nextFrame();
}

describe('mx-navigation-rail container contract', () => {
  it('should be the collapsed width', async () => {
    const values = await resolveRail(['collapsed.container.width']);
    const { rail } = await createRail();

    expect(rail.getBoundingClientRect().width).toBe(
      values['collapsed.container.width'],
    );
  });

  it('should be the expanded minimum width', async () => {
    const values = await resolveRail(['expanded.container.width.minimum']);
    const { rail } = await createRail({ expanded: true });

    expect(rail.getBoundingClientRect().width).toBe(
      values['expanded.container.width.minimum'],
    );
  });

  it.each([
    [300, 300],
    [480, 'maximum'],
  ] as const)(
    'should take a page’s inline size of %ipx, up to the maximum',
    async (width, expected) => {
      const values = await resolveRail(['expanded.container.width.maximum']);
      const { rail } = await createRail({ expanded: true });
      rail.style.inlineSize = `${width}px`;
      await settleWidth(rail);

      expect(rail.getBoundingClientRect().width).toBe(
        expected === 'maximum'
          ? values['expanded.container.width.maximum']
          : expected,
      );
    },
  );

  it.each(RAILS)('should render the %s container color', async (state) => {
    const token = `${SET}.${state}.container.color`;
    const color = await resolveMaterialToken(token);
    const { rail } = await createRail({ expanded: state === 'expanded' });

    expect(getComputedStyle(rail).backgroundColor).toBe(
      resolveComputed('background-color', String(color)),
    );
  });

  it.each(RAILS)('should draw no shadow, %s', async (state) => {
    const { rail } = await createRail({ expanded: state === 'expanded' });

    expect(
      [undefined, '::before', '::after'].map(
        (pseudo) => getComputedStyle(rail, pseudo).boxShadow,
      ),
    ).toEqual(['none', 'none', 'none']);
  });

  it.each(
    RAILS.flatMap((state) =>
      (
        [
          ['top-left', 'border-top-left-radius'],
          ['top-right', 'border-top-right-radius'],
          ['bottom-right', 'border-bottom-right-radius'],
          ['bottom-left', 'border-bottom-left-radius'],
        ] as const
      ).map(([corner, property]) => ({ state, corner, property })),
    ),
  )(
    'should render the $state rail’s $corner corner',
    async ({ state, corner, property }) => {
      const token = `container.shape.${corner}`;
      const values = await resolveRailContract(`.${state}`, 'default', [token]);
      const { rail } = await createRail({ expanded: state === 'expanded' });

      expect(getComputedStyle(rail).getPropertyValue(property)).toBe(
        values[token],
      );
    },
  );

  it('should render --md-navigation-rail-container-color', async () => {
    const { rail } = await createRail();
    rail.style.setProperty(
      '--md-navigation-rail-container-color',
      'rgb(1, 2, 3)',
    );

    expect(getComputedStyle(rail).backgroundColor).toBe('rgb(1, 2, 3)');
  });
});

const HEADERS = [
  { menu: true, fab: true },
  { menu: true, fab: false },
  { menu: false, fab: true },
  { menu: false, fab: false },
] as const;

describe('mx-navigation-rail header', () => {
  describe.each(
    RAILS.flatMap((state) =>
      (['ltr', 'rtl'] as const).map((dir) => ({ state, dir })),
    ),
  )('$state $dir', ({ state, dir }) => {
    it.each(HEADERS)(
      'should place the header with menu $menu and FAB $fab, and the first item after it',
      async ({ menu, fab }) => {
        const values = await resolveRail([
          `${state}.top-space`,
          'collapsed.container.width',
          'item.header-space-minimum',
        ]);
        const inset = await resolveInset();
        const rail = await createRail({
          expanded: state === 'expanded',
          dir,
          menu,
          fab,
        });
        const { top } = rail.rail.getBoundingClientRect();
        const topSpace = values[`${state}.top-space`]!;
        const actual: Record<string, unknown> = {};
        const expected: Record<string, unknown> = {};
        let headerEnd = topSpace;

        if (rail.menu) {
          const [, y] = center(buttonBox(rail.menu));
          actual['menu'] = [
            inlineCenter(buttonBox(rail.menu), rail.rail),
            y - top,
          ];
          expected['menu'] = [
            values['collapsed.container.width']! / 2,
            topSpace + LITERALS.menuRow.value / 2,
          ];
          headerEnd += LITERALS.menuRow.value;
        }

        if (rail.fab) {
          const box = buttonBox(rail.fab);
          const fabTop = rail.menu
            ? headerEnd + LITERALS.menuFabSpace.value
            : topSpace;
          actual['fab'] = [
            span(box, rail.rail)[0],
            box.getBoundingClientRect().top - top,
          ];
          expected['fab'] = [inset, fabTop];
          headerEnd = fabTop + box.getBoundingClientRect().height;
        }

        actual['item'] =
          anchorOf(rail.items[0]!).getBoundingClientRect().top - top;
        expected['item'] =
          rail.menu || rail.fab
            ? headerEnd + values['item.header-space-minimum']!
            : topSpace;

        expect(actual).toEqual(expected);
      },
    );
  });
});

describe('mx-navigation-rail collapsed items', () => {
  const LABELS = ['Home', 'Search', 'Inbox', 'More', 'Profile', 'Mail', 'Map'];

  describe.each(
    [3, 7].flatMap((count) =>
      (['ltr', 'rtl'] as const).map((dir) => ({ count, dir })),
    ),
  )('$count items, $dir', ({ count, dir }) => {
    const create = async () =>
      await createRail({ labels: LABELS.slice(0, count), dir });

    it('should make each item vertical, as wide as the rail and at least the item height', async () => {
      const values = await resolveRail([
        'collapsed.container.width',
        'item.container.height',
      ]);
      const { items } = await create();

      expect(
        items.map((item) => {
          const { width, height } = anchorOf(item).getBoundingClientRect();
          return [
            item.matches(':not(:state(layout-horizontal))'),
            width,
            height >= values['item.container.height']!,
          ];
        }),
      ).toEqual(
        items.map(() => [true, values['collapsed.container.width'], true]),
      );
    });

    it('should size the indicator and center it on the icon', async () => {
      const values = await resolveRail([
        'item.vertical.active-indicator.width',
        'item.vertical.active-indicator.height',
        'item.icon.size',
      ]);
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
          values['item.vertical.active-indicator.width'],
          values['item.vertical.active-indicator.height'],
          values['item.icon.size'],
          values['item.icon.size'],
          center(iconOf(item)),
        ]),
      );
    });

    it('should place the indicator and the label on the block axis', async () => {
      const values = await resolveRail([
        'item.container.vertical-space',
        'item.vertical.icon-label-space',
      ]);
      const { items } = await create();

      expect(
        items.map((item) => {
          const box = anchorOf(item).getBoundingClientRect();
          const indicator = indicatorOf(item).getBoundingClientRect();
          const label = part(item, '.label').getBoundingClientRect();
          return [indicator.top - box.top, label.top - indicator.bottom];
        }),
      ).toEqual(
        items.map(() => [
          values['item.container.vertical-space'],
          values['item.vertical.icon-label-space'],
        ]),
      );
    });

    it("should give the label the item's whole width", async () => {
      const { items } = await create();

      expect(
        items.map((item) => {
          const anchor = anchorOf(item);
          return [
            ...span(part(item, '.label'), anchor),
            anchor.getBoundingClientRect().width,
          ];
        }),
      ).toEqual(
        items.map((item) => {
          const { width } = anchorOf(item).getBoundingClientRect();
          return [0, width, width];
        }),
      );
    });

    it('should set the items apart by the collapsed item space', async () => {
      const values = await resolveRail(['collapsed.item.vertical-space']);
      const { items } = await create();

      expect(
        items
          .slice(1)
          .map(
            (item, index) =>
              anchorOf(item).getBoundingClientRect().top -
              anchorOf(items[index]!).getBoundingClientRect().bottom,
          ),
      ).toEqual(
        items.slice(1).map(() => values['collapsed.item.vertical-space']),
      );
    });
  });

  it('should set the label in label-medium', async () => {
    const tokens = ['font-size', 'line-height', 'font-tracking'].map(
      (key) => `${SET}.item.vertical.label-text.font.${key}`,
    );
    const { values } = await commands.resolveMaterialTokens({ tokens });
    const { items } = await createRail();
    const style = getComputedStyle(part(items[0]!, '.label'));

    expect([style.fontSize, style.lineHeight, style.letterSpacing]).toEqual(
      tokens.map((token) => values[token]),
    );
  });
});

describe('mx-navigation-rail expanded items', () => {
  describe.each(
    [220, 360].flatMap((width) =>
      (['ltr', 'rtl'] as const).map((dir) => ({ width, dir })),
    ),
  )('$width px, $dir', ({ width, dir }) => {
    const create = async () => {
      const rail = await createRail({ expanded: true, dir });
      rail.rail.style.inlineSize = `${width}px`;
      await settleWidth(rail.rail);
      return rail;
    };

    it('should make each item horizontal, as wide as the rail and the indicator’s height, with no space between', async () => {
      const values = await resolveRail([
        'item.horizontal.active-indicator.height',
      ]);
      const { items } = await create();

      expect(
        items.map((item, index) => {
          const box = anchorOf(item).getBoundingClientRect();
          const previous = items[index - 1];
          return [
            item.matches(':state(layout-horizontal)'),
            box.width,
            box.height,
            previous
              ? box.top - anchorOf(previous).getBoundingClientRect().bottom
              : 0,
          ];
        }),
      ).toEqual(
        items.map(() => [
          true,
          width,
          values['item.horizontal.active-indicator.height'],
          0,
        ]),
      );
    });

    it('should hug the icon and the label with the indicator, from the inset', async () => {
      const values = await resolveRail([
        'item.active-indicator.leading-space',
        'item.horizontal.icon-label-space',
        'item.active-indicator.trailing-space',
        'item.horizontal.active-indicator.height',
      ]);
      const inset = await resolveInset();
      const { items } = await create();

      expect(
        items.map((item) => {
          const anchor = anchorOf(item);
          const indicator = indicatorOf(item);
          const [start, end] = span(indicator, anchor);
          const [iconStart, iconEnd] = span(iconOf(item), anchor);
          const [labelStart, labelEnd] = span(part(item, '.label'), anchor);
          return [
            start,
            iconStart - start,
            labelStart - iconEnd,
            end - labelEnd,
            indicator.getBoundingClientRect().height,
          ].map(toCoarsestLayoutUnit);
        }),
      ).toEqual(
        items.map(() => [
          inset,
          values['item.active-indicator.leading-space'],
          values['item.horizontal.icon-label-space'],
          values['item.active-indicator.trailing-space'],
          values['item.horizontal.active-indicator.height'],
        ]),
      );
    });

    it('should place each icon’s centre where the collapsed rail places it', async () => {
      const { rail, items } = await create();
      const expanded = items.map((item) => inlineCenter(iconOf(item), rail));
      rail.toggleAttribute('expanded', false);
      rail.style.inlineSize = '';
      await settleWidth(rail);

      expect(expanded).toEqual(
        items.map((item) => inlineCenter(iconOf(item), rail)),
      );
    });
  });

  it('should set the label in label-large', async () => {
    const tokens = ['font-size', 'line-height', 'font-tracking'].map(
      (key) => `${SET}.item.horizontal.label-text.font.${key}`,
    );
    const { values } = await commands.resolveMaterialTokens({ tokens });
    const { items } = await createRail({ expanded: true });
    const style = getComputedStyle(part(items[0]!, '.label'));

    expect([style.fontSize, style.lineHeight, style.letterSpacing]).toEqual(
      tokens.map((token) => values[token]),
    );
  });
});

describe.each(RAILS)('mx-navigation-rail %s selection', (state) => {
  const create = async () =>
    await createRail({ expanded: state === 'expanded', selected: 1 });

  it('should paint the indicator of the selected item only', async () => {
    const color = await resolveMaterialToken(
      `${SET}.item.active.indicator.color`,
    );
    const { items } = await create();

    expect([
      getComputedStyle(indicatorOf(items[1]!), '::before').backgroundColor,
      fillScale(items[1]!),
      fillScale(items[0]!),
    ]).toEqual([
      resolveComputed('background-color', String(color)),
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
      const icon = await resolveMaterialToken(
        `${SET}.item.${selection}.icon.color`,
      );
      const label = await resolveMaterialToken(
        `${SET}.item.${selection}.label-text.color`,
      );
      const { items } = await create();

      expect([
        getComputedStyle(iconOf(items[index]!)).color,
        getComputedStyle(part(items[index]!, '.label')).color,
      ]).toEqual([
        resolveComputed('color', String(icon)),
        resolveComputed('color', String(label)),
      ]);
    },
  );

  it('should fill the selected icon and give its label its type’s emphasized weight', async () => {
    const weight = await resolveMaterialToken(
      `md.sys.typescale.emphasized.${state === 'expanded' ? 'label-large' : 'label-medium'}.weight`,
    );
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
    const layout = state === 'expanded' ? 'horizontal' : 'vertical';
    const weight = await resolveMaterialToken(
      `${SET}.item.${layout}.label-text.font.font-weight`,
    );
    const { items } = await create();

    expect([
      getComputedStyle(iconOf(items[0]!)).fontVariationSettings,
      getComputedStyle(part(items[0]!, '.label')).fontWeight,
    ]).toEqual(['normal', resolveComputed('font-weight', String(weight))]);
  });
});

/** The ripple, which draws the state layers, in the item's indicator. */
function rippleOf(item: HTMLElement): HTMLElement {
  return part(item, '.indicator > .ripple');
}

/**
 * A point on the item's block centre, 2px from the rail's inline end, which is
 * past the indicator's end. The item's box spans the rail, so the point is in
 * it.
 */
function pastIndicator(
  item: HTMLElement,
  rail: HTMLElement,
): readonly [x: number, y: number] {
  const box = rail.getBoundingClientRect();
  const [, y] = center(anchorOf(item));
  return getComputedStyle(rail).direction === 'rtl'
    ? [box.left + 2, y]
    : [box.right - 2, y];
}

type Where = 'indicator' | 'past the indicator';

async function enterState(
  item: HTMLElement,
  rail: HTMLElement,
  state: 'hovered' | 'focused' | 'pressed',
  where: Where = 'indicator',
): Promise<void> {
  const [x, y] =
    where === 'indicator'
      ? center(indicatorOf(item))
      : pastIndicator(item, rail);

  if (state === 'hovered') {
    await commands.pointerMove(x, y, 1);
  } else if (state === 'focused') {
    // The first item is the first tab stop of a rail with no header.
    await focusFirst(rail);
  } else {
    item.addEventListener('click', (event) => event.preventDefault());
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

describe('mx-navigation-rail state layers', () => {
  afterEach(async () => {
    // A row that fails mid-press leaves the button down.
    await commands.pointerRelease().catch(() => {});
    await commands.pointerMove(0, 0, 1);
  });

  const CASES = RAILS.flatMap((rail) =>
    (['hovered', 'focused', 'pressed'] as const).flatMap((state) =>
      (['active', 'inactive'] as const).map(
        (selection) => [rail, state, selection] as const,
      ),
    ),
  );

  /*
   * The hovered and focused layers are the ripple's `::before`. The pressed one
   * is the press wave, its `::after`.
   */
  it.each(CASES)(
    'should draw the %s rail’s %s state layer of an %s item',
    async (rail, state, selection) => {
      const color = await resolveMaterialToken(
        `${SET}.item.${selection}.${state}.state-layer.color`,
      );
      const opacity = await resolveMaterialToken(
        `${SET}.item.active.${state}.state-layer.opacity`,
      );
      const fixture = await createRail({
        expanded: rail === 'expanded',
        selected: selection === 'active' ? 0 : undefined,
      });
      const item = fixture.items[0]!;
      await enterState(item, fixture.rail, state);

      expect(
        paintedColor(
          rippleOf(item),
          'background-color',
          state === 'pressed' ? '::after' : '::before',
        ),
      ).toEqual(expectedColor(color, opacity));
    },
  );

  it.each(CASES)(
    'should draw the %s rail’s %s state layer of an %s item in the indicator’s box and shape',
    async (rail, state, selection) => {
      const fixture = await createRail({
        expanded: rail === 'expanded',
        selected: selection === 'active' ? 0 : undefined,
      });
      const item = fixture.items[0]!;
      await enterState(item, fixture.rail, state);
      const indicator = indicatorOf(item).getBoundingClientRect();
      const ripple = rippleOf(item);

      expect([
        ripple.getBoundingClientRect().toJSON(),
        getComputedStyle(ripple).borderTopLeftRadius,
        getComputedStyle(ripple).overflow,
      ]).toEqual([indicator.toJSON(), `${indicator.height / 2}px`, 'hidden']);
    },
  );

  describe.each(['ltr', 'rtl'] as const)('expanded, %s', (dir) => {
    it.each(['hovered', 'pressed'] as const)(
      'should draw the %s state layer in the indicator’s box with the pointer past the indicator',
      async (state) => {
        const color = await resolveMaterialToken(
          `${SET}.item.inactive.${state}.state-layer.color`,
        );
        const opacity = await resolveMaterialToken(
          `${SET}.item.active.${state}.state-layer.opacity`,
        );
        const fixture = await createRail({ expanded: true, dir });
        const item = fixture.items[0]!;
        await enterState(item, fixture.rail, state, 'past the indicator');
        const ripple = rippleOf(item);

        expect([
          paintedColor(
            ripple,
            'background-color',
            state === 'pressed' ? '::after' : '::before',
          ),
          ripple.getBoundingClientRect().toJSON(),
        ]).toEqual([
          expectedColor(color, opacity),
          indicatorOf(item).getBoundingClientRect().toJSON(),
        ]);
      },
    );
  });

  it.each(RAILS)(
    'should draw the focus indicator around the %s rail’s indicator',
    async (state) => {
      const { rail, items } = await createRail({
        expanded: state === 'expanded',
      });
      await focusFirst(rail);

      expect([
        getComputedStyle(indicatorOf(items[0]!)).outlineStyle,
        getComputedStyle(anchorOf(items[0]!)).outlineStyle,
      ]).toEqual(['solid', 'none']);
    },
  );
});

/** The label's text node, which the item's default slot shows. */
function labelText(item: HTMLElement): Text {
  return [...item.childNodes].find(
    (node): node is Text =>
      node.nodeType === Node.TEXT_NODE && node.textContent!.trim() !== '',
  )!;
}

/** The offsets in `text` where a new line starts. */
function lineBreaks(text: Text): number[] {
  const range = document.createRange();
  // Each drawn character's offset and top, in order.
  const tops = Array.from(text.data, (_, offset) => {
    range.setStart(text, offset);
    range.setEnd(text, offset + 1);
    const [rect] = range.getClientRects();
    return rect && rect.width > 0 ? ([offset, rect.top] as const) : null;
  }).filter((entry) => entry !== null);

  return tops
    .filter(([, top], index) => index > 0 && top > tops[index - 1]![1] + 1)
    .map(([offset]) => offset);
}

describe('mx-navigation-rail label', () => {
  it('should keep a one-word label narrower than the item on one line', async () => {
    const values = await resolveRail([
      'item.vertical.label-text.font.line-height',
    ]);
    const { items } = await createRail({
      labels: ['Home', 'Components', 'Inbox'],
    });

    expect(part(items[1]!, '.label').getBoundingClientRect().height).toBe(
      values['item.vertical.label-text.font.line-height'],
    );
  });

  it('should break a label of several words between words', async () => {
    const { items } = await createRail({
      labels: ['Home', 'Notifications and messages', 'Inbox'],
    });
    const text = labelText(items[1]!);
    const breaks = lineBreaks(text);

    expect(breaks.length).toBeGreaterThan(0);
    expect(breaks.map((offset) => text.data[offset - 1])).toEqual(
      breaks.map(() => ' '),
    );
  });

  describe('a word wider than the item', () => {
    it('should hyphenate the label', async () => {
      const { items } = await createRail({
        labels: ['Home', 'Internationalization'],
      });

      expect(getComputedStyle(part(items[1]!, '.label')).hyphens).toBe('auto');
    });

    // Of the three Playwright engines on Linux, none hyphenates English, so
    // its word breaks between letters in each. Chromium and Firefox hyphenate
    // German, and WebKit doesn't. Safari on macOS wasn't read.
    it.each([
      ['en', 'Internationalization'],
      ['de', 'Donaudampfschifffahrtsgesellschaft'],
    ])(
      'should break the word inside the item, uncut, where the engine hyphenates it and where it does not, in %s',
      async (lang, word) => {
        const { rail, items } = await createRail({ labels: ['Home', word] });
        rail.lang = lang;
        const item = items[1]!;
        const label = part(item, '.label');
        const style = getComputedStyle(label);
        // A box of the label's width and type that only hyphenation breaks.
        const reference = document.createElement('div');
        reference.lang = lang;
        reference.textContent = word;
        Object.assign(reference.style, {
          inlineSize: `${label.getBoundingClientRect().width}px`,
          font: style.font,
          letterSpacing: style.letterSpacing,
          hyphens: 'auto',
          overflowWrap: 'normal',
        });
        document.body.append(reference);
        const hyphenated = lineBreaks(reference.firstChild as Text);
        reference.remove();

        expect({
          breaks: lineBreaks(labelText(item)).length > 0,
          cut: label.scrollWidth > label.clientWidth,
          hyphenated:
            hyphenated.length > 0 ? lineBreaks(labelText(item)) : hyphenated,
        }).toEqual({ breaks: true, cut: false, hyphenated });
      },
    );
  });

  it('should wrap a long collapsed label, uncut, and grow the item', async () => {
    const values = await resolveRail([
      'item.container.height',
      'item.vertical.label-text.font.line-height',
    ]);
    const { items } = await createRail({
      labels: ['Home', 'Notifications and messages', 'Inbox'],
    });
    const label = part(items[1]!, '.label');
    const style = getComputedStyle(label);

    expect({
      wraps:
        label.getBoundingClientRect().height >
        values['item.vertical.label-text.font.line-height']!,
      cut: label.scrollWidth > label.clientWidth,
      overflow: style.textOverflow,
      whiteSpace: style.whiteSpace,
      grows:
        anchorOf(items[1]!).getBoundingClientRect().height >
        values['item.container.height']!,
    }).toEqual({
      wraps: true,
      cut: false,
      overflow: 'clip',
      whiteSpace: 'normal',
      grows: true,
    });
  });

  it('should wrap a long expanded label inside the indicator, uncut, and grow the item', async () => {
    const values = await resolveRail([
      'item.horizontal.active-indicator.height',
      'item.horizontal.label-text.font.line-height',
      'item.active-indicator.trailing-space',
    ]);
    const { items } = await createRail({
      expanded: true,
      labels: ['Home', 'Notifications, messages and other updates', 'Inbox'],
    });
    const item = items[1]!;
    const label = part(item, '.label');
    const style = getComputedStyle(label);
    const anchor = anchorOf(item);
    const [, labelEnd] = span(label, anchor);
    const [, indicatorEnd] = span(indicatorOf(item), anchor);
    const indicator = indicatorOf(item).getBoundingClientRect();
    const box = anchor.getBoundingClientRect();

    expect({
      wraps:
        label.getBoundingClientRect().height >
        values['item.horizontal.label-text.font.line-height']!,
      cut: label.scrollWidth > label.clientWidth,
      overflow: style.textOverflow,
      inside: indicatorEnd - labelEnd,
      grows: box.height > values['item.horizontal.active-indicator.height']!,
      indicator: [indicator.top, indicator.bottom],
    }).toEqual({
      wraps: true,
      cut: false,
      overflow: 'clip',
      inside: values['item.active-indicator.trailing-space'],
      grows: true,
      indicator: [box.top, box.bottom],
    });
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
  { size: 'large', text: '999+', offset: LITERALS.largeBadgeOffset.value },
] as const;

const BADGE_CASES = BADGES.flatMap((badge) =>
  (['ltr', 'rtl'] as const).map((dir) => ({ ...badge, dir })),
);

describe('mx-navigation-rail badge', () => {
  async function createWithBadge(
    expanded: boolean,
    dir: 'ltr' | 'rtl',
    text: string,
  ) {
    const { items } = await createRail({ expanded, dir });
    const item = items[0]!;
    const badge = addBadge(item, text);
    await nextFrame();

    return { item, badge };
  }

  describe('collapsed', () => {
    it.each(BADGE_CASES)(
      'should place a $size badge with "$text" at its offset from the icon in $dir',
      async ({ text, dir, offset }) => {
        const { item, badge } = await createWithBadge(false, dir, text);

        expect(badgeOffset(badge, iconOf(item))).toEqual(offset);
      },
    );
  });

  describe('expanded', () => {
    it.each(BADGE_CASES)(
      'should place a $size badge with "$text" after the label, on its block centre, in $dir',
      async ({ text, dir }) => {
        const values = await resolveRail(['item.horizontal.icon-label-space']);
        const { item, badge } = await createWithBadge(true, dir, text);
        const anchor = anchorOf(item);
        const label = part(item, '.label');
        const [, labelEnd] = span(label, anchor);
        const [badgeStart] = span(badge, anchor);
        const [, labelCenter] = center(label);
        const [, badgeCenter] = center(badge);

        expect({
          space: toCoarsestLayoutUnit(badgeStart - labelEnd),
          block: toCoarsestLayoutUnit(badgeCenter - labelCenter),
        }).toEqual({
          space: values['item.horizontal.icon-label-space'],
          block: 0,
        });
      },
    );

    it.each(BADGE_CASES)(
      'should end the indicator its trailing space after a $size badge with "$text" in $dir',
      async ({ text, dir }) => {
        const values = await resolveRail([
          'item.active-indicator.trailing-space',
        ]);
        const { item, badge } = await createWithBadge(true, dir, text);
        const anchor = anchorOf(item);
        const [, indicatorEnd] = span(indicatorOf(item), anchor);
        const [, badgeEnd] = span(badge, anchor);

        expect(toCoarsestLayoutUnit(indicatorEnd - badgeEnd)).toBe(
          values['item.active-indicator.trailing-space'],
        );
      },
    );
  });
});

/**
 * Whether a computed `box-shadow` draws nothing: `none`, or layers whose
 * offsets, blur and spread are all 0.
 */
function drawsNoShadow(boxShadow: string): boolean {
  return Array.from(boxShadow.matchAll(/(-?[\d.]+)px/gu), ([, length]) =>
    Number(length),
  ).every((length) => length === 0);
}

describe('mx-navigation-rail FAB', () => {
  it('should rest the FAB at level 0', async () => {
    const level = await resolveMaterialToken('md.sys.elevation.level0');
    const { fab } = await createRail({ fab: true });

    expect([
      getComputedStyle(fab!).getPropertyValue('--md-fab-level').trim(),
      drawsNoShadow(getComputedStyle(buttonBox(fab!)).boxShadow),
    ]).toEqual([String(level), true]);
  });

  it('should let a page’s --md-fab-level on the FAB win', async () => {
    const { fab } = await createRail({ fab: true });
    fab!.style.setProperty('--md-fab-level', '3');
    await settleAnimations(fab!);

    expect(drawsNoShadow(getComputedStyle(buttonBox(fab!)).boxShadow)).toBe(
      false,
    );
  });
});

describe('mx-navigation-rail link FAB', () => {
  it.each([false, true])(
    'should place mx-link-fab where mx-fab is, expanded %s',
    async (expanded) => {
      // One rail at a time, so each FAB is read at the same place.
      const readBox = async (fabTag: 'mx-fab' | 'mx-link-fab') => {
        const { rail, fab } = await createRail({ expanded, fab: true, fabTag });
        const { left, top, width, height } = buttonBox(
          fab!,
        ).getBoundingClientRect();
        rail.remove();
        return { left, top, width, height };
      };
      const button = await readBox('mx-fab');
      const link = await readBox('mx-link-fab');

      expect(link).toEqual(button);
    },
  );

  it('should rest mx-link-fab at level 0', async () => {
    const level = await resolveMaterialToken('md.sys.elevation.level0');
    const { fab } = await createRail({ fab: true, fabTag: 'mx-link-fab' });

    expect([
      getComputedStyle(fab!).getPropertyValue('--md-fab-level').trim(),
      drawsNoShadow(getComputedStyle(buttonBox(fab!)).boxShadow),
    ]).toEqual([String(level), true]);
  });

  it('should let a page’s --md-fab-level on mx-link-fab win', async () => {
    const { fab } = await createRail({ fab: true, fabTag: 'mx-link-fab' });
    fab!.style.setProperty('--md-fab-level', '3');
    await settleAnimations(fab!);

    expect(drawsNoShadow(getComputedStyle(buttonBox(fab!)).boxShadow)).toBe(
      false,
    );
  });
});
