/**
 * `repo:RD-196` properties 3, 5, 10 and 11: `mx-fab-menu`'s visual contract.
 *
 * Each row compares a drawn part with the token of `md.comp.fab-menu`, or of the
 * color's close button set or list item set, that the package selects, through
 * the package's `effective`. The hovered and pressed state layers are values
 * that the package names by hand, so they compare with the sets' own tokens. A
 * full shape is half the part's height, and the motion is of tproc's motion
 * table.
 */
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { afterEach, describe, expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import type { FABColor } from '../../src/fab-menu/fab-menu.ts';
import { centreOf, nextFrame, pixels, resolveComputed } from '../browser.ts';
import { SHIFT_TAB, TAB } from '../focus-indicator.ts';
import { expectedLayers, renderedLayers } from '../support/elevation-layers.ts';
import {
  CORNER,
  markup,
  open,
  render,
  type FABMenuParts,
} from './fab-menu.fixtures.ts';

type Values = Readonly<Record<string, string | number>>;
type State = 'default' | 'hovered' | 'focused' | 'pressed';

async function resolve(
  contract: string,
  tokens: readonly string[],
  state: State = 'default',
): Promise<Values> {
  const { values } = await commands.resolveTokenContract({
    contract,
    state,
    tokens,
  });

  return values;
}

async function resolveMaterial(token: string): Promise<string> {
  const { values } = await commands.resolveMaterialTokens({ tokens: [token] });

  return String(values[token]!);
}

/** An open FAB menu whose items have icons, with focus on its FAB. */
async function renderOpen(attributes = ''): Promise<FABMenuParts> {
  const parts = await render(markup(`${attributes} style="${CORNER}"`));

  for (const item of parts.items) {
    item.insertAdjacentHTML('afterbegin', '<mx-icon slot="icon">add</mx-icon>');
  }

  await open(parts);
  // The press leaves the pointer on the button.
  await commands.pointerMove(0, 0, 1);
  await nextFrame();

  return parts;
}

const iconOf = (item: Element) => item.querySelector('mx-icon')!;

/**
 * Each part, the prefix of its tokens and its set in a color, with the states
 * whose elevation and the states whose layer it draws from that set. The open
 * button draws what `mx-fab` draws, which has no layer on focus and keeps the
 * hovered elevation when it is pressed (#1176).
 */
const PARTS: ReadonlyArray<
  Readonly<{
    part: 'close-button' | 'fab-menu-item';
    contract: string;
    set: (color: FABColor) => string;
    boxOf: (parts: FABMenuParts) => HTMLElement;
    elevations: ReadonlyArray<Exclude<State, 'default'>>;
    layers: ReadonlyArray<'focused'>;
  }>
> = [
  {
    part: 'close-button',
    contract: 'fab-menu.close-button',
    set: (color) => `md.comp.fab-menu.${color}.close-button`,
    boxOf: ({ fab }) => fab,
    elevations: ['hovered', 'focused'],
    layers: [],
  },
  {
    part: 'fab-menu-item',
    contract: 'fab-menu.item',
    set: (color) => `md.comp.fab-menu.${color}-container.list-item`,
    boxOf: ({ buttons }) => buttons[1]!,
    elevations: ['hovered', 'focused', 'pressed'],
    layers: ['focused'],
  },
];

const COLORS: readonly FABColor[] = ['tertiary', 'primary', 'secondary'];

/** Gives the part a state by the user's input. */
const ENTER: Readonly<
  Record<
    Exclude<State, 'default'>,
    (parts: FABMenuParts, box: HTMLElement) => Promise<void>
  >
> = {
  async hovered(_, box) {
    await commands.pointerMove(...centreOf(box), 2);
  },
  async focused({ fab, buttons }, box) {
    if (box === fab) {
      buttons[0]!.focus();
      await userEvent.keyboard(SHIFT_TAB);
    } else {
      await userEvent.keyboard(TAB.repeat(2));
    }
  },
  async pressed(_, box) {
    await commands.pointerPress(...centreOf(box));
  },
};

const rippleOf = (box: HTMLElement) => box.querySelector('.ripple')!;

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
  await userEvent.unhover(document.body).catch(() => {});
  document.body.replaceChildren();
});

