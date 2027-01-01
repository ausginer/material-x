/**
 * The lift: a manual popover promotes the visual into the top layer, which
 * escapes any clipping, transformed or stacking ancestor. The element stays in
 * the DOM and only its rendering moves, so it keeps its styles and inherited
 * custom properties.
 *
 * A behavior composes it in its own code: one `Lifter` per controller, whose
 * `cancelLanding` the controller's `use` calls on it, as in
 * `controller.use(() => lifter.cancelLanding())`, and `acquire` as the first
 * statement of `activate`, with the `Lift` kept in the operation it returns.
 */
import { ancestry, coordinates, type Box, type Space } from '@ydinjs/box-quad';
import type { Drag } from './draggable.ts';
import { deepActiveElement } from './shared/focus.ts';
import type { Landing } from './shared/landing.ts';

export type { Landing } from './shared/landing.ts';

/** One operation's lift, from `Lifter.acquire` until the operation's release. */
export type Lift = Readonly<{
  /** The element lifted and translated. */
  visual: HTMLElement;
  /** The element whose offset size `boxWidth` and `boxHeight` report. */
  box: HTMLElement;
  /** The visual's rect at the grab. */
  rect: DOMRectReadOnly;
  boxWidth: number;
  boxHeight: number;
  /** What the visual inherits. Pass it to `localDelta` from `@ydinjs/box-quad`. */
  visualSpace: Space;
  /** What the item inherits. */
  itemSpace: Space;
  /** Moves the lifted visual to a viewport delta from the grab. */
  translate(x: number, y: number): void;
  /**
   * Names where the visual lands: `x` and `y` are the viewport position of its
   * top-left. Call it from `settle`. `landing.timing` is called once, now, with
   * the delta last translated to and the delta to the landing, and when it
   * throws, nothing is recorded. `landing.start` starts the animation right after
   * the lift is released, from where the visual is then. The last call wins.
   * Without a call, nothing lands and nothing animates.
   */
  land(x: number, y: number, landing: Landing): void;
}>;

/**
 * What `land` records. The timing's values are copied at the call, because a
 * timing may reuse the object it returns and code runs between `land` and the
 * landing's start.
 */
type NamedLanding = Readonly<{
  x: number;
  y: number;
  duration: number;
  easing: string;
  landing: Landing;
}>;

const BOX_A = 0;
const BOX_B = 1;
const BOX_C = 2;
const BOX_D = 3;
const BOX_E = 4;
const BOX_F = 5;
const BOX_WIDTH = 6;
const BOX_HEIGHT = 7;
const SPACE_ANCESTOR_ZOOM = 4;

/**
 * UA popover properties that would change the visual's box or appearance. The
 * lift writes one inline, with its computed value from before promotion, only
 * where promotion changed it: an inline declaration outranks the visual's own
 * rules too, and a property they set keeps following them during the lift.
 */
const UA_PROPS: readonly string[] = [
  'padding',
  'border-width',
  'border-style',
  'border-color',
  'overflow',
  'color',
  'background-color',
];

/** The transition longhands, `transition-property` first. */
const TRANSITION_PROPS: readonly string[] = [
  'transition-property',
  'transition-duration',
  'transition-timing-function',
  'transition-delay',
  'transition-behavior',
];

/** A comma between two items of a computed list, not inside a function. */
const LIST_SEPARATOR = /,\s*(?![^(]*\))/u;

/**
 * Every inline property the lift overwrites, as longhands. A shorthand does not
 * serialize unless all its longhands agree, so capturing by shorthand records
 * nothing for `margin-left: 8px` and restoring by it drops the declaration.
 */
const LIFTED_PROPS: readonly string[] = [
  'position',
  'top',
  'right',
  'bottom',
  'left',
  'width',
  'height',
  'margin-top',
  'margin-right',
  'margin-bottom',
  'margin-left',
  'zoom',
  'box-sizing',
  'transform',
  'transform-origin',
  'translate',
  'rotate',
  'scale',
  'transition-property',
  'transition-duration',
  'transition-timing-function',
  'transition-delay',
  'transition-behavior',
  'padding-top',
  'padding-right',
  'padding-bottom',
  'padding-left',
  'border-top-width',
  'border-right-width',
  'border-bottom-width',
  'border-left-width',
  'border-top-style',
  'border-right-style',
  'border-bottom-style',
  'border-left-style',
  'border-top-color',
  'border-right-color',
  'border-bottom-color',
  'border-left-color',
  'overflow-x',
  'overflow-y',
  'color',
  'background-color',
];

