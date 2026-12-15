import { afterEach, describe, expect, it, onTestFinished } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import '../../src/button/button.ts';
import '../../src/card/button-card.ts';
import type Card from '../../src/card/card.ts';
import type { CardVariant } from '../../src/card/card.ts';
import '../../src/card/card.ts';
import '../../src/card/link-card.ts';
import '../../src/checkbox/checkbox.ts';
import '../../src/divider/divider.ts';
import { capture, expectedColor, paintedColor, pixels, resolveComputed, settleAnimations, srgb, pressFocuses } from '../browser.ts';

const TAB = server.browser === 'safari' ? '{Alt>}{Tab}{/Alt}' : '{Tab}';

type InteractiveCard = HTMLElementTagNameMap['mx-link-card' | 'mx-button-card'];

type ElementCase = Readonly<{
  tag: 'mx-link-card' | 'mx-button-card';
}>;

type VariantCase = Readonly<{
  name: string;
  variant: CardVariant | null;
  /** The variant's token set. */
  set: string;
}>;

const ELEMENTS: readonly ElementCase[] = [
  { tag: 'mx-link-card' },
  { tag: 'mx-button-card' },
];

const FILLED: VariantCase = {
  name: 'filled',
  variant: null,
  set: 'md.comp.filled-card',
};

const ELEVATED: VariantCase = {
  name: 'elevated',
  variant: 'elevated',
  set: 'md.comp.elevated-card',
};

const OUTLINED: VariantCase = {
  name: 'outlined',
  variant: 'outlined',
  set: 'md.comp.outlined-card',
};

const VARIANTS = [FILLED, ELEVATED, OUTLINED];

const CASES = ELEMENTS.flatMap((element) =>
  VARIANTS.map((variant) => ({ ...element, ...variant })),
);

/**
 * The space between the container's edge and the content: `mx-card`'s, which
 * the interactive card shares. No card token gives it (`card.spec`).
 */
const PADDING = 16;

afterEach(async () => {
  if (server.provider === 'playwright') {
    await commands.emulateForcedColors(false);
  }
});

function createCard(
  { tag, variant }: ElementCase & Pick<VariantCase, 'variant'>,
  overrides: Readonly<Record<string, string>> = {},
): InteractiveCard {
  const card = document.createElement(tag);
  card.variant = variant;

  if (tag === 'mx-link-card') {
    card.setAttribute('href', '#interactive-card');
  }

  for (const [property, value] of Object.entries(overrides)) {
    card.style.setProperty(property, value);
  }

  const content = document.createElement('div');
  content.style.blockSize = '40px';
  card.append(content);
  document.body.append(card);
  return card;
}

/** A static card of the same variant and overrides, for the parity rows. */
function createStaticCard(
  { variant }: Pick<VariantCase, 'variant'>,
  overrides: Readonly<Record<string, string>> = {},
): Card {
  const card = document.createElement('mx-card');
  card.variant = variant;

  for (const [property, value] of Object.entries(overrides)) {
    card.style.setProperty(property, value);
  }

  const content = document.createElement('div');
  content.style.blockSize = '40px';
  card.append(content);
  document.body.append(card);
  return card;
}

function getNative(card: InteractiveCard): HTMLElement {
  return card.shadowRoot!.querySelector<HTMLElement>('.host')!;
}

function getOutline(card: InteractiveCard): HTMLElement {
  return card.shadowRoot!.querySelector<HTMLElement>('.outline')!;
}

function getRipple(card: InteractiveCard): HTMLElement {
  return card.shadowRoot!.querySelector<HTMLElement>('.ripple')!;
}

/** Resolves tokens of a card set by their names in the set. */
async function resolveSet(
  set: string,
  ...tokens: readonly string[]
): Promise<Readonly<Record<string, string | number>>> {
  const { values } = await commands.resolveMaterialTokens({
    tokens: tokens.map((token) => `${set}.${token}`),
  });

  return Object.fromEntries(
    tokens.map((token) => [token, values[`${set}.${token}`]!]),
  );
}