describe.each(PARTS)(
  'mx-fab-menu $part contract',
  ({ part, contract, set, boxOf, elevations, layers }) => {
    describe.each(COLORS)('with color="%s"', (color) => {
      const attributes = `color="${color}"`;
      const elevationOf = async (state: State) => {
        // The common set gives the level at rest.
        const level = await resolve(
          state === 'default' ? 'fab-menu' : `${contract}.${color}`,
          [`${part}.container.elevation`],
          state,
        );
        const shadow = await resolve(`${contract}.${color}`, [
          `${part}.container.shadow-color`,
        ]);

        return expectedLayers(
          level[`${part}.container.elevation`]!,
          shadow[`${part}.container.shadow-color`]!,
        );
      };

      it('should render its container and icon colors', async () => {
        const values = await resolve(`${contract}.${color}`, [
          `${part}.container.color`,
          `${part}.icon.color`,
        ]);
        const parts = await renderOpen(attributes);
        const icon =
          part === 'close-button'
            ? getComputedStyle(parts.glyph).fill
            : getComputedStyle(iconOf(parts.items[1]!)).color;

        expect([getComputedStyle(boxOf(parts)).backgroundColor, icon]).toEqual([
          resolveComputed(
            'background-color',
            String(values[`${part}.container.color`]),
          ),
          resolveComputed('color', String(values[`${part}.icon.color`])),
        ]);
      });

      it('should cast the shadow of its elevation level at rest', async () => {
        const box = boxOf(await renderOpen(attributes));
        const expected = await elevationOf('default');

        await expect.poll(() => renderedLayers(box)).toEqual(expected);
      });

      it.each(elevations)(
        'should cast the shadow of its elevation level when %s',
        async (state) => {
          const parts = await renderOpen(attributes);
          const box = boxOf(parts);
          const expected = await elevationOf(state);
          await ENTER[state](parts, box);

          await expect.poll(() => renderedLayers(box)).toEqual(expected);
        },
      );

      it('should draw the hovered state layer in its color and opacity', async () => {
        const expected = [
          resolveComputed(
            'background-color',
            await resolveMaterial(`${set(color)}.hovered.state-layer.color`),
          ),
          await resolveMaterial(`${set(color)}.hovered.state-layer.opacity`),
        ];
        const parts = await renderOpen(attributes);
        const box = boxOf(parts);
        await ENTER.hovered(parts, box);

        await expect
          .poll(() => {
            const layer = getComputedStyle(rippleOf(box), '::before');

            return [layer.backgroundColor, layer.opacity];
          })
          .toEqual(expected);
      });

      it.each(layers)(
        'should draw the %s state layer in its color and opacity',
        async (state) => {
          const values = await resolve(
            `${contract}.${color}`,
            [`${part}.state-layer.color`, `${part}.state-layer.opacity`],
            state,
          );
          const parts = await renderOpen(attributes);
          const box = boxOf(parts);
          await ENTER[state](parts, box);

          await expect
            .poll(() => {
              const layer = getComputedStyle(rippleOf(box), '::before');

              return [layer.backgroundColor, layer.opacity];
            })
            .toEqual([
              resolveComputed(
                'background-color',
                String(values[`${part}.state-layer.color`]),
              ),
              String(values[`${part}.state-layer.opacity`]),
            ]);
        },
      );

      it('should draw the press wave in the pressed state layer color and opacity', async () => {
        const expected = [
          resolveComputed(
            'background-color',
            await resolveMaterial(`${set(color)}.pressed.state-layer.color`),
          ),
          await resolveMaterial(`${set(color)}.pressed.state-layer.opacity`),
        ];
        const parts = await renderOpen(attributes);
        const box = boxOf(parts);
        await ENTER.pressed(parts, box);

        await expect
          .poll(() => {
            const wave = getComputedStyle(rippleOf(box), '::after');

            return [wave.backgroundColor, wave.opacity];
          })
          .toEqual(expected);
      });
    });

    it('should draw the focus indicator of an mx-fab', async () => {
      const readOutline = (element: Element) => {
        const style = getComputedStyle(element);

        return [
          style.outlineStyle,
          style.outlineWidth,
          style.outlineColor,
          style.outlineOffset,
        ];
      };
      const parts = await renderOpen();
      const box = boxOf(parts);
      await ENTER.focused(parts, box);
      const drawn = readOutline(box);
      document.body.innerHTML = '<mx-fab aria-label="Add"></mx-fab>';
      const fab = document.querySelector('mx-fab')!;
      await userEvent.keyboard(TAB);

      expect([fab.matches(':state(focus-visible)'), drawn]).toEqual([
        true,
        readOutline(fab.shadowRoot!.querySelector('.host')!),
      ]);
    });
  },
);

