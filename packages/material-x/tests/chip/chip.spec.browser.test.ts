import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import '../../src/chip/assist-chip.ts';
import '../../src/chip/chip-set.ts';
import '../../src/chip/filter-chip.ts';
import '../../src/chip/input-chip.ts';
import '../../src/chip/suggestion-chip.ts';
import {
  centreOf,
  expectedColor,
  paintedColor,
  pixels,
  resolveComputed,
  settleAnimations,
  slotChanged,
  srgb,
} from '../browser.ts';
import { pseudoElementShadow } from '../support/elevation-layers.ts';

const TAB = server.browser === 'safari' ? '{Alt>}{Tab}{/Alt}' : '{Tab}';

type ChipTag =
  | 'mx-assist-chip'
  | 'mx-filter-chip'
  | 'mx-input-chip'
  | 'mx-suggestion-chip';

type ChipCase = Readonly<{
  tag: ChipTag;
  name: 'flat' | 'elevated';
  /**
   * The chip's registered token package. An elevated chip's gives only what
   * its set names under `elevated.`: the container colour and opacity, and
   * the level.
   */
  contract: string;
  /** The flat chip's package, which draws everything else of either chip. */
  flat: string;
}>;

const FLAT_CHIPS: readonly ChipCase[] = [
  {
    tag: 'mx-assist-chip',
    name: 'flat',
    contract: 'assist-chip',
    flat: 'assist-chip',
  },
  {
    tag: 'mx-suggestion-chip',
    name: 'flat',
    contract: 'suggestion-chip',
    flat: 'suggestion-chip',
  },
  {
    tag: 'mx-filter-chip',
    name: 'flat',
    contract: 'filter-chip',
    flat: 'filter-chip',
  },
  {
    tag: 'mx-input-chip',
    name: 'flat',
    contract: 'input-chip',
    flat: 'input-chip',
  },
];

/** The input chip is flat only (`RD-154` 3). */
const ELEVATED_CHIPS: readonly ChipCase[] = [
  {
    tag: 'mx-assist-chip',
    name: 'elevated',
    contract: 'assist-chip.elevated',
    flat: 'assist-chip',
  },
  {
    tag: 'mx-suggestion-chip',
    name: 'elevated',
    contract: 'suggestion-chip.elevated',
    flat: 'suggestion-chip',
  },
  {
    tag: 'mx-filter-chip',
    name: 'elevated',
    contract: 'filter-chip.elevated',
    flat: 'filter-chip',
  },
];

const CHIPS: readonly ChipCase[] = [...FLAT_CHIPS, ...ELEVATED_CHIPS];

/** The chips whose button is the box, under a `display: contents` host. */
const BUTTON_CHIPS: readonly ChipCase[] = CHIPS.filter(
  ({ tag }) => tag !== 'mx-input-chip',
);

const FILTER_CHIPS: readonly ChipCase[] = CHIPS.filter(
  ({ tag }) => tag === 'mx-filter-chip',
);

const INPUT_CHIP: ChipCase = FLAT_CHIPS.at(-1)!;

const DIRECTIONS = ['ltr', 'rtl'] as const;

type Direction = (typeof DIRECTIONS)[number];

/**
 * The space between a leading icon, the checkmark or the avatar and the
 * label, and between the label and the remove icon.
 *
 * source: Material 3, Chips, Specs: each measurements table's "Padding
 *   between elements" row, 8dp, and the input chip's figure `specs-12`
 *   (`m3-spec/pages/components/chips.md` at release 2026-11-19_06-20-01);
 *   `RD-154` property 13.
 * reviewed: 2026-12-10
 * reason: no token of the variant sets gives it, and `RD-154` reads no
 *   `md.comp.chips` token but its paddings.
 */
const ELEMENT_SPACE = 8;

/**
 * The space between chips in a set, inline and between rows.
 *
 * source: Material 3, Chips, Guidelines, "Suggestion chips", "Placement":
 *   "Keep an 8dp minimum space between chips", and its figure
 *   `guidelines-49` for the 16dp between rows
 *   (`m3-spec/pages/components/chips.md` at release 2026-11-19_06-20-01);
 *   `RD-154` property 7.
 * reviewed: 2026-12-10
 * reason: no Material token gives either: `RD-154` reads no
 *   `md.comp.chips.gap.horizontal`.
 */
const SET_GAP = { inline: 8, rows: 16 } as const;

/**
 * The paddings of `md.comp.chips` that each chip names by hand (`RD-154` 13).
 * Assist and suggestion chips take the filter chip's padding without an icon,
 * the only 16px padding token of the set.
 */
const PADDING_TOKENS = {
  leading: 'md.comp.chips.filter.padding.leading',
  trailing: 'md.comp.chips.filter.padding.trailing',
  iconLeading: 'md.comp.chips.with-leading-icon.padding.leading',
  inputLeading: 'md.comp.chips.input.padding.leading',
  avatarLeading: 'md.comp.chips.input.with-avatar.padding.leading',
  removeTrailing: 'md.comp.chips.with-trailing-icon.padding.trailing',
} as const;

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
});

type ChipOptions = Readonly<{
  label?: string;
  icon?: boolean;
  avatar?: boolean;
  selected?: boolean;
  disabled?: boolean;
  dir?: Direction;
  parent?: HTMLElement;
}>;

