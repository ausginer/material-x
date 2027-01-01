import { bind } from '@ydinjs/macros/bind.js';
import type { Admission, Behavior, Drag } from '../draggable.ts';
import type { Lifter } from '../lift.ts';
import { FrameTask, listenForInvalidation } from '../shared/invalidation.ts';
import type {
  AxisInstaller,
  DisplacementInstaller,
  DisplacementSink,
  InsertionGeometry,
} from './axis.ts';
import { homeInsertion } from './collection.ts';
import type {
  CollectionSnapshot,
  OnReorder,
  ReorderResolution,
  SortableOperationKind,
  SortableResult,
} from './domain.ts';
import {
  type KeyboardDirection,
  directionOf,
  keyboardInsertion,
} from './keyboard.ts';
import type { Landing } from './landing.ts';
import { SortableOperation } from './operation.ts';
import { type PlaceholderFactory, createPlaceholder } from './placement.ts';

export type SortableConfig = Readonly<{
  /**
   * Returns the items of the collection, in DOM order under `root` and without
   * duplicates. It is called at each press and each arrow key, again when the drag
   * starts, and on the controller's `invalidate()` during a drag. So a list that
   * changes between drags or during a press needs no call.
   *
   * In this example, `controller` is the sortable of `list`, its `items` is
   * `() => rows`, and a row is added during a drag:
   *
   * ```ts given list: HTMLElement, controller: { invalidate(): void }
   * let rows = [...list.querySelectorAll<HTMLElement>('.row')];
   *
   * function prepend(row: HTMLElement): void {
   *   rows = [row, ...rows];
   *   list.prepend(row);
   *   controller.invalidate();
   * }
   * ```
   *
   * A row that is added next to the placeholder cancels the drag, as here while the
   * placeholder is first. The controller's `invalidate()` says which changes do this.
   *
   * The library doesn't copy the array. It keeps the one returned when the drag
   * started, or at the last `invalidate()`, until the drop. Between drags, during a
   * press and from the drop on, change it freely. In the time that it is kept,
   * change the collection in one of two ways:
   *
   * - **With a new array,** as here. Leave the kept array unchanged, return a new one
   *   from later calls, and call `invalidate()` once the DOM shows the change.
   * - **In place,** when the change is complete before the library can read again:
   *   the array changed, the DOM showing the change, and `invalidate()` called. In a
   *   callback that the library called, such as `onStart`, complete it before the
   *   callback returns. In your own code, such as an event handler, a timer or an
   *   `await` continuation, complete it within the microtasks that the code queues.
   *   Never change the array in place from `handle`, `visual`, `box` or the
   *   placeholder element's own callbacks.
   */
  items(): readonly HTMLElement[];
  axis: AxisInstaller;
  /**
   * Commit the reorder and then resolve it, for example
   * `root.insertBefore(item, next)`. The DOM has the new order by the time the
   * verdict accepts: rows that `layoutAnimation` displaces jump and slide for a
   * later commit. They may also jump for a commit that moves the rows around the
   * placeholder and that a frame draws before its verdict.
   */
  onReorder: OnReorder;
  onStart?(item: HTMLElement, kind: SortableOperationKind): void;
  onEnd?(result: SortableResult): void;
  threshold?: number;
  handle?(item: HTMLElement): HTMLElement | null;
  /** The node that is lifted. Defaults to the item. */
  visual?(item: HTMLElement): HTMLElement;
  /** The geometry source. Defaults to `visual`. */
  box?(item: HTMLElement): HTMLElement;
  placeholder?: PlaceholderFactory;
  landing?: Landing;
  displacement?: DisplacementInstaller;
}>;

/** What `activate` needs from the press. */
type PressState = Readonly<{
  /** `config.visual` from admission, or the item. */
  visual: HTMLElement;
  /** `config.box` from admission, or the visual. */
  box: HTMLElement;
  /** A command's direction, or `null` for a pointer operation. */
  direction: KeyboardDirection | null;
}>;

/** Step, once per frame: the gap under the pointer, and the placeholder moved to it. */
function updateInsertion(operation: SortableOperation | null): void {
  operation?.updateInsertion();
}

/**
 * The behavior `draggable` runs for one root: admission and activation. Each
 * step it requests is the same function on every request, so the kernel
 * coalesces a step requested again before it runs. A function it creates to
 * hand elsewhere is created once per instance, or once per operation when it
 * closes over the operation. It holds only controller-lifetime values, and the
 * operation reads the ones it needs through it.
 */
export class SortableBehavior implements Behavior<
  PressState,
  ReorderResolution,
  SortableOperation
