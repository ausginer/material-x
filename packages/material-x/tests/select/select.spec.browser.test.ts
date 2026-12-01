import { afterEach, describe, expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../../src/icon/icon.ts';
import '../../src/select/select.ts';
import type Select from '../../src/select/select.ts';
import {
  nextFrame,
  pixels,
  resolveComputed,
  settleAnimations,
  srgb,
} from '../browser.ts';

type Variant = Readonly<{
  name: 'filled' | 'outlined';
  outlined: boolean;
  contracts: Readonly<Record<'rest' | 'error' | 'disabled' | 'menu', string>>;
}>;

const VARIANTS: readonly Variant[] = [
  {
    name: 'filled',
    outlined: false,
    contracts: {
      rest: 'select.filled',
      error: 'select.filled.error',
      disabled: 'select.filled.disabled',
      menu: 'select.filled.menu',
    },
  },
  {
    name: 'outlined',
    outlined: true,
    contracts: {
      rest: 'select.outlined',
      error: 'select.outlined.error',
      disabled: 'select.outlined.disabled',
      menu: 'select.outlined.menu',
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

async function resolveMenuTokens(
  variant: Variant,
  tokens: readonly string[],
): Promise<Readonly<Record<string, string | number>>> {
  const { values } = await commands.resolveTokenContract({
    contract: variant.contracts.menu,
    state: 'default',
    tokens,
  });

  return values;
}

/**
 * A menu item's state layer color and its opacity in a state. The package
 * names these Material tokens by hand, so the rows compare with the tokens and
 * not with the package's values.
 */
async function resolveStateLayer(
  variant: Variant,
  state: 'hover' | 'focus' | 'pressed',
): Promise<readonly [string | number, string | number]> {
  const color = `md.comp.${variant.name}-select.menu.list-item.label-text.color`;
  const opacity = `md.sys.state.${state}.state-layer-opacity`;
  const { values } = await commands.resolveMaterialTokens({
    tokens: [color, opacity],
  });

  return [values[color]!, values[opacity]!];
}

type CreateOptions = Readonly<{ value?: string; disabled?: boolean }>;

/** A select with content in each slot and three options, the third disabled. */
async function createSelect(
  outlined: boolean,
  { value, disabled = false }: CreateOptions = {},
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

/** The element's parent in the flat tree, through its slot and its host. */
function flatParent(element: Element): Element | null {
  return (
    element.assignedSlot ??
    element.parentElement ??
    (element.parentNode as ShadowRoot | null)?.host ??
    null
  );
}

/** The opacity the element is painted at: its own and its ancestors'. */
function paintedOpacity(element: Element, pseudo?: string): number {
  let opacity = Number(getComputedStyle(element, pseudo).opacity);

  for (let node = flatParent(element); node; node = flatParent(node)) {
    opacity *= Number(getComputedStyle(node).opacity);
  }

  return opacity;
}

function withAlpha(
  channels: readonly number[],
  opacity: number,
): readonly number[] {
  return [
    ...channels.slice(0, 3),
    Math.round(channels[3]! * opacity * 100) / 100,
  ];
}

function paintedColor(
  element: Element,
  property: string,
  pseudo?: string,
): readonly number[] {
  return withAlpha(
    srgb(getComputedStyle(element, pseudo).getPropertyValue(property)),
    paintedOpacity(element, pseudo),
  );
}

function expectedColor(
  color: string | number,
  opacity: string | number = 1,
): readonly number[] {
  return withAlpha(
    srgb(resolveComputed('color', String(color))),
    Number(opacity),
  );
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

/*
 * The baseline menu's measurements, in px, which both variants draw.
 *
 * source: https://m3.material.io/components/menus/specs, section
 *   Measurements, read by the owner, 2026-12-01:
 *   - the block padding: the "Menu (baseline)" redline, alt text "Diagram of a
 *     baseline menu's padding, text alignment, height, and width", which marks
 *     8 at the container's top and bottom;
 *   - the inline padding: the text table "Baseline menu padding and size
 *     measurements", rows "Left/right padding 12dp" and "Left/right padding
 *     with-icon 12dp";
 *   - the gap: the same table, row "Padding between elements within a list
 *     item 12dp".
 * reviewed: 2026-12-01
 * reason: neither the select's sets, `md.comp.filled-select` and
 *   `md.comp.outlined-select`, nor the baseline menu's, `md.comp.menu`, give
 *   them. `md.comp.menus` is the expressive menus' set.
 */
const MENU_PADDING_BLOCK = 8;
const MENU_ITEM_PADDING_INLINE = 12;
const MENU_ITEM_GAP = 12;

/**
 * A disabled item's opacity.
 *
 * source: `md.comp.menu.list-item.disabled.label-text.opacity`, set "Menu
 *   (baseline)", store release 2026-11-19_06-20-01.
 * reviewed: 2026-12-01
 * reason: that token is deprecated, the select's own sets give no disabled
 *   opacity for the menu's item, and `md.comp.menus.standard` is the
 *   expressive menu's set.
 */
const MENU_ITEM_DISABLED_OPACITY = 0.38;

describe.each(VARIANTS)('select $name menu contract', (variant) => {
  it('should draw the menu container in its colour', async () => {
    const values = await resolveMenuTokens(variant, ['menu.container.color']);
    const select = await createSelect(variant.outlined);
    await openMenu(select);

    expect(
      paintedColor(getPart(select, '[part=menu]'), 'background-color'),
    ).toEqual(expectedColor(values['menu.container.color']!));
  });

  it('should round the menu container by its shape', async () => {
    const values = await resolveMenuTokens(variant, ['menu.container.shape']);
    const select = await createSelect(variant.outlined);
    await openMenu(select);
    const style = getComputedStyle(getPart(select, '[part=menu]'));

    expect([
      style.borderStartStartRadius,
      style.borderStartEndRadius,
      style.borderEndEndRadius,
      style.borderEndStartRadius,
    ]).toEqual(Array(4).fill(values['menu.container.shape']));
  });

  // The elevation's layers are offset by a multiple of its level, in px: the
  // penumbra by 0.75, as `core/styles/elevation/tokens.ts` draws them.
  it('should cast the shadow of its elevation level', async () => {
    const values = await resolveMenuTokens(variant, [
      'menu.container.elevation',
    ]);
    const select = await createSelect(variant.outlined);
    await openMenu(select);
    const shadow = getComputedStyle(getPart(select, '[part=menu]')).boxShadow;
    const offsets = [...shadow.matchAll(/\) 0px ([\d.]+)px/gu)].map(([, y]) =>
      Number(y),
    );

    expect(offsets[1]).toBe(Number(values['menu.container.elevation']) * 0.75);
  });

  it('should cast the shadow in its shadow colour', async () => {
    const values = await resolveMenuTokens(variant, [
      'menu.container.shadow-color',
    ]);
    const select = await createSelect(variant.outlined);
    await openMenu(select);
    const shadow = getComputedStyle(getPart(select, '[part=menu]')).boxShadow;
    const [color] = /^(?:rgba?|color)\([^)]*\)/u.exec(shadow)!;

    expect(srgb(color).slice(0, 3)).toEqual(
      expectedColor(values['menu.container.shadow-color']!).slice(0, 3),
    );
  });

  it('should pad the menu in its block axis', async () => {
    const select = await createSelect(variant.outlined);
    await openMenu(select);
    const menu = getPart(select, '[part=menu]').getBoundingClientRect();
    const first = getOption(select, 0).getBoundingClientRect();

    expect(first.top - menu.top).toBe(MENU_PADDING_BLOCK);
  });

  it('should render each item at its height', async () => {
    const values = await resolveMenuTokens(variant, [
      'menu.list-item.container.height',
    ]);
    const select = await createSelect(variant.outlined);
    await openMenu(select);

    expect(getOption(select, 1).getBoundingClientRect().height).toBe(
      pixels(values['menu.list-item.container.height']!),
    );
  });

  it('should pad each item in its inline axis', async () => {
    const select = await createSelect(variant.outlined);
    await openMenu(select);
    const style = getComputedStyle(getOption(select, 1));

    expect([style.paddingInlineStart, style.paddingInlineEnd]).toEqual([
      `${MENU_ITEM_PADDING_INLINE}px`,
      `${MENU_ITEM_PADDING_INLINE}px`,
    ]);
  });

  it('should separate an item’s parts by its gap', async () => {
    const select = await createSelect(variant.outlined);
    await openMenu(select);
    const option = getOption(select, 0);
    const icon = option.querySelector('[slot=lead]')!.getBoundingClientRect();
    const label = option
      .shadowRoot!.querySelector('.label')!
      .getBoundingClientRect();

    expect(label.left - icon.right).toBe(MENU_ITEM_GAP);
  });

  it('should set each item’s label in its typeface and colour', async () => {
    const tokens = [
      'font',
      'size',
      'weight',
      'line-height',
      'tracking',
      'color',
    ].map((name) => `menu.list-item.label-text.${name}`);
    const values = await resolveMenuTokens(variant, tokens);
    const select = await createSelect(variant.outlined);
    await openMenu(select);
    const style = getComputedStyle(getOption(select, 1));
    const [font, size, weight, lineHeight, tracking, color] = tokens.map(
      (token) => String(values[token]!),
    );

    expect({
      family: style.fontFamily,
      size: style.fontSize,
      weight: style.fontWeight,
      lineHeight: style.lineHeight,
      letterSpacing: style.letterSpacing,
      color: srgb(style.color),
    }).toEqual({
      family: resolveComputed('font-family', font!),
      size: size!,
      weight: resolveComputed('font-weight', weight!),
      lineHeight: lineHeight!,
      letterSpacing: resolveComputed('letter-spacing', tracking!),
      color: expectedColor(color!),
    });
  });

  it('should fill the selected item with its container colour', async () => {
    const values = await resolveMenuTokens(variant, [
      'menu.list-item.selected.container.color',
    ]);
    const select = await createSelect(variant.outlined, { value: 'Banana' });
    await openMenu(select);

    expect(paintedColor(getOption(select, 1), 'background-color')).toEqual(
      expectedColor(values['menu.list-item.selected.container.color']!),
    );
  });

  it.each([
    ['leading', 'lead', 'with-leading-icon.leading-icon'],
    ['trailing', 'trail', 'with-trailing-icon.trailing-icon'],
  ])(
    'should draw an item’s %s icon at its size and colour',
    async (_, slot, prefix) => {
      const size = `menu.list-item.${prefix}.size`;
      const color = `menu.list-item.${prefix}.color`;
      const values = await resolveMenuTokens(variant, [size, color]);
      const select = await createSelect(variant.outlined);
      await openMenu(select);
      const icon = getOption(select, 0).querySelector(`[slot=${slot}]`)!;

      expect([
        icon.getBoundingClientRect().width,
        srgb(getComputedStyle(icon).color),
      ]).toEqual([pixels(values[size]!), expectedColor(values[color]!)]);
    },
  );

  it('should draw a disabled item’s label at its opacity', async () => {
    const values = await resolveMenuTokens(variant, [
      'menu.list-item.label-text.color',
    ]);
    const select = await createSelect(variant.outlined);
    await openMenu(select);

    expect(paintedColor(getOption(select, 2), 'color')).toEqual(
      expectedColor(
        values['menu.list-item.label-text.color']!,
        MENU_ITEM_DISABLED_OPACITY,
      ),
    );
  });

  it('should draw the active item’s focus state layer', async () => {
    const [color, opacity] = await resolveStateLayer(variant, 'focus');
    const select = await createSelect(variant.outlined);
    await openMenu(select);

    expect(
      paintedColor(getOption(select, 0), 'background-color', '::before'),
    ).toEqual(expectedColor(color, opacity));
  });

  it('should draw a hovered item’s state layer', async () => {
    const [color, opacity] = await resolveStateLayer(variant, 'hover');
    const select = await createSelect(variant.outlined);
    await openMenu(select);
    await userEvent.hover(getOption(select, 1));

    expect(
      paintedColor(getOption(select, 1), 'background-color', '::before'),
    ).toEqual(expectedColor(color, opacity));
  });

  it('should draw a pressed item’s state layer', async () => {
    const [color, opacity] = await resolveStateLayer(variant, 'pressed');
    const select = await createSelect(variant.outlined);
    await openMenu(select);
    const option = getOption(select, 1);
    const { left, top, width, height } = option.getBoundingClientRect();
    await commands.pointerPress(left + width / 2, top + height / 2);

    try {
      expect(paintedColor(option, 'background-color', '::before')).toEqual(
        expectedColor(color, opacity),
      );
    } finally {
      await commands.pointerRelease();
    }
  });
});