async function createChip(
  { tag, name }: Pick<ChipCase, 'tag' | 'name'>,
  {
    label = 'Chip',
    icon = false,
    avatar = false,
    selected = false,
    disabled = false,
    dir = 'ltr',
    parent,
  }: ChipOptions = {},
): Promise<HTMLElement> {
  const chip = document.createElement(tag);

  if (avatar) {
    const image = document.createElement('span');
    image.slot = 'avatar';
    image.style.background = 'rgb(0, 0, 255)';
    chip.append(image);
  }

  if (icon) {
    const element = document.createElement('span');
    element.slot = 'icon';
    chip.append(element);
  }

  chip.append(label);
  chip.toggleAttribute('elevated', name === 'elevated');
  chip.toggleAttribute('selected', selected);
  chip.toggleAttribute('disabled', disabled);

  if (tag === 'mx-input-chip') {
    chip.setAttribute('removelabel', `Remove ${label}`);
  }

  if (parent) {
    parent.append(chip);
  } else {
    const container = document.createElement('div');
    container.dir = dir;
    container.append(chip);
    document.body.append(container);
  }

  // The chip marks its slots' content when the slots change.
  await slotChanged();
  return chip;
}

/** The element that draws the chip's container: the button, or the input chip's host. */
function boxOf(chip: HTMLElement): HTMLElement {
  return chip.shadowRoot!.querySelector<HTMLElement>('.host') ?? chip;
}

/** The chip's first action: its button, or the input chip's primary button. */
function actionOf(chip: HTMLElement): HTMLElement {
  return chip.shadowRoot!.querySelector<HTMLElement>('.host, .primary')!;
}

function part(chip: HTMLElement, selector: string): HTMLElement {
  return chip.shadowRoot!.querySelector<HTMLElement>(selector)!;
}

function slotted(chip: HTMLElement, slot: string): HTMLElement {
  return chip.querySelector<HTMLElement>(`[slot="${slot}"]`)!;
}

async function tokens(
  contract: string,
  state: string,
  ...names: readonly string[]
): Promise<Readonly<Record<string, string | number>>> {
  const { values } = await commands.resolveTokenContract({
    contract,
    state,
    tokens: names,
  });

  return values;
}

async function material(
  ...names: readonly string[]
): Promise<Readonly<Record<string, string | number>>> {
  const { values } = await commands.resolveMaterialTokens({ tokens: names });

  return values;
}

/**
 * The variant set's `container.shape`, which `RD-154` 13 names for every
 * state: a chip that named another shape for a state would give it in its
 * package's `effective`, so the corners compare with the set's own token.
 */
async function variantShape({ tag }: Pick<ChipCase, 'tag'>): Promise<string> {
  const name = `md.comp.${tag.slice('mx-'.length)}.container.shape`;
  const values = await material(name);

  return String(values[name]);
}

function corners(element: Element, pseudo?: string): readonly string[] {
  const style = getComputedStyle(element, pseudo);

  return [
    style.borderTopLeftRadius,
    style.borderTopRightRadius,
    style.borderBottomRightRadius,
    style.borderBottomLeftRadius,
  ];
}

/** The alpha of each shadow that the box draws, its pseudo-elements' included. */
function shadowAlphas(box: Element): readonly number[] {
  return [
    getComputedStyle(box).boxShadow,
    pseudoElementShadow(box, '::before'),
    pseudoElementShadow(box, '::after'),
  ].flatMap((boxShadow) =>
    boxShadow === 'none'
      ? []
      : // A comma inside a colour function doesn't separate two shadows.
        boxShadow
          .split(/, (?![^(]*\))/u)
          .map(
            (layer) => srgb(/(?:rgba?|color)\([^)]*\)/u.exec(layer)![0])[3]!,
          ),
  );
}

/** The elevation level that the chip draws. */
function levelOf(chip: HTMLElement): number {
  return Number(getComputedStyle(boxOf(chip)).getPropertyValue('--_level'));
}

/**
 * The distance from the box's inline-start edge to the element's
 * inline-start edge, and from the element's inline-end edge to the box's.
 */
function inlineOffsets(
  box: Element,
  element: Element,
  dir: Direction,
): Readonly<{ start: number; end: number }> {
  const outer = box.getBoundingClientRect();
  const inner = element.getBoundingClientRect();

  return dir === 'ltr'
    ? { start: inner.left - outer.left, end: outer.right - inner.right }
    : { start: outer.right - inner.right, end: inner.left - outer.left };
}

/**
 * Firefox's layout unit, 1/60px, the coarsest of the three engines. Firefox
 * places a right-to-left row's chips within a fraction of a unit, so it reads
 * `7.999969482421875` for an 8px gap; a reading rounded to the unit holds
 * that, and a gap 1px off still fails.
 */
const LAYOUT_UNIT = 1 / 60;

/** Rounds a reading to the nearest layout unit, `-0` to `0`. */
function toLayoutUnit(value: number): number {
  return Math.round(value / LAYOUT_UNIT) * LAYOUT_UNIT + 0;
}

