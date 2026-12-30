import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import '../../src/chip/chip-set.ts';
import '../../src/chip/filter-chip.ts';
import '../../src/chip/input-chip.ts';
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
import { pressOf, seek } from '../list/list-item-press.fixtures.ts';
import { pseudoElementShadow } from '../support/elevation-layers.ts';

const TAB = server.browser === 'safari' ? '{Alt>}{Tab}{/Alt}' : '{Tab}';

type ChipTag = 'mx-filter-chip' | 'mx-input-chip';

type ChipCase = Readonly<{
  tag: ChipTag;
  name: 'flat' | 'elevated';
  /**
   * The chip's registered token package. An elevated chip's gives only what
   * the set names under `filter.elevated.`, the color of a selected one, and
   * the values that `RD-287` properties 6 and 7 name for a disabled one.
   */
  contract: string;
  /** The flat chip's package, which draws everything else of either chip. */
  flat: string;
}>;

const FLAT_FILTER_CHIP: ChipCase = {
  tag: 'mx-filter-chip',
  name: 'flat',
  contract: 'filter-chip',
  flat: 'filter-chip',
};

const ELEVATED_FILTER_CHIP: ChipCase = {
  tag: 'mx-filter-chip',
  name: 'elevated',
  contract: 'filter-chip.elevated',
  flat: 'filter-chip',
};

/** The input chip is flat only (`RD-154` 3). */
const INPUT_CHIP: ChipCase = {
  tag: 'mx-input-chip',
  name: 'flat',
  contract: 'input-chip',
  flat: 'input-chip',
};

const FLAT_CHIPS: readonly ChipCase[] = [FLAT_FILTER_CHIP, INPUT_CHIP];

/** The chips whose button is the box, under a `display: contents` host. */
const FILTER_CHIPS: readonly ChipCase[] = [
  FLAT_FILTER_CHIP,
  ELEVATED_FILTER_CHIP,
];

const CHIPS: readonly ChipCase[] = [...FILTER_CHIPS, INPUT_CHIP];

const DIRECTIONS = ['ltr', 'rtl'] as const;

type Direction = (typeof DIRECTIONS)[number];

/**
 * The space between chips in a set, inline and between rows.
 *
 * source: Material 3, Chips, Guidelines, "Suggestion chips", "Placement":
 *   "Keep an 8dp minimum space between chips", and its figure
 *   `guidelines-49` for the 16dp between rows
 *   (`m3-spec/pages/components/chips.md` at release 2026-11-19_06-20-01);
 *   `RD-154` property 7.
 * reviewed: 2026-12-10
 * reason: no Material token gives either: `md.comp.chips.gap.horizontal` is
 *   the space inside a chip (`RD-287` property 8).
 */
const SET_GAP = { inline: 8, rows: 16 } as const;

/** The tokens of a chip's paddings and of the space between its parts. */
const PADDING_TOKENS = {
  leading: 'md.comp.chips.filter.padding.leading',
  trailing: 'md.comp.chips.filter.padding.trailing',
  iconLeading: 'md.comp.chips.with-leading-icon.padding.leading',
  inputLeading: 'md.comp.chips.input.padding.leading',
  avatarLeading: 'md.comp.chips.input.with-avatar.padding.leading',
  removeTrailing: 'md.comp.chips.with-trailing-icon.padding.trailing',
  gap: 'md.comp.chips.gap.horizontal',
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
 * The chip's corner at rest, the full one or an unselected chip's.
 *
 * source: `md.comp.chips`: `selected.container.shape` and
 *   `input.with-avatar.unselected.container.shape` are full, which is half of
 *   `container.height` (`RD-287` property 4).
 * reviewed: 2026-12-30
 * reason: a full shape has no length of its own.
 */
async function restCorner(
  { flat }: Pick<ChipCase, 'flat'>,
  isRound: boolean,
): Promise<string> {
  const values = await tokens(
    flat,
    'default',
    'container.shape',
    'container.height',
  );

  return isRound
    ? `${pixels(values['container.height']!) / 2}px`
    : String(values['container.shape']);
}

/** The value of each of the four corners. */
function each(corner: string): readonly string[] {
  return Array.from({ length: 4 }, () => corner);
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
        'container.elevation',
      );
      const chip = await createChip(testCase);

      expect({
        level: levelOf(chip),
        visibleLayers: shadowAlphas(boxOf(chip)).filter((alpha) => alpha > 0)
          .length,
      }).toEqual({
        level: Number(values['container.elevation']),
        visibleLayers: 3,
      });
    });
  }
});