function corners(element: Element): readonly string[] {
  const style = getComputedStyle(element);

  return [
    style.borderTopLeftRadius,
    style.borderTopRightRadius,
    style.borderBottomRightRadius,
    style.borderBottomLeftRadius,
  ];
}

/** The distance from each of the box's edges to its content's edge. */
function contentInset(
  box: Element,
  content: Element,
): Readonly<Record<string, number>> {
  const outer = box.getBoundingClientRect();
  const inner = content.getBoundingClientRect();

  return {
    top: inner.top - outer.top,
    right: outer.right - inner.right,
    bottom: outer.bottom - inner.bottom,
    left: inner.left - outer.left,
  };
}

function insetOf(value: number): Readonly<Record<string, number>> {
  return { top: value, right: value, bottom: value, left: value };
}

/** The shadows that the box draws, in `mx-card`'s order: umbra, penumbra, ambient. */
function shadowsOf(box: HTMLElement): string {
  return [
    getComputedStyle(box, '::before').boxShadow,
    getComputedStyle(box).boxShadow,
    getComputedStyle(box, '::after').boxShadow,
  ].join(', ');
}

/** The border that the outline element draws. */
function outlineBorderOf(card: InteractiveCard): Readonly<{
  color: string;
  style: string;
  width: string;
}> {
  const style = getComputedStyle(getOutline(card));

  return {
    color: style.borderTopColor,
    style: style.borderTopStyle,
    width: style.borderTopWidth,
  };
}

/** The elevation level that the card draws. */
function levelOf(card: InteractiveCard): number {
  return Number(getComputedStyle(card).getPropertyValue('--_level'));
}

function addPageRule(css: string): void {
  const style = document.createElement('style');
  style.textContent = css;
  document.head.append(style);
  onTestFinished(() => style.remove());
}

/** Focuses the card from the keyboard. */
async function focusByKeyboard(card: InteractiveCard): Promise<void> {
  const before = document.createElement('button');
  card.before(before);
  before.focus();
  await userEvent.keyboard(TAB);
  expect(getNative(card).matches(':focus-visible')).toBe(true);
}

/** Holds a pointer press at the card's centre until the row ends. */
async function press(card: InteractiveCard): Promise<void> {
  const { left, top, width, height } = getNative(card).getBoundingClientRect();
  card.addEventListener('click', (event) => event.preventDefault());
  await commands.pointerPress(left + width / 2, top + height / 2);
  onTestFinished(async () => {
    await commands.pointerRelease();
  });
}

describe.each(CASES)('$tag $name box (IC-2)', (testCase) => {
  it("should draw mx-card's container colour", () => {
    const card = createCard(testCase);
    const reference = createStaticCard(testCase);

    expect(getComputedStyle(getNative(card)).backgroundColor).toBe(
      getComputedStyle(reference).backgroundColor,
    );
  });

  it("should draw mx-card's four corners", () => {
    const card = createCard(testCase);

    expect(corners(getNative(card))).toEqual(
      corners(createStaticCard(testCase)),
    );
  });

  it("should inset the content as mx-card does, in each axis, from the container's edge", () => {
    const card = createCard(testCase);

    expect(contentInset(getNative(card), card.firstElementChild!)).toEqual(
      insetOf(PADDING),
    );
  });

  it("should draw mx-card's shadow", () => {
    const card = createCard(testCase);

    expect(shadowsOf(getNative(card))).toBe(
      getComputedStyle(createStaticCard(testCase)).boxShadow,
    );
  });

  it("should be a block box, as mx-card's host is", () => {
    expect(getComputedStyle(createCard(testCase)).display).toBe(
      getComputedStyle(createStaticCard(testCase)).display,
    );
  });
});

type Container = Readonly<{
  name: string;
  style: string;
  /** A neighbour before the card, if the container has one. */
  neighbour?: string;
}>;