/** The space from the end of `before` to the start of `after`, inline. */
function spaceBetween(before: Element, after: Element, dir: Direction): number {
  const first = before.getBoundingClientRect();
  const second = after.getBoundingClientRect();

  return dir === 'ltr' ? second.left - first.right : first.left - second.right;
}

/** Focuses the chip's first action from the keyboard. */
async function focusByKeyboard(chip: HTMLElement): Promise<void> {
  const before = document.createElement('button');
  chip.before(before);
  before.focus();
  await userEvent.keyboard(TAB);
  expect(actionOf(chip).matches(':focus-visible')).toBe(true);
}

/**
 * Holds a pointer press on the chip's first action until the row ends: at
 * the button's centre, or 12px into an input chip's primary button, outside
 * the remove icon's target.
 */
async function press(chip: HTMLElement): Promise<void> {
  const { left, top, width, height } = boxOf(chip).getBoundingClientRect();
  const x = chip.localName === 'mx-input-chip' ? left + 12 : left + width / 2;
  await commands.pointerPress(x, top + height / 2);
  onTestFinished(async () => {
    await commands.pointerRelease();
  });
}

type StateCase = Readonly<{
  state: 'default' | 'hovered' | 'focused' | 'pressed' | 'disabled';
  enter: (chip: HTMLElement) => Promise<void>;
}>;

const STATES: readonly StateCase[] = [
  { state: 'default', enter: async () => {} },
  {
    state: 'hovered',
    enter: async (chip) => {
      await commands.pointerMove(...centreOf(actionOf(chip)), 1);
    },
  },
  { state: 'focused', enter: focusByKeyboard },
  { state: 'pressed', enter: press },
];

describe.each(CHIPS)('$tag $name container (C1)', (testCase) => {
  it('should be the container height tall', async () => {
    const values = await tokens(testCase.flat, 'default', 'container.height');

    expect(
      boxOf(await createChip(testCase)).getBoundingClientRect().height,
    ).toBe(pixels(values['container.height']!));
  });

  if (testCase.name === 'flat') {
    it('should draw the outline colour at the outline width, with no fill', async () => {
      const values = await tokens(
        testCase.flat,
        'default',
        'outline.color',
        'outline.width',
      );
      const style = getComputedStyle(boxOf(await createChip(testCase)));

      expect({
        color: style.borderTopColor,
        style: style.borderTopStyle,
        width: style.borderTopWidth,
        fill: srgb(style.backgroundColor)[3],
      }).toEqual({
        color: resolveComputed('color', String(values['outline.color'])),
        style: 'solid',
        width: values['outline.width'],
        fill: 0,
      });
    });

    it('should draw no shadow', async () => {
      const chip = await createChip(testCase);

      expect(shadowAlphas(boxOf(chip)).every((alpha) => alpha === 0)).toBe(
        true,
      );
    });
  } else {
    it('should draw the container colour and no outline', async () => {
      const values = await tokens(
        testCase.contract,
        'default',
        'container.color',
      );
      const style = getComputedStyle(boxOf(await createChip(testCase)));

      expect({
        fill: style.backgroundColor,
        outline: style.borderTopWidth,
      }).toEqual({
        fill: resolveComputed(
          'background-color',
          String(values['container.color']),
        ),
        outline: '0px',
      });
    });

    it("should draw the container elevation's shadow", async () => {
      const values = await tokens(
        testCase.contract,
        'default',
        'elevated.container.elevation',
      );
      const chip = await createChip(testCase);

      expect({
        level: levelOf(chip),
        visibleLayers: shadowAlphas(boxOf(chip)).filter((alpha) => alpha > 0)
          .length,
      }).toEqual({
        level: Number(values['elevated.container.elevation']),
        visibleLayers: 3,
      });
    });
  }

  it.each(STATES)(
    'should draw the container shape on each corner when $state',
    async ({ state, enter }) => {
      const shape = await variantShape(testCase);
      const chip = await createChip(testCase);

      await enter(chip);

      expect({ state, corners: corners(boxOf(chip)) }).toEqual({
        state,
        corners: Array.from({ length: 4 }, () => shape),
      });
    },
  );

  it('should draw the container shape on each corner when disabled', async () => {
    const shape = await variantShape(testCase);
    const chip = await createChip(testCase, { disabled: true });

    expect(corners(boxOf(chip))).toEqual(
      Array.from({ length: 4 }, () => shape),
    );
  });

  it('should run no corner transition when pressed', async () => {
    const chip = await createChip(testCase);

    await press(chip);

    expect(
      boxOf(chip)
        .getAnimations()
        .filter(
          (animation) =>
            animation instanceof CSSTransition &&
            animation.transitionProperty.includes('radius'),
        ),
    ).toEqual([]);
  });
});

describe.each(FILTER_CHIPS)('$tag $name selected corners (C1)', (testCase) => {
  it.each(STATES)(
    'should draw the container shape on each corner when selected and $state',
    async ({ state, enter }) => {
      const shape = await variantShape(testCase);
      const chip = await createChip(testCase, { selected: true });

      await enter(chip);

      expect({ state, corners: corners(boxOf(chip)) }).toEqual({
        state,
        corners: Array.from({ length: 4 }, () => shape),
      });
    },
  );
});

