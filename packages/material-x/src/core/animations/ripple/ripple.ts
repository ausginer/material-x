/**
 * Adapted from Google's Material Web ripple implementation:
 * https://github.com/material-components/material-web/blob/main/ripple/internal/ripple.ts
 *
 * Original source is part of Material Web (Apache-2.0), with slight
 * adaptations for this project's style and needs.
 */
import {
  parseMs,
  useCSSProps,
  type CSSPropDescription,
} from '@ydinjs/core/controllers/useCSSProps.js';
import {
  internals,
  use,
  type ControlledElement,
} from '@ydinjs/core/element.js';
import css from './styles/main.css.ts' with { type: 'css' };

type Point = Readonly<{
  x: number;
  y: number;
}>;

// States of the ripple animation controller
const INACTIVE = 0;
const TOUCH_DELAY = 1;
const HOLDING = 2;
// A mouse or a pen holds its wave until its `click`.
const WAITING_FOR_CLICK = 3;
// The wave of a touch ended at its release, whose `click` may still come.
const TOUCH_RELEASED = 4;

type State =
  | typeof INACTIVE
  | typeof TOUCH_DELAY
  | typeof HOLDING
  | typeof WAITING_FOR_CLICK
  | typeof TOUCH_RELEASED;

const MINIMUM_PRESS_MS = 225;
const INITIAL_ORIGIN_SCALE = 0.1;
const PADDING = 10;
const EXIT_OPACITY_DURATION_MS = 150;

/**
 * Delay reacting to touch so that we do not show the ripple for a swipe or
 * scroll interaction. A button's press waits as long (`repo:RD-156`).
 */
export const TOUCH_DELAY_MS = 150;
const FORCED_COLORS = matchMedia('(forced-colors: active)');
/**
 * Read at each press: the ripple animates in script, so the document sheet's
 * multiplier can't reach it (`repo:RD-148` property 8).
 */
const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)');

const CSS_PROPS = {
  easing: ['--_ripple-easing', (s) => s],
  duration: ['--_ripple-duration', parseMs],
  driftEasing: ['--_ripple-drift-easing', (s) => s],
  driftDuration: ['--_ripple-drift-duration', parseMs],
} as const satisfies Readonly<Record<string, CSSPropDescription<unknown>>>;

export type CSSProps = Readonly<{
  easing: string;
  duration: number;
  driftEasing: string;
  driftDuration: number;
}>;

function isTouch({ pointerType }: PointerEvent): boolean {
  return pointerType === 'touch';
}

function shouldIgnoreForForcedColors(): boolean {
  return FORCED_COLORS.matches;
}

/**
 * The zoom an element reads. `currentCSSZoom` is missing where the browser
 * predates it, which the DOM types don't state.
 */
type Zoomed = Readonly<{ currentCSSZoom?: number }>;

/** The CSS zoom of `element`, by which its rendered lengths are scaled. */
export function getZoom({ currentCSSZoom }: Zoomed): number {
  // `?? 1` may be removed once `currentCSSZoom` is widely available.
  return currentCSSZoom ?? 1;
}

function determineRippleSize(
  element: Zoomed,
  { height, width }: DOMRect,
): readonly [size: number, scale: number] {
  const minDim = Math.min(height, width);

  const zoom = getZoom(element);
  const size = Math.floor((minDim * INITIAL_ORIGIN_SCALE) / zoom);
  const maxRadius = Math.sqrt(width ** 2 + height ** 2) + PADDING;
  const scale = maxRadius / size / zoom;

  return [size, scale];
}

function getNormalizedPointerEventCoords(
  element: Zoomed,
  rect: DOMRect,
  { clientX, clientY }: PointerEvent,
): Point {
  const zoom = getZoom(element);
  return {
    x: (clientX - rect.left) / zoom,
    y: (clientY - rect.top) / zoom,
  };
}