/** IC-2's seven containers. */
const CONTAINERS: readonly Container[] = [
  { name: 'a block', style: 'inline-size: 400px;' },
  {
    name: 'a flex row',
    style: 'display: flex; inline-size: 600px;',
    neighbour: 'inline-size: 100px;',
  },
  {
    name: 'a centred flex column',
    style:
      'display: flex; flex-direction: column; align-items: center; inline-size: 400px;',
  },
  { name: 'a grid', style: 'display: grid; inline-size: 400px;' },
  { name: 'an inline block', style: 'display: inline-block;' },
  {
    name: 'a stretched flex row',
    style: 'display: flex; inline-size: 600px; block-size: 300px;',
  },
  {
    name: 'a grid row with a taller neighbour',
    style: 'display: grid; grid-template-columns: 200px 200px;',
    neighbour: 'block-size: 108px;',
  },
];

const CARD_TAGS = ['mx-card', 'mx-link-card', 'mx-button-card'] as const;

/** Each card in a container of its own, with the same content, side by side. */
function placeEachCard(
  { style, neighbour }: Container,
  lines: readonly string[] = ['Short'],
): ReadonlyArray<Card | InteractiveCard> {
  return CARD_TAGS.map((tag) => {
    const container = document.createElement('div');
    container.style.cssText = style;

    if (neighbour !== undefined) {
      const element = document.createElement('div');
      element.style.cssText = neighbour;
      container.append(element);
    }

    const card = document.createElement(tag);

    if (tag === 'mx-link-card') {
      card.setAttribute('href', '#interactive-card');
    }

    for (const line of lines) {
      const label = document.createElement('div');
      label.textContent = line;
      card.append(label);
    }

    container.append(card);
    document.body.append(container);
    return card;
  });
}

function sizeOf(element: Element): readonly number[] {
  const { width, height } = element.getBoundingClientRect();
  return [width, height];
}

describe('the card size (IC-2)', () => {
  it.each(CONTAINERS)(
    "should give each card's host and native element mx-card's size in $name",
    (container) => {
      const [reference, ...cards] = placeEachCard(container);
      const expected = sizeOf(reference!);

      expect(
        cards.map((card) => ({
          tag: card.localName,
          host: sizeOf(card),
          native: sizeOf(getNative(card as InteractiveCard)),
        })),
      ).toEqual(
        cards.map((card) => ({
          tag: card.localName,
          host: expected,
          native: expected,
        })),
      );
    },
  );

  it("should lay out the content from the native element's block-start padding edge in a stretched card", () => {
    const cards = placeEachCard(CONTAINERS.at(-1)!, ['First', 'Second']);

    // Each line's offset from the top of the box that draws the card.
    const offsets = cards.map((card) => {
      const box =
        card.localName === 'mx-card'
          ? card
          : getNative(card as InteractiveCard);
      const { top } = box.getBoundingClientRect();

      return [...card.children].map(
        (line) => line.getBoundingClientRect().top - top,
      );
    });
    const [reference] = offsets;

    // mx-card's first line is at its padding, and each card's lines are mx-card's.
    expect(offsets).toEqual([[PADDING, reference![1]], reference, reference]);
  });
});

