import robotoUrl from '@fontsource/roboto/files/roboto-latin-400-normal.woff2?url';
import motionEffects from '@ydinjs/tproc/default/motion-effects.js';
import { describe, expect, it, onTestFinished } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import type ScrollField from '../../src/scroll-field/scroll-field.ts';
import {
  centreOf,
  expectedColor,
  nextFrame,
  paintedColor,
  pixels,
  resolveComputed,
} from '../browser.ts';
import { createField, getScroller, getText } from './scroll-field.fixtures.ts';

const TAB = server.browser === 'safari' ? '{Alt>}{Tab}{/Alt}' : '{Tab}';

/**
 * The space beside the longest number of a field.
 *
 * source: https://m3.material.io/components/scroll-fields/specs, Measurements:
 *   16dp on each side of two and three digits, and 24dp of four.
 * reviewed: 2026-12-28
 * reason: no token of `md.comp.scroll-field` gives the space.
 */
const PADDING = { two: 16, three: 16, four: 24 } as const;

/**
 * Tokens of `md.comp.scroll-field`, or of another set by their whole name.
 */
async function resolveTokens<T extends string>(
  ...names: readonly T[]
): Promise<Readonly<Record<T, string | number>>> {
  const nameOf = (name: string) =>
    name.startsWith('md.') ? name : `md.comp.scroll-field.${name}`;
  const { values } = await commands.resolveMaterialTokens({
    tokens: names.map(nameOf),
  });

  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  return Object.fromEntries(
    names.map((name) => [name, values[nameOf(name)]!]),
  ) as Record<T, string | number>;
}

/** The chosen number and one beside it. */
function getNumbers(
  field: ScrollField,
): Readonly<{ selected: HTMLElement; unselected: HTMLElement }> {
  const scroller = getScroller(field);

  return {
    selected: scroller.querySelector<HTMLElement>('.chosen')!,
    unselected: scroller.querySelector<HTMLElement>(
      ':scope > :not(.chosen, [hidden])',
    )!,
  };
}

/** The color and the opacity of the layer over the container, in one color. */
function readStateLayer(field: ScrollField): string {
  return getComputedStyle(field).backgroundImage;
}

/** A state layer of a color at an opacity, as {@link readStateLayer} reads it. */
function expectedStateLayer(
  color: string | number,
  opacity: string | number,
): string {
  return resolveComputed(
    'background-image',
    `linear-gradient(color-mix(in srgb, ${color} ${Number(opacity) * 100}%, transparent) 0 0)`,
  );
}

describe('mx-scroll-field container contract', () => {
  it('should have its color, its corners and its least height', async () => {
    const tokens = await resolveTokens(
      'container.color',
      'container.shape',
      'container.min-height',
    );
    const field = await createField();
    const style = getComputedStyle(field);

    expect(paintedColor(field, 'background-color')).toEqual(
      expectedColor(tokens['container.color']),
    );
    expect(style.borderRadius).toBe(tokens['container.shape']);
    expect(field.offsetHeight).toBe(pixels(tokens['container.min-height']));
  });

  it.each([
    ['99', 'container-2-digits.min-width', 'two'],
    ['999', 'container-3-digits.min-width', 'three'],
    ['9999', 'container-4-digits.min-width', 'four'],
  ] as const)(
    'should be as wide with a list to %s as its token, or its digits with their space',
    async (max, token, digits) => {
      const tokens = await resolveTokens(token);
      const field = await createField({ max });
      const number = document.createRange();
      const longest = document.createElement('span');
      const { selected } = getNumbers(field);
      const { fontFamily, fontSize, fontWeight, letterSpacing } =
        getComputedStyle(selected);
      Object.assign(longest.style, {
        fontFamily,
        fontSize,
        fontWeight,
        letterSpacing,
      });
      longest.textContent = max;
      document.body.append(longest);
      number.selectNodeContents(longest);
      const { width } = number.getBoundingClientRect();
      longest.remove();

      expect(field.getBoundingClientRect().width).toBeCloseTo(
        Math.max(pixels(tokens[token]), width + 2 * PADDING[digits]),
        0,
      );
    },
  );
});

describe('mx-scroll-field container contract in a narrow font', () => {
  /** Draws the numbers at half the width of the tests' font. */
  async function useNarrowFont(): Promise<void> {
    const style = document.createElement('style');
    style.textContent = `
      @font-face { font-family: Narrow; src: url(${robotoUrl}); size-adjust: 50%; }
      :root:root { --md-ref-typeface-plain: Narrow; --md-ref-typeface-brand: Narrow; }
    `;
    document.head.append(style);
    onTestFinished(() => style.remove());
    await document.fonts.load('16px Narrow');
  }

  it.each([
    ['99', 'container-2-digits.min-width'],
    ['999', 'container-3-digits.min-width'],
    ['9999', 'container-4-digits.min-width'],
  ] as const)(
    'should be as wide with a list to %s as its token',
    async (max, token) => {
      await useNarrowFont();
      const tokens = await resolveTokens(token);

      const field = await createField({ max });

      expect(field.getBoundingClientRect().width).toBe(pixels(tokens[token]));
    },
  );
});

