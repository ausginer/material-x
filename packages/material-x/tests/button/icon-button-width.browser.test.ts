import { describe, expect, it } from 'vitest';
import '../../src/button/icon-button.ts';
import '../../src/button/link-icon-button.ts';
import '../../src/button/switch-icon-button.ts';
import '../../src/icon/icon.ts';
import { nextFrame, whenFontsReady } from '../browser.ts';

const ICON_BUTTONS = [
  'mx-icon-button',
  'mx-link-icon-button',
  'mx-switch-icon-button',
] as const;

/** The width of an icon button's box, its implementation, in a container. */
async function readWidth(
  tag: (typeof ICON_BUTTONS)[number],
  container: string,
): Promise<number> {
  const frame = document.createElement('div');
  frame.style.cssText = container;
  frame.innerHTML = `<${tag}><mx-icon>check</mx-icon></${tag}>`;
  document.body.append(frame);
  await whenFontsReady();
  await nextFrame();
  const { width } = frame
    .querySelector(tag)!
    .shadowRoot!.querySelector('.host')!
    .getBoundingClientRect();
  frame.remove();

  return width;
}

// These containers give an element their own width, unlike a block container
// (#294).
describe.each(ICON_BUTTONS)('%s in a narrower container', (tag) => {
  it.each([
    ['column flex container', 'display: flex; flex-direction: column;'],
    [
      'grid track with a minimum of 0',
      'display: grid; grid-template-columns: minmax(0, 1fr);',
    ],
  ])('should keep its width in a %s', async (_, container) => {
    expect(await readWidth(tag, `width: 10px; ${container}`)).toBe(
      await readWidth(tag, 'width: 400px;'),
    );
  });
});