describe.each(ELEMENTS)('$tag outline (IC-2, IC-4)', (element) => {
  it("should draw mx-card's outline colour and width on the outlined card", () => {
    const card = createCard({ ...element, variant: 'outlined' });
    const reference = getComputedStyle(createStaticCard(OUTLINED));

    expect(outlineBorderOf(card)).toEqual({
      color: reference.outlineColor,
      style: 'solid',
      width: reference.outlineWidth,
    });
  });

  it.each([FILLED, ELEVATED])(
    'should draw no outline on the $name card',
    ({ variant }) => {
      expect(outlineBorderOf(createCard({ ...element, variant })).style).toBe(
        'none',
      );
    },
  );

  it('should take no layout space: the inset is the same in the three variants', () => {
    const insets = VARIANTS.map(({ variant }) => {
      const card = createCard({ ...element, variant });

      return contentInset(getNative(card), card.firstElementChild!);
    });

    expect(insets).toEqual(VARIANTS.map(() => insetOf(PADDING)));
  });

  it('should follow a shape of four values', () => {
    const card = createCard(
      { ...element, variant: 'outlined' },
      { '--md-card-container-shape': '1px 2px 3px 4px' },
    );

    expect(corners(getOutline(card))).toEqual(['1px', '2px', '3px', '4px']);
  });

  it('should be drawn over a direct child at the edge', async () => {
    const card = createCard(
      { ...element, variant: 'outlined' },
      {
        '--md-card-padding-inline': '0',
        '--md-card-padding-block': '0',
        '--md-card-container-shape': '0px',
        '--md-card-outline-color': 'rgb(0, 0, 255)',
      },
    );
    (card.firstElementChild as HTMLElement).style.background = 'rgb(255, 0, 0)';
    const frame = document.createElement('div');
    frame.style.cssText = 'display: inline-block; inline-size: 120px;';
    frame.append(card);
    document.body.append(frame);

    const { data, width, height } = await capture(frame);
    // The first row's middle pixel, which lies under the outline's top edge.
    const index = (Math.floor(width / 2) + 0 * width) * 4;
    // And the middle of the box, which only the child paints.
    const centre = (Math.floor(width / 2) + Math.floor(height / 2) * width) * 4;

    expect([
      [...data.slice(index, index + 3)],
      [...data.slice(centre, centre + 3)],
    ]).toEqual([
      [0, 0, 255],
      [255, 0, 0],
    ]);
  });

  it('should not be the CSS outline, so both draw while the card is focused from the keyboard', async () => {
    const card = createCard({ ...element, variant: 'outlined' });

    await focusByKeyboard(card);

    expect([
      getComputedStyle(getNative(card)).outlineStyle,
      outlineBorderOf(card).style,
    ]).toEqual(['solid', 'solid']);
  });

  // Playwright emulates forced colors in Chromium and Firefox, not WebKit.
  describe.skipIf(
    server.browser === 'webkit' || server.provider !== 'playwright',
  )('forced colors', () => {
    it('should draw the outline and the focus indicator', async () => {
      await commands.emulateForcedColors(true);
      const card = createCard({ ...element, variant: 'outlined' });

      await focusByKeyboard(card);

      expect([
        outlineBorderOf(card).style,
        getComputedStyle(getNative(card)).outlineStyle,
        getComputedStyle(getRipple(card)).display,
      ]).toEqual(['solid', 'solid', 'none']);
    });
  });
});

