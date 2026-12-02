import { describe, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import '../../src/button/button.ts';
import '../../src/button/icon-button.ts';
import '../../src/button/link-button.ts';
import '../../src/button/split-button.ts';
import '../../src/button/switch-button.ts';
import '../../src/button/switch-icon-button.ts';
import { nextFrame } from '../browser.ts';

/** The sizes, with `null` for no `size` attribute, which is small. */
const SIZES = [
  [null, 'small'],
  ['xsmall', 'xsmall'],
  ['medium', 'medium'],
  ['large', 'large'],
  ['xlarge', 'xlarge'],
] as const;

/** Each outlined element, with the Material set its size takes from. */
const ELEMENTS = [
  ['mx-button', 'button'],
  ['mx-link-button', 'button'],
  ['mx-switch-button', 'button'],
  ['mx-icon-button', 'icon-button'],
  ['mx-switch-icon-button', 'icon-button'],
] as const;

/** The parts of an `mx-split-button`, with the Material set each takes from. */
const SPLIT_PARTS = [
  ['mx-button', 'button'],
  ['mx-icon-button', 'icon-button'],
] as const;

/** An outlined element `tag` at `size`, in the document. */
function createOutlined(tag: string, size: string | null): HTMLElement {
  const element = document.createElement(tag);
  element.setAttribute('color', 'outlined');

  if (size) {
    element.setAttribute('size', size);
  }

  document.body.append(element);
  return element;
}

/** The border width that a button element draws on its implementation. */
function drawnOutlineWidth(element: Element): string {
  return getComputedStyle(element.shadowRoot!.querySelector('.host')!)
    .borderTopWidth;
}

async function outlineWidthToken(token: string): Promise<string | number> {
  const { values } = await commands.resolveMaterialTokens({ tokens: [token] });

  return values[token]!;
}

/**
 * The sides of `element`'s implementation whose border shows a colour other
 * than the container's, each as `side: width color`. A side shows none when
 * its border is 0 wide, or when the background fills the border box and the
 * border is transparent or the background's colour.
 */
function visibleBorderSides(element: Element): readonly string[] {
  const style = getComputedStyle(element.shadowRoot!.querySelector('.host')!);
  const filled = style.backgroundClip === 'border-box';

  return ['top', 'right', 'bottom', 'left']
    .map((side) => ({
      side,
      width: style.getPropertyValue(`border-${side}-width`),
      color: style.getPropertyValue(`border-${side}-color`),
    }))
    .filter(
      ({ width, color }) =>
        width !== '0px' &&
        !(
          filled &&
          (color === 'rgba(0, 0, 0, 0)' || color === style.backgroundColor)
        ),
    )
    .map(({ side, width, color }) => `${side}: ${width} ${color}`);
}

/** The width and height of `element`'s implementation's border box. */
function borderBoxSize(element: Element): readonly number[] {
  const { width, height } = element
    .shadowRoot!.querySelector('.host')!
    .getBoundingClientRect();

  return [width, height];
}

// A switch button is unchecked here; the checked one follows.
describe.each(ELEMENTS)('%s outline width contract', (tag, set) => {
  it.each(SIZES)(
    'should draw the outline width of its size when size is %s',
    async (attribute, size) => {
      expect(drawnOutlineWidth(createOutlined(tag, attribute))).toBe(
        await outlineWidthToken(
          `md.comp.${set}.${size}.outlined.outline.width`,
        ),
      );
    },
  );
});

// The `md.comp.split-button` sets give no outline width, so each part draws
// its own element's.
describe.each(SPLIT_PARTS)(
  'mx-split-button %s outline width contract',
  (part, set) => {
    it.each(SIZES)(
      'should draw the outline width of its size when size is %s',
      async (attribute, size) => {
        const split = createOutlined('mx-split-button', attribute);
        // The parts take the group's colour and size through its context,
        // after they connect.
        await nextFrame();

        expect(drawnOutlineWidth(split.shadowRoot!.querySelector(part)!)).toBe(
          await outlineWidthToken(
            `md.comp.${set}.${size}.outlined.outline.width`,
          ),
        );
      },
    );
  },
);

// Material gives no outline colour for a selected outlined button, and Compose
// draws no border on a checked outlined toggle button (#403).
describe.each(['mx-switch-button', 'mx-switch-icon-button'])(
  'checked %s outline contract',
  (tag) => {
    it.each(SIZES)(
      'should draw no outline when checked and size is %s',
      (attribute) => {
        const element = createOutlined(tag, attribute);
        element.setAttribute('checked', '');

        expect(visibleBorderSides(element)).toEqual([]);
      },
    );

    it.each(SIZES)(
      'should keep the unchecked border box size when checked and size is %s',
      (attribute) => {
        const unchecked = createOutlined(tag, attribute);
        const checked = createOutlined(tag, attribute);
        checked.setAttribute('checked', '');

        expect(borderBoxSize(checked)).toEqual(borderBoxSize(unchecked));
      },
    );
  },
);