describe.each(CHIPS)('$tag $name label (C2)', (testCase) => {
  it('should draw the label text type', async () => {
    const values = await tokens(
      testCase.flat,
      'default',
      'label-text.type.font-name',
      'label-text.type.font-size',
      'label-text.type.font-weight',
      'label-text.type.font-tracking',
      'label-text.type.line-height',
    );
    const style = getComputedStyle(part(await createChip(testCase), '.label'));

    expect({
      family: style.fontFamily,
      size: style.fontSize,
      weight: style.fontWeight,
      tracking: style.letterSpacing,
      lineHeight: style.lineHeight,
    }).toEqual({
      family: resolveComputed(
        'font-family',
        String(values['label-text.type.font-name']),
      ),
      size: values['label-text.type.font-size'],
      weight: resolveComputed(
        'font-weight',
        String(values['label-text.type.font-weight']),
      ),
      tracking: resolveComputed(
        'letter-spacing',
        String(values['label-text.type.font-tracking']),
      ),
      lineHeight: values['label-text.type.line-height'],
    });
  });

  it('should draw the label text colour', async () => {
    const values = await tokens(testCase.flat, 'default', 'label-text.color');

    expect(
      getComputedStyle(part(await createChip(testCase), '.label')).color,
    ).toBe(resolveComputed('color', String(values['label-text.color'])));
  });

  it('should draw the label on one line, centred in the block axis', async () => {
    const values = await tokens(
      testCase.flat,
      'default',
      'label-text.type.line-height',
    );
    const chip = await createChip(testCase, {
      label: 'A label of several words',
    });
    const box = boxOf(chip).getBoundingClientRect();
    const label = part(chip, '.label').getBoundingClientRect();

    expect({
      height: label.height,
      centre: label.top - box.top - (box.bottom - label.bottom),
    }).toEqual({
      height: pixels(values['label-text.type.line-height']!),
      centre: 0,
    });
  });

  it('should end a long label with an ellipsis in a set 100px wide', async () => {
    const set = document.createElement('mx-chip-set');
    set.style.inlineSize = '100px';
    document.body.append(set);
    const chip = await createChip(testCase, {
      label: 'A label much wider than the set that holds the chip',
      parent: set,
    });
    const label = part(chip, '.label');

    expect({
      overflow: getComputedStyle(label).textOverflow,
      clipped: label.scrollWidth > label.clientWidth,
      fits: boxOf(chip).getBoundingClientRect().width <= 100,
    }).toEqual({ overflow: 'ellipsis', clipped: true, fits: true });
  });
});

describe.each(DIRECTIONS)('chip paddings, %s (C3)', (dir) => {
  describe.each(BUTTON_CHIPS)('$tag $name', (testCase) => {
    it('should start and end the label at the padding without an icon', async () => {
      const values = await material(
        PADDING_TOKENS.leading,
        PADDING_TOKENS.trailing,
      );
      const chip = await createChip(testCase, { dir });

      expect(inlineOffsets(boxOf(chip), part(chip, '.label'), dir)).toEqual({
        start: pixels(values[PADDING_TOKENS.leading]!),
        end: pixels(values[PADDING_TOKENS.trailing]!),
      });
    });

    it('should draw the icon at the padding with an icon, and the label 8px after it', async () => {
      const values = await material(
        PADDING_TOKENS.iconLeading,
        PADDING_TOKENS.trailing,
      );
      const chip = await createChip(testCase, { icon: true, dir });
      const icon = slotted(chip, 'icon');
      const label = part(chip, '.label');

      expect({
        icon: inlineOffsets(boxOf(chip), icon, dir).start,
        space: spaceBetween(icon, label, dir),
        end: inlineOffsets(boxOf(chip), label, dir).end,
      }).toEqual({
        icon: pixels(values[PADDING_TOKENS.iconLeading]!),
        space: ELEMENT_SPACE,
        end: pixels(values[PADDING_TOKENS.trailing]!),
      });
    });
  });

  describe('mx-input-chip', () => {
    it('should start the label at the input padding, and end the remove icon 8px after it and at the trailing padding', async () => {
      const values = await material(
        PADDING_TOKENS.inputLeading,
        PADDING_TOKENS.removeTrailing,
      );
      const chip = await createChip(INPUT_CHIP, {
        label: 'A label wider than the minimum',
        dir,
      });
      const label = part(chip, '.label');
      const remove = part(chip, '.remove');

      expect({
        label: inlineOffsets(chip, label, dir).start,
        space: spaceBetween(label, remove, dir),
        end: inlineOffsets(chip, remove, dir).end,
      }).toEqual({
        label: pixels(values[PADDING_TOKENS.inputLeading]!),
        space: ELEMENT_SPACE,
        end: pixels(values[PADDING_TOKENS.removeTrailing]!),
      });
    });

    it('should draw the icon at the padding with an icon, and the label 8px after it', async () => {
      const values = await material(PADDING_TOKENS.iconLeading);
      const chip = await createChip(INPUT_CHIP, { icon: true, dir });
      const icon = slotted(chip, 'icon');

      expect({
        icon: inlineOffsets(chip, icon, dir).start,
        space: spaceBetween(icon, part(chip, '.label'), dir),
      }).toEqual({
        icon: pixels(values[PADDING_TOKENS.iconLeading]!),
        space: ELEMENT_SPACE,
      });
    });

    it('should draw the avatar at the padding with an avatar, and the label 8px after it', async () => {
      const values = await material(PADDING_TOKENS.avatarLeading);
      const chip = await createChip(INPUT_CHIP, { avatar: true, dir });
      const avatar = slotted(chip, 'avatar');

      expect({
        avatar: inlineOffsets(chip, avatar, dir).start,
        space: spaceBetween(avatar, part(chip, '.label'), dir),
      }).toEqual({
        avatar: pixels(values[PADDING_TOKENS.avatarLeading]!),
        space: ELEMENT_SPACE,
      });
    });
  });
});

