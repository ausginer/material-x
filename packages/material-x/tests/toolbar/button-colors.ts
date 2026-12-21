// The colors that a toolbar gives the button family (`repo:RD-199`
// properties 1 and 2): the rows of T6 and T7, which each toolbar's spec runs.
import { describe, expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import {
  expectedColor,
  nextFrame,
  paintedColor,
  settleAnimations,
} from '../browser.ts';
import { TAB } from '../focus-indicator.ts';
import { control, renderToolbar, type ToolbarTag } from './toolbar.fixtures.ts';

type ColorSet = 'standard' | 'vibrant';

const SETS: readonly ColorSet[] = ['standard', 'vibrant'];

const SWITCH = (attributes: string, name = 'S') =>
  `<mx-switch-icon-button aria-label="${name}" ${attributes}><mx-icon>star</mx-icon></mx-switch-icon-button>`;
const ICON = (attributes = '', name = 'I') =>
  `<mx-icon-button aria-label="${name}" ${attributes}><mx-icon>star</mx-icon></mx-icon-button>`;

async function resolve(
  contract: string,
  tokens: readonly string[],
  state = 'default',
): Promise<Readonly<Record<string, string | number>>> {
  const { values } = await commands.resolveTokenContract({
    contract,
    state,
    tokens,
  });
  return values;
}

function iconOf(button: Element): Element {
  return button.querySelector('mx-icon')!;
}

/** The toolbar's color set's contract, for `tag`'s package. */
function setContract(tag: ToolbarTag, set: ColorSet): string {
  return `toolbar.${tag === 'mx-docked-toolbar' ? 'docked' : 'floating'}.color.${set}`;
}

function colorAttribute(set: ColorSet): string {
  return set === 'vibrant' ? 'color="vibrant"' : '';
}

/** Renders `content` in a toolbar of `set`, or alone when `set` is null. */
async function render(
  tag: ToolbarTag,
  set: ColorSet | null,
  content: string,
): Promise<HTMLElement> {
  if (set) {
    return await renderToolbar(tag, content, colorAttribute(set));
  }

  const frame = document.createElement('div');
  frame.innerHTML = content;
  document.body.append(frame);
  await nextFrame();
  return frame;
}

/** Container and icon colors of `button`, as painted. */
function colors(button: Element): ReadonlyArray<readonly number[]> {
  return [
    paintedColor(control(button), 'background-color'),
    paintedColor(iconOf(button), 'color'),
  ];
}

export function describeButtonColors(tag: ToolbarTag): void {
  describe.each(SETS)('%s buttons', (set) => {
    const contract = setContract(tag, set);

    it("should draw an icon button with no color in the set's button container and icon colors", async () => {
      const values = await resolve(contract, [
        'toolbar.button.container.color',
        'toolbar.icon.color',
      ]);
      const toolbar = await render(tag, set, ICON());

      expect(colors(toolbar.querySelector('mx-icon-button')!)).toEqual([
        expectedColor(values['toolbar.button.container.color']!),
        expectedColor(values['toolbar.icon.color']!),
      ]);
    });

    it("should draw an mx-button with no color's label in the set's label color", async () => {
      const values = await resolve(contract, ['toolbar.label-text.color']);
      const toolbar = await render(tag, set, '<mx-button>Save</mx-button>');

      expect(
        paintedColor(control(toolbar.querySelector('mx-button')!), 'color'),
      ).toEqual(expectedColor(values['toolbar.label-text.color']!));
    });

    it("should draw a checked switch icon button in the set's selected colors", async () => {
      const values = await resolve(contract, [
        'toolbar.selected.button.container.color',
        'toolbar.selected.icon.color',
      ]);
      const toolbar = await render(tag, set, SWITCH('checked'));

      expect(colors(toolbar.querySelector('mx-switch-icon-button')!)).toEqual([
        expectedColor(values['toolbar.selected.button.container.color']!),
        expectedColor(values['toolbar.selected.icon.color']!),
      ]);
    });

    it("should draw a disabled icon button's icon in the set's disabled color, with no container", async () => {
      const values = await resolve(contract, [
        'toolbar.disabled.icon.color',
        'toolbar.disabled.icon.opacity',
      ]);
      const toolbar = await render(tag, set, ICON('disabled'));
      const [container, icon] = colors(
        toolbar.querySelector('mx-icon-button')!,
      );

      expect([container![3], icon]).toEqual([
        0,
        expectedColor(
          values['toolbar.disabled.icon.color']!,
          values['toolbar.disabled.icon.opacity'],
        ),
      ]);
    });

    it("should draw an icon button with color=filled in the filled icon button's colors", async () => {
      const values = await resolve('icon-button.color.filled', [
        'container.color',
        'icon.color',
      ]);
      const toolbar = await render(tag, set, ICON('color="filled"'));

      expect(colors(toolbar.querySelector('mx-icon-button')!)).toEqual([
        expectedColor(values['container.color']!),
        expectedColor(values['icon.color']!),
      ]);
    });

    it("should draw the members of a tonal button group in the tonal icon button's colors", async () => {
      const values = await resolve('icon-button.color.tonal', [
        'container.color',
        'icon.color',
      ]);
      const toolbar = await render(
        tag,
        set,
        `<mx-button-group color="tonal">${ICON()}${ICON('', 'J')}</mx-button-group>`,
      );

      expect(colors(toolbar.querySelector('mx-icon-button')!)).toEqual([
        expectedColor(values['container.color']!),
        expectedColor(values['icon.color']!),
      ]);
    });

    it("should draw the members of a connected group with no color in the set's colors, checked and unchecked", async () => {
      const values = await resolve(contract, [
        'toolbar.button.container.color',
        'toolbar.icon.color',
        'toolbar.selected.button.container.color',
        'toolbar.selected.icon.color',
      ]);
      const toolbar = await render(
        tag,
        set,
        `<mx-connected-button-group value="a">${SWITCH('value="a"', 'A')}${SWITCH('value="b"', 'B')}</mx-connected-button-group>`,
      );
      const [checked, unchecked] = toolbar.querySelectorAll(
        'mx-switch-icon-button',
      );

      expect([colors(checked!), colors(unchecked!)]).toEqual([
        [
          expectedColor(values['toolbar.selected.button.container.color']!),
          expectedColor(values['toolbar.selected.icon.color']!),
        ],
        [
          expectedColor(values['toolbar.button.container.color']!),
          expectedColor(values['toolbar.icon.color']!),
        ],
      ]);
    });

    it("should draw a split button's leading button with no color in the set's colors", async () => {
      const values = await resolve(contract, [
        'toolbar.button.container.color',
        'toolbar.label-text.color',
      ]);
      const toolbar = await render(
        tag,
        set,
        '<mx-split-button>Send</mx-split-button>',
      );
      const lead = toolbar
        .querySelector('mx-split-button')!
        .shadowRoot!.querySelector('.lead')!;
      const target = control(lead);

      expect([
        paintedColor(target, 'background-color'),
        paintedColor(target, 'color'),
      ]).toEqual([
        expectedColor(values['toolbar.button.container.color']!),
        expectedColor(values['toolbar.label-text.color']!),
      ]);
    });
  });

  describe('buttons outside a toolbar', () => {
    it("should draw an icon button with no color in the filled icon button's colors", async () => {
      const values = await resolve('icon-button.color.filled', [
        'container.color',
        'icon.color',
      ]);
      const frame = await render(tag, null, ICON());

      expect(colors(frame.querySelector('mx-icon-button')!)).toEqual([
        expectedColor(values['container.color']!),
        expectedColor(values['icon.color']!),
      ]);
    });

    it("should draw a checked switch icon button in the filled switch icon button's selected colors", async () => {
      const values = await resolve(
        'switch-icon-button.color.filled',
        ['container.color', 'icon.color'],
        'selected.default',
      );
      const frame = await render(tag, null, SWITCH('checked'));

      expect(colors(frame.querySelector('mx-switch-icon-button')!)).toEqual([
        expectedColor(values['container.color']!),
        expectedColor(values['icon.color']!),
      ]);
    });
  });
}

type State = 'hovered' | 'focused' | 'pressed';

const STATES: readonly State[] = ['hovered', 'focused', 'pressed'];

/** Brings `button` into `state` with real input. */
async function enter(button: HTMLElement, state: State): Promise<void> {
  const target = control(button);

  if (state === 'hovered') {
    await userEvent.hover(target);
  } else if (state === 'focused') {
    const before = document.createElement('button');
    button.closest('div')!.before(before);
    before.focus();
    await userEvent.keyboard(TAB);
    before.remove();
  } else {
    const { left, top, width, height } = target.getBoundingClientRect();
    await commands.pointerPress(left + width / 2, top + height / 2);
  }

  // The state layers' opacity transitions run after the input, and the rows
  // read the layer once they end.
  await settleAnimations(button);
}

/** The state layer that `state` draws: the hover or focus layer, or the press's. */
function layerOf(button: Element, state: State): readonly number[] {
  const ripple = button.shadowRoot!.querySelector('.ripple')!;
  const pseudo = state === 'pressed' ? '::after' : '::before';
  const { backgroundColor, opacity } = getComputedStyle(ripple, pseudo);
  return expectedColor(backgroundColor, opacity);
}

export function describeButtonStates(tag: ToolbarTag): void {
  describe.each(SETS)('%s button states', (set) => {
    const contract = setContract(tag, set);

    describe.each([
      ['unchecked', '', ''],
      ['checked', 'checked', 'selected.'],
    ] as const)('%s', (_, attributes, selected) => {
      it.each(STATES)(
        "should draw the %s state layer and icon in the set's colors",
        async (state) => {
          // The set gives the state layer's opacities for an unselected
          // button only, and Material draws them selected or not.
          const values = await resolve(contract, [
            `toolbar.${selected}${state}.state-layer.color`,
            `toolbar.${state}.state-layer.opacity`,
            `toolbar.${selected}${state}.icon.color`,
          ]);
          const toolbar = await render(tag, set, SWITCH(attributes));
          const button = toolbar.querySelector('mx-switch-icon-button')!;

          await enter(button, state);
          const observed = [
            layerOf(button, state),
            paintedColor(iconOf(button), 'color'),
          ];

          if (state === 'pressed') {
            await commands.pointerRelease();
          }

          expect(observed).toEqual([
            expectedColor(
              values[`toolbar.${selected}${state}.state-layer.color`]!,
              values[`toolbar.${state}.state-layer.opacity`],
            ),
            expectedColor(values[`toolbar.${selected}${state}.icon.color`]!),
          ]);
        },
      );
    });

    it("should draw a tonal icon button's hovered state layer in the tonal icon button's colors", async () => {
      const values = await resolve(
        'icon-button.color.tonal',
        ['state-layer.color', 'state-layer.opacity'],
        'hovered',
      );
      const toolbar = await render(tag, set, ICON('color="tonal"'));
      const button = toolbar.querySelector('mx-icon-button')!;

      await enter(button, 'hovered');

      expect(layerOf(button, 'hovered')).toEqual(
        expectedColor(
          values['state-layer.color']!,
          values['state-layer.opacity'],
        ),
      );
    });
  });
}
