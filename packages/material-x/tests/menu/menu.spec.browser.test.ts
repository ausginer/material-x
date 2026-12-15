/**
 * The menu's visual contract. Each row compares a part of the drawn menu with
 * the token of `md.comp.menus`, or of the colour style's set, that the package
 * selects, through the package's `effective`. The entry and exit compare with
 * tproc's motion table. The container's block padding compares with a literal,
 * `BLOCK_PADDING`, and a divider's space with `DIVIDER_SPACE`. One row reads
 * no value: a one-line item's icons are centred on its label's centre, which
 * no token gives, so it compares their centres with each other.
 */
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { describe, expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../../src/icon/icon.ts';
import '../../src/menu/menu.ts';
import type MenuItem from '../../src/menu/menu-item.ts';
import type Menu from '../../src/menu/menu.ts';
import {
  expectedColor,
  nextFrame,
  paintedColor,
  pixels,
  resolveComputed,
  srgb,
} from '../browser.ts';

type ColorStyle = Readonly<{
  name: 'standard' | 'vibrant';
  contract: string;
}>;

const COLOR_STYLES: readonly ColorStyle[] = [
  { name: 'standard', contract: 'menu.standard' },
  { name: 'vibrant', contract: 'menu.vibrant' },
];

type Values = Readonly<Record<string, string | number>>;

async function resolveTokens(
  contract: string,
  tokens: readonly string[],
): Promise<Values> {
  const { values } = await commands.resolveTokenContract({
    contract,
    state: 'default',
    tokens,
  });

  return values;
}

type Fixture = Readonly<{
  menu: Menu;
  items: readonly MenuItem[];
}>;

/**
 * An open menu of four items: the first with a leading and a trailing icon,
 * the second with supporting text and trailing text, the third plain, and the
 * fourth disabled with every part. No item has focus.
 */
async function createMenu(
  style: ColorStyle['name'] = 'standard',
): Promise<Fixture> {
  const menu = document.createElement('mx-menu');
  menu.innerHTML = `
    <mx-menu-item><mx-icon slot="lead">content_cut</mx-icon>Cut<mx-icon slot="trail">check</mx-icon></mx-menu-item>
    <mx-menu-item>Copy<span slot="support">To the clipboard</span><span slot="trail">⌘C</span></mx-menu-item>
    <mx-menu-item>Paste</mx-menu-item>
    <mx-menu-item disabled><mx-icon slot="lead">delete</mx-icon>Delete<span slot="support">Gone</span><span slot="trail">⌫</span></mx-menu-item>`;

  if (style === 'vibrant') {
    menu.setAttribute('color', 'vibrant');
  }

  document.body.append(menu);

  const toggled = new Promise((resolve) => {
    menu.addEventListener('toggle', resolve, { once: true });
  });

  menu.showPopover();
  await toggled;

  // In WebKit, when a rendering update ran between `showPopover()` and here,
  // finishing the entry starts transitions of `scale` and `opacity` from the
  // entry's values at the next style change, which `getAnimations()` makes.
  // The loop finishes those as well, so each row reads the menu at its full
  // scale (#754).
  for (
    let animations = menu.getAnimations();
    animations.length > 0;
    animations = menu.getAnimations()
  ) {
    for (const animation of animations) {
      animation.finish();
    }
  }

  // Opening focuses the first item. The rows give each item its state.
  (document.activeElement as HTMLElement | null)?.blur();
  await nextFrame();

  return { menu, items: [...menu.querySelectorAll('mx-menu-item')] };
}

function slotted(item: MenuItem, slot: string): HTMLElement {
  return item.querySelector<HTMLElement>(`[slot=${slot}]`)!;
}

function part(item: MenuItem, selector: string): HTMLElement {
  return item.shadowRoot!.querySelector<HTMLElement>(selector)!;
}

function radii(element: Element): readonly string[] {
  const style = getComputedStyle(element);

  return [
    style.borderStartStartRadius,
    style.borderStartEndRadius,
    style.borderEndEndRadius,
    style.borderEndStartRadius,
  ];
}

type Typeface = Readonly<{
  family: string;
  size: string;
  weight: string;
  lineHeight: string;
  letterSpacing: string;
}>;

function observedTypeface(element: Element): Typeface {
  const style = getComputedStyle(element);

  return {
    family: style.fontFamily,
    size: style.fontSize,
    weight: style.fontWeight,
    lineHeight: style.lineHeight,
    letterSpacing: style.letterSpacing,
  };
}

async function expectedTypeface(prefix: string): Promise<Typeface> {
  const names = ['font', 'size', 'weight', 'line-height', 'tracking'].map(
    (name) => `${prefix}.${name}`,
  );
  const values = await resolveTokens('menu.common', names);
  const [font, size, weight, lineHeight, tracking] = names.map((name) =>
    String(values[name]!),
  );

  return {
    family: resolveComputed('font-family', font!),
    size: size!,
    weight: resolveComputed('font-weight', weight!),
    lineHeight: lineHeight!,
    letterSpacing: resolveComputed('letter-spacing', tracking!),
  };
}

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
 * The space between a divider's line and the item above it, and between it
 * and the item below, and between the line and each inline edge of the
 * container, in px.
 *
 * source: `repo:RD-91` property 10 and its Q2's answer, which name
 *   `MenuDefaults.HorizontalDividerPadding` in androidx's `MenuDefaults.kt` at
 *   `f0a98e9b06ae`: 12dp horizontal and 2dp vertical.
 * reviewed: 2026-12-02
 * reason: no token of `md.comp.menus` gives a divider's space.
 */
const DIVIDER_SPACE = { block: 2, inline: 12 } as const;

describe('mx-menu container contract', () => {
  it('should round the container by its shape', async () => {
    const values = await resolveTokens('menu.common', ['menu.container.shape']);
    const { menu } = await createMenu();

    expect(radii(menu)).toEqual(Array(4).fill(values['menu.container.shape']));
  });

  // The elevation's layers are offset by a multiple of its level, in px: the
  // penumbra by 0.75, as `core/styles/elevation/tokens.ts` draws them.
  it('should cast the shadow of its elevation level', async () => {
    const values = await resolveTokens('menu.common', [
      'menu.container.elevation',
    ]);
    const { menu } = await createMenu();
    const offsets = [
      ...getComputedStyle(menu).boxShadow.matchAll(/\) 0px ([\d.]+)px/gu),
    ].map(([, y]) => Number(y));

    expect(offsets[1]).toBe(Number(values['menu.container.elevation']) * 0.75);
  });

  it('should cast the shadow in its shadow colour', async () => {
    const values = await resolveTokens('menu.standard', [
      'menu.container.shadow-color',
    ]);
    const { menu } = await createMenu();
    const [color] = /^(?:rgba?|color)\([^)]*\)/u.exec(
      getComputedStyle(menu).boxShadow,
    )!;

    expect(srgb(color).slice(0, 3)).toEqual(
      expectedColor(values['menu.container.shadow-color']!).slice(0, 3),
    );
  });

  it('should enter on the fast effects and fast spatial curves', async () => {
    const { menu } = await createMenu();
    menu.hidePopover();
    menu.showPopover();
    const style = getComputedStyle(menu);

    expect({
      durations: style.animationDuration,
      easings: style.animationTimingFunction,
    }).toEqual({
      durations: resolveComputed(
        'animation-duration',
        `${motionEffects['expressive.fast-effects.duration']}, ${motionEffects['expressive.fast-spatial.duration']}`,
      ),
      easings: resolveComputed(
        'animation-timing-function',
        `${motionEffects['expressive.fast-effects']}, ${motionEffects['expressive.fast-spatial']}`,
      ),
    });
  });
});

