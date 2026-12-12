import { commands } from 'vitest/browser';
import '../../src/icon/icon.ts';
import '../../src/switch/switch.ts';
import type Switch from '../../src/switch/switch.ts';
import { nextFrame, pixels } from '../browser.ts';

export type SwitchOptions = Readonly<{
  checked?: boolean;
  disabled?: boolean;
  /** Puts an `mx-icon` in `unselected-icon`. */
  icon?: boolean;
  /** The switch's parent, `document.body` by default. */
  parent?: Element;
}>;

/** Mounts a switch, lets it draw and finishes its transitions. */
export async function mountSwitch({
  checked = false,
  disabled = false,
  icon = false,
  parent = document.body,
}: SwitchOptions = {}): Promise<Switch> {
  const element = document.createElement('mx-switch');
  element.setAttribute('aria-label', 'Wi-Fi');
  element.style.margin = '24px';
  element.toggleAttribute('checked', checked);
  element.toggleAttribute('disabled', disabled);

  if (icon) {
    element.innerHTML = '<mx-icon slot="unselected-icon">close</mx-icon>';
  }

  if (parent !== document.body && !parent.isConnected) {
    document.body.append(parent);
  }

  parent.append(element);
  await nextFrame();
  await nextFrame();
  finishTransitions(element);

  return element;
}

export function handleOf(element: Switch): HTMLElement {
  return element.shadowRoot!.querySelector<HTMLElement>('.handle')!;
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

/** The handle's drawn inline and block size, in px. */
export function handleSizeOf(element: Switch): readonly [number, number] {
  const style = getComputedStyle(handleOf(element), '::before');

  return [pixels(style.inlineSize), pixels(style.blockSize)];
}

/** The handle's inline and block size at rest that it mixes, in px. */
export function restSizeOf(element: Switch): readonly [number, number] {
  const style = getComputedStyle(handleOf(element), '::before');

  return [
    pixels(style.getPropertyValue('--_rest-inline-size')),
    pixels(style.getPropertyValue('--_rest-block-size')),
  ];
}

/**
 * The handle's centre in the viewport, in px. `.handle` is the state layer's
 * box, and the handle is its `::before`, whose margins place it in that box.
 */
export function handleCentreOf(element: Switch): readonly [number, number] {
  const box = handleOf(element).getBoundingClientRect();
  const style = getComputedStyle(handleOf(element), '::before');

  return [
    box.left + pixels(style.marginLeft) + pixels(style.width) / 2,
    box.top + pixels(style.marginTop) + pixels(style.height) / 2,
  ];
}

/** The size that the press value `press` mixes, from the resting one. */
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
 * Finishes the CSS transitions of the switch's host and of its shadow tree,
 * which a selection, a hover or a focus starts, and leaves the press's
 * spring.
 */
export function finishTransitions(element: Switch): void {
  for (const animation of [
    ...element.getAnimations(),
    ...element.shadowRoot!.getAnimations(),
  ]) {
    if (animation instanceof CSSTransition) {
      animation.finish();
    }
  }
}

/** The CSS transitions of the handle's `::before`, by their property. */
export function sizeTransitionsOf(element: Switch): CSSTransition[] {
  const handle = handleOf(element);

  return element
    .shadowRoot!.getAnimations()
    .filter(
      (animation): animation is CSSTransition =>
        animation instanceof CSSTransition &&
        (animation.effect as KeyframeEffect).target === handle &&
        (animation.effect as KeyframeEffect).pseudoElement === '::before',
    );
}

/** The CSS transitions of `.handle` itself: its place. */
export function placeTransitionsOf(element: Switch): CSSTransition[] {
  const handle = handleOf(element);

  return element
    .shadowRoot!.getAnimations()
    .filter(
      (animation): animation is CSSTransition =>
        animation instanceof CSSTransition &&
        (animation.effect as KeyframeEffect).target === handle &&
        !(animation.effect as KeyframeEffect).pseudoElement,
    );
}
