/**
 * The shared settling: it reaches a transition whose target is the settled
 * element itself, which no shadow root's `getAnimations()` lists (#633), and
 * one that ended by itself between two frames (#909), it returns when a
 * finished animation stays in the list, and it leaves an animation on a scroll's
 * timeline on the scroll.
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

/** Resolves in the next task, which can run before the next frame. */
async function nextTask(): Promise<void> {
  await new Promise<void>((resolve) => {
    const { port1, port2 } = new MessageChannel();
    port1.addEventListener(
      'message',
      () => {
        port1.close();
        resolve();
      },
      { once: true },
    );
    port1.start();
    port2.postMessage(null);
  });
}

/**
 * An element whose opacity transition to 1 has just ended by itself. It is
 * listed as `finished` when the engine lists such a transition: the
 * transition starts again when it leaves the list first, up to 10 times.
 */
async function endedTransition(): Promise<HTMLElement> {
  const element = document.createElement('div');
  document.body.append(element);

  for (let attempt = 0; attempt < 10; attempt++) {
    element.style.cssText = 'opacity: 0;';
    getComputedStyle(element).getPropertyValue('opacity');
    element.style.cssText = 'opacity: 1; transition: opacity 50ms linear;';
    let [transition] = element.getAnimations();

    while (transition && transition.playState !== 'finished') {
      // oxlint-disable-next-line no-await-in-loop -- one look in each task
      await nextTask();
      [transition] = element.getAnimations();
    }

    if (transition) {
      break;
    }
  }

  return element;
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

it('should give a style its end value when the transition ended before the call', async () => {
  const element = await endedTransition();

  await settleAnimations(element);

  expect(getComputedStyle(element).opacity).toBe('1');
});

it('should return when a finished animation stays in the list because of its forwards fill', async () => {
  const element = document.createElement('div');
  document.body.append(element);
  const animation = element.animate(
    { opacity: [0, 0.5] },
    { duration: 50, fill: 'forwards' },
  );
  const finish = animation.finish.bind(animation);
  let calls = 0;
  // A helper that finishes the animation again and again never leaves its
  // microtasks, so no test timeout can end it. The error does.
  animation.finish = () => {
    calls += 1;

    if (calls > 10) {
      throw new Error('The settling finishes the same animation endlessly');
    }

    finish();
  };

  await settleAnimations(element);

  expect(element.getAnimations()).toEqual([animation]);
});

it('should leave an animation on a scroll timeline at the scroll position', async () => {
  const scroller = document.createElement('div');
  scroller.style.cssText = 'block-size: 100px; overflow: auto;';
  const element = document.createElement('div');
  element.style.cssText = 'block-size: 300px;';
  scroller.append(element);
  document.body.append(scroller);
  element.animate(
    { opacity: [0, 1] },
    { fill: 'both', timeline: new ScrollTimeline({ source: scroller }) },
  );
  await nextFrame();

  await settleAnimations(scroller);
  const atStart = getComputedStyle(element).opacity;
  scroller.scrollTop = 100;
  await nextFrame();
  await nextFrame();

  expect([atStart, getComputedStyle(element).opacity]).toEqual(['0', '0.5']);
});