describe.each(CHIPS)('$tag $name leading content (C3)', (testCase) => {
  it('should draw the icon at the icon size, in the icon colour', async () => {
    const values = await tokens(
      testCase.flat,
      'default',
      'icon.size',
      'icon.color',
    );
    const icon = slotted(await createChip(testCase, { icon: true }), 'icon');
    const { width, height } = icon.getBoundingClientRect();

    expect({ width, height, color: getComputedStyle(icon).color }).toEqual({
      width: pixels(values['icon.size']!),
      height: pixels(values['icon.size']!),
      color: resolveComputed('color', String(values['icon.color'])),
    });
  });
});

describe('mx-input-chip avatar and remove icon (C3)', () => {
  it('should draw the avatar at the avatar size, circular', async () => {
    const values = await tokens(INPUT_CHIP.contract, 'default', 'avatar.size');
    const avatar = slotted(
      await createChip(INPUT_CHIP, { avatar: true }),
      'avatar',
    );
    const { width, height } = avatar.getBoundingClientRect();

    // A full shape is half of the avatar's size on each corner.
    expect({ width, height, corners: corners(avatar) }).toEqual({
      width: pixels(values['avatar.size']!),
      height: pixels(values['avatar.size']!),
      corners: Array.from({ length: 4 }, () => '50%'),
    });
  });

  it('should draw the remove icon at its size, in its colour', async () => {
    const values = await tokens(
      INPUT_CHIP.contract,
      'default',
      'remove-icon.size',
      'remove-icon.color',
    );
    const close = part(await createChip(INPUT_CHIP), '.close');
    const { width, height } = close.getBoundingClientRect();

    expect({ width, height, color: getComputedStyle(close).fill }).toEqual({
      width: pixels(values['remove-icon.size']!),
      height: pixels(values['remove-icon.size']!),
      color: resolveComputed('color', String(values['remove-icon.color'])),
    });
  });
});

type InteractionCase = Readonly<{
  state: 'hovered' | 'focused' | 'pressed';
  enter: (chip: HTMLElement) => Promise<void>;
}>;

const INTERACTIONS = STATES.slice(1) as readonly InteractionCase[];

/** The colour that the state's layer paints: the hover and focus layers' `::before`, the ripple's `::after`. */
function layerOf(
  chip: HTMLElement,
  state: InteractionCase['state'],
): readonly number[] {
  return paintedColor(
    part(chip, '.ripple'),
    'background-color',
    state === 'pressed' ? '::after' : '::before',
  );
}

const SELECTIONS = [
  { name: 'unselected', selected: false, prefix: '' },
  { name: 'selected', selected: true, prefix: 'selected.' },
] as const;

describe.each(CHIPS)('$tag $name states (C4)', (testCase) => {
  const selections =
    testCase.tag === 'mx-filter-chip' ? SELECTIONS : SELECTIONS.slice(0, 1);

  describe.each(selections)('$name', ({ selected, prefix }) => {
    it.each(INTERACTIONS)(
      "should draw the $state state's layer colour and opacity",
      async ({ state, enter }) => {
        const layer = state === 'focused' ? 'focus-layer' : 'state-layer';
        const values = await tokens(
          testCase.flat,
          `${prefix}${state}`,
          `${layer}.color`,
          `${layer}.opacity`,
        );
        const chip = await createChip(testCase, { selected });

        await enter(chip);
        await settleAnimations(chip);

        expect(layerOf(chip, state)).toEqual(
          expectedColor(values[`${layer}.color`]!, values[`${layer}.opacity`]),
        );
      },
    );

    if (testCase.name === 'elevated') {
      it.each(INTERACTIONS)(
        "should draw the $state state's elevation",
        async ({ state, enter }) => {
          const values = await tokens(
            testCase.contract,
            `${prefix}${state}`,
            'elevated.container.elevation',
          );
          const chip = await createChip(testCase, { selected });

          await enter(chip);
          await settleAnimations(chip);

          expect(levelOf(chip)).toBe(
            Number(values['elevated.container.elevation']),
          );
        },
      );
    } else if (!selected) {
      // A selected flat filter chip draws no outline (C6).
      it("should draw the focused state's outline colour", async () => {
        const values = await tokens(
          testCase.flat,
          `${prefix}focused`,
          'outline.color',
        );
        const chip = await createChip(testCase, { selected });

        await focusByKeyboard(chip);

        expect(getComputedStyle(boxOf(chip)).borderTopColor).toBe(
          resolveComputed('color', String(values['outline.color'])),
        );
      });
    }
  });
});