/** Restores exactly the declarations the lift owns, once per property. */
function captureInlineStyles(visual: HTMLElement): () => void {
  const hadStyleAttribute = visual.hasAttribute('style');
  const saved = new Map<string, readonly [string, string]>();

  for (const prop of LIFTED_PROPS) {
    const value = visual.style.getPropertyValue(prop);

    if (value) {
      saved.set(prop, [value, visual.style.getPropertyPriority(prop)]);
    }
  }

  return () => {
    for (const prop of LIFTED_PROPS) {
      const value = saved.get(prop);

      if (value) {
        visual.style.setProperty(prop, value[0], value[1]);
      } else {
        visual.style.removeProperty(prop);
      }
    }

    if (!hadStyleAttribute && visual.style.length === 0) {
      // Chromium keeps a pending CSSOM write past `removeAttribute` and recreates
      // an empty attribute later, unless the attribute is read first.
      visual.getAttribute('style');
      visual.removeAttribute('style');
    }
  };
}

/**
 * Promotion runs the popover focusing steps, which focus an `autofocus`
 * descendant. The library does not choose where focus goes, so this puts it back.
 */
function showKeepingFocus(visual: HTMLElement): void {
  const focused = deepActiveElement(visual.ownerDocument);

  visual.showPopover();

  const current = deepActiveElement(visual.ownerDocument);

  if (current !== focused) {
    if (focused && focused !== visual.ownerDocument.body) {
      (focused as HTMLElement).focus({ preventScroll: true });
    } else {
      (current as HTMLElement).blur();
    }
  }
}

/**
 * Records the visual's popover attribute and open state before the lift writes
 * them, and returns how to put both back.
 */
function captureTopLayer(visual: HTMLElement): () => void {
  const priorAttribute = visual.getAttribute('popover');
  const priorOpen = visual.matches(':popover-open');

  return () => {
    if (visual.matches(':popover-open')) {
      visual.hidePopover();
    }

    if (priorAttribute === null) {
      visual.removeAttribute('popover');
    } else {
      visual.setAttribute('popover', priorAttribute);
    }

    if (priorOpen && visual.matches('[popover]')) {
      showKeepingFocus(visual);
    }
  };
}

/**
 * The viewport delta last translated to. Held apart from the `Lift`, so only
 * `translate` writes it, in place: a sample allocates nothing for it.
 */
type Displacement = { x: number; y: number };

/**
 * Lifts a dragged element into the top layer, so that no ancestor clips it or
 * covers it, and lets it land after the drag. Use it in a behavior of your own.
 * `sortable` and `freeDrag` lift by themselves.
 *
 * In this example, a card follows the pointer, and flies home when it is released:
 *
 * ```ts given root: HTMLElement, card: HTMLElement
 * import { draggable } from '@ydinjs/drag/draggable.js';
 * import { landing } from '@ydinjs/drag/lift/landing.js';
 *
 * const lifter = new Lifter(window);
 * const cardLanding = landing();
 * const controller = draggable(root, {
 *   admit: () => ({ item: card }),
 *   activate(drag) {
 *     const lift = lifter.acquire(drag);
 *     const draw = () => {
 *       lift.translate(drag.x - drag.originX, drag.y - drag.originY);
 *     };
 *
 *     return {
 *       start: draw,
 *       move: draw,
 *       settle() {
 *         lift.land(lift.rect.left, lift.rect.top, cardLanding);
 *       },
 *     };
 *   },
 * });
 *
 * controller.use(() => lifter.cancelLanding());
 * ```
 *
 * The caller makes sure that:
 *
 * - Each controller has one `Lifter` of its own, created with it.
 * - The controller's `use` gets `() => lifter.cancelLanding()`, as here. A landing
 *   outlives its operation, and the `Lifter` keeps the running one.
 * - {@link Lifter.acquire} is the first statement of `activate`.
 */
export class Lifter {
  readonly #window: Window;
  #runningAnimationCanceller: (() => void) | null = null;

  constructor(window: Window) {
    this.#window = window;
  }

