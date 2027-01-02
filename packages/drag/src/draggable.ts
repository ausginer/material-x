import type { Behavior, BehaviorOperation } from './kernel/behavior.ts';
import { Gesture, type DraggableController } from './kernel/gesture.ts';

export type { Admission } from './kernel/admission.ts';
export type {
  Behavior,
  BehaviorOperation,
  VerdictAwaiter,
} from './kernel/behavior.ts';
export type { Drag, DragDisposer } from './kernel/drag.ts';
export type { DraggableController } from './kernel/gesture.ts';
export type {
  CanceledOutcome,
  CancelOrigin,
  Outcome,
  SkippedOutcome,
  VerdictOutcome,
} from './kernel/outcome.ts';

/**
 * Makes `root` draggable with a behavior of your own. Use it for a drag that
 * `sortable` and `freeDrag` don't cover, such as a resize handle. The library
 * follows the pointer and decides when a drag starts and ends, and `behavior`
 * draws it.
 *
 * In this example, dragging `handle` sets the width of `pane`, whose `box-sizing`
 * is `border-box`. A canceled drag gives the pane its width back:
 *
 * ```ts given handle: HTMLElement, pane: HTMLElement
 * const controller = draggable<number>(handle, {
 *   admit: () => ({ item: handle, state: pane.offsetWidth }),
 *   activate(drag, width) {
 *     const draw = () => {
 *       pane.style.width = `${width + drag.x - drag.originX}px`;
 *     };
 *
 *     return {
 *       start: draw,
 *       move: draw,
 *       end(outcome) {
 *         if (outcome.type === 'canceled') {
 *           pane.style.width = `${width}px`;
 *         }
 *       },
 *     };
 *   },
 * });
 * ```
 *
 * The caller makes sure that:
 *
 * - `root` is connected, and stays in its document while a drag holds pointer
 *   capture on it.
 * - The handle has `touch-action: none` for touch input and `user-select: none`
 *   for text, and a natively draggable element, such as a link or an image, has
 *   `draggable="false"`. The library never prevents a press.
 * - The operation that `activate` returns draws in `start` too. The pointer
 *   sample that activates the operation reaches `start`, and only the later ones
 *   reach `move`.
 *
 * To lift the dragged element above the page, call `Lifter.acquire` from
 * `@ydinjs/drag/lift.js` in `activate`, and keep the lift in the operation. To
 * draw in a transformed or zoomed parent, read the coordinate basis with
 * `@ydinjs/box-quad` in `activate`.
 *
 * The behavior and the operation may be class instances: each hook is called as a
 * method, and is read when it is called. Roots may nest without any marking,
 * because an event that one controller admitted is offered to no other. An
 * `Escape` that cancels a started operation has its default prevented, so a
 * dialog around `root` stays open.
 */
export function draggable<
  State = undefined,
  Verdict = unknown,
  Operation extends BehaviorOperation<Verdict> = BehaviorOperation<Verdict>,
>(
  root: HTMLElement,
  behavior: Behavior<State, Verdict, Operation>,
): DraggableController<Operation> {
  return new Gesture(root, behavior);
}
