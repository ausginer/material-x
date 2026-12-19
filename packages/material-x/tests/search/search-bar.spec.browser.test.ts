import { afterEach, describe, expect, it } from 'vitest';
import { commands, userEvent } from 'vitest/browser';
import {
  clickCentre,
  expectedColor,
  nextFrame,
  paintedColor,
  pixels,
  pressFocuses,
  resolveComputed,
} from '../browser.ts';
import { focusFirst } from '../focus-indicator.ts';
import { createBar, part } from './search.fixtures.ts';

/** Values that no token gives, each with where it comes from. */
const LITERALS = {
  maxWidth: {
    value: 720,
    source:
      'https://m3.material.io/components/search/specs, Measurements, Search bar, the Container’s Width row: 360dp to 720dp',
    reviewed: '2026-12-05',
    reason: 'no token gives the search bar’s width',
  },
} as const;

async function resolveBar(
  state: 'default' | 'hovered' | 'pressed',
  tokens: readonly string[],
): Promise<Readonly<Record<string, string | number>>> {
  const { values } = await commands.resolveTokenContract({
    contract: 'search-bar',
    state,
    tokens,
  });
  return values;
}

/** The inline span of a box, from the start of `frame` in its direction. */
function span(
  element: Element,
  frame: Element,
): readonly [start: number, end: number] {
  const box = frame.getBoundingClientRect();
  const rect = element.getBoundingClientRect();
  return getComputedStyle(frame).direction === 'rtl'
    ? [box.right - rect.right, box.right - rect.left]
    : [rect.left - box.left, rect.right - box.left];
}

describe('mx-search-bar box', () => {
  it('should be the container height', async () => {
    const values = await resolveBar('default', ['container.height']);
    const { button } = await createBar();

    expect(button.getBoundingClientRect().height).toBe(
      pixels(values['container.height']!),
    );
  });

  it('should be fully rounded', async () => {
    const { button } = await createBar();

    // The full shape's radius is half the container's block size.
    expect(getComputedStyle(button).borderTopLeftRadius).toBe(
      `${button.getBoundingClientRect().height / 2}px`,
    );
  });

  it('should render the container color', async () => {
    const values = await resolveBar('default', ['container.color']);
    const { button } = await createBar();

    expect(getComputedStyle(button).backgroundColor).toBe(
      resolveComputed('background-color', String(values['container.color'])),
    );
  });

  it('should draw no shadow', async () => {
    const { bar, button } = await createBar();
    const ripple = part(bar, '.ripple');

    expect([
      getComputedStyle(button).boxShadow,
      getComputedStyle(ripple).boxShadow,
    ]).toEqual(['none', 'none']);
  });

  it.each([
    [1000, LITERALS.maxWidth.value],
    [400, 400],
  ])(
    'should be as wide as a %ipx containing block, up to the maximum width',
    async (containerWidth, width) => {
      const { button } = await createBar({ containerWidth });

      expect(button.getBoundingClientRect().width).toBe(width);
    },
  );

  it('should take a width that the page sets on its part', async () => {
    const style = document.createElement('style');
    style.textContent = 'mx-search-bar::part(impl) { inline-size: 300px; }';
    document.body.append(style);
    const { button } = await createBar({ containerWidth: 1000 });

    expect(button.getBoundingClientRect().width).toBe(300);
  });
});

describe.each(['ltr', 'rtl'] as const)('mx-search-bar content, %s', (dir) => {
  it('should size the icon', async () => {
    const values = await resolveBar('default', ['icon.size']);
    const { bar } = await createBar({ dir });
    const icon = bar.querySelector('mx-icon')!.getBoundingClientRect();

    expect([icon.width, icon.height]).toEqual([
      pixels(values['icon.size']!),
      pixels(values['icon.size']!),
    ]);
  });

  it('should place the icon at the leading space', async () => {
    const values = await resolveBar('default', [
      'contained.no-actions.leading-space',
    ]);
    const { bar, button } = await createBar({ dir });

    expect(span(bar.querySelector('mx-icon')!, button)[0]).toBe(
      pixels(values['contained.no-actions.leading-space']!),
    );
  });

  it('should render the icon color', async () => {
    const values = await resolveBar('default', ['leading-icon.color']);
    const { bar } = await createBar({ dir });

    expect(getComputedStyle(bar.querySelector('mx-icon')!).color).toBe(
      resolveComputed('color', String(values['leading-icon.color'])),
    );
  });

  it('should place the text after the icon', async () => {
    const values = await resolveBar('default', [
      'leading-icon.leading-icon-label-space',
    ]);
    const { bar, button } = await createBar({ dir });
    const [, iconEnd] = span(bar.querySelector('mx-icon')!, button);

    expect(span(part(bar, '.label'), button)[0]).toBe(
      iconEnd + pixels(values['leading-icon.leading-icon-label-space']!),
    );
  });

  it('should place the text at the leading space without an icon', async () => {
    const values = await resolveBar('default', [
      'contained.no-actions.leading-space',
    ]);
    const { bar, button } = await createBar({ dir, icon: false });

    expect(span(part(bar, '.label'), button)[0]).toBe(
      pixels(values['contained.no-actions.leading-space']!),
    );
  });

  it('should place the trail at the trailing space', async () => {
    const values = await resolveBar('default', [
      'contained.no-actions.trailing-space',
    ]);
    const { bar, button } = await createBar({ dir, trail: '⌘K' });
    const { width } = button.getBoundingClientRect();

    expect(width - span(bar.querySelector('kbd')!, button)[1]).toBe(
      pixels(values['contained.no-actions.trailing-space']!),
    );
  });

  it('should end the text the trailing icon space before the trail', async () => {
    const values = await resolveBar('default', [
      'trailing-icon.label-trailing-icon-space',
    ]);
    const { bar, button } = await createBar({ dir, trail: '⌘K' });

    expect(
      span(bar.querySelector('kbd')!, button)[0] -
        span(part(bar, '.label'), button)[1],
    ).toBe(pixels(values['trailing-icon.label-trailing-icon-space']!));
  });

  it('should render the trail color', async () => {
    const values = await resolveBar('default', ['trailing-icon.color']);
    const { bar } = await createBar({ dir, trail: '⌘K' });

    expect(getComputedStyle(bar.querySelector('kbd')!).color).toBe(
      resolveComputed('color', String(values['trailing-icon.color'])),
    );
  });

  it('should end a text that doesn’t fit with an ellipsis, on one line', async () => {
    const values = await resolveBar('default', ['supporting-text.line-height']);
    const { bar } = await createBar({
      dir,
      label: 'Search the components, the tokens and the documentation',
      containerWidth: 240,
    });
    const label = part(bar, '.label');
    const style = getComputedStyle(label);

    expect([
      style.textOverflow,
      style.overflow,
      label.scrollWidth > label.clientWidth,
      label.getBoundingClientRect().height,
    ]).toEqual([
      'ellipsis',
      'hidden',
      true,
      pixels(values['supporting-text.line-height']!),
    ]);
  });
});

