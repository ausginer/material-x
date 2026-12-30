import { describe, expect, it, onTestFinished } from 'vitest';
import { commands } from 'vitest/browser';
import '../../../src/button/button.ts';
import '../../../src/button/icon-button.ts';
import '../../../src/button/link-button.ts';
import '../../../src/button/link-icon-button.ts';
import '../../../src/button/switch-button.ts';
import '../../../src/button/switch-icon-button.ts';
import '../../../src/card/button-card.ts';
import '../../../src/card/link-card.ts';
import '../../../src/carousel/carousel-button-item.ts';
import '../../../src/carousel/carousel-link-item.ts';
import '../../../src/checkbox/checkbox.ts';
import '../../../src/fab/fab.ts';
import '../../../src/fab/link-fab.ts';
import '../../../src/fab-menu/fab-menu-item.ts';
import '../../../src/list/list-button-item.ts';
import '../../../src/list/list-link-item.ts';
import '../../../src/navigation/navigation-item.ts';
import '../../../src/radio/radio.ts';
import '../../../src/search/search-bar.ts';
import '../../../src/switch/switch.ts';
import { nextFrame } from '../../browser.ts';

/**
 * The ripple's animations, told from the others by their shape: `useRipple`
 * animates its element's `::after` by `scale` and by `translate`, and no CSS
 * transition or animation is among them.
 */
function isRipple(animation: Animation): boolean {
  if (
    animation instanceof CSSTransition ||
    animation instanceof CSSAnimation ||
    !(animation.effect instanceof KeyframeEffect) ||
    animation.effect.pseudoElement !== '::after'
  ) {
    return false;
  }

  const keyframes = animation.effect.getKeyframes();
  return (
    keyframes.length > 0 &&
    keyframes.every((frame) => 'scale' in frame || 'translate' in frame)
  );
}

/**
 * Presses the element at the centre of its box, or of its shadow tree's
 * `.host` where the host has no box, and returns the targets of the ripple's
 * animations that the press starts in its shadow tree.
 */
async function pressAndReadTargets(
  element: HTMLElement,
): Promise<readonly Element[]> {
  document.body.append(element);
  onTestFinished(async () => {
    await commands.pointerRelease();
    element.remove();
  });
  await nextFrame();

  const root = element.shadowRoot!;
  const hostBox = element.getBoundingClientRect();
  const box =
    hostBox.width > 0
      ? hostBox
      : root.querySelector('.host')!.getBoundingClientRect();
  await commands.pointerPress(
    box.left + box.width / 2,
    box.top + box.height / 2,
  );

  const read = () =>
    root
      .getAnimations()
      .filter(isRipple)
      .map((animation) => (animation.effect as KeyframeEffect).target!);
  await expect
    .poll(() => read().length, { timeout: 1000 })
    .toBeGreaterThan(0)
    .catch(() => {});

  return read();
}

function create(tag: string, attributes: Record<string, string> = {}) {
  const element = document.createElement(tag);
  element.textContent = 'A';
  // A carousel's item takes its block size from the carousel.
  element.style.blockSize = '56px';

  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, value);
  }

  return element;
}

describe('the ripple of each element with a .ripple in its template', () => {
  it.each([
    ['mx-button', {}],
    ['mx-icon-button', {}],
    ['mx-link-button', { href: '#' }],
    ['mx-link-icon-button', { href: '#' }],
    ['mx-switch-button', {}],
    ['mx-switch-icon-button', {}],
    ['mx-button-card', {}],
    ['mx-link-card', { href: '#' }],
    ['mx-carousel-button-item', {}],
    ['mx-carousel-link-item', { href: '#' }],
    ['mx-checkbox', {}],
    ['mx-fab', {}],
    ['mx-link-fab', { href: '#' }],
    ['mx-fab-menu-item', {}],
    ['mx-list-button-item', {}],
    ['mx-list-link-item', { href: '#' }],
    ['mx-navigation-item', { href: '#' }],
    ['mx-radio', {}],
    ['mx-search-bar', {}],
    ['mx-switch', {}],
  ])(
    "should start a press's animations of %s on its template's .ripple and on no other element",
    async (tag, attributes) => {
      const element = create(tag, attributes);
      const targets = await pressAndReadTargets(element);
      const ripple = element.shadowRoot!.querySelector('.ripple');

      expect({
        started: targets.length > 0,
        otherTargets: targets.filter((target) => target !== ripple),
      }).toEqual({ started: true, otherTargets: [] });
    },
  );
});
