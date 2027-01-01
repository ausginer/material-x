/**
 * Free drag, written on the public `draggable` with no private path. A drop asks the
 * consumer: `accept` keeps the element wherever the consumer put it, and `reject`
 * sends it home.
 */
import { draggable } from './draggable.ts';
import {
  FreeDragBehavior,
  type FreeDragConfig,
  invalidate,
} from './free-drag/behavior.ts';
import {
  FreeDragResolution,
  type DragAxis,
  type DragGeometry,
  type FreeDragAcceptedResult,
  type FreeDragCanceledResult,
  type FreeDragRejectedResult,
  type FreeDragRequest,
  type FreeDragResult,
  type FreeDragSubject,
  type OnDrop,
  type Point,
  type ResolveHome,
} from './free-drag/domain.ts';
import { Lifter } from './lift.ts';

export { FreeDragResolution };
export type {
  DragAxis,
  DragGeometry,
  FreeDragAcceptedResult,
  FreeDragCanceledResult,
  FreeDragConfig,
  FreeDragRejectedResult,
  FreeDragRequest,
  FreeDragResult,
  FreeDragSubject,
  OnDrop,
  Point,
  ResolveHome,
};

export interface FreeDragController {
  /**
   * Makes the library read the bounds and the drop targets again at their next use in
   * a drag. Call it when they move or change size during the drag for another reason
   * than a scroll or a resize. Between drags nothing needs to be called.
   */
  invalidate(): void;
  /** Places the visual at a viewport point and keeps following the pointer. */
  moveTo(point: Point): void;
  requestCancel(reason?: unknown): void;
  requestDestroy(): Promise<void>;
}

/**
 * Lets the user drag `root` anywhere on the page. `onDrop` decides whether a drop
 * is accepted, and `onEnd` commits the new position. Between the two, the library
 * restores the styles that it wrote, so a position written in `onDrop` is lost.
 *
 * ```ts given box: HTMLElement
 * let x = 0;
 * let y = 0;
 *
 * const controller = freeDrag(box, {
 *   onDrop: () => FreeDragResolution.accept(),
 *   onEnd(result) {
 *     if (result.type === 'accepted') {
 *       x += result.request.localDeltaX;
 *       y += result.request.localDeltaY;
 *       box.style.translate = `${x}px ${y}px`;
 *     }
 *   },
 * });
 * ```
 *
 * The caller makes sure that:
 *
 * - `root` is connected, and stays in its document during a drag.
 * - `root`, or its handle, has `touch-action: none` for touch input and
 *   `user-select: none` for text. A natively draggable one, such as a link or an
 *   image, has `draggable="false"`.
 * - `config` has a `home` when a scrolling container can move `root` during a
 *   drag. Without it, the offset of the drop is then wrong.
 */
export function freeDrag(
  root: HTMLElement,
  config: FreeDragConfig,
): FreeDragController {
  const lifter = new Lifter(root.ownerDocument.defaultView!);
  const behavior = new FreeDragBehavior(root, config, lifter);
  const kernel = draggable(root, behavior);

  kernel.use(() => lifter.cancelLanding());

  return {
    invalidate: () => kernel.requestStep(invalidate),
    moveTo: (point) =>
      // One step per call: it carries the point, and DRI-8 keeps calls in order.
      kernel.requestStep((operation) => {
        operation?.moveTo(point);
      }),
    requestCancel: (reason) => kernel.requestCancel(reason),
    requestDestroy: () => kernel.requestDestroy(),
  };
}
