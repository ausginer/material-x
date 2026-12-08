/**
 * The shared settling reaches a transition whose target is the settled element
 * itself, which no shadow root's `getAnimations()` lists (#633).
 */
import { expect, it } from 'vitest';
import '../src/fab/fab.ts';
import { nextFrame, settleAnimations } from './browser.ts';

/** The shadow roots under `node`, nested ones included. */
function shadowRoots(node: Node): ShadowRoot[] {
  const children = [...node.childNodes].flatMap(shadowRoots);
  const root = node instanceof Element ? node.shadowRoot : null;

  return root ? [root, ...shadowRoots(root), ...children] : children;
}

// The FAB's `:host` rule transitions `--_level`, with the unfold duration.
it('should run no finite animation a frame after settling an element whose host transitions after its first style read', async () => {
  const fab = document.createElement('mx-fab');
  fab.setAttribute('aria-label', 'Add');
  document.body.append(fab);
  getComputedStyle(fab).getPropertyValue('--_level');
  fab.style.setProperty('--md-fab-level', '3');
  getComputedStyle(fab).getPropertyValue('--_level');

  await settleAnimations(fab);
  await nextFrame();

  const running = [
    ...fab.getAnimations({ subtree: true }),
    ...shadowRoots(fab).flatMap((root) => root.getAnimations()),
  ]
    .filter(
      (animation) =>
        animation.playState !== 'finished' &&
        animation.effect?.getComputedTiming().iterations !== Infinity,
    )
    .map((animation) =>
      animation instanceof CSSTransition
        ? animation.transitionProperty
        : animation.id,
    );
  fab.remove();

  expect(running).toEqual([]);
});
