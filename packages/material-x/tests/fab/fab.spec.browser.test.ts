import { afterEach, describe, expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import '../../src/fab/fab.ts';
import '../../src/fab/link-fab.ts';
import {
  centreOf,
  nextFrame,
  pixels,
  resolveComputed,
  settleAnimations,
} from '../browser.ts';
import { focusFirst } from '../focus-indicator.ts';
import { expectedLayers, renderedLayers } from '../support/elevation-layers.ts';
import {
  FAB_COLOR_CASES,
  FAB_SIZE_CASES,
  type FABColorCase,
  type FABSizeCase,
} from './fab.spec.fixtures.ts';

type FABOptions = Readonly<{
  tag?: 'mx-fab' | 'mx-link-fab';
  color?: string | null;
  tonal?: boolean;
  size?: string | null;
  extended?: 'open' | 'closed' | null;
}>;

/**
 * An `mx-fab`, or the `tag` given, with a slotted icon one `em` square, so the
 * icon's box is the icon size that the FAB gives it, and with a label when it
 * is extended. It unfolds and changes its level at once, so a row reads the
 * final geometry and the hovered level without waiting on a transition.
 */
async function createFAB({
  tag = 'mx-fab',
  color = null,
  tonal = false,
  size = null,
  extended = null,
}: FABOptions = {}): Promise<HTMLElement> {
  const fab = document.createElement(tag);

  // An anchor without a reference takes no focus.
  if (tag === 'mx-link-fab') {
    fab.setAttribute('href', '#');
  }

  const icon = document.createElement('span');
  icon.slot = 'icon';
  icon.style.cssText =
    'display: inline-block; inline-size: 1em; block-size: 1em;';
  fab.append(icon);

  if (color) {
    fab.setAttribute('color', color);
  }

  if (size) {
    fab.setAttribute('size', size);
  }

  fab.toggleAttribute('tonal', tonal);

  if (extended) {
    fab.setAttribute('extended', extended);
    fab.append('Compose');
  }

  fab.style.setProperty('--md-fab-unfold-duration', '0s');
  document.body.append(fab);
  await nextFrame();
  return fab;
}

/** The FAB's box: the host is `display: contents`. */
function boxOf(fab: HTMLElement): HTMLElement {
  return fab.shadowRoot!.querySelector<HTMLElement>('.host')!;
}

function iconOf(fab: HTMLElement): HTMLElement {
  return fab.querySelector<HTMLElement>('[slot="icon"]')!;
}

function labelOf(fab: HTMLElement): HTMLElement {
  return fab.shadowRoot!.querySelector<HTMLElement>('.label')!;
}

async function contract(
  name: string,
  tokens: readonly string[],
): Promise<Readonly<Record<string, string | number>>> {
  const { values } = await commands.resolveTokenContract({
    contract: name,
    state: 'default',
    tokens: [...tokens],
  });

  return values;
}

/** A Material token's value, for a value that a package names by hand. */
async function materialToken(token: string): Promise<string | number> {
  const { values } = await commands.resolveMaterialTokens({ tokens: [token] });

  return values[token]!;
}

/** The four corners' radii of `box`, as the browser computes them. */
function cornerRadii(box: Element): readonly string[] {
  const style = getComputedStyle(box);

  return [
    style.borderTopLeftRadius,
    style.borderTopRightRadius,
    style.borderBottomRightRadius,
    style.borderBottomLeftRadius,
  ];
}

let hovered: HTMLElement | null = null;

afterEach(async () => {
  // The pointer would stay over the place where the next row's FAB stands.
  if (hovered?.isConnected) {
    await userEvent.unhover(hovered);
  }

  hovered = null;
});

/** Hovers `fab`'s box, and returns the layers that it draws then. */
async function hover(fab: HTMLElement): Promise<HTMLElement> {
  hovered = boxOf(fab);
  await userEvent.hover(hovered);
  await expect.poll(() => fab.matches(':hover')).toBe(true);
  return hovered;
}

/**
 * Presses `fab`'s box with the mouse, reads it while the button is down, and
 * releases the button. `fab` changes its level at once.
 */
async function readPressed<T>(
  fab: HTMLElement,
  read: (box: HTMLElement) => T,
): Promise<T> {
  const box = await hover(fab);
  await commands.pointerPress(...centreOf(box));

  try {
    await expect.poll(() => fab.matches(':active')).toBe(true);
    await nextFrame();
    return read(box);
  } finally {
    await commands.pointerRelease();
  }
}

type StateLayer = Readonly<{ color: string; opacity: number }>;

/** The state layer that `fab` draws, once its transition has ended. */
async function stateLayerOf(fab: HTMLElement): Promise<StateLayer> {
  await nextFrame();
  await settleAnimations(fab);
  const { backgroundColor, opacity } = getComputedStyle(
    fab.shadowRoot!.querySelector('.ripple')!,
    '::before',
  );

  return { color: backgroundColor, opacity: Number(opacity) };
}

/** The state layer that `set` gives a focused FAB. */
async function focusedLayer(set: string): Promise<StateLayer> {
  const [color, opacity] = await Promise.all(
    ['color', 'opacity'].map(
      async (name) => await materialToken(`${set}.focused.state-layer.${name}`),
    ),
  );

  return {
    color: resolveComputed('background-color', String(color)),
    opacity: Number(opacity),
  };
}

/** What `mx-fab` and `mx-link-fab` draw focused and pressed (#1176). */
const STATE_CASES = [
  ...FAB_COLOR_CASES.map((testCase) => ({
    ...testCase,
    tag: 'mx-fab' as const,
  })),
  { ...FAB_COLOR_CASES[0]!, tag: 'mx-link-fab' as const },
].flatMap(({ extendedContract, extendedSet, ...testCase }) => [
  { ...testCase, form: 'regular', extended: null },
  {
    ...testCase,
    form: 'extended',
    extended: 'open' as const,
    contract: extendedContract,
    set: extendedSet,
  },
]);

describe.each(STATE_CASES)(
  '#1176: $form $tag $name state contract',
  ({ set, contract: name, ...options }) => {
    it("should draw its set's focused state layer on keyboard focus", async () => {
      const fab = await createFAB(options);
      await focusFirst(fab);

      expect(await stateLayerOf(fab)).toEqual(await focusedLayer(set));
    });

    it("should draw its set's pressed elevation level under a press of the mouse", async () => {
      const values = await contract(name, ['container.shadow-color']);
      const level = await materialToken(`${set}.pressed.container.elevation`);

      expect(
        await readPressed(await createFAB(options), renderedLayers),
      ).toEqual(expectedLayers(level, values['container.shadow-color']!));
    });
  },
);

describe('#1176: mx-fab focused and pressed', () => {
  const [{ set, contract: name }] = FAB_COLOR_CASES as readonly [FABColorCase];

  it('should draw the focused state layer on keyboard focus with the pointer on it', async () => {
    const fab = await createFAB();
    await focusFirst(fab);
    await hover(fab);

    expect(await stateLayerOf(fab)).toEqual(await focusedLayer(set));
  });

  it('should draw no state layer after a click of the mouse, with the pointer away', async () => {
    const fab = await createFAB();
    await userEvent.click(boxOf(fab));
    await commands.pointerMove(0, 0, 1);

    expect((await stateLayerOf(fab)).opacity).toBe(0);
  });

  it("should draw the pressed elevation level with the page's --md-fab-level", async () => {
    const values = await contract(name, ['container.shadow-color']);
    const fab = await createFAB();
    fab.style.setProperty('--md-fab-level', '2');
    fab.style.setProperty('--md-fab-hover-level', '9');

    expect(await readPressed(fab, renderedLayers)).toEqual(
      expectedLayers(2, values['container.shadow-color']!),
    );
  });

  it('should move the level to the pressed one and back by the unfold duration', async () => {
    const fab = await createFAB();
    await hover(fab);
    await nextFrame();
    fab.style.setProperty('--md-fab-unfold-duration', '60s');

    // Reads the running moves of the level, and brings them to their end.
    const takeMoves = () => {
      // Applies the change of state, which starts the transition.
      renderedLayers(boxOf(fab));

      return fab
        .shadowRoot!.getAnimations()
        .filter((animation) => animation instanceof CSSTransition)
        .filter(({ transitionProperty }) => transitionProperty === '--_level')
        .map((animation) => {
          const { duration } = animation.effect!.getComputedTiming();
          animation.finish();

          return [
            duration,
            Number(getComputedStyle(boxOf(fab)).getPropertyValue('--_level')),
          ];
        });
    };

    const pressed = await readPressed(fab, takeMoves);
    await expect.poll(() => fab.matches(':active')).toBe(false);
    const levels = await Promise.all(
      ['pressed', 'hovered'].map(
        async (state) =>
          await materialToken(`${set}.${state}.container.elevation`),
      ),
    );

    expect([pressed, takeMoves()]).toEqual(
      levels.map((level) => [[60_000, Number(level)]]),
    );
  });

  it('should keep the elevation of a disabled FAB under a press of the mouse', async () => {
    const fab = await createFAB();
    fab.toggleAttribute('disabled', true);
    const before = renderedLayers(await hover(fab));

    expect(await readPressed(fab, renderedLayers)).toEqual(before);
  });
});

describe.each(FAB_COLOR_CASES)(
  'mx-fab $name colour contract',
  (testCase: FABColorCase) => {
    const options = { color: testCase.color, tonal: testCase.tonal };

    it('should render the tokenized container colour', async () => {
      const values = await contract(testCase.contract, ['container.color']);
      const fab = await createFAB(options);

      expect(getComputedStyle(boxOf(fab)).backgroundColor).toBe(
        resolveComputed('background-color', String(values['container.color'])),
      );
    });

    it('should render the tokenized icon colour', async () => {
      const values = await contract(testCase.contract, ['icon.color']);
      const fab = await createFAB(options);

      expect(getComputedStyle(iconOf(fab)).color).toBe(
        resolveComputed('color', String(values['icon.color'])),
      );
    });

    it("should draw its set's hovered elevation level when hovered", async () => {
      const values = await contract(testCase.contract, [
        'container.shadow-color',
      ]);
      const level = await materialToken(
        `${testCase.set}.hovered.container.elevation`,
      );
      const box = await hover(await createFAB(options));

      await expect
        .poll(() => renderedLayers(box))
        .toEqual(expectedLayers(level, values['container.shadow-color']!));
    });

    it('should render the tokenized extended container, label and icon colours', async () => {
      const values = await contract(testCase.extendedContract, [
        'container.color',
        'label-text.color',
        'icon.color',
      ]);
      const fab = await createFAB({ ...options, extended: 'open' });

      expect([
        getComputedStyle(boxOf(fab)).backgroundColor,
        getComputedStyle(labelOf(fab)).color,
        getComputedStyle(iconOf(fab)).color,
      ]).toEqual([
        resolveComputed('background-color', String(values['container.color'])),
        resolveComputed('color', String(values['label-text.color'])),
        resolveComputed('color', String(values['icon.color'])),
      ]);
    });

    it("should draw its extended set's hovered elevation level when hovered", async () => {
      const values = await contract(testCase.extendedContract, [
        'container.shadow-color',
      ]);
      const level = await materialToken(
        `${testCase.extendedSet}.hovered.container.elevation`,
      );
      const box = await hover(
        await createFAB({ ...options, extended: 'open' }),
      );

      await expect
        .poll(() => renderedLayers(box))
        .toEqual(expectedLayers(level, values['container.shadow-color']!));
    });

    // The label's line height is the small size's own; no colour set gives
    // one (#193).
    it("should render the small size's tokenized extended line height", async () => {
      const values = await contract('fab.extended.small', [
        'label-text.line-height',
      ]);
      const fab = await createFAB({ ...options, extended: 'open' });

      expect(getComputedStyle(labelOf(fab)).lineHeight).toBe(
        resolveComputed(
          'line-height',
          String(values['label-text.line-height']),
        ),
      );
    });
  },
);

describe.each(FAB_SIZE_CASES)(
  'mx-fab $name size contract',
  (testCase: FABSizeCase) => {
    it('should render the tokenized container size', async () => {
      const values = await contract(testCase.contract, [
        'container.width',
        'container.height',
      ]);
      const { width, height } = boxOf(
        await createFAB({ size: testCase.attribute }),
      ).getBoundingClientRect();

      expect([width, height]).toEqual([
        pixels(values['container.width']!),
        pixels(values['container.height']!),
      ]);
    });

    it('should render the tokenized container shape', async () => {
      const values = await contract(testCase.contract, ['container.shape']);
      const fab = await createFAB({ size: testCase.attribute });

      expect(cornerRadii(boxOf(fab))).toEqual(
        Array.from({ length: 4 }, () =>
          resolveComputed(
            'border-top-left-radius',
            String(values['container.shape']),
          ),
        ),
      );
    });

    it('should render the tokenized icon size', async () => {
      const values = await contract(testCase.contract, ['icon.size']);
      const icon = iconOf(await createFAB({ size: testCase.attribute }));
      const { width, height } = icon.getBoundingClientRect();

      expect([width, height]).toEqual([
        pixels(values['icon.size']!),
        pixels(values['icon.size']!),
      ]);
    });

    it('should render the tokenized extended container height, shape and icon size', async () => {
      const values = await contract(testCase.extendedContract, [
        'container.height',
        'container.shape',
        'icon.size',
      ]);
      const fab = await createFAB({
        size: testCase.attribute,
        extended: 'open',
      });

      expect([
        boxOf(fab).getBoundingClientRect().height,
        cornerRadii(boxOf(fab)),
        iconOf(fab).getBoundingClientRect().width,
      ]).toEqual([
        pixels(values['container.height']!),
        Array.from({ length: 4 }, () =>
          resolveComputed(
            'border-top-left-radius',
            String(values['container.shape']),
          ),
        ),
        pixels(values['icon.size']!),
      ]);
    });

    it('should render the tokenized extended label typography', async () => {
      const values = await contract(testCase.extendedContract, [
        'label-text.font-name',
        'label-text.font-weight',
        'label-text.font-size',
        'label-text.line-height',
        'label-text.font-tracking',
      ]);
      const fab = await createFAB({
        size: testCase.attribute,
        extended: 'open',
      });
      // The label would inherit these if it didn't read its own tokens.
      fab.style.fontFamily = 'monospace';
      fab.style.fontWeight = '900';
      fab.style.fontSize = '3px';
      fab.style.lineHeight = '3px';
      fab.style.letterSpacing = '3px';
      const style = getComputedStyle(labelOf(fab));

      expect([
        style.fontFamily,
        style.fontWeight,
        style.fontSize,
        style.lineHeight,
        style.letterSpacing,
      ]).toEqual([
        resolveComputed('font-family', String(values['label-text.font-name'])),
        resolveComputed(
          'font-weight',
          String(values['label-text.font-weight']),
        ),
        resolveComputed('font-size', String(values['label-text.font-size'])),
        resolveComputed(
          'line-height',
          String(values['label-text.line-height']),
        ),
        resolveComputed(
          'letter-spacing',
          String(values['label-text.font-tracking']),
        ),
      ]);
    });

    it('should render the tokenized icon-to-label space', async () => {
      const values = await contract(testCase.extendedContract, [
        'icon-label-space',
      ]);
      const fab = await createFAB({
        size: testCase.attribute,
        extended: 'open',
      });

      expect(
        labelOf(fab).getBoundingClientRect().left -
          iconOf(fab).getBoundingClientRect().right,
      ).toBeCloseTo(pixels(values['icon-label-space']!), 3);
    });
  },
);

describe.each(
  (['mx-fab', 'mx-link-fab'] as const).flatMap((tag) =>
    FAB_SIZE_CASES.map((testCase) => ({ tag, ...testCase })),
  ),
)('$tag $name extended box', ({ tag, ...testCase }) => {
  // Material's extended width is the leading space, the icon, the icon-to-label
  // space, the label and the trailing space (#706).
  it("should space the open icon and label by its size's leading and trailing space", async () => {
    const values = await contract(testCase.extendedContract, [
      'leading-space',
      'trailing-space',
      'icon.size',
      'icon-label-space',
    ]);
    const fab = await createFAB({
      tag,
      size: testCase.attribute,
      extended: 'open',
    });
    const box = boxOf(fab).getBoundingClientRect();
    const icon = iconOf(fab).getBoundingClientRect();
    const label = labelOf(fab).getBoundingClientRect();
    const leading = pixels(values['leading-space']!);
    const trailing = pixels(values['trailing-space']!);

    expect([icon.left - box.left, box.right - label.right, box.width]).toEqual([
      expect.closeTo(leading, 3),
      expect.closeTo(trailing, 3),
      expect.closeTo(
        leading +
          pixels(values['icon.size']!) +
          pixels(values['icon-label-space']!) +
          label.width +
          trailing,
        3,
      ),
    ]);
  });

  it("should keep its size's FAB square when closed", async () => {
    const values = await contract(testCase.contract, [
      'container.width',
      'container.height',
    ]);
    const { width, height } = boxOf(
      await createFAB({ tag, size: testCase.attribute, extended: 'closed' }),
    ).getBoundingClientRect();

    expect([width, height]).toEqual([
      pixels(values['container.width']!),
      pixels(values['container.height']!),
    ]);
  });
});