/** The focus indicator that the element's outline draws. */
function indicatorOf(
  element: Element,
  pseudo?: string,
): Readonly<Record<string, string | number>> {
  const style = getComputedStyle(element, pseudo);

  return {
    color: style.outlineColor,
    style: style.outlineStyle,
    width: pixels(style.outlineWidth),
    offset: pixels(style.outlineOffset),
  };
}

async function expectedIndicator(
  contract: string,
): Promise<Readonly<Record<string, string | number>>> {
  const values = await tokens(
    contract,
    'default',
    'focus.indicator.color',
    'focus.indicator.thickness',
    'focus.indicator.outline.offset',
  );

  return {
    color: resolveComputed(
      'outline-color',
      String(values['focus.indicator.color']),
    ),
    style: 'solid',
    width: pixels(values['focus.indicator.thickness']!),
    offset: pixels(values['focus.indicator.outline.offset']!),
  };
}

describe.each(BUTTON_CHIPS)('$tag $name focus indicator (C5)', (testCase) => {
  it("should draw the focus indicator along the chip's shape after a Tab", async () => {
    const expected = await expectedIndicator(testCase.flat);
    const { 'container.shape': shape } = await tokens(
      testCase.flat,
      'default',
      'container.shape',
    );
    const chip = await createChip(testCase);

    await focusByKeyboard(chip);

    expect({
      indicator: indicatorOf(boxOf(chip)),
      corners: corners(boxOf(chip)),
    }).toEqual({
      indicator: expected,
      corners: Array.from({ length: 4 }, () => shape),
    });
  });
});

describe('mx-input-chip focus indicator (C5)', () => {
  it("should draw the primary button's focus indicator along the chip's shape", async () => {
    const expected = await expectedIndicator(INPUT_CHIP.contract);
    const values = await tokens(
      INPUT_CHIP.contract,
      'default',
      'container.shape',
      'outline.width',
    );
    const chip = await createChip(INPUT_CHIP);

    await focusByKeyboard(chip);
    const primary = part(chip, '.primary');
    const style = getComputedStyle(primary, '::after');
    const edge = `-${String(values['outline.width'])}`;

    // The indicator's box is the host's border box: the primary button's
    // containing block is the host.
    expect({
      indicator: indicatorOf(primary, '::after'),
      corners: corners(primary, '::after'),
      inset: [style.top, style.right, style.bottom, style.left],
      position: style.position,
    }).toEqual({
      indicator: expected,
      corners: Array.from({ length: 4 }, () => values['container.shape']),
      inset: Array.from({ length: 4 }, () => edge),
      position: 'absolute',
    });
  });

  it('should draw the remove button’s focus indicator around the remove icon', async () => {
    const expected = await expectedIndicator(INPUT_CHIP.contract);
    const values = await tokens(
      INPUT_CHIP.contract,
      'default',
      'remove-icon.size',
    );
    const chip = await createChip(INPUT_CHIP);

    await focusByKeyboard(chip);
    await userEvent.keyboard(TAB);
    const remove = part(chip, '.remove');
    const { width, height } = remove.getBoundingClientRect();

    expect({
      focused: remove.matches(':focus-visible'),
      indicator: indicatorOf(remove),
      size: [width, height],
      chip: getComputedStyle(chip).outlineStyle,
    }).toEqual({
      focused: true,
      indicator: expected,
      size: [
        pixels(values['remove-icon.size']!),
        pixels(values['remove-icon.size']!),
      ],
      chip: 'none',
    });
  });

  it("should draw a remove-only chip's focus indicator along the chip's shape", async () => {
    const expected = await expectedIndicator(INPUT_CHIP.contract);
    const { 'container.shape': shape } = await tokens(
      INPUT_CHIP.contract,
      'default',
      'container.shape',
    );
    const chip = await createChip(INPUT_CHIP);
    chip.toggleAttribute('removeonly', true);
    const before = document.createElement('button');
    chip.before(before);
    before.focus();

    await userEvent.keyboard(TAB);
    const remove = part(chip, '.remove');

    expect({
      focused: remove.matches(':focus-visible'),
      indicator: indicatorOf(chip),
      corners: corners(chip),
      remove: getComputedStyle(remove).outlineStyle,
    }).toEqual({
      focused: true,
      indicator: expected,
      corners: Array.from({ length: 4 }, () => shape),
      remove: 'none',
    });
  });
});

describe.each(DIRECTIONS)('selected filter chip, %s (C6)', (dir) => {
  describe.each(FILTER_CHIPS)('$tag $name', (testCase) => {
    it.each([
      { content: 'without an icon', icon: false },
      { content: 'with an icon', icon: true },
    ])(
      'should draw the checkmark at the padding with an icon, and the label 8px after it, $content',
      async ({ icon }) => {
        const values = await tokens(
          testCase.flat,
          'selected.default',
          'icon.size',
          'icon.color',
        );
        const padding = await material(PADDING_TOKENS.iconLeading);
        const chip = await createChip(testCase, { selected: true, icon, dir });
        const check = part(chip, '.check');
        const { width, height } = check.getBoundingClientRect();

        expect({
          size: [width, height],
          color: getComputedStyle(check).fill,
          start: inlineOffsets(boxOf(chip), check, dir).start,
          space: spaceBetween(check, part(chip, '.label'), dir),
          icon: icon ? slotted(chip, 'icon').getClientRects().length : 0,
        }).toEqual({
          size: [pixels(values['icon.size']!), pixels(values['icon.size']!)],
          color: resolveComputed('color', String(values['icon.color'])),
          start: pixels(padding[PADDING_TOKENS.iconLeading]!),
          space: ELEMENT_SPACE,
          icon: 0,
        });
      },
    );
  });
});