> {
  declare readonly threshold?: number;

  readonly config: SortableConfig;
  readonly axis: InsertionGeometry;
  readonly displacement: DisplacementSink | undefined;
  readonly landing: Landing | null;
  readonly #window: Window;
  readonly #lifter: Lifter;
  readonly #measuredBox: ((item: HTMLElement) => HTMLElement) | null;
  /** The version the next pulled snapshot carries. */
  #version = 0;

  constructor(
    root: HTMLElement,
    config: SortableConfig,
    displacement: DisplacementSink | undefined,
    lifter: Lifter,
  ) {
    if (config.threshold !== undefined) {
      this.threshold = config.threshold;
    }

    this.config = config;
    this.axis = config.axis();
    this.displacement = displacement;
    this.#window = root.ownerDocument.defaultView!;
    this.#lifter = lifter;
    this.landing = config.landing ?? null;
    this.#measuredBox = config.box ?? config.visual ?? null;
  }

  /**
   * Step, on `invalidate()`: re-reads the collection and rebases the gap. Bound,
   * because the controller passes it to `requestStep` alone.
   */
  invalidate(this: void, operation: SortableOperation | null): void;
  @bind
  invalidate(operation: SortableOperation | null): void {
    if (operation) {
      operation.rebase(this.#pull());
    }
  }

  admit(event: PointerEvent): Admission<PressState> | null {
    return event.altKey ? null : this.#admission(event, null);
  }

  command(event: KeyboardEvent): Admission<PressState> | null {
    const direction = event.isComposing ? null : directionOf(event.key);

    return direction === null ? null : this.#admission(event, direction);
  }

  activate(
    drag: Drag<SortableOperation>,
    state: PressState,
  ): SortableOperation | null {
    // The placeholder stands for the visual, so it takes the visual's four
    // computed margins, as the `margin` shorthand, with its size. They are read
    // before the lift writes the visual's inline geometry, and no write comes
    // between this read and the lift's own.
    const { margin } = this.#window.getComputedStyle(state.visual);
    // First, so that its release is the operation's first disposer and runs last.
    const lift = this.#lifter.acquire(drag, state.visual, state.box);

    // The second pull closes the window between admission and activation, in
    // which foreign code runs: a press before its threshold, and a command
    // through the lift's popover events. An item that left, or a command whose
    // move is no longer possible, declines quietly.
    const snapshot = this.#pull();

    if (!snapshot.items.includes(drag.item)) {
      return null;
    }

    // A pointer operation starts in its home gap, so one object serves as both.
    const home = homeInsertion(snapshot, drag.item);
    const insertion =
      state.direction === null
        ? home
        : keyboardInsertion(snapshot, drag.item, state.direction);

    if (!insertion) {
      return null;
    }

    // The lift measured the item with what its row animation carries, and the
    // animation would add that again. Only an activation ends it.
    this.displacement?.release(drag.item);

    const placeholder = createPlaceholder(
      this.#window.document,
      // An object of its own: the factory may keep its argument, and must not
      // keep the operation.
      {
        item: drag.item,
        visual: lift.visual,
        box: lift.box,
        rect: lift.rect,
      },
      lift.boxWidth,
      // Across the lift: a box around the visual keeps the part of its height the
      // visual did not take with it.
      lift.visual.contains(lift.box)
        ? lift.boxHeight
        : lift.boxHeight - lift.box.offsetHeight,
      this.config.placeholder ?? null,
      margin,
    );

    drag.use(() => placeholder.remove());

    drag.item.after(placeholder);

    if (
      !placeholder.isConnected ||
      drag.item.nextElementSibling !== placeholder
    ) {
      throw new Error('sortable/insertion-placeholder-lost');
    }

    const frame = new FrameTask(this.#window, () => {
      drag.requestStep(updateInsertion);
    });

    drag.use(() => frame.cancel());
    // The axis is a third party's, so its members are called on it, through
    // functions made once per operation. One function per operation lets the
    // invalidation steps it requests coalesce.
    drag.use(() => this.axis.retire());
    const invalidate = (): void => this.axis.invalidate();
    listenForInvalidation(this.#window, drag.signal, () => {
      drag.requestStep(invalidate);
    });

    const operation = new SortableOperation(
      this,
      drag,
      lift,
      state.direction,
      snapshot,
      home,
      insertion,
      frame,
      {
        placeholder,
        box: this.#measuredBox,
        displacement: this.displacement ?? null,
        space: lift.itemSpace,
      },
    );

    this.axis.invalidate();

    return operation;
  }

  #pull(): CollectionSnapshot {
    this.#version += 1;
    return { items: this.config.items(), version: this.#version };
  }

  /**
   * The pressed item from a fresh collection, and the admission for it. A command
   * names its direction and is refused at the collection's edge, so that the key
   * keeps its native meaning there.
   */
  #admission(
    event: Event,
    direction: KeyboardDirection | null,
  ): Admission<PressState> | null {
    const snapshot = this.#pull();
    const path = event.composedPath();
    const item = path.find((node) =>
      snapshot.items.includes(node as HTMLElement),
    ) as HTMLElement | undefined;

    if (!item) {
      return null;
    }

    let handle: HTMLElement | undefined;

    if (this.config.handle) {
      const named = this.config.handle(item);

      if (!named || !path.includes(named)) {
        return null;
      }

      handle = named;
    }

    if (direction !== null && !keyboardInsertion(snapshot, item, direction)) {
      return null;
    }

    const visual = this.config.visual?.(item) ?? item;

    return {
      item,
      ...(handle ? { handle } : {}),
      state: {
        visual,
        box: this.config.box?.(item) ?? visual,
        direction,
      },
    };
  }
}
