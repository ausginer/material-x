import { afterEach, describe, expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../../src/icon/icon.ts';
import '../../src/select/select.ts';
import type Select from '../../src/select/select.ts';
import {
  expectedColor,
  nextFrame,
  paintedColor,
  pixels,
  resolveComputed,
  settleAnimations,
  srgb,
} from '../browser.ts';

type Variant = Readonly<{
  name: 'filled' | 'outlined';
  outlined: boolean;
  contracts: Readonly<Record<'rest' | 'error' | 'disabled', string>>;
}>;

const VARIANTS: readonly Variant[] = [
  {
    name: 'filled',
    outlined: false,
    contracts: {
      rest: 'select.filled',
      error: 'select.filled.error',
      disabled: 'select.filled.disabled',
    },
  },
  {
    name: 'outlined',
    outlined: true,
    contracts: {
      rest: 'select.outlined',
      error: 'select.outlined.error',
      disabled: 'select.outlined.disabled',
    },
  },
];

type State = 'rest' | 'hover' | 'focus' | 'error' | 'disabled';

const STATES: readonly State[] = [
  'rest',
  'hover',
  'focus',
  'error',
  'disabled',
];

/** The package and its state that tproc selects for each state of a field. */
const STATE_PATHS: Readonly<
  Record<State, readonly [keyof Variant['contracts'], string]>
> = {
  rest: ['rest', 'default'],
  hover: ['rest', 'hover'],
  focus: ['rest', 'focus'],
  error: ['error', 'error.default'],
  disabled: ['disabled', 'disabled'],
};

async function resolveTokens(
  variant: Variant,
  state: State,
  tokens: readonly string[],
): Promise<Readonly<Record<string, string | number>>> {
  const [contract, path] = STATE_PATHS[state];
  const { values } = await commands.resolveTokenContract({
    contract: variant.contracts[contract],
    state: path,
    tokens,
  });

  return values;
}

type ColorStyle = Readonly<{
  name: 'standard' | 'vibrant';
  contract: string;
}>;

const COLOR_STYLES: readonly ColorStyle[] = [
  { name: 'standard', contract: 'menu.standard' },
  { name: 'vibrant', contract: 'menu.vibrant' },
];

/**
 * The menu's tokens, which `mx-menu` selects from `md.comp.menus` and from
 * the colour style's set.
 */
async function resolveMenuTokens(
  contract: string,
  tokens: readonly string[],
): Promise<Readonly<Record<string, string | number>>> {
  const { values } = await commands.resolveTokenContract({
    contract,
    state: 'default',
    tokens,
  });

  return values;
}

type CreateOptions = Readonly<{
  value?: string;
  disabled?: boolean;
  color?: ColorStyle['name'];
}>;

/** A select with content in each slot and three options, the third disabled. */
async function createSelect(
  outlined: boolean,
  { value, disabled = false, color = 'standard' }: CreateOptions = {},
): Promise<Select> {
  const select = document.createElement('mx-select');
  select.innerHTML = `
    <span slot="label">Label</span>
    <span slot="support">Support</span>
    <mx-icon slot="lead">search</mx-icon>
    <mx-option><mx-icon slot="lead">search</mx-icon>Apple<mx-icon slot="trail">check</mx-icon></mx-option>
    <mx-option>Banana</mx-option>
    <mx-option disabled>Cherry</mx-option>`;
  select.style.cssText =
    'inline-size: 240px; --md-text-field-focus-duration: 0s;';
  select.toggleAttribute('outlined', outlined);
  select.toggleAttribute('disabled', disabled);

  if (color === 'vibrant') {
    select.setAttribute('color', 'vibrant');
  }

  if (value !== undefined) {
    select.setAttribute('value', value);
  }

  document.body.append(select);
  await nextFrame();

  return select;
}

async function enter(select: Select, state: State): Promise<void> {
  if (state === 'hover') {
    await userEvent.hover(select);
  } else if (state === 'focus') {
    select.focus();
  } else if (state === 'error') {
    select.setAttribute('error', '');
  }

  await nextFrame();
}

async function openMenu(select: Select): Promise<void> {
  select.focus();
  await userEvent.keyboard('{ArrowDown}');
  await settleAnimations(select);
}

function getPart(select: Select, selector: string): HTMLElement {
  return select.shadowRoot!.querySelector<HTMLElement>(selector)!;
}

function getSlotted(select: Select, slot: string): HTMLElement {
  return select.querySelector<HTMLElement>(`:scope > [slot="${slot}"]`)!;
}

function getOption(select: Select, index: number): HTMLElement {
  return select.querySelectorAll<HTMLElement>('mx-option')[index]!;
}

function getOutlineEdge(select: Select): HTMLElement {
  return getPart(select, '.notched-outline').lastElementChild as HTMLElement;
}

type Part = Readonly<{
  name: string;
  color: string;
  opacity: string;
  element: (select: Select) => HTMLElement;
  property: string;
  pseudo?: string;
  variants?: Variant['name'];
  states?: readonly State[];
}>;

const COLORED_PARTS: readonly Part[] = [
  {
    name: 'populated label',
    color: 'label-text.color',
    opacity: 'label-text.opacity',
    element: (select) => getSlotted(select, 'label'),
    property: 'color',
  },
  {
    name: 'value text',
    color: 'input-text.color',
    opacity: 'input-text.opacity',
    element: (select) => getPart(select, '[part=field]'),
    property: 'color',
  },
  {
    name: 'supporting text',
    color: 'supporting-text.color',
    opacity: 'supporting-text.opacity',
    element: (select) => getSlotted(select, 'support'),
    property: 'color',
  },
  {
    name: 'active indicator',
    color: 'active-indicator.color',
    opacity: 'active-indicator.opacity',
    element: (select) => getPart(select, '.notched-outline'),
    property: 'border-block-end-color',
    variants: 'filled',
  },
  {
    name: 'container',
    color: 'container.color',
    opacity: 'container.opacity',
    element: (select) => getPart(select, '.notched-outline'),
    property: 'background-color',
    variants: 'filled',
    states: ['rest', 'hover', 'focus', 'disabled'],
  },
  {
    name: 'outline',
    color: 'outline.color',
    opacity: 'outline.opacity',
    element: getOutlineEdge,
    property: 'border-block-end-color',
    variants: 'outlined',
  },
  {
    name: 'leading icon',
    color: 'leading-icon.color',
    opacity: 'leading-icon.opacity',
    element: (select) => getSlotted(select, 'lead'),
    property: 'color',
    states: ['rest', 'disabled'],
  },
  {
    name: 'dropdown arrow',
    color: 'trailing-icon.color',
    opacity: 'trailing-icon.opacity',
    element: (select) => select,
    property: 'background-color',
    pseudo: '::after',
  },
];

const COLOR_ROWS = VARIANTS.flatMap((variant) =>
  COLORED_PARTS.filter(
    (part) => !part.variants || part.variants === variant.name,
  ).flatMap((part) =>
    (part.states ?? STATES).map((state) => ({ ...variant, part, state })),
  ),
);

afterEach(() => {
  document.body.replaceChildren();
});

describe('select field colour contract', () => {
  it.each(COLOR_ROWS)(
    'should draw the $name $part.name in its $state colour, from the select’s set',
    async ({ part, state, ...variant }) => {
      const disabled = state === 'disabled';
      const values = await resolveTokens(variant, state, [
        part.color,
        ...(disabled ? [part.opacity] : []),
      ]);
      const select = await createSelect(variant.outlined, {
        value: 'Banana',
        disabled,
      });
      await enter(select, state);

      expect(
        paintedColor(part.element(select), part.property, part.pseudo),
      ).toEqual(
        expectedColor(
          values[part.color]!,
          disabled ? values[part.opacity]! : 1,
        ),
      );
    },
  );
});

/*
 * An empty select's label at rest is the field's label in its own colour: the
 * select's package names no placeholder colour for it (#438).
 */
describe('select empty label contract', () => {
  it.each(VARIANTS)(
    'should draw the empty $name select’s label at rest in its set’s label colour (#438)',
    async ({ name, outlined }) => {
      const token = `md.comp.${name}-select.text-field.label-text.color`;
      const { values } = await commands.resolveMaterialTokens({
        tokens: [token],
      });
      const select = await createSelect(outlined);

      expect(paintedColor(getSlotted(select, 'label'), 'color')).toEqual(
        expectedColor(values[token]!),
      );
    },
  );
});

describe('select outlined field', () => {
  it('should leave the outlined field unfilled', async () => {
    const select = await createSelect(true, { value: 'Banana' });

    expect(
      srgb(
        getComputedStyle(getPart(select, '.notched-outline')).backgroundColor,
      )[3],
    ).toBe(0);
  });
});

/**
 * The field's container height, in px.
 *
 * source: https://m3.material.io/components/text-fields/specs, section
 *   Measurements, the text table, row "Default container height 56dp", read
 *   by the owner, 2026-12-01.
 * reviewed: 2026-12-01
 * reason: the store's container height tokens of both selects are deprecated.
 */
const CONTAINER_HEIGHT = 56;

describe.each(VARIANTS)('select $name field geometry contract', (variant) => {
  it('should render the container height', async () => {
    const select = await createSelect(variant.outlined);

    expect(
      getPart(select, '.notched-outline').getBoundingClientRect().height,
    ).toBe(CONTAINER_HEIGHT);
  });

  it('should draw the dropdown arrow at the trailing icon’s size', async () => {
    const values = await resolveTokens(variant, 'rest', ['trailing-icon.size']);
    const select = await createSelect(variant.outlined);
    const style = getComputedStyle(select, '::after');

    expect([style.inlineSize, style.blockSize]).toEqual([
      values['trailing-icon.size'],
      values['trailing-icon.size'],
    ]);
  });

  it('should set the value text in the input text’s typeface', async () => {
    const tokens = ['font', 'size', 'weight', 'line-height', 'tracking'].map(
      (name) => `input-text.${name}`,
    );
    const values = await resolveTokens(variant, 'rest', tokens);
    const select = await createSelect(variant.outlined, { value: 'Banana' });
    const style = getComputedStyle(getPart(select, '[part=field]'));
    const [font, size, weight, lineHeight, tracking] = tokens.map((token) =>
      String(values[token]!),
    );

    expect({
      family: style.fontFamily,
      size: style.fontSize,
      weight: style.fontWeight,
      lineHeight: style.lineHeight,
      letterSpacing: style.letterSpacing,
    }).toEqual({
      family: resolveComputed('font-family', font!),
      size: size!,
      weight: resolveComputed('font-weight', weight!),
      lineHeight: lineHeight!,
      letterSpacing: resolveComputed('letter-spacing', tracking!),
    });
  });
});

describe('select filled field focus contract', () => {
  // The filled select keeps its own set's height token, until the decision on
  // which sets draw the select's field says otherwise (#426).
  it('should draw the focused active indicator at its set’s height', async () => {
    const token =
      'md.comp.filled-select.text-field.focus.active-indicator.height';
    const { values } = await commands.resolveMaterialTokens({
      tokens: [token],
    });
    const select = await createSelect(false);
    await enter(select, 'focus');

    expect(
      getComputedStyle(getPart(select, '.notched-outline')).borderBlockEndWidth,
    ).toBe(values[token]);
  });
});

type ReadPart = Readonly<{
  name: string;
  read: (select: Select) => unknown;
  variants?: Variant['name'];
}>;

/** The parts that #437's rows read, and how each is drawn. */
const COMBINED_PARTS: readonly ReadPart[] = [
  {
    name: 'label colour',
    read: (select) => paintedColor(getSlotted(select, 'label'), 'color'),
  },
  {
    name: 'dropdown arrow colour',
    read: (select) => paintedColor(select, 'background-color', '::after'),
  },
  {
    name: 'active indicator colour',
    read: (select) =>
      paintedColor(
        getPart(select, '.notched-outline'),
        'border-block-end-color',
      ),
    variants: 'filled',
  },
  {
    name: 'active indicator width',
    read: (select) =>
      getComputedStyle(getPart(select, '.notched-outline')).borderBlockEndWidth,
    variants: 'filled',
  },
  {
    name: 'outline colour',
    read: (select) =>
      paintedColor(getOutlineEdge(select), 'border-block-end-color'),
    variants: 'outlined',
  },
  {
    name: 'outline width',
    read: (select) =>
      getComputedStyle(getOutlineEdge(select)).borderBlockEndWidth,
    variants: 'outlined',
  },
];

/*
 * A select that is hovered and focused is drawn as when only focused, but for
 * the hover state layer (#437). Each row reads one select when focused, then
 * hovers it. In error, these rows are also #165's for the states whose error
 * blocks overlap: `RF-100` keeps what the select drew before it.
 */
describe('select hovered and focused contract', () => {
  it.each(
    VARIANTS.flatMap((variant) =>
      COMBINED_PARTS.filter(
        (part) => !part.variants || part.variants === variant.name,
      ).flatMap((part) =>
        (['empty', 'populated'] as const).flatMap((content) =>
          ([false, true] as const).map((error) => ({
            ...variant,
            part,
            content,
            error,
          })),
        ),
      ),
    ),
  )(
    'should draw the $content $name select $part.name when hovered and focused, in error: $error, as when only focused (#437)',
    async ({ outlined, part, content, error }) => {
      const select = await createSelect(outlined, {
        value: content === 'populated' ? 'Banana' : undefined,
      });
      select.toggleAttribute('error', error);
      await enter(select, 'focus');
      const focused = part.read(select);
      await userEvent.hover(select);
      await nextFrame();

      expect(part.read(select)).toEqual(focused);
    },
  );

  it.each([false, true])(
    'should draw the filled select state layer when hovered and focused, in error: %s, as when only hovered (#437)',
    async (error) => {
      const select = await createSelect(false, { value: 'Banana' });
      select.toggleAttribute('error', error);
      await enter(select, 'hover');
      const layer = () =>
        getComputedStyle(getPart(select, '.notched-outline')).backgroundImage;
      const hovered = layer();
      select.focus();
      await nextFrame();

      expect(layer()).toBe(hovered);
    },
  );
});

/**
 * The container's block padding at each block edge, in px.
 *
 * source: `repo:RD-91` property 10 and the menu plan's ruling of 2026-12-02 on
 *   the expressive menus spec page's redline, which draws 2dp between the
 *   container's top edge and its first item and between its last item and its
 *   bottom edge.
 * reviewed: 2026-12-02
 * reason: no token of `md.comp.menus` gives the vertical menu's container
 *   block padding.
 */
const BLOCK_PADDING = '2px';

/**
 * The select's menu is an `mx-menu`, so each part compares with the token of
 * `md.comp.menus`, or of the colour style's set, that the menu selects (#414).
 * The container's block padding compares with a literal, `BLOCK_PADDING`.
 */
describe.each(
  VARIANTS.flatMap((variant) =>
    COLOR_STYLES.map((style) => ({ variant, style })),
  ),
)('select $variant.name menu contract, $style.name', ({ variant, style }) => {
  async function open(value?: string): Promise<Select> {
    const select = await createSelect(variant.outlined, {
      value,
      color: style.name,
    });
    await openMenu(select);
    return select;
  }

  it('should draw the menu container in its colour', async () => {
    const values = await resolveMenuTokens(style.contract, [
      'menu.container.color',
    ]);
    const select = await open();

    expect(
      paintedColor(getPart(select, '[part=menu]'), 'background-color'),
    ).toEqual(expectedColor(values['menu.container.color']!));
  });

  it('should pad the menu container by its block padding', async () => {
    const select = await open();
    const menu = getComputedStyle(getPart(select, '[part=menu]'));

    expect([menu.paddingBlockStart, menu.paddingBlockEnd]).toEqual(
      Array(2).fill(BLOCK_PADDING),
    );
  });

  it('should round the menu container by its shape', async () => {
    const values = await resolveMenuTokens('menu.common', [
      'menu.container.shape',
    ]);
    const select = await open();
    const menu = getComputedStyle(getPart(select, '[part=menu]'));

    expect([
      menu.borderStartStartRadius,
      menu.borderStartEndRadius,
      menu.borderEndEndRadius,
      menu.borderEndStartRadius,
    ]).toEqual(Array(4).fill(values['menu.container.shape']));
  });

  // The elevation's layers are offset by a multiple of its level, in px: the
  // penumbra by 0.75, as `core/styles/elevation/tokens.ts` draws them.
  it('should cast the shadow of its elevation level', async () => {
    const values = await resolveMenuTokens('menu.common', [
      'menu.container.elevation',
    ]);
    const select = await open();
    const shadow = getComputedStyle(getPart(select, '[part=menu]')).boxShadow;
    const offsets = [...shadow.matchAll(/\) 0px ([\d.]+)px/gu)].map(([, y]) =>
      Number(y),
    );

    expect(offsets[1]).toBe(Number(values['menu.container.elevation']) * 0.75);
  });

  it('should cast the shadow in its shadow colour', async () => {
    const values = await resolveMenuTokens(style.contract, [
      'menu.container.shadow-color',
    ]);
    const select = await open();
    const shadow = getComputedStyle(getPart(select, '[part=menu]')).boxShadow;
    const [color] = /^(?:rgba?|color)\([^)]*\)/u.exec(shadow)!;

    expect(srgb(color).slice(0, 3)).toEqual(
      expectedColor(values['menu.container.shadow-color']!).slice(0, 3),
    );
  });

  it.each([
    { name: 'with no icons', index: 1 },
    { name: 'with icons', index: 0 },
  ])('should render an item $name at its height', async ({ index }) => {
    const values = await resolveMenuTokens('menu.common', ['menu-item.height']);
    const select = await open();

    expect(getOption(select, index).getBoundingClientRect().height).toBe(
      pixels(values['menu-item.height']!),
    );
  });

  it('should pad each item by its leading and trailing space', async () => {
    const tokens = ['menu-item.leading-space', 'menu-item.trailing-space'];
    const values = await resolveMenuTokens('menu.common', tokens);
    const select = await open();
    const option = getComputedStyle(getOption(select, 1));

    expect([option.paddingInlineStart, option.paddingInlineEnd]).toEqual(
      tokens.map((token) => values[token]),
    );
  });

  it('should space an item’s icons from its label by the between space', async () => {
    const values = await resolveMenuTokens('menu.common', [
      'menu-item.between-space',
    ]);
    const select = await open();
    const option = getOption(select, 0);
    const label = option
      .shadowRoot!.querySelector('.label')!
      .getBoundingClientRect();

    expect([
      label.left -
        option.querySelector('[slot=lead]')!.getBoundingClientRect().right,
      option.querySelector('[slot=trail]')!.getBoundingClientRect().left -
        label.right,
    ]).toEqual(Array(2).fill(pixels(values['menu-item.between-space']!)));
  });

  it('should set each item’s label in its typeface and colour', async () => {
    const type = ['font', 'size', 'weight', 'line-height', 'tracking'].map(
      (name) => `menu-item.label-text.${name}`,
    );
    const typeValues = await resolveMenuTokens('menu.common', type);
    const colorValues = await resolveMenuTokens(style.contract, [
      'menu-item.label-text.color',
    ]);
    const select = await open();
    const option = getOption(select, 1);
    const computed = getComputedStyle(option);
    const [font, size, weight, lineHeight, tracking] = type.map((token) =>
      String(typeValues[token]!),
    );

    expect({
      family: computed.fontFamily,
      size: computed.fontSize,
      weight: computed.fontWeight,
      lineHeight: computed.lineHeight,
      letterSpacing: computed.letterSpacing,
      color: paintedColor(option, 'color'),
    }).toEqual({
      family: resolveComputed('font-family', font!),
      size: size!,
      weight: resolveComputed('font-weight', weight!),
      lineHeight: lineHeight!,
      letterSpacing: resolveComputed('letter-spacing', tracking!),
      color: expectedColor(colorValues['menu-item.label-text.color']!),
    });
  });

  it.each([
    ['leading', 'lead'],
    ['trailing', 'trail'],
  ])(
    'should draw an item’s %s icon at its size and colour',
    async (name, slot) => {
      const size = `menu-item.${name}-icon.size`;
      const color = `menu-item.${name}-icon.color`;
      const sizes = await resolveMenuTokens('menu.common', [size]);
      const colors = await resolveMenuTokens(style.contract, [color]);
      // The selected option is the active one, so the first is plain.
      const select = await open('Banana');
      const icon = getOption(select, 0).querySelector(`[slot=${slot}]`)!;

      expect([
        icon.getBoundingClientRect().width,
        paintedColor(icon, 'color'),
      ]).toEqual([pixels(sizes[size]!), expectedColor(colors[color]!)]);
    },
  );

  it('should draw a disabled item’s label at its colour and opacity', async () => {
    const tokens = [
      'menu-item.disabled.label-text.color',
      'menu-item.disabled.label-text.opacity',
    ];
    const values = await resolveMenuTokens(style.contract, tokens);
    const select = await open();

    expect(paintedColor(getOption(select, 2), 'color')).toEqual(
      expectedColor(values[tokens[0]!]!, values[tokens[1]!]),
    );
  });

  // A selected option's icons keep their selected colour in every state. The
  // active rule mustn't stand over the selected one (#429 recheck3-1).
  it.each([
    ['leading', 'lead'],
    ['trailing', 'trail'],
  ])(
    'should draw a selected active item’s %s icon in the selected colour',
    async (name, slot) => {
      const color = `menu-item.selected.${name}-icon.color`;
      const values = await resolveMenuTokens(style.contract, [color]);
      const select = await open('Apple');
      const option = getOption(select, 0);

      expect([
        option.matches(':state(selected):state(active)'),
        paintedColor(option.querySelector(`[slot=${slot}]`)!, 'color'),
      ]).toEqual([true, expectedColor(values[color]!)]);
    },
  );

  // The first option has both icons. Banana is selected, so it is the active
  // option and the disabled one draws in no other state.
  it.each([
    ['leading', 'lead'],
    ['trailing', 'trail'],
  ])(
    'should draw a disabled item’s %s icon at its colour and opacity',
    async (name, slot) => {
      const tokens = [
        `menu-item.disabled.${name}-icon.color`,
        `menu-item.disabled.${name}-icon.opacity`,
      ];
      const values = await resolveMenuTokens(style.contract, tokens);
      const select = await createSelect(variant.outlined, {
        value: 'Banana',
        color: style.name,
      });
      const option = getOption(select, 0);
      option.toggleAttribute('disabled', true);
      await openMenu(select);

      expect(
        paintedColor(option.querySelector(`[slot=${slot}]`)!, 'color'),
      ).toEqual(expectedColor(values[tokens[0]!]!, values[tokens[1]!]));
    },
  );

  it('should fill the selected item with its container colour', async () => {
    const values = await resolveMenuTokens(style.contract, [
      'menu-item.selected.container.color',
    ]);
    const select = await open('Banana');

    expect(paintedColor(getOption(select, 1), 'background-color')).toEqual(
      expectedColor(values['menu-item.selected.container.color']!),
    );
  });

  // A selected disabled option draws each part in the colour style's selected
  // colour, at the set's selected disabled opacity (MN-D2, #429 fp-1). The
  // vibrant set gives no container opacity, so its row names the standard
  // set's token, which the vibrant package takes by extending the standard one.
  // The first option has both icons.
  describe('a selected disabled option', () => {
    async function openSelectedDisabled(): Promise<HTMLElement> {
      const select = await open('Apple');
      const option = getOption(select, 0);
      option.toggleAttribute('disabled', true);
      await nextFrame();
      return option;
    }

    async function resolveOpacity(part: string): Promise<string | number> {
      const token = `menu-item.selected.disabled.${part}.opacity`;

      if (part === 'container' && style.name === 'vibrant') {
        const name = `md.comp.menus.standard.${token}`;
        const { values } = await commands.resolveMaterialTokens({
          tokens: [name],
        });
        return values[name]!;
      }

      const values = await resolveMenuTokens(style.contract, [token]);
      return values[token]!;
    }

    it.each([
      ['label-text', 'color', (option: HTMLElement) => option],
      [
        'leading-icon',
        'color',
        (option: HTMLElement) => option.querySelector('[slot=lead]')!,
      ],
      [
        'trailing-icon',
        'color',
        (option: HTMLElement) => option.querySelector('[slot=trail]')!,
      ],
      ['container', 'background-color', (option: HTMLElement) => option],
    ] as const)(
      'should draw its %s in the selected colour at the selected disabled opacity',
      async (part, property, target) => {
        const color = `menu-item.selected.${part}.color`;
        const colors = await resolveMenuTokens(style.contract, [color]);
        const opacity = await resolveOpacity(part);
        const option = await openSelectedDisabled();

        expect(paintedColor(target(option), property)).toEqual(
          expectedColor(colors[color]!, opacity),
        );
      },
    );

    // As a disabled item, it draws no state layer (#429 recheck-1).
    it('should draw no state layer on hover', async () => {
      const option = await openSelectedDisabled();

      await userEvent.hover(option);

      expect(getComputedStyle(option, '::before').opacity).toBe('0');
    });

    it('should draw no state layer on press', async () => {
      const option = await openSelectedDisabled();
      const { left, top, width, height } = option.getBoundingClientRect();
      await commands.pointerPress(left + width / 2, top + height / 2);

      try {
        expect(getComputedStyle(option, '::before').opacity).toBe('0');
      } finally {
        await commands.pointerRelease();
      }
    });
  });

  it('should draw the active item’s focus state layer', async () => {
    const tokens = [
      'menu-item.focused.state-layer.color',
      'menu-item.focused.state-layer.opacity',
    ];
    const values = await resolveMenuTokens(style.contract, tokens);
    const select = await open();

    expect(
      paintedColor(getOption(select, 0), 'background-color', '::before'),
    ).toEqual(expectedColor(values[tokens[0]!]!, values[tokens[1]!]));
  });

  // A page can disable the active option while the menu is open. It then
  // draws as a disabled item, with no state layer (#429 recheck2-1).
  it('should draw no state layer on the active item once it is disabled', async () => {
    const select = await open();
    const option = getOption(select, 0);
    option.toggleAttribute('disabled', true);
    await nextFrame();

    expect([
      option.matches(':state(active)'),
      getComputedStyle(option, '::before').opacity,
    ]).toEqual([true, '0']);
  });

  it('should draw a hovered item’s state layer', async () => {
    const tokens = [
      'menu-item.hovered.state-layer.color',
      'menu-item.hovered.state-layer.opacity',
    ];
    const values = await resolveMenuTokens(style.contract, tokens);
    const select = await open();
    await userEvent.hover(getOption(select, 1));

    expect(
      paintedColor(getOption(select, 1), 'background-color', '::before'),
    ).toEqual(expectedColor(values[tokens[0]!]!, values[tokens[1]!]));
  });

  it('should draw a pressed item’s state layer', async () => {
    const tokens = [
      'menu-item.pressed.state-layer.color',
      'menu-item.pressed.state-layer.opacity',
    ];
    const values = await resolveMenuTokens(style.contract, tokens);
    const select = await open();
    const option = getOption(select, 1);
    const { left, top, width, height } = option.getBoundingClientRect();
    await commands.pointerPress(left + width / 2, top + height / 2);

    try {
      expect(paintedColor(option, 'background-color', '::before')).toEqual(
        expectedColor(values[tokens[0]!]!, values[tokens[1]!]),
      );
    } finally {
      await commands.pointerRelease();
    }
  });
});