/** The four corner radii of a box. */
function radiiOf(box: Element): readonly number[] {
  const style = getComputedStyle(box);

  return [
    style.borderTopLeftRadius,
    style.borderTopRightRadius,
    style.borderBottomRightRadius,
    style.borderBottomLeftRadius,
  ].map(pixels);
}

describe('mx-fab-menu close button measurements', () => {
  it('should render its container size and its round shape', async () => {
    const values = await resolve('fab-menu', [
      'close-button.container.width',
      'close-button.container.height',
    ]);
    const { fab } = await renderOpen('size="large"');
    const { width, height } = fab.getBoundingClientRect();

    expect([width, height, radiiOf(fab)]).toEqual([
      pixels(values['close-button.container.width']!),
      pixels(values['close-button.container.height']!),
      // A full shape: half the rendered height.
      Array.from({ length: 4 }, () => height / 2),
    ]);
  });

  it('should render its icon at the icon size', async () => {
    const values = await resolve('fab-menu', ['close-button.icon.size']);
    const { glyph } = await renderOpen();
    const { width, height } = glyph.getBoundingClientRect();
    const size = pixels(values['close-button.icon.size']!);

    expect([width, height]).toEqual([size, size]);
  });

  it('should leave its between space below the last item', async () => {
    const values = await resolve('fab-menu', ['close-button.between-space']);
    const { fab, buttons } = await renderOpen('size="large"');

    expect(
      fab.getBoundingClientRect().top -
        buttons.at(-1)!.getBoundingClientRect().bottom,
    ).toBeCloseTo(pixels(values['close-button.between-space']!), 2);
  });
});

describe('mx-fab-menu item measurements', () => {
  it('should render its container height and its round shape', async () => {
    const values = await resolve('fab-menu', [
      'fab-menu-item.container.height',
    ]);
    const { buttons } = await renderOpen();
    const { height } = buttons[0]!.getBoundingClientRect();

    expect([height, radiiOf(buttons[0]!)]).toEqual([
      pixels(values['fab-menu-item.container.height']!),
      Array.from({ length: 4 }, () => height / 2),
    ]);
  });

  it('should render its leading, icon-label and trailing spaces and its icon size', async () => {
    const values = await resolve('fab-menu', [
      'fab-menu-item.leading-space',
      'fab-menu-item.icon.size',
      'fab-menu-item.icon-label-space',
      'fab-menu-item.trailing-space',
    ]);
    const { items, buttons } = await renderOpen();
    const box = buttons[0]!.getBoundingClientRect();
    const icon = iconOf(items[0]!);
    const iconBox = icon.getBoundingClientRect();
    const label = document.createRange();
    label.selectNode(items[0]!.lastChild!);
    const labelBox = label.getBoundingClientRect();

    expect([
      iconBox.left - box.left,
      pixels(getComputedStyle(icon).fontSize),
      labelBox.left - iconBox.right,
      box.right - labelBox.right,
    ]).toEqual(
      Object.values(values).map((value) => expect.closeTo(pixels(value), 1)),
    );
  });

  it('should render its label in its color and typography', async () => {
    const names = ['font-name', 'font-weight', 'font-size', 'line-height'];
    const values = await resolve(
      'fab-menu',
      [...names, 'font-tracking'].map(
        (name) => `fab-menu-item.label-text.${name}`,
      ),
    );
    const value = (name: string) =>
      String(values[`fab-menu-item.label-text.${name}`]);
    const { 'fab-menu-item.label-text.color': color } = await resolve(
      'fab-menu.item.primary',
      ['fab-menu-item.label-text.color'],
    );
    const { menu, buttons } = await renderOpen('color="primary"');
    // The label would inherit these if it didn't read its own tokens.
    menu.style.font = 'italic 900 3px/3px monospace';
    menu.style.letterSpacing = '3px';
    const style = getComputedStyle(buttons[0]!.querySelector('.label')!);

    expect([
      style.color,
      style.fontFamily,
      style.fontWeight,
      style.fontSize,
      style.lineHeight,
      style.letterSpacing,
    ]).toEqual([
      resolveComputed('color', String(color)),
      resolveComputed('font-family', value('font-name')),
      resolveComputed('font-weight', value('font-weight')),
      resolveComputed('font-size', value('font-size')),
      resolveComputed('line-height', value('line-height')),
      resolveComputed('letter-spacing', value('font-tracking')),
    ]);
  });

  it('should leave its between space between items', async () => {
    const values = await resolve('fab-menu', ['fab-menu-item.between-space']);
    const { buttons } = await renderOpen();

    expect(
      buttons[1]!.getBoundingClientRect().top -
        buttons[0]!.getBoundingClientRect().bottom,
    ).toBeCloseTo(pixels(values['fab-menu-item.between-space']!), 2);
  });
});

