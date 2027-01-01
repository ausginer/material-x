import type { Writable } from 'type-fest';
import type { Outcome } from './outcome.ts';

export interface Fallible {
  raise(error: unknown): void;
}

/**
 * Cleanup for an operation. On destruction, neither `settle` nor `end` runs, so
 * a rollback reads `drag.outcome` here. A disposer added after release runs at
 * once.
 */
export type DragDisposer = (this: void) => void;

/**
 * One operation, as a behavior sees it. The coordinates change between hooks, so
 * read them when needed.
 */
export type Drag<Operation = unknown> = Readonly<{
  item: HTMLElement;
  /** `-1` for an operation `command` admitted, which has no pointer. */
  pointerId: number;
  x: number;
  y: number;
  originX: number;
  originY: number;
  /**
   * The `timeStamp` of the event that last wrote `x` and `y`: the press, a
   * pointer sample or the release. For an operation `command` admitted, the
   * key's.
   */
  timeStamp: number;
  /** Aborts when the operation releases its presentation. */
  signal: AbortSignal;
  /**
   * `undefined` until the operation releases its presentation, then the outcome
   * it released with, or `null` when destruction released it. Written right
   * before `signal` aborts, so an `abort` listener, every disposer and `end`
   * read it, and it doesn't change after that.
   */
  outcome?: Outcome | null;
  /**
   * Runs `dispose` when the operation releases its presentation, last in first
   * out, and every disposer runs whatever another one throws. Added after
   * release, it runs at once. A disposer that needs the outcome reads `outcome`.
   * It is called as a function, with no receiver, so pass a bound method or an
   * arrow. Every call is its own entry, so a disposer registered twice runs
   * twice.
   */
  use(dispose: DragDisposer): void;
  /**
   * Runs `step` while no hook and no other step of the controller runs. Write the
   * operation's state through it from code outside a hook, such as a frame
   * callback, a listener or a method that the page calls. Such code can run during
   * any DOM write that the library makes, and a direct write would then change the
   * running step.
   *
   * In this example, `drag` is the one that `activate` receives, and the code is in
   * `activate`. The operation that `activate` returns has a method `measure`, which
   * measures the page again after a scroll:
   *
   * ```ts given drag: Drag<{ measure(): void }>
   * const measure = (operation: { measure(): void } | null) => {
   *   operation?.measure();
   * };
   *
   * window.addEventListener('scroll', () => drag.requestStep(measure), {
   *   capture: true,
   *   signal: drag.signal,
   * });
   * ```
   *
   * The step runs at once when the library is running nothing for the controller,
   * and otherwise between steps, in the order of the requests. The same function
   * requested again before it runs runs once. So keep the function, as here: an
   * arrow made at each request runs each time.
   *
   * It acts only while this operation is the controller's current one, so a `Drag`
   * that you keep never reaches a later operation. Afterwards it does nothing:
   * cleanup after an operation belongs in `use`.
   *
   * @param step - Receives the operation that `activate` returned, from the end of
   *   activation until the drop or the decision, and `null` otherwise. It is called
   *   as a function, with no receiver, so pass a bound method or an arrow.
   */
  requestStep(step: (this: void, operation: Operation | null) => void): void;
  /**
   * Cancels this operation, and gives `reason` to its outcome. It acts only while
   * the operation is current and undecided.
   */
  requestCancel(reason?: unknown): void;
}>;

/** `Drag` as the kernel writes it. No public entry exports it. */
export type KernelDrag<Operation> = Writable<Drag<Operation>>;