describe.each(FILTER_CHIPS)('$tag $name selected (C6)', (testCase) => {
  it('should draw the selected container colour and label colour', async () => {
    const container = await tokens(
      testCase.contract,
      'selected.default',
      'container.color',
    );
    const values = await tokens(
      testCase.flat,
      'selected.default',
      'label-text.color',
    );
    const style = getComputedStyle(
      boxOf(await createChip(testCase, { selected: true })),
    );

    expect({ fill: style.backgroundColor, label: style.color }).toEqual({
      fill: resolveComputed(
        'background-color',
        String(container['container.color']),
      ),
      label: resolveComputed('color', String(values['label-text.color'])),
    });
  });

  it('should draw no outline', async () => {
    // An elevated chip draws no outline in any state (`RD-154` 12, C1).
    const width =
      testCase.name === 'elevated'
        ? '0px'
        : (await tokens(testCase.flat, 'selected.default', 'outline.width'))[
            'outline.width'
          ];

    expect(
      getComputedStyle(boxOf(await createChip(testCase, { selected: true })))
        .borderTopWidth,
    ).toBe(width);
  });

  if (testCase.name === 'elevated') {
    it("should draw the selected chip's elevation", async () => {
      const values = await tokens(
        testCase.contract,
        'selected.default',
        'elevated.container.elevation',
      );

      expect(levelOf(await createChip(testCase, { selected: true }))).toBe(
        Number(values['elevated.container.elevation']),
      );
    });
  }

  it('should draw no checkmark while unselected', async () => {
    const chip = await createChip(testCase);

    expect(part(chip, '.check').getClientRects()).toHaveLength(0);
  });
});

describe.each(CHIPS)('$tag $name disabled (C7)', (testCase) => {
  it('should disable the native buttons', async () => {
    const chip = await createChip(testCase, { disabled: true });

    expect(
      [...chip.shadowRoot!.querySelectorAll('button')].map(
        (button) => button.disabled,
      ),
    ).toEqual(testCase.tag === 'mx-input-chip' ? [true, true] : [true]);
  });

  it('should draw the label and icon colours at their disabled opacities', async () => {
    const values = await tokens(
      testCase.flat,
      'disabled',
      'label-text.color',
      'label-text.opacity',
      'icon.color',
      'icon.opacity',
    );
    const chip = await createChip(testCase, { disabled: true, icon: true });

    expect({
      label: paintedColor(part(chip, '.label'), 'color'),
      icon: paintedColor(slotted(chip, 'icon'), 'color'),
    }).toEqual({
      label: expectedColor(
        values['label-text.color']!,
        values['label-text.opacity'],
      ),
      icon: expectedColor(values['icon.color']!, values['icon.opacity']),
    });
  });

  if (testCase.name === 'flat') {
    it('should draw the outline colour at its disabled opacity', async () => {
      const values = await tokens(
        testCase.flat,
        'disabled',
        'outline.color',
        'outline.opacity',
      );
      const chip = await createChip(testCase, { disabled: true });

      expect(paintedColor(boxOf(chip), 'border-top-color')).toEqual(
        expectedColor(values['outline.color']!, values['outline.opacity']),
      );
    });
  } else {
    it('should draw the disabled container at its opacity, at its level', async () => {
      const values = await tokens(
        testCase.contract,
        'disabled',
        'container.color',
        'container.opacity',
        'elevated.container.elevation',
      );
      const chip = await createChip(testCase, { disabled: true });

      expect({
        fill: paintedColor(boxOf(chip), 'background-color'),
        level: levelOf(chip),
      }).toEqual({
        fill: expectedColor(
          values['container.color']!,
          values['container.opacity'],
        ),
        level: Number(values['elevated.container.elevation']),
      });
    });
  }
});

describe.each(FILTER_CHIPS)(
  '$tag $name selected and disabled (C7)',
  (testCase) => {
    it('should draw the disabled selected container at its opacity', async () => {
      const values = await tokens(
        testCase.contract,
        'selected.disabled',
        'container.color',
        'container.opacity',
      );
      const chip = await createChip(testCase, {
        disabled: true,
        selected: true,
      });

      expect(paintedColor(boxOf(chip), 'background-color')).toEqual(
        expectedColor(values['container.color']!, values['container.opacity']),
      );
    });
  },
);

