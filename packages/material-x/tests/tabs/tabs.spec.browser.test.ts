import { describe, expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import {
  capture,
  expectedColor,
  nextFrame,
  paintedColor,
  pixels,
  resolveComputed,
  settleAnimations,
  srgb,
} from '../browser.ts';
import { focusFirst } from '../focus-indicator.ts';
import {
  addBadge,
  barOf,
  createTabs,
  implOf,
  indicatorOf,
  readFocusedIndicator,
  type TabsFixture,
  type TabsOptions,
} from './tabs.fixtures.ts';
import {
  contentSpan,
  LITERALS,
  resolveBar,
  resolveMaterialToken,
  resolveTab,
  resolveTabHeight,
  slotOf,
  type Variant,
  variantOption,
} from './tabs.spec.fixtures.ts';

const SECONDARY = 'md.comp.secondary-navigation-tab';

/** The heights of a bar and of its first tab. */
function heights({ tabs, items }: TabsFixture): readonly [number, number] {
  return [
    barOf(tabs).getBoundingClientRect().height,
    implOf(items[0]!).getBoundingClientRect().height,
  ];
}

/** Labels whose scrollable tabs are wider together than a 300px bar. */
const SCROLLING_LABELS: readonly string[] = [
  'First destination',
  'Second destination',
  'Third destination',
  'Fourth destination',
];

/** Within a layout unit of the coarsest engine, 1/60px. */
function near(actual: number, expected: number): boolean {
  return Math.abs(actual - expected) <= 1 / 60;
}

/** A box's inline start and end, from the start of `frame` in its direction. */
function span(
  rect: DOMRect | readonly [number, number],
  frame: Element,
): readonly [number, number] {
  const [left, right] = 'left' in rect ? [rect.left, rect.right] : rect;
  const box = frame.getBoundingClientRect();
  return getComputedStyle(frame).direction === 'rtl'
    ? [box.right - right, box.right - left]
    : [left - box.left, right - box.left];
}

describe.each(['primary', 'secondary'] as const)(
  'mx-tabs %s container',
  (variant: Variant) => {
    it('should render the container color on its bar, with no shadow', async () => {
      const values = await resolveBar(variant, ['container.color']);
      const { tabs } = await createTabs({ variant: variantOption(variant) });

      expect([
        getComputedStyle(barOf(tabs)).backgroundColor,
        getComputedStyle(barOf(tabs)).boxShadow,
        getComputedStyle(tabs).boxShadow,
      ]).toEqual([
        resolveComputed('background-color', String(values['container.color'])),
        'none',
        'none',
      ]);
    });

    it('should be the container height with labels only, the divider below the tabs', async () => {
      const values = await resolveTab(variant, ['container.height']);
      const tabHeight = await resolveTabHeight(variant, 'container.height');

      expect(
        heights(await createTabs({ variant: variantOption(variant) })),
      ).toEqual([pixels(values['container.height']!), tabHeight]);
    });

    it('should draw the divider across the whole bar at its bottom, below the indicator', async () => {
      const { values } = await commands.resolveTokenContract({
        contract: 'tabs.divider',
        state: 'bar',
        tokens: ['divider.color', 'divider.thickness'],
      });
      const indicator = await resolveTab(variant, ['active-indicator.color']);
      const { tabs, items } = await createTabs({
        variant: variantOption(variant),
        // The ends of the bar are then outside the indicator, which spans a
        // secondary tab.
        selected: 1,
        width: 400,
      });
      const bar = barOf(tabs);
      const box = bar.getBoundingClientRect();
      const image = await capture(bar);
      const at = (x: number, y: number) => {
        const index = (Math.round(y) * image.width + Math.round(x)) * 4;
        return [...image.data.slice(index, index + 3)];
      };
      const thickness = pixels(values['divider.thickness']!);
      const last = box.height - 1;
      const line = indicatorOf(items[1]!).getBoundingClientRect();
      const centre = line.left - box.left + line.width / 2;

      expect({
        thickness,
        start: at(1, last),
        end: at(box.width - 2, last),
        above: at(box.width - 2, last - thickness),
        belowIndicator: at(centre, last),
        indicator: at(centre, last - thickness),
      }).toEqual({
        thickness: 1,
        start: srgb(
          resolveComputed('color', String(values['divider.color'])),
        ).slice(0, 3),
        end: srgb(
          resolveComputed('color', String(values['divider.color'])),
        ).slice(0, 3),
        above: srgb(getComputedStyle(bar).backgroundColor).slice(0, 3),
        belowIndicator: srgb(
          resolveComputed('color', String(values['divider.color'])),
        ).slice(0, 3),
        indicator: srgb(
          resolveComputed('color', String(indicator['active-indicator.color'])),
        ).slice(0, 3),
      });
    });

    it('should render --md-tabs-container-color on its bar', async () => {
      const { tabs } = await createTabs({ variant: variantOption(variant) });
      tabs.style.setProperty('--md-tabs-container-color', 'rgb(1, 2, 3)');

      expect(getComputedStyle(barOf(tabs)).backgroundColor).toBe(
        'rgb(1, 2, 3)',
      );
    });

    it.each([false, true])(
      'should render the label type, and its colour, selected %s',
      async (selected) => {
        const state = selected ? 'active' : 'inactive';
        const values = await resolveTab(variant, [
          'label-text.font',
          'label-text.size',
          'label-text.weight',
          'label-text.line-height',
          'label-text.tracking',
          `${state}.label-text.color`,
        ]);
        const { items } = await createTabs({
          variant: variantOption(variant),
          selected: selected ? 0 : 1,
        });
        const style = getComputedStyle(slotOf(items[0]!, 'label'));

        expect([
          style.fontFamily,
          style.fontSize,
          style.fontWeight,
          style.lineHeight,
          style.letterSpacing,
          style.color,
        ]).toEqual([
          resolveComputed('font-family', String(values['label-text.font'])),
          values['label-text.size'],
          resolveComputed('font-weight', String(values['label-text.weight'])),
          values['label-text.line-height'],
          values['label-text.tracking'],
          resolveComputed('color', String(values[`${state}.label-text.color`])),
        ]);
      },
    );

    it.each([false, true])(
      'should render the icon size and colour, selected %s',
      async (selected) => {
        const state = selected ? 'active' : 'inactive';
        const values = await resolveTab(variant, [
          'icon.size',
          `${state}.icon.color`,
        ]);
        const { items } = await createTabs({
          variant: variantOption(variant),
          selected: selected ? 0 : 1,
          icon: 'flight',
        });
        const icon = items[0]!.querySelector('mx-icon')!;

        expect([
          icon.getBoundingClientRect().width,
          icon.getBoundingClientRect().height,
          getComputedStyle(slotOf(items[0]!, 'icon')).color,
        ]).toEqual([
          pixels(values['icon.size']!),
          pixels(values['icon.size']!),
          resolveComputed('color', String(values[`${state}.icon.color`])),
        ]);
      },
    );

    it('should draw the indicator on the divider, at its height and in its colour, only while selected', async () => {
      const divider = pixels(
        await resolveMaterialToken('md.comp.divider.thickness'),
      );
      const values = await resolveTab(variant, [
        'active-indicator.height',
        'active-indicator.color',
      ]);
      const { tabs, items } = await createTabs({
        variant: variantOption(variant),
        selected: 1,
      });
      const indicator = indicatorOf(items[1]!);

      expect([
        indicator.getBoundingClientRect().height,
        indicator.getBoundingClientRect().bottom,
        getComputedStyle(indicator).backgroundColor,
        items.map((item) => getComputedStyle(indicatorOf(item)).visibility),
      ]).toEqual([
        pixels(values['active-indicator.height']!),
        barOf(tabs).getBoundingClientRect().bottom - divider,
        resolveComputed(
          'background-color',
          String(values['active-indicator.color']),
        ),
        ['hidden', 'visible', 'hidden', 'hidden'],
      ]);
    });

    it('should draw the focus indicator inside the tab with Tab, and none after a click', async () => {
      const values = await resolveTab(variant, [
        'focus.indicator.thickness',
        'focus.indicator.color',
        'focus.indicator.outline.offset',
      ]);
      const { tabs, items } = await createTabs({
        variant: variantOption(variant),
        selected: 0,
      });

      await focusFirst(tabs);
      const style = getComputedStyle(implOf(items[0]!));
      const keyed = [
        style.outlineStyle,
        style.outlineWidth,
        style.outlineColor,
        style.outlineOffset,
        style.borderRadius,
      ];
      await userEvent.click(implOf(items[1]!));
      await nextFrame();

      expect([keyed, getComputedStyle(implOf(items[1]!)).outlineStyle]).toEqual(
        [
          [
            'solid',
            values['focus.indicator.thickness'],
            resolveComputed('color', String(values['focus.indicator.color'])),
            values['focus.indicator.outline.offset'],
            '0px',
          ],
          'none',
        ],
      );
    });
  },
);

describe('mx-tabs content (repo:RD-291)', () => {
  it.each([
    ['primary', undefined],
    ['secondary', undefined],
    ['secondary', 'flight'],
  ] as const)(
    "should center each part of a %s tab in the bar's whole height, icon %s",
    async (variant, icon) => {
      const height = pixels(
        (await resolveTab(variant, ['container.height']))['container.height']!,
      );
      const { tabs, items } = await createTabs({
        variant: variantOption(variant),
        icon,
      });
      const parts = [
        ...(icon ? [items[0]!.querySelector('mx-icon')!] : []),
        slotOf(items[0]!, 'label'),
        addBadge(items[0]!, '3'),
      ];
      await nextFrame();
      const { top } = barOf(tabs).getBoundingClientRect();
      const boxes = parts.map((part) => part.getBoundingClientRect());

      expect(boxes.map((box) => box.top - top)).toEqual(
        boxes.map((box) => (height - box.height) / 2),
      );
    },
  );

  it("should center a primary tab's stacked icon and label in the bar's whole height", async () => {
    const values = await resolveTab('primary', [
      'icon-and-label.container.height',
      'icon.size',
      'label-text.line-height',
    ]);
    const iconSize = pixels(values['icon.size']!);
    const start =
      (pixels(values['icon-and-label.container.height']!) -
        iconSize -
        pixels(values['label-text.line-height']!)) /
      2;
    const { tabs, items } = await createTabs({ icon: 'flight' });
    const { top } = barOf(tabs).getBoundingClientRect();

    expect([
      items[0]!.querySelector('mx-icon')!.getBoundingClientRect().top - top,
      slotOf(items[0]!, 'label').getBoundingClientRect().top - top,
    ]).toEqual([start, start + iconSize]);
  });
});

describe('mx-tabs primary drawing', () => {
  it('should be the icon-and-label height with an icon, the icon above the label', async () => {
    const values = await resolveTab('primary', [
      'icon-and-label.container.height',
    ]);
    const tabHeight = await resolveTabHeight(
      'primary',
      'icon-and-label.container.height',
    );
    const fixture = await createTabs({ icon: 'flight' });
    const { items } = fixture;
    const icon = items[0]!.querySelector('mx-icon')!.getBoundingClientRect();
    const label = slotOf(items[0]!, 'label').getBoundingClientRect();

    expect([
      heights(fixture),
      icon.bottom <= label.top,
      near((icon.left + icon.right) / 2, (label.left + label.right) / 2),
    ]).toEqual([
      [pixels(values['icon-and-label.container.height']!), tabHeight],
      true,
      true,
    ]);
  });

  it('should round the indicator’s top corners only', async () => {
    const values = await resolveTab('primary', ['active-indicator.shape']);
    const { items } = await createTabs({ selected: 0 });
    const style = getComputedStyle(indicatorOf(items[0]!));

    expect([
      style.borderTopLeftRadius,
      style.borderTopRightRadius,
      style.borderBottomRightRadius,
      style.borderBottomLeftRadius,
    ]).toEqual([
      values['active-indicator.shape'],
      values['active-indicator.shape'],
      '0px',
      '0px',
    ]);
  });

  describe.each(['ltr', 'rtl'] as const)('%s', (dir) => {
    it.each([
      ['a long label', ['Destinations', 'B']],
      ['a label and a badge', ['Flights', 'B']],
      ['an icon and a label', ['Flights', 'B']],
    ])(
      'should make the indicator as wide as the content, less the inset at each end, centred, with %s',
      async (name, labels) => {
        const { tabs, items } = await createTabs({
          labels,
          selected: 0,
          dir,
          icon: name === 'an icon and a label' ? 'flight' : undefined,
        });

        if (name === 'a label and a badge') {
          addBadge(items[0]!, '3');
          await nextFrame();
        }

        const [start, end] = span(contentSpan(items[0]!), tabs);
        const [indicatorStart, indicatorEnd] = span(
          indicatorOf(items[0]!).getBoundingClientRect(),
          tabs,
        );
        const inset = LITERALS.indicatorInset.value;

        expect([
          near(indicatorStart, start + inset),
          near(indicatorEnd, end - inset),
        ]).toEqual([true, true]);
      },
    );

    it('should keep the indicator at its minimum length, centred, under a one-letter label', async () => {
      const { tabs, items } = await createTabs({
        labels: ['I', 'B'],
        selected: 0,
        dir,
      });
      const [start, end] = span(contentSpan(items[0]!), tabs);
      const [indicatorStart, indicatorEnd] = span(
        indicatorOf(items[0]!).getBoundingClientRect(),
        tabs,
      );

      expect([
        end - start < LITERALS.indicatorMinLength.value,
        near(indicatorEnd - indicatorStart, LITERALS.indicatorMinLength.value),
        near(indicatorStart + indicatorEnd, start + end),
      ]).toEqual([true, true, true]);
    });

    it.each([
      ['small', ''],
      ['large', '3'],
    ])(
      "should place a %s badge level with the icon's top, over its trailing edge by the overlap (#1337)",
      async (_, text) => {
        const { tabs, items } = await createTabs({ dir, icon: 'flight' });
        const badge = addBadge(items[0]!, text);
        await nextFrame();
        const icon = items[0]!
          .querySelector('mx-icon')!
          .getBoundingClientRect();
        const [, iconEnd] = span(icon, tabs);
        const [badgeStart] = span(badge.getBoundingClientRect(), tabs);

        expect([
          near(badgeStart, iconEnd - LITERALS.badgeOverlap.value),
          near(badge.getBoundingClientRect().top, icon.top),
        ]).toEqual([true, true]);
      },
    );

    it('should place a badge after the label by the space, without an icon', async () => {
      const { tabs, items } = await createTabs({ dir });
      const badge = addBadge(items[0]!, '3');
      await nextFrame();
      const [, labelEnd] = span(
        slotOf(items[0]!, 'label').getBoundingClientRect(),
        tabs,
      );
      const [badgeStart] = span(badge.getBoundingClientRect(), tabs);

      expect(near(badgeStart, labelEnd + LITERALS.labelBadgeSpace.value)).toBe(
        true,
      );
    });
  });
});

describe('mx-tabs secondary drawing', () => {
  it('should keep the container height with an icon, which precedes the label', async () => {
    const height = await resolveMaterialToken(`${SECONDARY}.container.height`);
    const tabHeight = await resolveTabHeight('secondary', 'container.height');

    expect(
      heights(await createTabs({ variant: 'secondary', icon: 'flight' })),
    ).toEqual([pixels(height), tabHeight]);
  });

  describe.each(['ltr', 'rtl'] as const)('%s', (dir) => {
    it('should place the icon before the label, by the space', async () => {
      const { tabs, items } = await createTabs({
        variant: 'secondary',
        icon: 'flight',
        dir,
      });
      const [, iconEnd] = span(
        items[0]!.querySelector('mx-icon')!.getBoundingClientRect(),
        tabs,
      );
      const [labelStart] = span(
        slotOf(items[0]!, 'label').getBoundingClientRect(),
        tabs,
      );

      expect(near(labelStart, iconEnd + LITERALS.iconLabelSpace.value)).toBe(
        true,
      );
    });

    it('should make the indicator as wide as the tab', async () => {
      const { items } = await createTabs({
        variant: 'secondary',
        selected: 2,
        dir,
      });
      const tab = implOf(items[2]!).getBoundingClientRect();
      const indicator = indicatorOf(items[2]!).getBoundingClientRect();

      expect([indicator.left, indicator.right]).toEqual([tab.left, tab.right]);
    });

    it('should place a badge after the label by the space', async () => {
      const { tabs, items } = await createTabs({
        variant: 'secondary',
        icon: 'flight',
        dir,
      });
      const badge = addBadge(items[0]!, '3');
      await nextFrame();
      const [, labelEnd] = span(
        slotOf(items[0]!, 'label').getBoundingClientRect(),
        tabs,
      );
      const [badgeStart] = span(badge.getBoundingClientRect(), tabs);

      expect(near(badgeStart, labelEnd + LITERALS.labelBadgeSpace.value)).toBe(
        true,
      );
    });
  });

  it('should have square indicator corners', async () => {
    const { items } = await createTabs({ variant: 'secondary', selected: 0 });

    expect(getComputedStyle(indicatorOf(items[0]!)).borderRadius).toBe(
      `${LITERALS.secondaryIndicatorRadius.value}px`,
    );
  });
});

describe.each(['primary', 'secondary'] as const)(
  'mx-tabs %s states',
  (variant: Variant) => {
    /** The state's colours: from the set, or the names the bar gives by hand. */
    async function stateValues(
      selection: 'active' | 'inactive',
      state: 'hover' | 'focus' | 'pressed',
    ): Promise<readonly [string | number, string | number, string | number]> {
      if (variant === 'primary') {
        const values = await resolveTab(variant, [
          `${selection}.${state}.label-text.color`,
          `${selection}.${state}.state-layer.color`,
          `${selection}.${state}.state-layer.opacity`,
        ]);
        return [
          values[`${selection}.${state}.label-text.color`]!,
          values[`${selection}.${state}.state-layer.color`]!,
          values[`${selection}.${state}.state-layer.opacity`]!,
        ];
      }

      return await Promise.all([
        resolveMaterialToken(`${SECONDARY}.${state}.label-text.color`),
        resolveMaterialToken(`${SECONDARY}.${state}.state-layer.color`),
        resolveMaterialToken(`${SECONDARY}.${state}.state-layer.opacity`),
      ]);
    }

    /**
     * The label's colour and the state layer's painted colour. The state
     * layer's opacity and colour change through a 15ms transition, which can
     * outlast a frame, so each row reads them after its transitions end.
     */
    function observe(item: HTMLElement): readonly unknown[] {
      const ripple = item.shadowRoot!.querySelector('.ripple')!;
      return [
        getComputedStyle(slotOf(item, 'label')).color,
        paintedColor(ripple, 'background-color', '::before'),
      ];
    }

    describe.each(['active', 'inactive'] as const)('%s', (selection) => {
      const select = selection === 'active' ? 0 : 1;

      it('should draw the hovered state over the whole tab', async () => {
        const [label, layer, opacity] = await stateValues(selection, 'hover');
        const { items } = await createTabs({
          variant: variantOption(variant),
          selected: select,
        });

        await userEvent.hover(implOf(items[0]!));
        await settleAnimations(items[0]!);
        const ripple = items[0]!.shadowRoot!.querySelector('.ripple')!;

        expect([
          observe(items[0]!),
          ripple.getBoundingClientRect().width,
        ]).toEqual([
          [
            resolveComputed('color', String(label)),
            expectedColor(layer, opacity),
          ],
          implOf(items[0]!).getBoundingClientRect().width,
        ]);
      });

      it('should draw the focused state with Tab', async () => {
        const [label, layer, opacity] = await stateValues(selection, 'focus');
        const { tabs, items } = await createTabs({
          variant: variantOption(variant),
          selected: select,
        });

        await focusFirst(tabs);

        if (selection === 'inactive') {
          await userEvent.keyboard('{ArrowLeft}');
        }

        await settleAnimations(items[0]!);

        expect(observe(items[0]!)).toEqual([
          resolveComputed('color', String(label)),
          expectedColor(layer, opacity),
        ]);
      });

      it('should draw the pressed state', async () => {
        const [label, layer, opacity] = await stateValues(selection, 'pressed');
        const { items } = await createTabs({
          variant: variantOption(variant),
          selected: select,
        });

        const { left, top, width, height } = implOf(
          items[0]!,
        ).getBoundingClientRect();
        await commands.pointerPress(left + width / 2, top + height / 2);
        await settleAnimations(items[0]!);
        const observed = observe(items[0]!);
        await commands.pointerRelease();

        expect(observed).toEqual([
          resolveComputed('color', String(label)),
          expectedColor(layer, opacity),
        ]);
      });
    });
  },
);

/**
 * Where a selected tab's focus indicator and active indicator overlap, the
 * active indicator is drawn (`repo:RD-160` 531-Q2).
 */
describe('mx-tabs focused, selected tab', () => {
  it.each([
    ['a primary tab', {}],
    ['a secondary tab', { variant: 'secondary' }],
    ['a primary link tab', { kind: 'link-tabs' }],
  ] as const)(
    'should draw %s’s active indicator over its focus indicator',
    async (_, options: TabsOptions) => {
      const fixture = await createTabs({ ...options, selected: 0, width: 800 });
      const { indicator, ring, ringBeside } =
        await readFocusedIndicator(fixture);

      expect({ indicator, ring, ringBeside }).toEqual({
        indicator: indicator.map(() => true),
        ring: true,
        ringBeside: options.variant === 'secondary' ? null : true,
      });
    },
  );
});

describe.each(['ltr', 'rtl'] as const)('mx-tabs layouts, %s', (dir) => {
  it('should divide an 800px bar into four tabs of 200px', async () => {
    const { items } = await createTabs({ width: 800, dir });

    expect(
      items.map((item) => implOf(item).getBoundingClientRect().width),
    ).toEqual([200, 200, 200, 200]);
  });

  it('should put a fixed label that is too long on two lines, and cut the rest', async () => {
    const values = await resolveTab('primary', ['label-text.line-height']);
    const { items } = await createTabs({
      labels: [
        'A',
        'A label much longer than its share of the bar, which takes more than two lines there',
      ],
      width: 300,
      dir,
    });
    const label = slotOf(items[1]!, 'label');

    expect([
      label.getBoundingClientRect().height,
      label.scrollHeight > label.clientHeight,
      implOf(items[1]!).getBoundingClientRect().width,
    ]).toEqual([2 * pixels(values['label-text.line-height']!), true, 150]);
  });

  it('should make a scrollable tab as wide as its label and its padding, on one line', async () => {
    const values = await resolveTab('primary', ['label-text.line-height']);
    const { items } = await createTabs({ layout: 'scrollable', dir });

    expect(
      items.map((item) => {
        const label = slotOf(item, 'label').getBoundingClientRect();
        return [
          near(
            implOf(item).getBoundingClientRect().width,
            label.width + 2 * LITERALS.paddingInline.value,
          ),
          label.height,
        ];
      }),
    ).toEqual(
      items.map(() => [true, pixels(values['label-text.line-height']!)]),
    );
  });

  it('should scroll a scrollable bar along its inline axis, the first tab at its leading edge', async () => {
    const { tabs, items } = await createTabs({
      layout: 'scrollable',
      labels: SCROLLING_LABELS,
      width: 300,
      dir,
    });
    const bar = barOf(tabs);
    const [start] = span(implOf(items[0]!).getBoundingClientRect(), tabs);

    expect([bar.scrollWidth > bar.clientWidth, start]).toEqual([true, 0]);
  });

  /*
   * No engine of the gate draws a scrollbar that takes block size by default:
   * Playwright starts Chromium with hidden scrollbars, and Firefox and WebKit
   * draw overlay scrollbars on Linux. WebKit draws a classic one, which takes
   * block size, once a sheet styles `::-webkit-scrollbar`, and a page can't
   * reach the bar's through `::part`. So the row adopts such a sheet into the
   * container's shadow root, and fails in WebKit when the bar draws a
   * scrollbar: 60px tall with a `clientHeight` of 48px. Chromium and Firefox
   * keep their default.
   */
  it('should draw no scrollbar on a scrollable bar', async () => {
    const values = await resolveTab('primary', ['container.height']);
    const { tabs } = await createTabs({
      layout: 'scrollable',
      labels: SCROLLING_LABELS,
      width: 300,
      dir,
    });
    const classicScrollbar = new CSSStyleSheet();
    classicScrollbar.replaceSync('.bar::-webkit-scrollbar { height: 12px }');
    tabs.shadowRoot!.adoptedStyleSheets = [
      ...tabs.shadowRoot!.adoptedStyleSheets,
      classicScrollbar,
    ];
    // WebKit applies a scrollbar's new style when it builds the box again.
    const bar = barOf(tabs);
    tabs.style.display = 'none';
    bar.getBoundingClientRect();
    tabs.style.display = '';
    await nextFrame();

    expect([bar.getBoundingClientRect().height, bar.clientHeight]).toEqual([
      pixels(values['container.height']!),
      pixels(values['container.height']!),
    ]);
  });
});
