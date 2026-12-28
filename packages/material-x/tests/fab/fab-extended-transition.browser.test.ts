import { describe, expect, it } from 'vitest';
import '../../src/fab/fab.ts';
import '../../src/fab/link-fab.ts';
import '../../src/icon/icon.ts';
import { nextFrame } from '../browser.ts';

function create(
  tag: 'mx-fab' | 'mx-link-fab',
  extended: 'open' | 'closed',
  size?: 'large',
): HTMLElement {
  const element = document.createElement(tag);
  if (size) {
    element.setAttribute('size', size);
  }
  element.innerHTML =
    '<mx-icon slot="icon" aria-hidden="true">add</mx-icon>Get started';
  element.setAttribute('extended', extended);
  document.body.append(element);
  return element;
}

function getAnchor(element: HTMLElement): HTMLElement {
  return element.shadowRoot!.querySelector<HTMLElement>('.host')!;
}

/**
 * Computes the style of the element's anchor, and returns its transition
 * properties. A transition starts from a computed style, so a row computes the
 * style before a change, and each engine applies the change before a read.
 * Firefox starts none from a style that it hasn't computed, and may report none
 * before it computes the change.
 */
function applyStyle(element: HTMLElement): string {
  return getComputedStyle(getAnchor(element)).transitionProperty;
}

/**
 * The running transitions in the shadow tree, as `<class>:<property>`, once
 * the engine has applied the last change. A transition of a shorthand, such as
 * `gap`, runs as one of each longhand.
 */
function readTransitions(element: HTMLElement): string[] {
  applyStyle(element);

  return element
    .shadowRoot!.getAnimations()
    .filter(
      (animation): animation is CSSTransition =>
        animation instanceof CSSTransition && animation.playState === 'running',
    )
    .map(
      ({ effect, transitionProperty }) =>
        `${(effect as KeyframeEffect).target!.className}:${transitionProperty}`,
    )
    .sort();
}

describe.each(['mx-fab', 'mx-link-fab'] as const)(
  'extended %s transitions',
  (tag) => {
    it('should transition only the level, the columns, the gap and the inline spaces of its anchor, with the unfold duration and easing', async () => {
      const element = create(tag, 'open');
      element.style.setProperty('--md-fab-unfold-duration', '123ms');
      element.style.setProperty('--md-fab-unfold-easing', 'linear');
      await nextFrame();
      const {
        transitionProperty,
        transitionDuration,
        transitionTimingFunction,
      } = getComputedStyle(getAnchor(element));

      expect([
        transitionProperty,
        transitionDuration,
        transitionTimingFunction,
      ]).toEqual([
        '--_level, grid-template-columns, gap, --_inline-start-space, --_inline-end-space',
        '0.123s',
        'linear',
      ]);
    });

    it('should start no transition of its anchor when its color changes', async () => {
      const element = create(tag, 'open');
      await nextFrame();
      const anchor = getAnchor(element);
      const before = getComputedStyle(anchor).backgroundColor;
      element.setAttribute('color', 'secondary');
      const after = getComputedStyle(anchor).backgroundColor;

      expect([after === before, readTransitions(element)]).toEqual([false, []]);
    });

    it('should transition the columns, the gap and the inline spaces of its anchor and the opacity of its label when it opens', async () => {
      // Only the large size's closed padding differs from its open spaces
      // (#706), so its inline spaces are the ones that have a transition to run.
      const element = create(tag, 'closed', 'large');
      await nextFrame();
      applyStyle(element);
      element.setAttribute('extended', 'open');

      expect(readTransitions(element)).toEqual([
        'host:--_inline-end-space',
        'host:--_inline-start-space',
        'host:column-gap',
        'host:grid-template-columns',
        'host:row-gap',
        'label:opacity',
      ]);
    });

    it('should transition the columns, the gap and the inline spaces of its anchor and the opacity of its label when it closes', async () => {
      // Only the large size's closed padding differs from its open spaces
      // (#706), so its inline spaces are the ones that have a transition to run.
      const element = create(tag, 'open', 'large');
      await nextFrame();
      applyStyle(element);
      element.setAttribute('extended', 'closed');

      expect(readTransitions(element)).toEqual([
        'host:--_inline-end-space',
        'host:--_inline-start-space',
        'host:column-gap',
        'host:grid-template-columns',
        'host:row-gap',
        'label:opacity',
      ]);
    });
  },
);