describe('mx-scroll-field number contract', () => {
  it.each(['selected', 'unselected'] as const)(
    'should draw the %s number in its color and its type',
    async (part) => {
      const tokens = await resolveTokens(
        `item.${part}.color`,
        `item.${part}.label-text.type.font-size`,
        `item.${part}.label-text.type.font-weight`,
        `item.${part}.label-text.type.font-tracking`,
      );
      const number = getNumbers(await createField({ value: '40' }))[part];
      const style = getComputedStyle(number);

      expect(paintedColor(number, 'color')).toEqual(
        expectedColor(tokens[`item.${part}.color`]),
      );
      expect({
        size: style.fontSize,
        weight: style.fontWeight,
        // The computed value of `0px` is `normal`.
        tracking: style.letterSpacing.replace('normal', '0px'),
      }).toEqual({
        size: tokens[`item.${part}.label-text.type.font-size`],
        weight: resolveComputed(
          'font-weight',
          String(tokens[`item.${part}.label-text.type.font-weight`]),
        ),
        tracking: tokens[`item.${part}.label-text.type.font-tracking`],
      });
    },
  );

  it('should move a number to its new size with the fast spatial spring', async () => {
    const { selected } = getNumbers(await createField());
    const style = getComputedStyle(selected);

    expect({
      property: style.transitionProperty,
      duration: style.transitionDuration,
      easing: style.transitionTimingFunction,
    }).toEqual({
      property: 'font-size',
      duration: resolveComputed(
        'transition-duration',
        motionEffects['expressive.fast-spatial.duration'],
      ),
      easing: resolveComputed(
        'transition-timing-function',
        motionEffects['expressive.fast-spatial'],
      ),
    });
  });
});

describe('mx-scroll-field state contract', () => {
  it('should draw the hovered state layer', async () => {
    const tokens = await resolveTokens(
      'state-layer.color',
      'hovered.state-layer.opacity',
    );
    const field = await createField();

    await commands.pointerMove(...centreOf(field), 1);
    await nextFrame();

    expect(readStateLayer(field)).toBe(
      expectedStateLayer(
        tokens['state-layer.color'],
        tokens['hovered.state-layer.opacity'],
      ),
    );
  });

  it('should draw the indicator and the state layer of the keyboard focus', async () => {
    const tokens = await resolveTokens(
      'focused.indicator.color',
      'focused.indicator.thickness',
      'focused.indicator.outline.outer-offset',
      'state-layer.color',
      'focused.state-layer.opacity',
    );
    const field = await createField();

    await userEvent.keyboard(TAB);
    await nextFrame();

    const style = getComputedStyle(field);
    expect({
      color: style.outlineColor,
      width: style.outlineWidth,
      offset: style.outlineOffset,
      layer: readStateLayer(field),
    }).toEqual({
      color: resolveComputed(
        'color',
        String(tokens['focused.indicator.color']),
      ),
      width: tokens['focused.indicator.thickness'],
      offset: tokens['focused.indicator.outline.outer-offset'],
      layer: expectedStateLayer(
        tokens['state-layer.color'],
        tokens['focused.state-layer.opacity'],
      ),
    });
  });

  it('should be drawn at the disabled opacity', async () => {
    const tokens = await resolveTokens('container.disabled.opacity');
    const field = await createField({ disabled: '' });

    expect(Number(getComputedStyle(field).opacity)).toBe(
      Number(tokens['container.disabled.opacity']),
    );
  });
});

describe('mx-scroll-field input contract', () => {
  function outline(color: string | number, width: string | number): string {
    return resolveComputed('box-shadow', `inset 0 0 0 ${width} ${color}`);
  }

  it('should draw the outline, the number and the caret of a typing', async () => {
    const tokens = await resolveTokens(
      'active.container.outline.color',
      'active.container.outline.width',
      'active.item.selected.color',
      'active.caret.color',
    );
    const field = await createField({ mode: 'input' });
    field.focus();
    const style = getComputedStyle(getText(field));

    expect({
      outline: style.boxShadow,
      color: style.color,
      caret: style.caretColor,
    }).toEqual({
      outline: outline(
        tokens['active.container.outline.color'],
        tokens['active.container.outline.width'],
      ),
      color: resolveComputed(
        'color',
        String(tokens['active.item.selected.color']),
      ),
      caret: resolveComputed('color', String(tokens['active.caret.color'])),
    });
  });

  it('should draw the disabled outline and number at the disabled opacity', async () => {
    const tokens = await resolveTokens(
      'active.container.disabled.outline.color',
      'active.container.outline.width',
      'active.item.selected.disabled.color',
      'item.disabled.opacity',
    );
    const field = await createField({ mode: 'input', disabled: '' });
    const text = getText(field);

    expect(getComputedStyle(text).boxShadow).toBe(
      outline(
        tokens['active.container.disabled.outline.color'],
        tokens['active.container.outline.width'],
      ),
    );
    expect(paintedColor(text, 'color')).toEqual(
      expectedColor(
        tokens['active.item.selected.disabled.color'],
        tokens['item.disabled.opacity'],
      ),
    );
  });

  // Material gives a scroll field no error. The colors are the ones of the
  // error of its time picker's field.
  it('should draw the error', async () => {
    const tokens = await resolveTokens(
      'md.sys.color.error-container',
      'md.sys.color.on-error-container',
      'md.sys.color.error',
      'active.container.outline.width',
    );
    const text = getText(await createField({ mode: 'input', error: '' }));
    const style = getComputedStyle(text);

    expect({
      container: style.backgroundColor,
      color: style.color,
      outline: style.boxShadow,
    }).toEqual({
      container: resolveComputed(
        'color',
        String(tokens['md.sys.color.error-container']),
      ),
      color: resolveComputed(
        'color',
        String(tokens['md.sys.color.on-error-container']),
      ),
      outline: outline(
        tokens['md.sys.color.error'],
        tokens['active.container.outline.width'],
      ),
    });
  });
});