/** Each chip with the content or the state that gives it full corners, and without. */
const CORNER_CASES = [
  ...FILTER_CHIPS.flatMap((testCase) => [
    { ...testCase, content: 'unselected', isRound: false, options: {} },
    {
      ...testCase,
      content: 'selected',
      isRound: true,
      options: { selected: true },
    },
  ]),
  { ...INPUT_CHIP, content: 'without an avatar', isRound: false, options: {} },
  {
    ...INPUT_CHIP,
    content: 'with an avatar',
    isRound: true,
    options: { avatar: true },
  },
] as const;

describe.each(CORNER_CASES)(
  '$tag $name $content corners (E1, E2, E7)',
  (testCase) => {
    const { isRound, options } = testCase;

    it.each(STATES.filter(({ state }) => state !== 'pressed'))(
      'should draw the corners at rest when $state',
      async ({ state, enter }) => {
        const chip = await createChip(testCase, options);

        await enter(chip);

        expect({ state, corners: corners(boxOf(chip)) }).toEqual({
          state,
          corners: each(await restCorner(testCase, isRound)),
        });
      },
    );

    it('should draw the corners at rest when disabled', async () => {
      const chip = await createChip(testCase, { ...options, disabled: true });

      expect(corners(boxOf(chip))).toEqual(
        each(await restCorner(testCase, isRound)),
      );
    });

    it('should settle at the pressed corners under a held pointer, and at rest after its release', async () => {
      const { 'container.shape.pressed': pressed } = await tokens(
        testCase.flat,
        'default',
        'container.shape.pressed',
      );
      const chip = await createChip(testCase, options);

      await press(chip);
      await settleAnimations(chip);
      const held = corners(boxOf(chip));
      await commands.pointerRelease();
      await settleAnimations(chip);

      expect({ held, released: corners(boxOf(chip)) }).toEqual({
        held: each(String(pressed)),
        released: each(await restCorner(testCase, isRound)),
      });
    });

    it("should draw the ripple's edge and the focus indicator along the moving corners", async () => {
      const chip = await createChip(testCase, options);
      const box = boxOf(chip);
      await focusByKeyboard(chip);
      await userEvent.keyboard('{ >}');
      onTestFinished(async () => {
        await userEvent.keyboard('{/ }');
      });
      // In the middle of the press, at no token's corner.
      seek(pressOf(box), 60);
      const corner = pixels(corners(box)[0]!);
      const ripple = getComputedStyle(part(chip, '.ripple'));
      const isInput = testCase.tag === 'mx-input-chip';
      const indicator = isInput ? part(chip, '.primary') : box;
      const pseudo = isInput ? '::after' : undefined;

      expect(corner).toBeLessThan(
        pixels(await restCorner(testCase, isRound)) - 0.5,
      );
      expect({
        ripple: pixels(ripple.borderTopLeftRadius),
        isClipped: ripple.overflow !== 'visible',
        indicator: corners(indicator, pseudo).map(pixels),
        style: getComputedStyle(indicator, pseudo).outlineStyle,
      }).toEqual({
        ripple: expect.closeTo(
          corner - pixels(getComputedStyle(box).borderTopWidth),
          2,
        ),
        isClipped: true,
        indicator: each('').map(() => expect.closeTo(corner, 2)),
        style: 'solid',
      });
    });
  },
);

