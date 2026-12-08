import type { Writable } from 'type-fest';
import type {
  BehaviorOperation,
  Drag,
  Outcome,
  VerdictAwaiter,
} from '../draggable.ts';
import type { Lift } from '../lift.ts';
import type { FrameTask } from '../shared/invalidation.ts';
import type { AxisContext, AxisQuery } from './axis.ts';
import type { SortableBehavior } from './behavior.ts';
import {
  buildReorderRequest,
  homeInsertion,
  reconcileCollection,
} from './collection.ts';
import {
  ACCEPTED,
  CANCEL_COLLECTION_INVALIDATED,
  CANCEL_ITEM_REMOVED,
  type CollectionSnapshot,
  type Insertion,
  type RejectedResolution,
  type ReorderRequest,
  type ReorderResolution,
  type SortableResult,
} from './domain.ts';
import type { KeyboardDirection } from './keyboard.ts';
import { movePlaceholder, placeholderAt } from './placement.ts';

const RECOVERY_DESTINATION = 1;
const RECOVERY_HOME = 2;
const RECOVERY_IMMEDIATE = 3;

type Recovery =
  | typeof RECOVERY_DESTINATION
  | typeof RECOVERY_HOME
  | typeof RECOVERY_IMMEDIATE;

/**
 * One activated sortable operation, from `start` to `end`. The kernel calls each
 * hook as a method of this instance.
 */
export class SortableOperation implements BehaviorOperation<ReorderResolution> {
  readonly #behavior: SortableBehavior;
  readonly #drag: Drag<SortableOperation>;
  readonly #lift: Lift;
  /** A command's direction, or `null` for a pointer operation. */
  readonly #direction: KeyboardDirection | null;
  readonly #frame: FrameTask;
  readonly #context: AxisContext;
  /** The operation state the axis rule reads. */
  readonly #query: Writable<AxisQuery>;
  /**
   * The item's gap in the pull that is the operation's collection. A landing at
   * home reads it, so no cancel, verdict or release reads the consumer's array.
   */
  #home: Insertion;
  /**
   * The collection without the item, with a displacement only: a return measures
   * the rows after the consumer's array may have changed.
   */
  #rows: readonly HTMLElement[] | null = null;
  /** `null` until the drop: a cancel before it has none. */
  #request: ReorderRequest | null = null;
  /** Recorded at `settle` and reported at `end`. */
  #result: SortableResult | null = null;