describe.each(CASES)('$tag $name states (IC-3)', (testCase) => {
  it("should draw the hovered group's state layer and elevation on hover", async () => {
    const values = await resolveSet(
      testCase.set,
      'hover.state-layer.color',
      'hover.state-layer.opacity',
      'hover.container.elevation',
    );
    const card = createCard(testCase);

    await userEvent.hover(getNative(card));
    await settleAnimations(card);

    expect({
      layer: paintedColor(getRipple(card), 'background-color', '::before'),
      level: levelOf(card),
    }).toEqual({
      layer: expectedColor(
        values['hover.state-layer.color']!,
        values['hover.state-layer.opacity'],
      ),
      level: Number(values['hover.container.elevation']),
    });
  });

  it("should draw the focused group's indicator and state layer on a focus from the keyboard", async () => {
    const values = await resolveSet(
      testCase.set,
      'focus.indicator.color',
      'focus.indicator.thickness',
      'focus.indicator.outline.offset',
      'focus.state-layer.color',
      'focus.state-layer.opacity',
      'focus.container.elevation',
    );
    const card = createCard(testCase);

    await focusByKeyboard(card);
    await settleAnimations(card);
    const style = getComputedStyle(getNative(card));

    expect({
      color: style.outlineColor,
      style: style.outlineStyle,
      width: pixels(style.outlineWidth),
      offset: pixels(style.outlineOffset),
      layer: paintedColor(getRipple(card), 'background-color', '::before'),
      level: levelOf(card),
    }).toEqual({
      color: resolveComputed(
        'outline-color',
        String(values['focus.indicator.color']),
      ),
      style: 'solid',
      width: pixels(values['focus.indicator.thickness']!),
      offset: pixels(values['focus.indicator.outline.offset']!),
      layer: expectedColor(
        values['focus.state-layer.color']!,
        values['focus.state-layer.opacity'],
      ),
      level: Number(values['focus.container.elevation']),
    });
  });

  it('should draw no focus indicator on a focus from a pointer press', async () => {
    const card = createCard(testCase);
    card.addEventListener('click', (event) => event.preventDefault());

    const isFocused = await pressFocuses(
      getNative(card).localName === 'a'
        ? '<a href="#x">L</a>'
        : '<button>B</button>',
    );
    await userEvent.click(getNative(card));

    expect({
      focused: card.shadowRoot!.activeElement === getNative(card),
      outline: getComputedStyle(getNative(card)).outlineStyle,
    }).toEqual({
      focused: isFocused,
      outline: 'none',
    });
  });

  it("should draw the pressed group's ripple and elevation while pressed", async () => {
    const values = await resolveSet(
      testCase.set,
      'pressed.state-layer.color',
      'pressed.state-layer.opacity',
      'pressed.container.elevation',
    );
    const card = createCard(testCase);

    await press(card);
    await settleAnimations(card);

    expect({
      ripple: paintedColor(getRipple(card), 'background-color', '::after'),
      level: levelOf(card),
    }).toEqual({
      ripple: expectedColor(
        values['pressed.state-layer.color']!,
        values['pressed.state-layer.opacity'],
      ),
      level: Number(values['pressed.container.elevation']),
    });
  });
});

describe.each(ELEMENTS)(
  '$tag outlined card outline colour (IC-3)',
  (element) => {
    const create = (overrides?: Readonly<Record<string, string>>) =>
      createCard({ ...element, variant: 'outlined' }, overrides);

    it("should be the focused group's on a focus from the keyboard", async () => {
      const values = await resolveSet(OUTLINED.set, 'focus.outline.color');
      const card = create();

      await focusByKeyboard(card);

      expect(outlineBorderOf(card).color).toBe(
        resolveComputed('color', String(values['focus.outline.color'])),
      );
    });

    it.each([
      ['hover', 'hovered'],
      ['pressed', 'pressed'],
    ])("should be the %s group's", async (group) => {
      const values = await resolveSet(OUTLINED.set, `${group}.outline.color`);
      const card = create();

      await (group === 'hover'
        ? userEvent.hover(getNative(card))
        : press(card));

      expect(outlineBorderOf(card).color).toBe(
        resolveComputed('color', String(values[`${group}.outline.color`])),
      );
    });

    it('should take --md-card-outline-color on a focus from the keyboard', async () => {
      const card = create({ '--md-card-outline-color': 'rgb(1, 2, 3)' });

      await focusByKeyboard(card);

      expect(outlineBorderOf(card).color).toBe('rgb(1, 2, 3)');
    });

    it('should take --md-card-outline-color on hover', async () => {
      const card = create({ '--md-card-outline-color': 'rgb(1, 2, 3)' });

      await userEvent.hover(getNative(card));

      expect(outlineBorderOf(card).color).toBe('rgb(1, 2, 3)');
    });
  },
);

/*
 * The public properties aren't tproc tokens, so the oracle is the value that
 * the row sets.
 */