describe.each(CHIPS)('$tag $name press spring (E4)', (testCase) => {
  it('should move by the expressive fast spatial spring', async () => {
    const spring = 'md.sys.motion.spring.fast.spatial';
    const values = await material(`${spring}.stiffness`, `${spring}.damping`);
    const style = getComputedStyle(boxOf(await createChip(testCase)));

    expect([
      Number(style.getPropertyValue('--_press-stiffness')),
      Number(style.getPropertyValue('--_press-damping')),
    ]).toEqual([
      Number(values[`${spring}.stiffness`]),
      Number(values[`${spring}.damping`]),
    ]);
  });

  it('should change its corners at rest by the same spring, as a transition', async () => {
    const row = 'expressive.fast-spatial';
    const style = getComputedStyle(boxOf(await createChip(testCase)));

    expect({
      property: style.transitionProperty,
      duration: style.transitionDuration,
      easing: style.transitionTimingFunction,
    }).toEqual({
      property: '--_roundness',
      duration: resolveComputed(
        'transition-duration',
        motionEffects[`${row}.duration`],
      ),
      easing: resolveComputed('transition-timing-function', motionEffects[row]),
    });
  });
});

/**
 * The `md.comp.chips` token of each value that a chip draws in each state
 * (`RD-287` properties 3, 6 and 7). The other rows compare a chip with its own
 * package, so these rows compare the package with Material's tokens.
 */
const SOURCES: Readonly<
  Record<string, Readonly<Record<string, Readonly<Record<string, string>>>>>
> = {
  common: {
    default: {
      'container.elevation': 'container.elevation',
      'container.height': 'container.height',
      'container.shape': 'unselected.container.shape',
      'container.shape.pressed': 'pressed.container.shape',
      'focused.indicator.color': 'focused.indicator.color',
      'focused.state-layer.opacity': 'focused.state-layer.opacity',
      'label-text.color': 'unselected.label-text.color',
      'leading-icon.color': 'unselected.leading-icon.color',
      'leading-icon.size': 'leading-icon.size',
      'outline.color': 'unselected.outline.color',
      'outline.width': 'unselected.outline.width',
      'state-layer.color': 'unselected.state-layer.color',
      'state-layer.opacity': 'state-layer.opacity',
    },
    hovered: {
      'container.elevation': 'hovered.container.elevation',
      'state-layer.opacity': 'hovered.state-layer.opacity',
    },
    pressed: {
      'container.elevation': 'container.elevation',
      'state-layer.opacity': 'pressed.state-layer.opacity',
    },
    disabled: {
      'container.elevation': 'container.elevation',
      'label-text.color': 'disabled.label-text.color',
      'label-text.opacity': 'disabled.label-text.opacity',
      'leading-icon.color': 'disabled.leading-icon.color',
      'leading-icon.opacity': 'disabled.leading-icon.opacity',
      'outline.color': 'unselected.disabled.outline.color',
      'outline.opacity': 'unselected.disabled.outline.opacity',
    },
  },
  'filter-chip': {
    'selected.default': {
      'container.color': 'selected.container.color',
      'label-text.color': 'selected.label-text.color',
      'leading-icon.color': 'selected.leading-icon.color',
      'outline.width': 'selected.outline.width',
      'state-layer.color': 'selected.state-layer.color',
    },
    'selected.hovered': {
      'container.elevation': 'hovered.container.elevation',
    },
    'selected.disabled': {
      'container.color': 'selected.disabled.container.color',
      'container.opacity': 'selected.disabled.container.opacity',
    },
  },
  'filter-chip.elevated': {
    default: {
      'container.color': 'filter.elevated.unselected.container.color',
      'container.elevation': 'filter.elevated.container.elevation',
      'outline.width': 'filter.elevated.unselected.outline.width',
    },
    hovered: {
      'container.elevation': 'filter.elevated.hovered.container.elevation',
    },
    disabled: {
      'container.color': 'selected.disabled.container.color',
      'container.opacity': 'selected.disabled.container.opacity',
      'container.elevation': 'container.elevation',
    },
    'selected.default': {
      'container.color': 'selected.container.color',
      'container.elevation': 'filter.elevated.container.elevation',
    },
  },
  'input-chip': {
    default: {
      'avatar.size': 'avatar.size',
      'trailing-icon.color': 'unselected.trailing-icon.color',
      'trailing-icon.size': 'trailing-icon.size',
    },
    disabled: {
      'avatar.opacity': 'disabled.avatar.opacity',
      'trailing-icon.color': 'disabled.trailing-icon.color',
      'trailing-icon.opacity': 'disabled.trailing-icon.opacity',
    },
  },
};