  constructor(
    behavior: SortableBehavior,
    drag: Drag<SortableOperation>,
    lift: Lift,
    direction: KeyboardDirection | null,
    snapshot: CollectionSnapshot,
    home: Insertion,
    insertion: Insertion,
    frame: FrameTask,
    context: AxisContext,
  ) {
    this.#behavior = behavior;
    this.#drag = drag;
    this.#lift = lift;
    this.#direction = direction;
    this.#frame = frame;
    this.#context = context;
    this.#home = home;
    this.#query = {
      item: drag.item,
      snapshot,
      insertion,
      pointerX: 0,
      pointerY: 0,
    };
    this.#collect(snapshot);
  }

  start(): void {
    this.#behavior.config.onStart?.(
      this.#query.item,
      this.#direction === null ? 'pointer' : 'command',
    );
  }

  move(): void {
    this.#lift.translate(
      this.#drag.x - this.#drag.originX,
      this.#drag.y - this.#drag.originY,
    );
    this.#frame.schedule();
  }

  drop(): VerdictAwaiter<ReorderResolution> | null {
    const isPointerOperation = this.#direction === null;
    let resolved: Insertion | null = null;

    this.#frame.cancel();

    if (isPointerOperation) {
      this.#behavior.axis.confirm(this.#query, this.#context);
      this.#query.pointerX = this.#drag.x;
      this.#query.pointerY = this.#drag.y;
      resolved = this.#behavior.axis.resolve(this.#query, this.#context);
      this.#query.insertion = resolved ?? this.#query.insertion;
    }

    const request = buildReorderRequest(
      this.#query.snapshot,
      this.#drag.item,
      this.#query.insertion,
    );

    this.#request = request;

    // The axis measured what a resolution of its own moves.
    if (resolved && this.#rows) {
      this.#follow(resolved);
    } else {
      this.#relocate(this.#query.insertion);
    }

    if (isPointerOperation) {
      this.#lift.translate(
        this.#drag.x - this.#drag.originX,
        this.#drag.y - this.#drag.originY,
      );
    }

    return request.to === request.from
      ? null
      : (signal: AbortSignal) =>
          this.#behavior.config.onReorder(request, { signal });
  }

  settle(outcome: Outcome<ReorderResolution>): void {
    const recovery = this.#recordResult(outcome);

    if (this.#rows) {
      this.#returnPlaceholder(recovery);
    }

    const { landing } = this.#behavior;
    // Called once: it moves the placeholder and then reads layout.
    const target =
      landing &&
      recovery !== RECOVERY_IMMEDIATE &&
      this.#landingTarget(recovery);

    if (target) {
      this.#lift.land(target.left, target.top, landing);
    }
  }

  end(): void {
    this.#behavior.config.onEnd?.(this.#result!);
  }

  /** The collection was pulled again: rebases the gap, or cancels. */
  rebase(next: CollectionSnapshot): void {
    this.#query.snapshot = next;
    this.#home = homeInsertion(next, this.#drag.item);
    this.#collect(next);

    if (next.items.includes(this.#drag.item)) {
      const insertion = reconcileCollection(
        next,
        this.#drag.item,
        this.#query.insertion,
      );

      if (insertion) {
        this.#query.insertion = insertion;
      } else {
        this.#drag.requestCancel(CANCEL_COLLECTION_INVALIDATED);
      }
    } else {
      this.#drag.requestCancel(CANCEL_ITEM_REMOVED);
    }

    this.#behavior.axis.invalidate();
  }

  /** The gap under the pointer, and the placeholder moved to it. */
  updateInsertion(): void {
    this.#query.pointerX = this.#drag.x;
    this.#query.pointerY = this.#drag.y;

    const resolved = this.#behavior.axis.resolve(this.#query, this.#context);

    if (resolved) {
      this.#query.insertion = resolved;
      this.#follow(resolved);
    }
  }

  #collect(snapshot: CollectionSnapshot): void {
    if (this.#context.displacement) {
      this.#rows = snapshot.items.filter((row) => row !== this.#query.item);
    }
  }

  /** Moves the placeholder to the gap that the axis resolved, and tells the axis. */
  #follow(insertion: Insertion): void {
    if (placeholderAt(this.#context.placeholder, insertion)) {
      return;
    }

    let stale = true;

    try {
      movePlaceholder(this.#context.placeholder, insertion);
      this.#behavior.axis.moved(this.#query, this.#context);
      stale = false;
    } finally {
      if (stale) {
        this.#behavior.axis.invalidate();
      }
    }
  }

  /** Moves the placeholder to a gap that no resolution measured. */
  #relocate(insertion: Insertion, request: ReorderRequest | null = null): void {
    if (this.#rows) {
      this.#context.displacement!.relocate(
        this.#rows,
        this.#behavior.axis.isLinear,
        insertion,
        this.#context,
        request,
      );
    } else {
      movePlaceholder(this.#context.placeholder, insertion);
    }
  }

  /**
   * Only with a displacement: moves the placeholder to where the item goes, so
   * that its release moves no row. A place that the consumer's own changes took
   * away is no place to go, and reports nothing.
   */
  #returnPlaceholder(recovery: Recovery): void {
    const { item } = this.#query;
    const { placeholder } = this.#context;
    // An item that left the collection has no home gap, and its own place is
    // where it stands.
    const target =
      recovery === RECOVERY_DESTINATION || this.#home.index < 0
        ? { index: 0, before: null, after: item }
        : this.#home;

    if (
      placeholder.parentNode === item.parentNode &&
      (target.after ?? target.before)?.parentNode === placeholder.parentNode
    ) {
      this.#relocate(target, this.#request);
    }
  }

  /** Records the terminal result, and says where the visual goes. */
  #recordResult(outcome: Outcome<ReorderResolution>): Recovery {
    if (outcome.type === 'canceled') {
      this.#result = {
        type: 'canceled',
        reason: outcome.reason,
        origin: outcome.origin,
        request: this.#request,
      };

      return outcome.origin === 'fault' ? RECOVERY_IMMEDIATE : RECOVERY_HOME;
    }

    // A drop on the item's own gap asks no verdict, and lands home as a cancel
    // does.
    if (outcome.type === 'skipped') {
      this.#result = { type: 'noop', request: this.#request! };
      return RECOVERY_HOME;
    }

    if (outcome.value === ACCEPTED) {
      this.#result = { type: 'accepted', request: this.#request! };
      return RECOVERY_DESTINATION;
    }

    this.#result = {
      type: 'rejected',
      reason: (outcome.value as RejectedResolution)[0],
      request: this.#request!,
    };

    return RECOVERY_HOME;
  }

  /**
   * Only with a landing composed: the one forced layout a drop adds. Returns the
   * placeholder's rect, whose top-left is where the visual lands, or nothing
   * when the item has nothing to land.
   */
  #landingTarget(recovery: Recovery): DOMRectReadOnly | undefined {
    const { item } = this.#query;
    const { placeholder } = this.#context;

    // An item that the consumer removed or moved out of the placeholder's list,
    // or a placeholder that the consumer's commit removed, leaves nothing to
    // land, which is no failure. A connected item always has a parent, so the
    // comparison also skips a placeholder that has none.
    if (!item.isConnected || item.parentNode !== placeholder.parentNode) {
      return undefined;
    }

    // An accepted item, and one that left the collection and has no home gap,
    // land at their own place, where they stand. `movePlaceholder` throws only
    // when a home gap's neighbor is outside the placeholder's list: the
    // consumer removed or moved it, which leaves no place to land and is no
    // failure either. The item's own place is in that list.
    try {
      movePlaceholder(
        placeholder,
        recovery === RECOVERY_DESTINATION || this.#home.index < 0
          ? { index: 0, before: null, after: item }
          : this.#home,
      );

      return placeholder.getBoundingClientRect();
    } catch {}

    return undefined;
  }
}
