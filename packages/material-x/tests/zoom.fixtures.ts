import { commands } from 'vitest/browser';
import '../src/button-group/button-group.ts';
import '../src/button-group/connected-button-group.ts';
import '../src/button/button.ts';
import '../src/button/icon-button.ts';
import '../src/button/split-button.ts';
import '../src/button/switch-button.ts';
import '../src/icon/icon.ts';
import '../src/list/list-button-item.ts';
import '../src/list/list-link-item.ts';
import '../src/list/list.ts';
import '../src/switch/switch.ts';
import '../src/toolbar/docked-toolbar.ts';
import { centreOf, nextFrame, radiusOf, settleAnimations } from './browser.ts';

/** Each number that a component draws, in px at `zoom: 1`, by what it is. */
export type Drawing = Readonly<Record<string, number | string>>;

/** Mounts `html` in an element with the CSS `zoom`, and settles it. */
export async function mountZoomed(
  html: string,
  zoom: number,
): Promise<HTMLElement> {
  const frame = document.createElement('div');
  frame.style.zoom = String(zoom);
  // A block as wide as the page has another width in the zoomed frame.
  frame.style.width = 'max-content';
  frame.innerHTML = html;
  frame.addEventListener('click', (event) => event.preventDefault());
  document.body.append(frame);
  await nextFrame();
  await settleAnimations(frame);

  return frame;
}

/** The elements under `node`, in its shadow trees too, in tree order. */
function elementsUnder(node: ParentNode): Element[] {
  return [...node.querySelectorAll('*')].flatMap((element) => [
    element,
    ...(element.shadowRoot ? elementsUnder(element.shadowRoot) : []),
  ]);
}

/** The elements that draw a component's container, its box or its handle. */
const DRAWN =
  '.host, .handle, mx-list-button-item, mx-list-link-item, mx-switch';

/**
 * The size, the corners, the inline padding and the inline margin of each
 * element that draws a component in the frame, and the size of a switch's
 * handle, which is a pseudo-element. A computed length is the one at
 * `zoom: 1`. A box is measured with the `zoom` in it, so its size is divided
 * by it.
 */
export function drawingOf(frame: HTMLElement): Drawing {
  const zoom = Number(frame.style.zoom);
  const drawing: Record<string, number | string> = {};

  for (const [index, element] of elementsUnder(frame)
    .filter((candidate) => candidate.matches(DRAWN))
    .entries()) {
    const name = `${index} ${element.localName}${element.className ? `.${element.className}` : ''}`;
    const { width, height } = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    drawing[`${name} width`] = width / zoom;
    drawing[`${name} height`] = height / zoom;

    for (const property of [
      'padding-left',
      'padding-right',
      'margin-left',
      'margin-right',
    ]) {
      const value = style.getPropertyValue(property);
      drawing[`${name} ${property}`] = /^[\d.]+px$/u.test(value)
        ? Number.parseFloat(value)
        : value;
    }

    for (const property of [
      'border-top-left-radius',
      'border-top-right-radius',
      'border-bottom-right-radius',
      'border-bottom-left-radius',
    ]) {
      const { length, percentage } = radiusOf(style.getPropertyValue(property));
      drawing[`${name} ${property}`] = length;
      drawing[`${name} ${property}, percentage`] = percentage;
    }

    if (element.matches('.handle')) {
      const handle = getComputedStyle(element, '::before');
      drawing[`${name}::before width`] = Number.parseFloat(handle.width);
      drawing[`${name}::before height`] = Number.parseFloat(handle.height);
    }
  }

  return drawing;
}

/** The running animations of the frame's elements, in its shadow trees too. */
function animationsOf(frame: HTMLElement): Animation[] {
  return elementsUnder(frame).flatMap((element) =>
    element.getAnimations({ subtree: true }),
  );
}

/** Presses `element` and stops its springs, and its neighbours', at `ms`. */
export async function pressAt(
  frame: HTMLElement,
  element: Element,
  ms: number,
): Promise<void> {
  await commands.pointerPress(
    ...centreOf(element.shadowRoot!.querySelector('.host') ?? element),
  );
  await nextFrame();

  for (const animation of animationsOf(frame)) {
    if (animation instanceof CSSTransition) {
      animation.finish();
    } else if (
      (animation.effect as KeyframeEffect)
        .getKeyframes()
        .some((keyframe) =>
          Object.keys(keyframe).some((name) =>
            ['--_press', '--_squeeze-before', '--_squeeze-after'].includes(
              name,
            ),
          ),
        )
    ) {
      animation.pause();
      animation.currentTime = ms;
    }
  }
}

/** Makes the change and stops the transitions that it starts at `ms`. */
export async function changeAt(
  frame: HTMLElement,
  change: () => void,
  ms: number,
): Promise<void> {
  // Firefox starts a transition only from a style that it has computed.
  drawingOf(frame);
  change();
  await nextFrame();

  for (const animation of animationsOf(frame)) {
    if (animation instanceof CSSTransition) {
      animation.pause();
      animation.currentTime = ms;
    }
  }
}