describe.each([
  ['filter-chip', 'common'],
  ['filter-chip', 'filter-chip'],
  ['filter-chip.elevated', 'filter-chip.elevated'],
  ['input-chip', 'common'],
  ['input-chip', 'input-chip'],
] as const)('%s values of the %s table (E9, E10, E11)', (contract, table) => {
  it.each(Object.entries(SOURCES[table]!))(
    'should take each %s value from md.comp.chips',
    async (state, sources) => {
      const names = Object.keys(sources);
      const sourceNames = Object.values(sources).map(
        (name) => `md.comp.chips.${name}`,
      );
      const drawn = await tokens(contract, state, ...names);
      const given = await material(...sourceNames);

      expect(names.map((name) => [name, String(drawn[name])])).toEqual(
        names.map((name, index) => [name, String(given[sourceNames[index]!])]),
      );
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
  describe.each(FILTER_CHIPS)('$tag $name', (testCase) => {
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

    it('should draw the icon at the padding with an icon, and the label a gap after it', async () => {
      const values = await material(
        PADDING_TOKENS.iconLeading,
        PADDING_TOKENS.trailing,
        PADDING_TOKENS.gap,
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
        space: pixels(values[PADDING_TOKENS.gap]!),
        end: pixels(values[PADDING_TOKENS.trailing]!),
      });
    });
  });

  describe('mx-input-chip', () => {
    it('should start the label at the input padding, and end the remove icon a gap after it and at the trailing padding', async () => {
      const values = await material(
        PADDING_TOKENS.inputLeading,
        PADDING_TOKENS.removeTrailing,
        PADDING_TOKENS.gap,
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
        space: pixels(values[PADDING_TOKENS.gap]!),
        end: pixels(values[PADDING_TOKENS.removeTrailing]!),
      });
    });

    it('should draw the icon at the padding with an icon, and the label a gap after it', async () => {
      const values = await material(
        PADDING_TOKENS.iconLeading,
        PADDING_TOKENS.gap,
      );
      const chip = await createChip(INPUT_CHIP, { icon: true, dir });
      const icon = slotted(chip, 'icon');

      expect({
        icon: inlineOffsets(chip, icon, dir).start,
        space: spaceBetween(icon, part(chip, '.label'), dir),
      }).toEqual({
        icon: pixels(values[PADDING_TOKENS.iconLeading]!),
        space: pixels(values[PADDING_TOKENS.gap]!),
      });
    });

    it('should draw the avatar at the padding with an avatar, and the label a gap after it', async () => {
      const values = await material(
        PADDING_TOKENS.avatarLeading,
        PADDING_TOKENS.gap,
      );
      const chip = await createChip(INPUT_CHIP, { avatar: true, dir });
      const avatar = slotted(chip, 'avatar');

      expect({
        avatar: inlineOffsets(chip, avatar, dir).start,
        space: spaceBetween(avatar, part(chip, '.label'), dir),
      }).toEqual({
        avatar: pixels(values[PADDING_TOKENS.avatarLeading]!),
        space: pixels(values[PADDING_TOKENS.gap]!),
      });
    });
  });
});

