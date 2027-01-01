/**
 * The sortable, written on the public `draggable` with no private path. The
 * consumer owns the DOM order: a drop proposes a reorder and the consumer commits or
 * rejects it.
 */
import { draggable } from './draggable.ts';
import { Lifter } from './lift.ts';
import { SortableBehavior, type SortableConfig } from './sortable/behavior.ts';
import {
  ReorderResolution,
  type OnReorder,
  type ReorderRequest,
  type SortableAcceptedResult,
  type SortableCanceledResult,
  type SortableNoopResult,
  type SortableOperationKind,
  type SortableRejectedResult,
  type SortableResult,
} from './sortable/domain.ts';
import type {
  PlaceholderContext,
  PlaceholderFactory,
} from './sortable/placement.ts';

export { ReorderResolution };
export type {
  OnReorder,
  PlaceholderContext,
  PlaceholderFactory,
  ReorderRequest,
  SortableAcceptedResult,
  SortableCanceledResult,
  SortableNoopResult,
  SortableOperationKind,
  SortableRejectedResult,
  SortableConfig,
  SortableResult,
};

export interface SortableController {
  /**
   * Reads the collection and measures it again during a drag. Call it when the
   * items change, or when they change size or position for another reason than a
   * scroll or a resize. Between drags and during a press nothing needs to be called.
   *
   * It cancels the drag when the dragged item is no longer in the collection, or when
   * an item was added, removed or moved next to the placeholder. To keep the drag,
   * leave such a change until `onEnd`.
   */
  invalidate(): void;
  requestCancel(reason?: unknown): void;
  requestDestroy(): Promise<void>;
}

/**
 * Lets the user reorder the items of a list or a grid: by dragging an item, or with
 * an arrow key while the focus is in it. The page owns the order of the DOM. A drop
 * only proposes a reorder to `onReorder`, which commits it or rejects it. The
 * `axis` is `y()` for a single column, and `xy()` for items that wrap.
 *
 * ```ts given list: HTMLElement
 * import { y } from '@ydinjs/drag/sortable/y.js';
 *
 * const controller = sortable(list, {
 *   items: () => [...list.querySelectorAll<HTMLElement>('.row')],
 *   axis: y(),
 *   onReorder({ item, next }) {
 *     list.insertBefore(item, next);
 *     return ReorderResolution.accept();
 *   },
 * });
 * ```
 *
 * The caller makes sure that:
 *
 * - `root` is connected, and stays in its document during a drag.
 * - Each item, or its handle, has `touch-action: none` for touch input and
 *   `user-select: none` for text. A natively draggable one, such as a link or an
 *   image, has `draggable="false"`.
 * - The item, or its handle when there is one, can take focus or has an element
 *   that can. Otherwise the arrow keys can't move the item.
 * - One controller serves `root` while the list changes, because `items` is called
 *   again for each drag. `requestDestroy()` during a drag ends it without `onEnd`.
 */
export function sortable(
  root: HTMLElement,
  config: SortableConfig,
): SortableController {
  const displacement = config.displacement?.();
  const lifter = new Lifter(root.ownerDocument.defaultView!);
  const behavior = new SortableBehavior(root, config, displacement, lifter);
  const kernel = draggable(root, behavior);

  if (displacement) {
    // The sink is a third party's, so its `retire` is called on it, through a
    // function made once per controller.
    kernel.use(() => displacement.retire());
  }

  // Registered last, so a running landing is cancelled first at destruction.
  kernel.use(() => lifter.cancelLanding());

  return {
    invalidate: () => kernel.requestStep(behavior.invalidate),
    requestCancel: (reason) => kernel.requestCancel(reason),
    requestDestroy: () => kernel.requestDestroy(),
  };
}
