import { beforeAll, describe, expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../../src/text-field/multiline-text-field.ts';
import '../../src/text-field/text-field.ts';
import { nextFrame, pixels, resolveComputed, srgb } from '../browser.ts';

const TAGS = ['mx-text-field', 'mx-multiline-text-field'] as const;

type Tag = (typeof TAGS)[number];

type Variant = Readonly<{
  name: string;
  outlined: boolean;
  contracts: Readonly<Record<'rest' | 'error' | 'disabled', string>>;
}>;

const VARIANTS: readonly Variant[] = [
  {
    name: 'filled',
    outlined: false,
    contracts: {
      rest: 'text-field.default',
      error: 'text-field.error',
      disabled: 'text-field.disabled',
    },
  },
  {
    name: 'outlined',
    outlined: true,
    contracts: {
      rest: 'text-field.outlined',
      error: 'text-field.outlined.error',
      disabled: 'text-field.outlined.disabled',
    },
  },
];

const CASES = VARIANTS.flatMap((variant) =>
  TAGS.map((tag) => ({ ...variant, tag })),
);

type State =
  | 'rest'
  | 'hover'
  | 'focus'
  | 'error'
  | 'error hover'
  | 'error focus'
  | 'disabled';

const STATES: readonly State[] = [
  'rest',
  'hover',
  'focus',
  'error',
  'error hover',
  'error focus',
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
  'error hover': ['error', 'error.hover'],
  'error focus': ['error', 'error.focus'],
  disabled: ['disabled', 'disabled'],
};

function contractOf(
  variant: Variant,
  state: State,
): Readonly<{ contract: string; state: string }> {
  const [contract, path] = STATE_PATHS[state];

  return { contract: variant.contracts[contract], state: path };
}

async function resolveTokens(
  variant: Variant,
  state: State,
  tokens: readonly string[],
): Promise<Readonly<Record<string, string | number>>> {
  const { values } = await commands.resolveTokenContract({
    ...contractOf(variant, state),
    tokens,
  });

  return values;
}

type CreateOptions = Readonly<{ value?: string; disabled?: boolean }>;

/** A field with content in each slot, so every part has a box. */
async function createField(
  tag: Tag,
  outlined: boolean,
  { value, disabled = false }: CreateOptions = {},
): Promise<HTMLElementTagNameMap[Tag]> {
  const field = document.createElement(tag);

  for (const [slot, text] of [
    ['label', 'Label'],
    ['support', 'Support'],
    ['counter', '0/9'],
    ['lead', 'L'],
    ['trail', 'T'],
    ['prefix', '$'],
    ['suffix', 'kg'],
  ] as const) {
    const content = document.createElement('span');
    content.slot = slot;
    content.textContent = text;
    field.append(content);
  }

  // The label and the affixes animate between their resting and populated
  // places, and the label's colour with them, so each reading is taken at the
  // end state.
  field.style.setProperty('--md-text-field-focus-duration', '0s');
  field.toggleAttribute('outlined', outlined);
  field.toggleAttribute('disabled', disabled);

  if (value !== undefined) {
    field.setAttribute('value', value);
  }

  document.body.append(field);
  await nextFrame();

  return field;
}

async function enter(
  field: HTMLElementTagNameMap[Tag],
  state: State,
): Promise<void> {
  if (state.startsWith('error')) {
    field.setAttribute('error', '');
  }

  if (state.endsWith('hover')) {
    await userEvent.hover(field);
  } else if (state.endsWith('focus')) {
    getPart(field, '.input').focus();
  }

  await nextFrame();
}

function getPart(field: HTMLElement, selector: string): HTMLElement {
  return field.shadowRoot!.querySelector<HTMLElement>(selector)!;
}

function getSlotted(field: HTMLElement, slot: string): HTMLElement {
  return field.querySelector<HTMLElement>(`[slot="${slot}"]`)!;
}

/**
 * The element that draws the outlined field's outline below the input. The
 * notched outline's last child draws its bottom edge, which has no notch.
 */
function getOutlineEdge(field: HTMLElement): HTMLElement {
  return getPart(field, '.notched-outline').lastElementChild as HTMLElement;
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
function paintedOpacity(element: Element): number {
  let opacity = 1;

  for (let node: Element | null = element; node; node = flatParent(node)) {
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

/** The colour `property` paints on `element`, at the element's painted opacity. */
function paintedColor(element: Element, property: string): readonly number[] {
  return withAlpha(
    srgb(getComputedStyle(element).getPropertyValue(property)),
    paintedOpacity(element),
  );
}

/** A colour token at an opacity token, resolved in the document. */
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
  element: (field: HTMLElement) => HTMLElement;
  property: string;
  variants?: 'filled' | 'outlined';
  states?: readonly State[];
}>;

/**
 * Each part whose colour a state changes. A disabled part is drawn at its own
 * opacity token.
 */
const COLORED_PARTS: readonly Part[] = [
  {
    name: 'populated label',
    color: 'label-text.color',
    opacity: 'label-text.opacity',
    element: (field) => getSlotted(field, 'label'),
    property: 'color',
  },
  {
    name: 'input text',
    color: 'input-text.color',
    opacity: 'input-text.opacity',
    element: (field) => getPart(field, '.input'),
    property: 'color',
  },
  {
    name: 'supporting text',
    color: 'supporting-text.color',
    opacity: 'supporting-text.opacity',
    element: (field) => getSlotted(field, 'support'),
    property: 'color',
  },
  {
    name: 'active indicator',
    color: 'active-indicator.color',
    opacity: 'active-indicator.opacity',
    element: (field) => getPart(field, '.notched-outline'),
    property: 'border-block-end-color',
    variants: 'filled',
  },
  {
    name: 'container',
    color: 'container.color',
    opacity: 'container.opacity',
    element: (field) => getPart(field, '.notched-outline'),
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
    element: (field) => getSlotted(field, 'lead'),
    property: 'color',
    states: ['disabled'],
  },
  {
    name: 'trailing icon',
    color: 'trailing-icon.color',
    opacity: 'trailing-icon.opacity',
    element: (field) => getSlotted(field, 'trail'),
    property: 'color',
    states: ['disabled'],
  },
];

const COLOR_ROWS = CASES.flatMap((testCase) =>
  COLORED_PARTS.filter(
    (part) => !part.variants || part.variants === testCase.name,
  ).flatMap((part) =>
    (part.states ?? STATES).map((state) => ({ ...testCase, part, state })),
  ),
);

describe('text field colour contract', () => {
  it.each(COLOR_ROWS)(
    'should draw the $tag $name $part.name in its $state colour',
    async ({ tag, outlined, part, state, ...variant }) => {
      const disabled = state === 'disabled';
      const values = await resolveTokens({ ...variant, outlined }, state, [
        part.color,
        ...(disabled ? [part.opacity] : []),
      ]);
      const field = await createField(tag, outlined, {
        value: 'Value',
        disabled,
      });
      await enter(field, state);

      expect(paintedColor(part.element(field), part.property)).toEqual(
        expectedColor(
          values[part.color]!,
          disabled ? values[part.opacity]! : 1,
        ),
      );
    },
  );
});

/** The states in which an empty field's label stays at rest. */
const RESTING_LABEL_STATES = [
  'rest',
  'hover',
  'error',
  'error hover',
  'disabled',
] as const;

describe('text field empty label colour contract', () => {
  it.each(
    CASES.flatMap((testCase) =>
      RESTING_LABEL_STATES.map((state) => ({ ...testCase, state })),
    ),
  )(
    'should draw the $tag $name empty label in its $state colour (#164)',
    async ({ tag, outlined, state, ...variant }) => {
      const disabled = state === 'disabled';
      const values = await resolveTokens({ ...variant, outlined }, state, [
        'label-text.color',
        ...(disabled ? ['label-text.opacity'] : []),
      ]);
      const field = await createField(tag, outlined, { disabled });
      await enter(field, state);

      expect(paintedColor(getSlotted(field, 'label'), 'color')).toEqual(
        expectedColor(
          values['label-text.color']!,
          disabled ? values['label-text.opacity']! : 1,
        ),
      );
    },
  );
});

/**
 * The colour of the state layer over the container, which the container's
 * element draws as its background image, or transparent when it draws none.
 */
function stateLayer(field: HTMLElement): readonly number[] {
  const image = getComputedStyle(
    getPart(field, '.notched-outline'),
  ).backgroundImage;
  const [color] = /rgba?\([^)]*\)|color\([^)]*\)/u.exec(image) ?? [
    'rgba(0, 0, 0, 0)',
  ];

  return srgb(color);
}

describe('text field state layer contract', () => {
  it.each(
    CASES.filter(({ outlined }) => !outlined).flatMap((testCase) =>
      (['hover', 'error hover'] as const).map((state) => ({
        ...testCase,
        state,
      })),
    ),
  )(
    'should draw the $tag $name state layer in its $state colour (#163)',
    async ({ tag, outlined, state, ...variant }) => {
      const values = await resolveTokens({ ...variant, outlined }, state, [
        'state-layer.color',
        'state-layer.opacity',
      ]);
      const field = await createField(tag, outlined, { value: 'Value' });
      await enter(field, state);

      expect(stateLayer(field)).toEqual(
        expectedColor(
          values['state-layer.color']!,
          values['state-layer.opacity'],
        ),
      );
    },
  );

  it.each(
    CASES.flatMap((testCase) =>
      (
        [
          { state: 'rest', disabled: false },
          { state: 'hover', disabled: true },
          { state: 'error hover', disabled: true },
          ...(testCase.outlined
            ? ([
                { state: 'hover', disabled: false },
                { state: 'error hover', disabled: false },
              ] as const)
            : []),
        ] as const
      ).map((entry) => ({ ...testCase, ...entry })),
    ),
  )(
    'should draw no state layer on the $tag $name field in $state, disabled: $disabled (#163)',
    async ({ tag, outlined, state, disabled }) => {
      const field = await createField(tag, outlined, {
        value: 'Value',
        disabled,
      });
      await enter(field, state);

      expect(stateLayer(field)[3]).toBe(0);
    },
  );
});

type DrawnPart = Readonly<{
  name: string;
  element: (field: HTMLElement) => HTMLElement;
  property: string;
  variants?: 'filled' | 'outlined';
}>;

/** Each part of a field, and the colour property that draws it. */
const DRAWN_PARTS: readonly DrawnPart[] = [
  {
    name: 'label',
    element: (field) => getSlotted(field, 'label'),
    property: 'color',
  },
  {
    name: 'input text',
    element: (field) => getPart(field, '.input'),
    property: 'color',
  },
  {
    name: 'supporting text',
    element: (field) => getSlotted(field, 'support'),
    property: 'color',
  },
  {
    name: 'counter',
    element: (field) => getSlotted(field, 'counter'),
    property: 'color',
  },
  {
    name: 'leading icon',
    element: (field) => getSlotted(field, 'lead'),
    property: 'color',
  },
  {
    name: 'trailing icon',
    element: (field) => getSlotted(field, 'trail'),
    property: 'color',
  },
  {
    name: 'prefix',
    element: (field) => getSlotted(field, 'prefix'),
    property: 'color',
  },
  {
    name: 'suffix',
    element: (field) => getSlotted(field, 'suffix'),
    property: 'color',
  },
  {
    name: 'active indicator',
    element: (field) => getPart(field, '.notched-outline'),
    property: 'border-block-end-color',
    variants: 'filled',
  },
  {
    name: 'outline',
    element: getOutlineEdge,
    property: 'border-block-end-color',
    variants: 'outlined',
  },
  {
    name: 'container',
    element: (field) => getPart(field, '.notched-outline'),
    property: 'background-color',
  },
];

describe('text field disabled error contract', () => {
  it.each(
    CASES.flatMap((testCase) =>
      DRAWN_PARTS.filter(
        (part) => !part.variants || part.variants === testCase.name,
      ).flatMap((part) =>
        (['empty', 'populated'] as const).map((content) => ({
          ...testCase,
          part,
          content,
        })),
      ),
    ),
  )(
    'should draw the $content disabled $tag $name $part.name in error as when only disabled (#326)',
    async ({ tag, outlined, part, content }) => {
      const value = content === 'populated' ? 'Value' : undefined;
      const disabled = await createField(tag, outlined, {
        value,
        disabled: true,
      });
      const inError = await createField(tag, outlined, {
        value,
        disabled: true,
      });
      await enter(inError, 'error');

      expect(paintedColor(part.element(inError), part.property)).toEqual(
        paintedColor(part.element(disabled), part.property),
      );
    },
  );

  it.each(CASES)(
    'should keep the disabled $tag $name field in :state(error) (#326)',
    async ({ tag, outlined }) => {
      const field = await createField(tag, outlined, { disabled: true });
      await enter(field, 'error');

      expect(field.matches(':state(error)')).toBe(true);
    },
  );
});

type ReadPart = Readonly<{
  name: string;
  read: (field: HTMLElement) => unknown;
  variants?: 'filled' | 'outlined';
}>;

/** The parts that #437's rows read, and how each is drawn. */
const COMBINED_PARTS: readonly ReadPart[] = [
  {
    name: 'label colour',
    read: (field) => paintedColor(getSlotted(field, 'label'), 'color'),
  },
  {
    name: 'trailing icon colour',
    read: (field) => paintedColor(getSlotted(field, 'trail'), 'color'),
  },
  {
    name: 'active indicator colour',
    read: (field) =>
      paintedColor(
        getPart(field, '.notched-outline'),
        'border-block-end-color',
      ),
    variants: 'filled',
  },
  {
    name: 'active indicator width',
    read: (field) =>
      getComputedStyle(getPart(field, '.notched-outline')).borderBlockEndWidth,
    variants: 'filled',
  },
  {
    name: 'outline colour',
    read: (field) =>
      paintedColor(getOutlineEdge(field), 'border-block-end-color'),
    variants: 'outlined',
  },
  {
    name: 'outline width',
    read: (field) =>
      getComputedStyle(getOutlineEdge(field)).borderBlockEndWidth,
    variants: 'outlined',
  },
];

/*
 * A field that is hovered and focused is drawn as when only focused, but for
 * the hover state layer (#437). Each row reads one field when focused, then
 * hovers it. In error, these rows are also #165's for the states whose error
 * blocks overlap: `RF-100` keeps what the field drew before it.
 */
describe('text field hovered and focused contract', () => {
  it.each(
    CASES.flatMap((testCase) =>
      COMBINED_PARTS.filter(
        (part) => !part.variants || part.variants === testCase.name,
      ).flatMap((part) =>
        (['empty', 'populated'] as const).flatMap((content) =>
          ([false, true] as const).map((error) => ({
            ...testCase,
            part,
            content,
            error,
          })),
        ),
      ),
    ),
  )(
    'should draw the $content $tag $name $part.name when hovered and focused, in error: $error, as when only focused (#437)',
    async ({ tag, outlined, part, content, error }) => {
      const field = await createField(tag, outlined, {
        value: content === 'populated' ? 'Value' : undefined,
      });
      await enter(field, error ? 'error focus' : 'focus');
      const focused = part.read(field);
      await userEvent.hover(field);
      await nextFrame();

      expect(part.read(field)).toEqual(focused);
    },
  );

  it.each(
    CASES.filter(({ outlined }) => !outlined).flatMap((testCase) =>
      ([false, true] as const).map((error) => ({ ...testCase, error })),
    ),
  )(
    'should draw the $tag $name state layer when hovered and focused, in error: $error, as when only hovered (#437)',
    async ({ tag, outlined, error }) => {
      const field = await createField(tag, outlined, { value: 'Value' });
      await enter(field, error ? 'error hover' : 'hover');
      const hovered = stateLayer(field);
      getPart(field, '.input').focus();
      await nextFrame();

      expect(stateLayer(field)).toEqual(hovered);
    },
  );
});

type Edge = Readonly<{
  name: string;
  token: string;
  /**
   * The Material token that the package names by hand for the edge at rest.
   * The row at rest compares with it, and not with the package's value.
   */
  restToken?: string;
  /**
   * The Material token of the focused edge, which the package names by hand.
   * The focused and error-focused rows compare with it (#426).
   */
  focusToken?: string;
  element: (field: HTMLElement) => HTMLElement;
  variants: 'filled' | 'outlined';
}>;

const EDGES: readonly Edge[] = [
  {
    name: 'active indicator',
    token: 'active-indicator.thickness',
    restToken: 'md.comp.filled-text-field.active-indicator.height',
    focusToken: 'md.comp.filled-text-field.focus.active-indicator.thickness',
    element: (field) => getPart(field, '.notched-outline'),
    variants: 'filled',
  },
  {
    name: 'outline',
    token: 'outline.width',
    element: getOutlineEdge,
    variants: 'outlined',
  },
];

const EDGE_ROWS = CASES.flatMap((testCase) =>
  EDGES.filter((edge) => edge.variants === testCase.name).flatMap((edge) =>
    (
      [
        'rest',
        'hover',
        'focus',
        'error hover',
        'error focus',
        'disabled',
      ] as const
    ).map((state) => ({
      ...testCase,
      edge,
      state,
    })),
  ),
);

describe('text field edge contract', () => {
  it.each(EDGE_ROWS)(
    'should draw the $tag $name $edge.name at its $state width',
    async ({ tag, outlined, edge, state, ...variant }) => {
      const materialToken =
        state === 'rest'
          ? edge.restToken
          : state === 'focus' || state === 'error focus'
            ? edge.focusToken
            : undefined;
      const expected = materialToken
        ? (await commands.resolveMaterialTokens({ tokens: [materialToken] }))
            .values[materialToken]
        : (await resolveTokens({ ...variant, outlined }, state, [edge.token]))[
            edge.token
          ];
      const field = await createField(tag, outlined, {
        disabled: state === 'disabled',
      });
      await enter(field, state);

      expect(getComputedStyle(edge.element(field)).borderBlockEndWidth).toBe(
        expected,
      );
    },
  );
});

type Typography = Readonly<{
  name: string;
  prefix: string;
  /** The line's height, where `prefix` doesn't name it. */
  lineHeight?: string;
  element: (field: HTMLElement) => HTMLElement;
}>;

/**
 * The prefix and the suffix are part of the input's line, so they take the
 * input text's typography. The label has the input's line height, so that its
 * place follows the input's line when a phone enlarges the text.
 */
const TYPOGRAPHY: readonly Typography[] = [
  {
    name: 'label',
    prefix: 'label-text',
    lineHeight: 'input-text.line-height',
    element: (field) => getSlotted(field, 'label'),
  },
  {
    name: 'input text',
    prefix: 'input-text',
    element: (field) => getPart(field, '.input'),
  },
  {
    name: 'supporting text',
    prefix: 'supporting-text',
    element: (field) => getSlotted(field, 'support'),
  },
  {
    name: 'counter',
    prefix: 'supporting-text',
    element: (field) => getSlotted(field, 'counter'),
  },
  {
    name: 'prefix',
    prefix: 'input-text',
    element: (field) => getSlotted(field, 'prefix'),
  },
  {
    name: 'suffix',
    prefix: 'input-text',
    element: (field) => getSlotted(field, 'suffix'),
  },
];

const TYPOGRAPHY_ROWS = CASES.flatMap((testCase) =>
  TYPOGRAPHY.map((typography) => ({ ...testCase, typography })),
);

describe('text field typography contract', () => {
  it.each(TYPOGRAPHY_ROWS)(
    'should set the $tag $name $typography.name in its typeface',
    async ({ tag, outlined, typography, ...variant }) => {
      const tokens = [
        `${typography.prefix}.font`,
        `${typography.prefix}.size`,
        `${typography.prefix}.weight`,
        typography.lineHeight ?? `${typography.prefix}.line-height`,
        `${typography.prefix}.tracking`,
      ];
      const values = await resolveTokens(
        { ...variant, outlined },
        'rest',
        tokens,
      );
      const style = getComputedStyle(
        typography.element(await createField(tag, outlined)),
      );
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
    },
  );

  it.each(CASES)(
    "should give the $tag $name label the line height of Material's label",
    async ({ tag, name, outlined }) => {
      const token = `md.comp.${name}-text-field.label-text.line-height`;
      const { values } = await commands.resolveMaterialTokens({
        tokens: [token],
      });
      const field = await createField(tag, outlined);

      expect(getComputedStyle(getSlotted(field, 'label')).lineHeight).toBe(
        String(values[token]!),
      );
    },
  );
});

const AFFIXES = [
  { name: 'prefix', token: 'input-text.prefix.color' },
  { name: 'suffix', token: 'input-text.suffix.color' },
] as const;

describe('text field affix colour contract', () => {
  it.each(
    CASES.flatMap((testCase) =>
      AFFIXES.map((affix) => ({ ...testCase, affix })),
    ),
  )(
    'should draw the $tag $name $affix.name in its own colour',
    async ({ tag, outlined, affix, ...variant }) => {
      const values = await resolveTokens({ ...variant, outlined }, 'rest', [
        affix.token,
      ]);
      const field = await createField(tag, outlined, { value: 'Value' });

      expect(paintedColor(getSlotted(field, affix.name), 'color')).toEqual(
        expectedColor(values[affix.token]!),
      );
    },
  );
});

describe.each(CASES)('$tag $name container contract', (testCase) => {
  const { tag, outlined } = testCase;

  it('should render the container height', async () => {
    const values = await resolveTokens(testCase, 'rest', ['container.height']);
    const field = await createField(tag, outlined);

    expect(
      getPart(field, '.notched-outline').getBoundingClientRect().height,
    ).toBe(pixels(values['container.height']!));
  });

  it('should round the container corners', async () => {
    const field = await createField(tag, outlined);
    const outline = getPart(field, '.notched-outline');

    if (outlined) {
      const values = await resolveTokens(testCase, 'rest', ['container.shape']);
      const start = getComputedStyle(outline.firstElementChild!);
      const end = getComputedStyle(outline.lastElementChild!);

      expect([
        start.borderStartStartRadius,
        end.borderStartEndRadius,
        end.borderEndEndRadius,
        start.borderEndStartRadius,
      ]).toEqual(Array(4).fill(values['container.shape']));
    } else {
      const corners = [
        'container.shape.top-left',
        'container.shape.top-right',
        'container.shape.bottom-right',
        'container.shape.bottom-left',
      ];
      const values = await resolveTokens(testCase, 'rest', corners);
      const style = getComputedStyle(outline);

      expect([
        style.borderStartStartRadius,
        style.borderStartEndRadius,
        style.borderEndEndRadius,
        style.borderEndStartRadius,
      ]).toEqual(corners.map((corner) => values[corner]));
    }
  });
});

describe.each(CASES)('$tag $name populated label contract', (testCase) => {
  const { tag, outlined } = testCase;

  it('should scale the label to the populated size', async () => {
    const values = await resolveTokens(testCase, 'rest', [
      'label-text.size',
      'label-text.populated.size',
    ]);
    const field = await createField(tag, outlined);
    const label = getSlotted(field, 'label');
    const resting = label.getBoundingClientRect().height;
    field.setAttribute('value', 'Value');
    await nextFrame();

    expect(label.getBoundingClientRect().height / resting).toBe(
      pixels(values['label-text.populated.size']!) /
        pixels(values['label-text.size']!),
    );
  });
});

/**
 * The container's block padding around a populated field's content, in px.
 *
 * source: https://m3.material.io/components/text-fields/specs, section
 *   Measurements, the text table, row "Top/bottom padding 8dp", read by the
 *   owner, 2026-12-01.
 * reviewed: 2026-12-01
 * reason: no current token gives the text field's block padding.
 */
const FOCUS_PADDING_BLOCK = 8;

describe.each(CASES.filter(({ outlined }) => !outlined))(
  '$tag $name populated label position contract',
  (testCase) => {
    let values: Readonly<Record<string, string | number>>;

    // A missing token fails the file here, where `fails` doesn't invert it.
    beforeAll(async () => {
      values = await resolveTokens(testCase, 'rest', [
        'label-text.populated.line-height',
      ]);
    });

    // The populated label's line box is centred in the band of its line height
    // below the container's top padding. The line box is the label's slot,
    // which carries the label's line height and its scale (#162).
    it('should centre the populated label in its line below the top padding', async () => {
      const field = await createField(testCase.tag, false, {
        value: 'Value',
      });
      const { top, bottom } = getPart(
        field,
        '.label slot',
      ).getBoundingClientRect();
      const container = getPart(
        field,
        '.notched-outline',
      ).getBoundingClientRect();

      expect((top + bottom) / 2 - container.top).toBe(
        FOCUS_PADDING_BLOCK +
          pixels(values['label-text.populated.line-height']!) / 2,
      );
    });
  },
);