function getTranslationCoordinates(
  element: Zoomed,
  rect: DOMRect,
  rippleSize: number,
  positionEvent: MouseEvent | null,
) {
  const zoom = getZoom(element);
  // end in the center
  const endPoint = {
    x: (rect.width / zoom - rippleSize) / 2,
    y: (rect.height / zoom - rippleSize) / 2,
  };

  let startPoint;
  if (positionEvent instanceof PointerEvent) {
    startPoint = getNormalizedPointerEventCoords(element, rect, positionEvent);
  } else {
    startPoint = {
      x: rect.width / zoom / 2,
      y: rect.height / zoom / 2,
    };
  }

  // center around start point
  startPoint = {
    x: startPoint.x - rippleSize / 2,
    y: startPoint.y - rippleSize / 2,
  };

  return { startPoint, endPoint };
}

/**
 * A host is disabled by its own `disabled` attribute or by the `disabled`
 * custom state. A button group's `disabled` reaches a button only as the state.
 */
function isHostDisabled(host: ControlledElement): boolean {
  return (
    host.hasAttribute('disabled') || internals(host).states.has('disabled')
  );
}

function inBounds(
  { clientX, clientY }: PointerEvent,
  { top, left, bottom, right }: DOMRect,
): boolean {
  return (
    clientX >= left && clientX <= right && clientY >= top && clientY <= bottom
  );
}

function shouldReactToEvent(
  event: PointerEvent,
  host: ControlledElement,
  startEvent: PointerEvent | null,
): boolean {
  if (isHostDisabled(host) || !event.isPrimary) {
    return false;
  }

  if (startEvent && startEvent.pointerId !== event.pointerId) {
    return false;
  }

  const isPrimaryButton = event.buttons === 1;
  return isTouch(event) || isPrimaryButton;
}

/**
 * Draws the press ripple of a component: a wave that spreads from where the
 * user presses. A component that reacts to a press calls it in its constructor,
 * once for each part that has a ripple of its own.
 *
 * @param host - The component. Its shadow root gets the ripple's sheet.
 * @param rippleElement - The component's own `.ripple` element, which draws the
 *   wave.
 * @param rippleHost - The element whose box sizes the wave and places its
 *   origin.
 * @param isInArea - Whether a press or a `click` is on the part of the
 *   component that has the ripple. Give it when the component has another
 *   control or another ripple beside that part (`repo:RD-146`), and draw the
 *   hover from the same part in the component's sheet. A press or a `click`
 *   outside the part starts no wave, and a release outside it ends the wave.
 * @param moveHost - Runs before each read of the box of `rippleHost`. Give it
 *   in a component of many items, to move its one box to the pressed item.
 */