describe.each(CHIPS)('$tag $name leading content (C3)', (testCase) => {
  it('should draw the icon at the icon size, in the icon colour', async () => {
    const values = await tokens(
      testCase.flat,
      'default',
      'leading-icon.size',
      'leading-icon.color',
    );
    const icon = slotted(await createChip(testCase, { icon: true }), 'icon');
    const { width, height } = icon.getBoundingClientRect();

    expect({ width, height, color: getComputedStyle(icon).color }).toEqual({
      width: pixels(values['leading-icon.size']!),
      height: pixels(values['leading-icon.size']!),
      color: resolveComputed('color', String(values['leading-icon.color'])),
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
      'trailing-icon.size',
      'trailing-icon.color',
    );
    const close = part(await createChip(INPUT_CHIP), '.close');
    const { width, height } = close.getBoundingClientRect();

    expect({ width, height, color: getComputedStyle(close).fill }).toEqual({
      width: pixels(values['trailing-icon.size']!),
      height: pixels(values['trailing-icon.size']!),
      color: resolveComputed('color', String(values['trailing-icon.color'])),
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
        // The set gives the layer's colour by the selection, and its opacity by
        // the state. The sheet draws the focused layer from values at rest.
        const [opacity, opacityState] =
          state === 'focused'
            ? ['focused.state-layer.opacity', 'default']
            : ['state-layer.opacity', state];
        const colors = await tokens(
          testCase.flat,
          `${prefix}default`,
          'state-layer.color',
        );
        const opacities = await tokens(testCase.flat, opacityState, opacity);
        const chip = await createChip(testCase, { selected });

        await enter(chip);
        await settleAnimations(chip);

        expect(layerOf(chip, state)).toEqual(
          expectedColor(colors['state-layer.color']!, opacities[opacity]),
        );
      },
    );

    it.each(INTERACTIONS)(
      "should draw the $state state's elevation in all three layers, and no other shadow",
      async ({ state, enter }) => {
        const values = await tokens(
          testCase.contract,
          // Focus doesn't change the level (`RD-287` property 6).
          `${prefix}${state === 'focused' ? 'default' : state}`,
          'container.elevation',
        );
        const level = Number(values['container.elevation']);
        const chip = await createChip(testCase, { selected });

        await enter(chip);
        await settleAnimations(chip);

        expect({
          level: levelOf(chip),
          visibleLayers: shadowAlphas(boxOf(chip)).filter((alpha) => alpha > 0)
            .length,
        }).toEqual({ level, visibleLayers: level > 0 ? 3 : 0 });
      },
    );

    if (testCase.name === 'flat' && !selected) {
      it('should keep the outline colour at rest while focused', async () => {
        const values = await tokens(testCase.flat, 'default', 'outline.color');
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
    'focused.indicator.color',
    'focused.indicator.thickness',
    'focused.indicator.offset',
  );

  return {
    color: resolveComputed(
      'outline-color',
      String(values['focused.indicator.color']),
    ),
    style: 'solid',
    width: pixels(values['focused.indicator.thickness']!),
    offset: pixels(values['focused.indicator.offset']!),
  };
}

describe.each(FILTER_CHIPS)('$tag $name focus indicator (C5)', (testCase) => {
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
      'trailing-icon.size',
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
        pixels(values['trailing-icon.size']!),
        pixels(values['trailing-icon.size']!),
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
      'should draw the checkmark at the padding with an icon, and the label a gap after it, $content',
      async ({ icon }) => {
        const values = await tokens(
          testCase.flat,
          'selected.default',
          'leading-icon.size',
          'leading-icon.color',
        );
        const padding = await material(
          PADDING_TOKENS.iconLeading,
          PADDING_TOKENS.gap,
        );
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
          size: [
            pixels(values['leading-icon.size']!),
            pixels(values['leading-icon.size']!),
          ],
          color: resolveComputed('color', String(values['leading-icon.color'])),
          start: pixels(padding[PADDING_TOKENS.iconLeading]!),
          space: pixels(padding[PADDING_TOKENS.gap]!),
          icon: 0,
        });
      },
    );
  });
});

describe.each(FILTER_CHIPS)('$tag $name selected (C6)', (testCase) => {
  it('should draw the selected container colour and label colour', async () => {
    // An elevated chip takes the flat one's, which the set gives (`RD-287` 3).
    const fill = 'md.comp.chips.selected.container.color';
    const container = await material(fill);
    const values = await tokens(
      testCase.flat,
      'selected.default',
      'label-text.color',
    );
    const style = getComputedStyle(
      boxOf(await createChip(testCase, { selected: true })),
    );

    expect({ fill: style.backgroundColor, label: style.color }).toEqual({
      fill: resolveComputed('background-color', String(container[fill])),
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

  it("should draw the selected chip's elevation", async () => {
    const values = await tokens(
      testCase.contract,
      'selected.default',
      'container.elevation',
    );

    expect(levelOf(await createChip(testCase, { selected: true }))).toBe(
      Number(values['container.elevation']),
    );
  });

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
      'leading-icon.color',
      'leading-icon.opacity',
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
      icon: expectedColor(
        values['leading-icon.color']!,
        values['leading-icon.opacity'],
      ),
    });
  });

  if (testCase.name === 'flat') {
    it('should draw the outline colour at its disabled opacity, with no fill and no shadow', async () => {
      const values = await tokens(
        testCase.flat,
        'disabled',
        'outline.color',
        'outline.opacity',
      );
      const chip = await createChip(testCase, { disabled: true });

      expect({
        outline: paintedColor(boxOf(chip), 'border-top-color'),
        fill: srgb(getComputedStyle(boxOf(chip)).backgroundColor)[3],
        level: levelOf(chip),
      }).toEqual({
        outline: expectedColor(
          values['outline.color']!,
          values['outline.opacity'],
        ),
        fill: 0,
        level: 0,
      });
    });
  }

  it('should keep the level at rest under the pointer while disabled', async () => {
    const elevation = 'md.comp.chips.container.elevation';
    const values = await material(elevation);
    const chip = await createChip(testCase, { disabled: true });

    await commands.pointerMove(...centreOf(actionOf(chip)), 1);
    await settleAnimations(chip);

    expect(levelOf(chip)).toBe(Number(values[elevation]));
  });
});

describe.each([
  { ...FLAT_FILTER_CHIP, selection: 'selected', selected: true },
  { ...ELEVATED_FILTER_CHIP, selection: 'unselected', selected: false },
  { ...ELEVATED_FILTER_CHIP, selection: 'selected', selected: true },
])('$tag $name $selection disabled container (C7, E11)', (testCase) => {
  it('should draw the disabled selected container, with no outline and no shadow', async () => {
    // `RD-287` property 7 gives an elevated chip the selected chip's fill.
    const set = 'md.comp.chips';
    const color = `${set}.selected.disabled.container.color`;
    const opacity = `${set}.selected.disabled.container.opacity`;
    const elevation = `${set}.container.elevation`;
    const values = await material(color, opacity, elevation);
    const chip = await createChip(testCase, {
      disabled: true,
      selected: testCase.selected,
    });

    expect({
      fill: paintedColor(boxOf(chip), 'background-color'),
      outline: getComputedStyle(boxOf(chip)).borderTopWidth,
      level: levelOf(chip),
    }).toEqual({
      fill: expectedColor(values[color]!, values[opacity]),
      outline: '0px',
      level: Number(values[elevation]),
    });
  });
});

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
      'trailing-icon.color',
      'trailing-icon.opacity',
    );
    const chip = await createChip(INPUT_CHIP, { disabled: true });

    expect(paintedColor(part(chip, '.close'), 'fill')).toEqual(
      expectedColor(
        values['trailing-icon.color']!,
        values['trailing-icon.opacity'],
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

    describe('mx-filter-chip elevated', () => {
      it("should draw a 1px CanvasText edge along the chip's shape", async () => {
        const { 'container.shape': shape } = await tokens(
          ELEVATED_FILTER_CHIP.flat,
          'default',
          'container.shape',
        );
        await commands.emulateForcedColors(true);
        const box = boxOf(await createChip(ELEVATED_FILTER_CHIP));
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
      [...CHIPS, ...CHIPS].map(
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