describe('mx-fab-menu motion contract', () => {
  const SPATIAL = 'expressive.default-spatial';
  const EFFECTS = 'expressive.fast-effects';
  const ICON_EFFECTS = 'expressive.default-effects';

  /** The duration and the easing of each transition of `element`. */
  const readTransitions = (element: Element) => {
    const style = getComputedStyle(element);
    // A comma inside a function doesn't separate two values.
    const split = (value: string) => value.split(/, (?![^(]*\))/u);
    const durations = split(style.transitionDuration);
    const easings = split(style.transitionTimingFunction);

    return Object.fromEntries(
      split(style.transitionProperty).map((property, index) => [
        property,
        [durations[index], easings[index]],
      ]),
    );
  };

  /** What {@link readTransitions} gives for `properties` on a motion. */
  const on = (
    motion: typeof SPATIAL | typeof EFFECTS | typeof ICON_EFFECTS,
    ...properties: readonly string[]
  ) => {
    const spring = [
      resolveComputed(
        'transition-duration',
        motionEffects[`${motion}.duration`],
      ),
      resolveComputed('transition-timing-function', motionEffects[motion]),
    ];

    return Object.fromEntries(properties.map((property) => [property, spring]));
  };

  const MOTION = {
    button: {
      ...on(
        SPATIAL,
        '--_fab-menu-button-width',
        '--_fab-menu-button-height',
        '--_fab-menu-button-corner',
      ),
      ...on(EFFECTS, 'background-color', '--_level'),
    },
    icon: {
      ...on(SPATIAL, 'rotate'),
      ...on(ICON_EFFECTS, 'opacity'),
      ...on(EFFECTS, 'color'),
    },
    glyph: {
      ...on(SPATIAL, 'rotate'),
      ...on(ICON_EFFECTS, 'opacity'),
      ...on(EFFECTS, 'color'),
    },
    item: {
      ...on(SPATIAL, 'scale', 'translate'),
      ...on(EFFECTS, 'opacity', '--_level'),
    },
  };

  const readMotion = ({ fab, icon, glyph, buttons }: FABMenuParts) => ({
    button: readTransitions(fab),
    icon: readTransitions(icon),
    glyph: readTransitions(glyph),
    item: readTransitions(buttons[0]!),
  });

  it('should open on the springs of its motion', async () => {
    expect(readMotion(await renderOpen())).toEqual(MOTION);
  });

  it('should close on the same springs', async () => {
    const parts = await renderOpen();
    parts.fab.click();

    expect(readMotion(parts)).toEqual(MOTION);
  });
});