export function useRipple(
  host: ControlledElement,
  rippleElement: HTMLElement,
  rippleHost: HTMLElement = host,
  isInArea?: (event: Event) => boolean,
  moveHost?: () => void,
): void {
  host.shadowRoot!.adoptedStyleSheets.push(css);

  let state: State = INACTIVE;
  let scaleAnimation: Animation | undefined;
  let moveAnimation: Animation | undefined;
  let opacityAnimation: Animation | undefined;
  let animationGeneration = 0;
  // When the last press started the ripple. Its minimum visible time counts
  // from it, whatever the scale's duration.
  let startedAt = -Infinity;
  let startEvent: PointerEvent | null = null;
  let checkBoundsAfterContextMenu = false;
  let touchDelayTimer: ReturnType<typeof setTimeout> | undefined;

  const cssProps = useCSSProps(host, CSS_PROPS);

  const readBox = () => {
    moveHost?.();
    return rippleHost.getBoundingClientRect();
  };

  const startAnimation = () => {
    scaleAnimation?.cancel();
    moveAnimation?.cancel();
    opacityAnimation?.cancel();
    animationGeneration += 1;

    const rect = readBox();
    const [size, scale] = determineRippleSize(rippleHost, rect);
    const { startPoint, endPoint } = getTranslationCoordinates(
      rippleHost,
      rect,
      size,
      startEvent,
    );

    const pxSize = `${size}px`;

    const { easing, duration, driftEasing, driftDuration } = cssProps();
    // Under reduced motion the scale and the drift take no time, and the exit
    // fade keeps its own. Read once, so that the two agree.
    const isReduced = REDUCED_MOTION.matches;
    startedAt = performance.now();
    const startTranslate = `${startPoint.x}px ${startPoint.y}px`;
    const endTranslate = `${endPoint.x}px ${endPoint.y}px`;

    // Keep scale and drift as separate token-driven animations. This preserves
    // the "fast fill + living edge" feel without baking custom motion into
    // handcrafted keyframe ratios that are expensive to maintain.
    scaleAnimation = rippleElement.animate(
      [
        {
          width: pxSize,
          height: pxSize,
          scale: '1',
          offset: 0,
        },
        {
          width: pxSize,
          height: pxSize,
          scale: String(scale),
          offset: 1,
        },
      ],
      {
        pseudoElement: '::after',
        fill: 'forwards' as const,
        easing,
        duration: isReduced ? 0 : duration,
      },
    );

    moveAnimation = rippleElement.animate(
      [
        {
          translate: startTranslate,
          offset: 0,
        },
        {
          translate: endTranslate,
          offset: 1,
        },
      ],
      {
        pseudoElement: '::after',
        fill: 'forwards' as const,
        easing: driftEasing,
        duration: isReduced ? 0 : driftDuration,
      },
    );
  };

  const endAnimation = async () => {
    startEvent = null;
    state = INACTIVE;

    animationGeneration += 1;
    // This fade's own number. A new press or a disconnection moves the counter
    // on while the fade waits.
    const generation = animationGeneration;
    // Ensure the ripple has been visible long enough before fading out. A
    // press that has lasted it fades at once, in the release's own dispatch.
    const remaining = MINIMUM_PRESS_MS - (performance.now() - startedAt);

    if (remaining > 0) {
      await new Promise<void>((resolve) => {
        setTimeout(resolve, remaining);
      });
    }

    // Bail if a new press started while we were waiting
    if (generation !== animationGeneration) {
      return;
    }

    opacityAnimation?.cancel();
    // No first keyframe, so that the fade starts from the opacity in effect,
    // which depends on the host's state.
    opacityAnimation = rippleElement.animate(
      { opacity: 0 },
      {
        pseudoElement: '::after',
        duration: EXIT_OPACITY_DURATION_MS,
        easing: 'linear',
        fill: 'forwards',
      },
    );
    // A new press or a disconnect cancels the fade, which rejects the promise.
    await opacityAnimation.finished.catch(() => {});

    if (generation !== animationGeneration) {
      return;
    }

    scaleAnimation?.cancel();
    moveAnimation?.cancel();
    opacityAnimation.cancel();
  };

  // An element out of the document shows no ripple, so its press ends.
  use(host, {
    disconnected() {
      startEvent = null;
      state = INACTIVE;
      // Ends a fade that waits to start.
      animationGeneration += 1;
      scaleAnimation?.cancel();
      moveAnimation?.cancel();
      opacityAnimation?.cancel();
    },
  });

  const isOutside = (event: Event): boolean => !!isInArea && !isInArea(event);

  // A host out of the document has no computed style to start a ripple
  // from.
  host.addEventListener('click', (event: MouseEvent) => {
    if (
      !host.isConnected ||
      shouldIgnoreForForcedColors() ||
      // Click is a MouseEvent in Firefox and Safari, so we cannot use
      // `shouldReactToEvent`
      isHostDisabled(host)
    ) {
      return;
    }

    if (state === WAITING_FOR_CLICK) {
      void endAnimation();
      return;
    }

    // The released touch's own `click`. Its `detail` is the number of presses,
    // and that of a key's or a script's is 0. Its `pointerId` isn't the touch's
    // in WebKit.
    if (state === TOUCH_RELEASED && event.detail > 0) {
      state = INACTIVE;
      return;
    }

    if ((state === INACTIVE || state === TOUCH_RELEASED) && !isOutside(event)) {
      // keyboard synthesized click event
      startAnimation();
      void endAnimation();
    }
  });
  host.addEventListener('contextmenu', () => {
    if (shouldIgnoreForForcedColors() || isHostDisabled(host)) {
      return;
    }

    checkBoundsAfterContextMenu = true;
    void endAnimation();
  });
  host.addEventListener('pointerdown', (event: PointerEvent) => {
    if (
      shouldIgnoreForForcedColors() ||
      isOutside(event) ||
      !shouldReactToEvent(event, host, startEvent)
    ) {
      return;
    }

    startEvent = event;

    if (!isTouch(event)) {
      state = WAITING_FOR_CLICK;
      startAnimation();
      return;
    }

    // after a longpress contextmenu event, an extra `pointerdown` can be
    // dispatched to the pressed element. Check that the down is within
    // bounds of the element in this case.
    if (checkBoundsAfterContextMenu && !inBounds(event, readBox())) {
      return;
    }

    checkBoundsAfterContextMenu = false;

    // Wait for a hold after touch delay
    state = TOUCH_DELAY;

    // An earlier touch's timer would start this one early.
    clearTimeout(touchDelayTimer);
    touchDelayTimer = setTimeout(() => {
      // State may have changed while waiting for the timeout.
      if (state !== TOUCH_DELAY) {
        return;
      }

      state = HOLDING;
      startAnimation();
    }, TOUCH_DELAY_MS);
  });
  // The press in progress ends when its pointer leaves the host. A mouse or a
  // pen leaves when it moves off. A touch leaves when something else captures
  // it, such as a drag, and the host then hears neither its `pointerup` nor its
  // `pointercancel` (#1372). A released touch leaves too, and is no longer the
  // press in progress.
  host.addEventListener('pointerleave', ({ pointerId }: PointerEvent) => {
    if (startEvent?.pointerId === pointerId && state !== INACTIVE) {
      void endAnimation();
    }
  });
  host.addEventListener('pointerup', (event: PointerEvent) => {
    // The browser gives the `click` of such a press to an ancestor of the area,
    // or fires none, so the wave doesn't wait for it.
    if (startEvent?.pointerId === event.pointerId && isOutside(event)) {
      void endAnimation();
      return;
    }

    if (
      shouldIgnoreForForcedColors() ||
      !shouldReactToEvent(event, host, startEvent)
    ) {
      return;
    }

    if (state !== TOUCH_DELAY && state !== HOLDING) {
      return;
    }

    // A tap shorter than the delay shows its wave too.
    if (state === TOUCH_DELAY) {
      startAnimation();
    }

    // The browser doesn't send a `click` after every release, such as one off
    // the host, so the wave of a touch doesn't wait for it (#1392).
    void endAnimation();
    state = TOUCH_RELEASED;
  });
  host.addEventListener('pointercancel', (event: PointerEvent) => {
    if (
      shouldIgnoreForForcedColors() ||
      !shouldReactToEvent(event, host, startEvent)
    ) {
      return;
    }

    void endAnimation();
  });
  // When something else captures a touch, such as a drag, the host hears neither
  // its `pointerup` nor its `pointercancel`, and the touch leaves the host at its
  // next event (#1372). A released touch leaves too, but only after `pointerup`,
  // and its wave waits for the `click`.
  host.addEventListener('pointerleave', ({ pointerId }: PointerEvent) => {
    if (
      startEvent?.pointerId === pointerId &&
      (state === TOUCH_DELAY || state === HOLDING)
    ) {
      void endAnimation();
    }
  });
}
