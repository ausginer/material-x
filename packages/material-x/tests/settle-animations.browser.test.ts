/**
 * The shared settling reaches a transition whose target is the settled element
 * itself, which no shadow root's `getAnimations()` lists (#633).
 */
import { expect, it } from 'vitest';
import '../src/list/list-button-item.ts';
import '../src/list/sortable-list.ts';
import { nextFrame, settleAnimations } from './browser.ts';

/** The shadow roots under `node`, nested ones included. */
function shadowRoots(node: Node): ShadowRoot[] {
  const children = [...node.childNodes].flatMap(shadowRoots);
  const root = node instanceof Element ? node.shadowRoot : null;

  return root ? [root, ...shadowRoots(root), ...children] : children;
}

// A list item's `:host` rule transitions `--_level`, which follows
// `--_container-elevation`, with the sortable list's drag duration.
it('should run no finite animation a frame after settling an element whose host transitions after its first style read', async () => {
  const list = document.createElement('mx-sortable-list');
  list.innerHTML = '<mx-list-button-item>A</mx-list-button-item>';
  document.body.append(list);
  const item = list.firstElementChild as HTMLElement;
  getComputedStyle(item).getPropertyValue('--_level');
  item.style.setProperty('--_container-elevation', '8');
  getComputedStyle(item).getPropertyValue('--_level');

  await settleAnimations(item);
  await nextFrame();

  const running = [
    ...item.getAnimations({ subtree: true }),
    ...shadowRoots(item).flatMap((root) => root.getAnimations()),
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
  list.remove();

  expect(running).toEqual([]);
});