describe('mx-menu item contract', () => {
  it.each([
    { name: 'with no icons', index: 2 },
    { name: 'with icons', index: 0 },
  ])('should render a one-line item $name at its height', async ({ index }) => {
    const values = await resolveTokens('menu.common', ['menu-item.height']);
    const { items } = await createMenu();

    expect(items[index]!.getBoundingClientRect().height).toBe(
      pixels(values['menu-item.height']!),
    );
  });

  it('should centre a one-line item’s label on its icons’ axis', async () => {
    const { items } = await createMenu();
    const item = items[0]!;
    const centre = (element: Element): number => {
      const { top, bottom } = element.getBoundingClientRect();

      return (top + bottom) / 2;
    };
    const label = centre(part(item, '.label'));

    expect([
      centre(slotted(item, 'lead')) - label,
      centre(slotted(item, 'trail')) - label,
    ]).toEqual([0, 0]);
  });

  it('should pad an item by its leading, trailing, top and bottom space', async () => {
    const tokens = [
      'menu-item.leading-space',
      'menu-item.trailing-space',
      'menu-item.top-space',
      'menu-item.bottom-space',
    ];
    const values = await resolveTokens('menu.common', tokens);
    const { items } = await createMenu();
    const style = getComputedStyle(items[2]!);

    expect([
      style.paddingInlineStart,
      style.paddingInlineEnd,
      style.paddingBlockStart,
      style.paddingBlockEnd,
    ]).toEqual(tokens.map((token) => values[token]));
  });

  it('should space an item’s icons from its label by the between space', async () => {
    const values = await resolveTokens('menu.common', [
      'menu-item.between-space',
    ]);
    const { items } = await createMenu();
    const item = items[0]!;
    const label = part(item, '.label').getBoundingClientRect();

    expect([
      label.left - slotted(item, 'lead').getBoundingClientRect().right,
      slotted(item, 'trail').getBoundingClientRect().left - label.right,
    ]).toEqual(Array(2).fill(pixels(values['menu-item.between-space']!)));
  });

  it('should round the first item’s outer corners and its inner ones', async () => {
    const values = await resolveTokens('menu.common', [
      'menu-item.first-child.shape',
      'menu-item.first-child.inner-corner.corner-size',
    ]);
    const { items } = await createMenu();
    const outer = values['menu-item.first-child.shape'];
    const inner = values['menu-item.first-child.inner-corner.corner-size'];

    expect(radii(items[0]!)).toEqual([outer, outer, inner, inner]);
  });

  it('should round a middle item by its shape', async () => {
    const values = await resolveTokens('menu.common', ['menu-item.shape']);
    const { items } = await createMenu();

    expect(radii(items[1]!)).toEqual(Array(4).fill(values['menu-item.shape']));
  });

  it('should round the last item’s outer corners and its inner ones', async () => {
    const values = await resolveTokens('menu.common', [
      'menu-item.last-child.shape',
      'menu-item.last-child.inner-corner.corner-size',
    ]);
    const { items } = await createMenu();
    const outer = values['menu-item.last-child.shape'];
    const inner = values['menu-item.last-child.inner-corner.corner-size'];

    expect(radii(items.at(-1)!)).toEqual([inner, inner, outer, outer]);
  });

  it.each([
    ['leading', 'lead'],
    ['trailing', 'trail'],
  ])('should draw an item’s %s icon at its size', async (name, slot) => {
    const token = `menu-item.${name}-icon.size`;
    const values = await resolveTokens('menu.common', [token]);
    const { items } = await createMenu();

    expect(slotted(items[0]!, slot).getBoundingClientRect().width).toBe(
      pixels(values[token]!),
    );
  });

  it.each([
    ['label', 'label-text', (item: MenuItem) => part(item, '.label')],
    [
      'supporting text',
      'supporting-text',
      (item: MenuItem) => slotted(item, 'support'),
    ],
    [
      'trailing supporting text',
      'trailing-supporting-text',
      (item: MenuItem) => slotted(item, 'trail'),
    ],
  ])('should set an item’s %s in its typeface', async (_, name, element) => {
    const expected = await expectedTypeface(`menu-item.${name}`);
    const { items } = await createMenu();

    expect(observedTypeface(element(items[1]!))).toEqual(expected);
  });

  it('should draw the focus indicator on a focused item', async () => {
    const tokens = [
      'menu-item.focus.indicator.thickness',
      'menu-item.focus.indicator.outline.offset',
      'menu-item.focus.indicator.color',
    ];
    const values = await resolveTokens('menu.common', tokens);
    const { items } = await createMenu();
    items[0]!.focus();
    await userEvent.keyboard('{ArrowDown}');
    const style = getComputedStyle(items[1]!);

    expect({
      width: style.outlineWidth,
      offset: style.outlineOffset,
      color: srgb(style.outlineColor),
    }).toEqual({
      width: values['menu-item.focus.indicator.thickness'],
      offset: values['menu-item.focus.indicator.outline.offset'],
      color: expectedColor(values['menu-item.focus.indicator.color']!),
    });
  });
});