  /**
   * Measures the visual of `drag` and lifts it. Call it as the first statement of
   * `activate`, before any other `drag.use`, and keep the returned lift in the
   * operation. The lift is released with the operation, after every disposer that
   * you add later. A failed call is restored then too.
   *
   * A visual can be lifted again during its landing. This call cancels the running
   * landing of this `Lifter` after it has measured.
   *
   * @param visual - The element to lift. By default, `drag.item`.
   * @param box - The element whose size the lift reports. By default, `visual`.
   * @throws When the visual has no single 2D box: it is fragmented, `display: none`
   *   or in 3D. In `activate`, the throw is a fault.
   */
  acquire(
    drag: Drag,
    visual: HTMLElement = drag.item,
    box: HTMLElement = visual,
  ): Lift {
    // A grab during a landing measures the visual with the flight's offset, so
    // the visual stays under the pointer. The flight is cancelled afterwards,
    // before the first lifted frame, also when the acquisition throws.
    try {
      // Geometry is read before anything mutates, because a traversal taken
      // after the visual is repositioned reads a different ancestry.
      const rect = visual.getBoundingClientRect();
      const visualSpace: Space = [];
      const itemSpace: Space = drag.item === visual ? visualSpace : [];
      const measured: Box = [];

      if (
        !ancestry(visual, visualSpace) ||
        (itemSpace !== visualSpace && !ancestry(drag.item, itemSpace)) ||
        !coordinates(visual, measured, visualSpace)
      ) {
        throw new Error('lift/visual-no-box-space');
      }

      const style = this.#window.getComputedStyle(visual);
      // Every value is read before the first write: interleaving them would
      // force a style recalculation per property.
      const values = UA_PROPS.map((prop) => style.getPropertyValue(prop));
      const [properties, ...timings] = TRANSITION_PROPS.map((prop) =>
        style.getPropertyValue(prop).split(LIST_SEPARATOR),
      );
      // The lift writes no custom property, so a transition of one animates
      // none of its writes and stays, such as an elevation that rises during
      // the lift. Every other transition could animate a write and move the
      // visual from under the pointer. A shorter list repeats, as in CSS.
      const transition =
        properties!
          .flatMap((prop, i) =>
            prop.startsWith('--')
              ? [
                  [prop, ...timings.map((list) => list[i % list.length])].join(
                    ' ',
                  ),
                ]
              : [],
          )
          .join(', ') || 'none';
      const restoreStyles = captureInlineStyles(visual);
      const restoreTopLayer = captureTopLayer(visual);
      const base = `matrix(${measured[BOX_A]!}, ${measured[BOX_B]!}, ${measured[BOX_C]!}, ${measured[BOX_D]!}, ${measured[BOX_E]!}, ${measured[BOX_F]!})`;
      const displacement: Displacement = { x: 0, y: 0 };
      let promoted = false;
      let named: NamedLanding | null = null;

      const lift: Lift = {
        visual,
        box,
        rect,
        boxWidth: box.offsetWidth,
        boxHeight: box.offsetHeight,
        visualSpace,
        itemSpace,
        translate: (x, y) => {
          visual.style.transform = `translate(${x}px, ${y}px) ${base}`;
          displacement.x = x;
          displacement.y = y;
        },
        land: (x, y, landing) => {
          const timing = landing.timing(
            displacement.x,
            displacement.y,
            x - rect.x,
            y - rect.y,
          );

          named = {
            x,
            y,
            duration: timing.duration,
            easing: timing.easing,
            landing,
          };
        },
      };

      // Registered before the first write, so whatever the acquisition writes
      // before a throw is restored at the operation's release. Two disposers, so
      // that the landing starts right after the release even when the release
      // throws, and each throw is reported once.
      drag.use(() => {
        if (named) {
          this.#runningAnimationCanceller = named.landing.start(
            visual,
            visualSpace,
            displacement.x - (named.x - rect.x),
            displacement.y - (named.y - rect.y),
            named.duration,
            named.easing,
            this.#window,
          );
        }
      });

      drag.use(() => {
        try {
          if (promoted) {
            restoreTopLayer();
          }
        } finally {
          restoreStyles();
        }
      });

      visual.style.boxSizing = 'border-box';
      visual.style.margin = '0';
      visual.style.transition = transition;
      visual.style.position = 'fixed';
      visual.style.inset = 'auto';
      visual.style.width = `${measured[BOX_WIDTH]!}px`;
      visual.style.height = `${measured[BOX_HEIGHT]!}px`;
      // Net zoom 1: the top layer does not escape an ancestor's zoom, and the
      // matrix is the only source of scale.
      visual.style.zoom = `${1 / visualSpace[SPACE_ANCESTOR_ZOOM]!}`;
      visual.style.top = '0';
      visual.style.left = '0';
      visual.style.transformOrigin = '0 0';
      visual.style.translate = 'none';
      visual.style.rotate = 'none';
      visual.style.scale = 'none';
      // The matrix carries the whole position and the element's own transforms,
      // so it is written now: until the first sample the visual would otherwise
      // paint at the origin.
      visual.style.transform = base;
      // Setting the attribute already closes a popover the page had opened.
      promoted = true;
      visual.popover = 'manual';

      if (!visual.matches(':popover-open')) {
        showKeepingFocus(visual);
      }

      // Read in one batch, so that promotion costs one style recalculation.
      const promotedValues = UA_PROPS.map((prop) =>
        style.getPropertyValue(prop),
      );

      for (let i = 0; i < UA_PROPS.length; i += 1) {
        if (promotedValues[i] !== values[i]) {
          visual.style.setProperty(UA_PROPS[i]!, values[i]!);
        }
      }

      return lift;
    } finally {
      this.cancelLanding();
    }
  }

  /**
   * Cancels the running landing, if any. Call it on the lifter: a composition
   * passes `() => lifter.cancelLanding()` to the controller's `use`.
   */
  cancelLanding(): void {
    // Taken before it runs, so a landing is cancelled once.
    const cancel = this.#runningAnimationCanceller;

    this.#runningAnimationCanceller = null;
    cancel?.();
  }
}
