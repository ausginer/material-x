import { describe, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import '../../src/button/button.ts';
import '../../src/button/icon-button.ts';
import '../../src/button/link-button.ts';
import '../../src/button/switch-button.ts';
import '../../src/button/switch-icon-button.ts';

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

/** The border width that the outlined element `tag` draws at `size`. */
function drawnOutlineWidth(tag: string, size: string | null): string {
  const element = document.createElement(tag);
  element.setAttribute('color', 'outlined');

  if (size) {
    element.setAttribute('size', size);
  }

  document.body.append(element);

  return getComputedStyle(element.shadowRoot!.querySelector('.host')!)
    .borderTopWidth;
}

describe.each(ELEMENTS)('%s outline width contract', (tag, set) => {
  it.each(SIZES)(
    'should draw the outline width of its size when size is %s',
    async (attribute, size) => {
      const token = `md.comp.${set}.${size}.outlined.outline.width`;
      const { values } = await commands.resolveMaterialTokens({
        tokens: [token],
      });

      expect(drawnOutlineWidth(tag, attribute)).toBe(values[token]);
    },
  );
});