describe('mx-search-bar text', () => {
  const PROPERTIES = [
    ['supporting-text.size', 'font-size'],
    ['supporting-text.line-height', 'line-height'],
    ['supporting-text.weight', 'font-weight'],
    ['supporting-text.font', 'font-family'],
    ['supporting-text.tracking', 'letter-spacing'],
    ['supporting-text.color', 'color'],
  ] as const;

  it.each(PROPERTIES)('should render %s', async (token, property) => {
    const values = await resolveBar('default', [token]);
    const { bar } = await createBar();

    expect(
      getComputedStyle(part(bar, '.label')).getPropertyValue(property),
    ).toBe(resolveComputed(property, String(values[token])));
  });
});

async function enterState(
  button: HTMLButtonElement,
  state: 'hovered' | 'pressed',
): Promise<void> {
  if (state === 'hovered') {
    await userEvent.hover(button);
  } else {
    const { left, top, width, height } = button.getBoundingClientRect();
    await commands.pointerPress(left + width / 2, top + height / 2);
  }

  await nextFrame();
  // The state layer fades in over a short transition, which the rows read at
  // its end.
  await Promise.all(
    (button.getRootNode() as ShadowRoot)
      .getAnimations()
      .filter((animation) => animation instanceof CSSTransition)
      .map(async (animation) => {
        animation.finish();
        await animation.finished;
      }),
  );
}

describe('mx-search-bar states', () => {
  afterEach(async () => {
    // A row that fails mid-press leaves the button down.
    await commands.pointerRelease().catch(() => {});
  });

  /*
   * The hovered layer is the ripple's `::before`. The pressed one is the press
   * wave, its `::after`.
   */
  it.each(['hovered', 'pressed'] as const)(
    'should draw the %s state layer',
    async (state) => {
      const values = await resolveBar(state, [
        'state-layer.color',
        'state-layer.opacity',
      ]);
      const { bar, button } = await createBar();
      await enterState(button, state);

      expect(
        paintedColor(
          part(bar, '.ripple'),
          'background-color',
          state === 'pressed' ? '::after' : '::before',
        ),
      ).toEqual(
        expectedColor(
          values['state-layer.color']!,
          values['state-layer.opacity'],
        ),
      );
    },
  );

  it.each(['hovered', 'pressed'] as const)(
    'should draw the %s state layer in the bar’s box and shape',
    async (state) => {
      const { bar, button } = await createBar();
      await enterState(button, state);
      const box = button.getBoundingClientRect();
      const ripple = part(bar, '.ripple');

      expect([
        ripple.getBoundingClientRect().toJSON(),
        getComputedStyle(ripple).borderTopLeftRadius,
        getComputedStyle(ripple).overflow,
      ]).toEqual([box.toJSON(), `${box.height / 2}px`, 'hidden']);
    },
  );

  it.each(['hovered', 'pressed'] as const)(
    'should render the %s text color',
    async (state) => {
      const values = await resolveBar(state, ['supporting-text.color']);
      const { bar, button } = await createBar();
      await enterState(button, state);

      expect(getComputedStyle(part(bar, '.label')).color).toBe(
        resolveComputed('color', String(values['supporting-text.color'])),
      );
    },
  );

  it('should draw the focus indicator on focus by keyboard', async () => {
    const values = await resolveBar('default', [
      'focus.indicator.thickness',
      'focus.indicator.outline.offset',
      'focus.indicator.color',
    ]);
    const { container, button } = await createBar();
    await focusFirst(container);
    const style = getComputedStyle(button);

    expect([
      style.outlineStyle,
      style.outlineWidth,
      style.outlineOffset,
      style.outlineColor,
    ]).toEqual([
      'solid',
      values['focus.indicator.thickness'],
      values['focus.indicator.outline.offset'],
      resolveComputed('color', String(values['focus.indicator.color'])),
    ]);
  });

  it('should draw no focus indicator on focus by a click', async () => {
    const isFocused = await pressFocuses('<button>Native</button>');
    const { button } = await createBar();
    await clickCentre(button);

    expect([
      button.matches(':focus'),
      getComputedStyle(button).outlineStyle,
    ]).toEqual([isFocused, 'none']);
  });
});