type ColoredPart = Readonly<{
  name: string;
  token: string;
  element: (item: MenuItem) => HTMLElement;
}>;

/** Each coloured part of the second and the first item. */
const PARTS: readonly ColoredPart[] = [
  { name: 'label', token: 'label-text', element: (item) => item },
  {
    name: 'supporting text',
    token: 'supporting-text',
    element: (item) => slotted(item, 'support'),
  },
  {
    name: 'trailing supporting text',
    token: 'trailing-supporting-text',
    element: (item) => slotted(item, 'trail'),
  },
];

const ICONS: readonly ColoredPart[] = [
  {
    name: 'leading icon',
    token: 'leading-icon',
    element: (item) => slotted(item, 'lead'),
  },
  {
    name: 'trailing icon',
    token: 'trailing-icon',
    element: (item) => slotted(item, 'trail'),
  },
];

// Neither colour style's set gives a space, so the standard one stands for
// both.
describe('mx-menu divider contract', () => {
  async function createDividedMenu(): Promise<
    Readonly<{ menu: Menu; above: DOMRect; line: DOMRect; below: DOMRect }>
  > {
    await import('../../src/divider/divider.ts');
    const { menu, items } = await createMenu();
    const divider = document.createElement('mx-divider');
    divider.setAttribute('role', 'separator');
    items[1]!.after(divider);
    await nextFrame();

    return {
      menu,
      above: items[1]!.getBoundingClientRect(),
      line: divider.getBoundingClientRect(),
      below: items[2]!.getBoundingClientRect(),
    };
  }

  it('should space the line from the item above', async () => {
    const { above, line } = await createDividedMenu();

    expect(line.top - above.bottom).toBe(DIVIDER_SPACE.block);
  });

  it('should space the line from the item below', async () => {
    const { line, below } = await createDividedMenu();

    expect(below.top - line.bottom).toBe(DIVIDER_SPACE.block);
  });

  it('should start the line its inline space from the container’s start', async () => {
    const { menu, line } = await createDividedMenu();

    expect(line.left - menu.getBoundingClientRect().left).toBe(
      DIVIDER_SPACE.inline,
    );
  });

  it('should end the line its inline space from the container’s end', async () => {
    const { menu, line } = await createDividedMenu();

    expect(menu.getBoundingClientRect().right - line.right).toBe(
      DIVIDER_SPACE.inline,
    );
  });
});