describe.each(ELEMENTS)('$tag public CSS overrides', (element) => {
  it.each(VARIANTS)(
    'should apply --md-card-container-color to the $name container',
    ({ variant }) => {
      const card = createCard(
        { ...element, variant },
        { '--md-card-container-color': 'rgb(1, 2, 3)' },
      );

      expect(getComputedStyle(getNative(card)).backgroundColor).toBe(
        'rgb(1, 2, 3)',
      );
    },
  );

  it('should apply --md-card-container-shape to the container', () => {
    const card = createCard(
      { ...element, variant: 'outlined' },
      { '--md-card-container-shape': '20px' },
    );

    expect(corners(getNative(card))).toEqual(
      Array.from({ length: 4 }, () => '20px'),
    );
  });

  it('should apply --md-card-outline-color to the outline', () => {
    const card = createCard(
      { ...element, variant: 'outlined' },
      { '--md-card-outline-color': 'rgb(1, 2, 3)' },
    );

    expect(outlineBorderOf(card).color).toBe('rgb(1, 2, 3)');
  });

  it('should apply --md-card-padding-inline to the inline inset alone', () => {
    const card = createCard(
      { ...element, variant: null },
      { '--md-card-padding-inline': '0' },
    );

    expect(contentInset(getNative(card), card.firstElementChild!)).toEqual({
      top: PADDING,
      right: 0,
      bottom: PADDING,
      left: 0,
    });
  });

  it('should apply --md-card-padding-block to the block inset alone', () => {
    const card = createCard(
      { ...element, variant: null },
      { '--md-card-padding-block': '0' },
    );

    expect(contentInset(getNative(card), card.firstElementChild!)).toEqual({
      top: 0,
      right: PADDING,
      bottom: 0,
      left: PADDING,
    });
  });

  it("should be placed in a page's grid by the element's grid-column, as mx-card is", () => {
    addPageRule(`${element.tag} { grid-column: 2; }`);
    const grid = document.createElement('div');
    grid.style.cssText = 'display: grid; grid-template-columns: 100px 200px;';
    document.body.append(grid);
    const card = createCard({ ...element, variant: null });
    grid.append(card);

    const { left, width } = getNative(card).getBoundingClientRect();

    expect([left - grid.getBoundingClientRect().left, width]).toEqual([
      100, 200,
    ]);
  });
});

describe.each(ELEMENTS)('$tag content (IC-5)', (element) => {
  it("should give a direct child that inherits a corner the card's corner", () => {
    const card = createCard(
      { ...element, variant: null },
      { '--md-card-container-shape': '20px' },
    );
    const content = card.firstElementChild as HTMLElement;

    content.style.borderStartStartRadius = 'inherit';

    expect(corners(content)).toEqual(['20px', '0px', '0px', '0px']);
  });

  it("should reach the card's edges with a horizontal mx-divider", () => {
    const card = createCard({ ...element, variant: null });
    const divider = document.createElement('mx-divider');
    card.append(divider);

    const box = getNative(card).getBoundingClientRect();
    const line = divider.getBoundingClientRect();

    expect([line.left, line.right]).toEqual([box.left, box.right]);
  });

  it("should give the content the page's text colour and font, with no underline", () => {
    const container = document.createElement('div');
    container.style.cssText =
      'color: rgb(1, 2, 3); font: italic 13px/17px serif;';
    document.body.append(container);
    const card = createCard({ ...element, variant: null });
    container.append(card);
    const content = card.firstElementChild!;
    const style = getComputedStyle(content);

    expect({
      color: style.color,
      font: [style.fontStyle, style.fontSize, style.lineHeight],
      underline: getComputedStyle(getNative(card)).textDecorationLine,
    }).toEqual({
      color: 'rgb(1, 2, 3)',
      font: ['italic', '13px', '17px'],
      underline: 'none',
    });
  });

  it('should not give its shadow to a button inside it', () => {
    const card = createCard({ ...element, variant: 'elevated' });
    const button = document.createElement('mx-button');
    button.textContent = 'Button';
    button.inert = true;
    card.append(button);

    expect(Number(getComputedStyle(button).getPropertyValue('--_level'))).toBe(
      0,
    );
  });

  // An unchecked checkbox sets no container colour, so it paints the one it
  // inherits.
  it('should not give its container colour to a checkbox inside it', () => {
    const card = createCard({ ...element, variant: null });
    const checkbox = document.createElement('mx-checkbox');
    checkbox.inert = true;
    card.append(checkbox);

    expect(srgb(getComputedStyle(checkbox, '::after').backgroundColor)).toEqual(
      [0, 0, 0, 0],
    );
  });
});