describe('mx-input-chip disabled avatar and remove icon (C7)', () => {
  it('should draw the avatar at its disabled opacity', async () => {
    const values = await tokens(
      INPUT_CHIP.contract,
      'disabled',
      'avatar.opacity',
    );
    const chip = await createChip(INPUT_CHIP, { disabled: true, avatar: true });

    expect(Number(getComputedStyle(slotted(chip, 'avatar')).opacity)).toBe(
      Number(values['avatar.opacity']),
    );
  });

  it('should draw the remove icon colour at its disabled opacity', async () => {
    const values = await tokens(
      INPUT_CHIP.contract,
      'disabled',
      'remove-icon.color',
      'remove-icon.opacity',
    );
    const chip = await createChip(INPUT_CHIP, { disabled: true });

    expect(paintedColor(part(chip, '.close'), 'fill')).toEqual(
      expectedColor(
        values['remove-icon.color']!,
        values['remove-icon.opacity'],
      ),
    );
  });
});

// Playwright emulates forced colors in Chromium and Firefox, not WebKit.
describe.skipIf(server.browser === 'webkit')(
  'chips in forced colors (C8)',
  { tags: ['playwright'] },
  () => {
    const system = (color: string) => resolveComputed('color', color);

    describe.each(ELEVATED_CHIPS)('$tag $name', (testCase) => {
      it("should draw a 1px CanvasText edge along the chip's shape", async () => {
        const { 'container.shape': shape } = await tokens(
          testCase.flat,
          'default',
          'container.shape',
        );
        await commands.emulateForcedColors(true);
        const box = boxOf(await createChip(testCase));
        const style = getComputedStyle(box);

        expect({
          color: style.outlineColor,
          style: style.outlineStyle,
          width: style.outlineWidth,
          offset: style.outlineOffset,
          corners: corners(box),
        }).toEqual({
          color: system('CanvasText'),
          style: 'solid',
          width: '1px',
          offset: '-1px',
          corners: Array.from({ length: 4 }, () => shape),
        });
      });
    });

    describe.each(FLAT_CHIPS)('$tag $name', (testCase) => {
      it('should keep the outline', async () => {
        const values = await tokens(testCase.flat, 'default', 'outline.width');
        await commands.emulateForcedColors(true);
        const style = getComputedStyle(boxOf(await createChip(testCase)));

        expect([style.borderTopStyle, style.borderTopWidth]).toEqual([
          'solid',
          values['outline.width'],
        ]);
      });
    });

    describe.each(CHIPS)('$tag $name', (testCase) => {
      it('should draw a disabled chip in GrayText', async () => {
        await commands.emulateForcedColors(true);
        const chip = await createChip(testCase, { disabled: true, icon: true });
        const style = getComputedStyle(boxOf(chip));

        expect({
          label: getComputedStyle(part(chip, '.label')).color,
          icon: getComputedStyle(slotted(chip, 'icon')).color,
          outline:
            testCase.name === 'flat'
              ? style.borderTopColor
              : style.outlineColor,
        }).toEqual({
          label: system('GrayText'),
          icon: system('GrayText'),
          outline: system('GrayText'),
        });
      });
    });

    describe.each(FILTER_CHIPS)('$tag $name', (testCase) => {
      it('should fill a selected chip with Highlight, its label and checkmark HighlightText', async () => {
        await commands.emulateForcedColors(true);
        const chip = await createChip(testCase, { selected: true });

        expect({
          fill: getComputedStyle(boxOf(chip)).backgroundColor,
          label: getComputedStyle(part(chip, '.label')).color,
          check: getComputedStyle(part(chip, '.check')).fill,
        }).toEqual({
          fill: system('Highlight'),
          label: system('HighlightText'),
          check: system('HighlightText'),
        });
      });

      it('should fill a selected disabled chip with GrayText', async () => {
        await commands.emulateForcedColors(true);
        const chip = await createChip(testCase, {
          selected: true,
          disabled: true,
        });

        expect(getComputedStyle(boxOf(chip)).backgroundColor).toBe(
          system('GrayText'),
        );
      });
    });
  },
);

describe.each(DIRECTIONS)('mx-chip-set gaps, %s (C12)', (dir) => {
  it('should place chips 8px apart inline and rows 16px apart', async () => {
    const container = document.createElement('div');
    container.dir = dir;
    const set = document.createElement('mx-chip-set');
    set.style.inlineSize = '320px';
    container.append(set);
    document.body.append(container);
    const chips = await Promise.all(
      [...CHIPS, ...FLAT_CHIPS].map(
        async (testCase, index) =>
          await createChip(testCase, { label: `Chip ${index}`, parent: set }),
      ),
    );
    const boxes = chips.map(boxOf);
    const rows = Map.groupBy(boxes, (box) => box.getBoundingClientRect().top);
    const [first, second] = [...rows.values()];

    expect({
      rows: rows.size > 1,
      inline: [...rows.values()].flatMap((row) =>
        row
          .slice(1)
          .map((box, index) =>
            toLayoutUnit(spaceBetween(row[index]!, box, dir)),
          ),
      ),
      start: toLayoutUnit(inlineOffsets(set, first![0]!, dir).start),
      between: toLayoutUnit(
        second![0]!.getBoundingClientRect().top -
          first![0]!.getBoundingClientRect().bottom,
      ),
    }).toEqual({
      rows: true,
      inline: [...rows.values()].flatMap((row) =>
        row.slice(1).map(() => SET_GAP.inline),
      ),
      start: 0,
      between: SET_GAP.rows,
    });
  });
});