describe.each(COLOR_STYLES)('mx-menu $name colour contract', (style) => {
  it('should pad the container by its block padding', async () => {
    const { menu } = await createMenu(style.name);
    const computed = getComputedStyle(menu);

    expect([computed.paddingBlockStart, computed.paddingBlockEnd]).toEqual(
      Array(2).fill(BLOCK_PADDING),
    );
  });

  it('should fill the container with its colour', async () => {
    const values = await resolveTokens(style.contract, [
      'menu.container.color',
    ]);
    const { menu } = await createMenu(style.name);

    expect(paintedColor(menu, 'background-color')).toEqual(
      expectedColor(values['menu.container.color']!),
    );
  });

  it.each(PARTS)('should colour an item’s $name', async (colored) => {
    const token = `menu-item.${colored.token}.color`;
    const values = await resolveTokens(style.contract, [token]);
    const { items } = await createMenu(style.name);

    expect(paintedColor(colored.element(items[1]!), 'color')).toEqual(
      expectedColor(values[token]!),
    );
  });

  it.each(ICONS)('should colour an item’s $name', async (colored) => {
    const token = `menu-item.${colored.token}.color`;
    const values = await resolveTokens(style.contract, [token]);
    const { items } = await createMenu(style.name);

    expect(paintedColor(colored.element(items[0]!), 'color')).toEqual(
      expectedColor(values[token]!),
    );
  });

  it.each([...PARTS, ICONS[0]!])(
    'should draw a disabled item’s $name at its colour and opacity',
    async (colored) => {
      const color = `menu-item.disabled.${colored.token}.color`;
      const opacity = `menu-item.disabled.${colored.token}.opacity`;
      const values = await resolveTokens(style.contract, [color, opacity]);
      const { items } = await createMenu(style.name);

      expect(paintedColor(colored.element(items[3]!), 'color')).toEqual(
        expectedColor(values[color]!, values[opacity]),
      );
    },
  );

  it('should draw a hovered item’s state layer', async () => {
    const tokens = [
      'menu-item.hovered.state-layer.color',
      'menu-item.hovered.state-layer.opacity',
    ];
    const values = await resolveTokens(style.contract, tokens);
    const { items } = await createMenu(style.name);
    await userEvent.hover(items[2]!);

    expect(paintedColor(items[2]!, 'background-color', '::before')).toEqual(
      expectedColor(values[tokens[0]!]!, values[tokens[1]!]),
    );
  });

  it('should draw a focused item’s state layer', async () => {
    const tokens = [
      'menu-item.focused.state-layer.color',
      'menu-item.focused.state-layer.opacity',
    ];
    const values = await resolveTokens(style.contract, tokens);
    const { items } = await createMenu(style.name);
    items[2]!.focus();

    expect(paintedColor(items[2]!, 'background-color', '::before')).toEqual(
      expectedColor(values[tokens[0]!]!, values[tokens[1]!]),
    );
  });

  it('should draw a pressed item’s state layer', async () => {
    const tokens = [
      'menu-item.pressed.state-layer.color',
      'menu-item.pressed.state-layer.opacity',
    ];
    const values = await resolveTokens(style.contract, tokens);
    const { items } = await createMenu(style.name);
    const item = items[2]!;
    item.addEventListener('click', (event) => event.preventDefault());
    const { left, top, width, height } = item.getBoundingClientRect();
    await commands.pointerPress(left + width / 2, top + height / 2);

    try {
      expect(paintedColor(item, 'background-color', '::before')).toEqual(
        expectedColor(values[tokens[0]!]!, values[tokens[1]!]),
      );
    } finally {
      await commands.pointerRelease();
    }
  });

  it.each(['hovered', 'focused'] as const)(
    'should colour a %s item’s leading icon',
    async (state) => {
      const token = `menu-item.${state}.leading-icon.color`;
      const values = await resolveTokens(style.contract, [token]);
      const { items } = await createMenu(style.name);
      const item = items[0]!;

      if (state === 'hovered') {
        await userEvent.hover(item);
      } else {
        item.focus();
      }

      expect(paintedColor(slotted(item, 'lead'), 'color')).toEqual(
        expectedColor(values[token]!),
      );
    },
  );
});
