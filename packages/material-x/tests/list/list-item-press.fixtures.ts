import { commands } from 'vitest/browser';
import '../../src/button/icon-button.ts';
import '../../src/list/list-button-item.ts';
import '../../src/list/list-item.ts';
import '../../src/list/list-link-item.ts';
import '../../src/list/list.ts';
import {
  nextFrame,
  type Radius,
  radiusOf,
  settleAnimations,
} from '../browser.ts';

export const INTERACTIVE_ITEMS = [
  'mx-list-button-item',
  'mx-list-link-item',
] as const;

export type InteractiveItem = (typeof INTERACTIVE_ITEMS)[number];

export type ItemOptions = Readonly<{
  selected?: boolean;
  disabled?: boolean;
  /** Puts an `mx-icon-button` in the item's `actions`. */
  actions?: boolean;
}>;

/** Each interactive item, without `actions` and with an element in it. */
export const ITEM_CASES: ReadonlyArray<
  readonly [name: string, tag: InteractiveItem, actions: boolean]
> = INTERACTIVE_ITEMS.flatMap((tag) => [
  [tag, tag, false] as const,
  [`${tag} with actions`, tag, true] as const,
]);

/**
 * Mounts an interactive item in an `mx-list` and settles it. A link item's
 * activation, which would leave the test's page, is prevented.
 */
export async function mountItem(
  tag: InteractiveItem | 'mx-list-item',
  { selected = false, disabled = false, actions = false }: ItemOptions = {},
): Promise<HTMLElement> {
  const list = document.createElement('mx-list');
  const item = document.createElement(tag);
  item.textContent = 'Item';
  item.toggleAttribute('selected', selected);
  item.toggleAttribute('disabled', disabled);

  if (tag === 'mx-list-link-item') {
    item.setAttribute('href', '#press');
    item.addEventListener('click', (event) => event.preventDefault());
  }

  if (actions) {
    const action = document.createElement('mx-icon-button');
    action.slot = 'actions';
    action.setAttribute('aria-label', 'More');
    action.textContent = '+';
    item.append(action);
  }

  list.append(item);
  document.body.append(list);
  await nextFrame();
  await settleAnimations(list);

  return item;
}

/** The item's native element, its `<button>` or its `<a>`: its `.host`. */
export function implementationOf(item: Element): HTMLElement {
  return item.shadowRoot!.querySelector<HTMLElement>('.host')!;
}

/**
 * The element that draws the item's container: the native element, or the
 * host while `actions` has content (`repo:RD-146`).
 */
export function containerOf(item: HTMLElement): HTMLElement {
  return item.querySelector('[slot="actions"]') ? item : implementationOf(item);
}

/** The `mx-icon-button` in the item's `actions`. */
export function actionOf(item: Element): HTMLElement {
  return item.querySelector<HTMLElement>('[slot="actions"]')!;
}

/** The animations of the host's press value, oldest first. */
export function pressesOf(host: Element): Animation[] {
  return host
    .getAnimations()
    .filter((animation) =>
      (animation.effect as KeyframeEffect)
        .getKeyframes()
        .some((keyframe) => '--_press' in keyframe),
    );
}

/**
 * Where the host's press value is going: the last keyframe of its newest
 * animation, or `null` when nothing has moved it.
 */
export function targetOf(host: Element): number | null {
  const keyframes = (
    pressesOf(host).at(-1)?.effect as KeyframeEffect | undefined
  )?.getKeyframes();

  return keyframes
    ? Number.parseFloat(String(keyframes.at(-1)!['--_press']))
    : null;
}

/** The newest animation of the host's press value. */
export function pressOf(host: Element): Animation {
  const animation = pressesOf(host).at(-1);

  if (!animation) {
    throw new Error(`${host.localName} has no press animation`);
  }

  return animation;
}

export function seek(animation: Animation, ms: number): void {
  animation.pause();
  animation.currentTime = ms;
}

/** The host's press value. */
export function pressValueOf(host: Element): number {
  return Number.parseFloat(getComputedStyle(host).getPropertyValue('--_press'));
}

/** The radii of the element's corners, from the top left clockwise. */
export function radiiOf(element: Element): Radius[] {
  const style = getComputedStyle(element);

  return [
    style.borderTopLeftRadius,
    style.borderTopRightRadius,
    style.borderBottomRightRadius,
    style.borderBottomLeftRadius,
  ].map(radiusOf);
}

/**
 * The corners of the element, from the top left clockwise, in pixels. An
 * interactive item's radius is a sum with a percentage, which is 0 here.
 */
export function cornersOf(element: Element): number[] {
  return radiiOf(element).map(({ length, percentage }) => {
    if (percentage !== 0) {
      throw new Error(`Expected no percentage, received ${percentage}%`);
    }

    return length;
  });
}

/** The element's top left corner as it is drawn, along its width, in pixels. */
export function drawnCornerOf(element: HTMLElement): number {
  const [{ length, percentage }] = radiiOf(element) as [Radius];

  return length + (percentage / 100) * element.offsetWidth;
}

/** The corner at rest and pressed that the element mixes, in pixels. */
export function mixedValuesOf(
  element: Element,
): readonly [rest: number, pressed: number] {
  const style = getComputedStyle(element);

  return [
    Number(style.getPropertyValue('--_rest-container-shape')),
    Number(style.getPropertyValue('--_pressed-container-shape')),
  ];
}

/** The corner that the press value `press` mixes, from the resting one. */
export function mix(rest: number, pressed: number, press: number): number {
  return rest + (pressed - rest) * press;
}

export function centerOf(element: Element): readonly [number, number] {
  const rect = element.getBoundingClientRect();

  return [rect.left + rect.width / 2, rect.top + rect.height / 2];
}

export async function pointerPress(element: Element): Promise<void> {
  await commands.pointerPress(...centerOf(element));
}

/**
 * Presses the item with the pointer and moves its focus away, with the press
 * held, so that its corner at rest is the hovered one and not the focused one,
 * which is the pressed one, and finishes the transitions that those changes
 * start. The pointer stays on the item: one moved off a link starts the
 * browser's drag of the link, which ends the press.
 */
export async function pressHeld(item: HTMLElement): Promise<void> {
  await pointerPress(implementationOf(item));
  implementationOf(item).blur();
  await nextFrame();
  finishTransitions(item);
}

/**
 * Finishes the CSS transitions of the item's host and of its shadow tree,
 * which a hover or a focus starts, and leaves the press's spring.
 */
export function finishTransitions(item: HTMLElement): void {
  for (const animation of [
    ...item.getAnimations(),
    ...item.shadowRoot!.getAnimations(),
  ]) {
    if (animation instanceof CSSTransition) {
      animation.finish();
    }
  }
}

/** The CSS transition of the element's `property`. */
export function transitionOf(
  element: Element,
  property: string,
): CSSTransition | undefined {
  return element
    .getAnimations()
    .find(
      (animation): animation is CSSTransition =>
        animation instanceof CSSTransition &&
        animation.transitionProperty === property,
    );
}
