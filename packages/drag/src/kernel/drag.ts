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
   * Runs `step` in a pass: at once when no pass is running, otherwise between
   * steps, in request order. The same step requested again before it runs runs
   * once: steps coalesce by identity. The step receives the operation `activate`
   * returned, from the end of activation until the drop or the decision, and
   * `null` otherwise. It is called as a function, with no receiver, so pass a
   * bound method or an arrow.
   *
   * Acts only while this operation is the controller's current one, so a
   * retained `Drag` never reaches a later operation. Afterwards it does nothing:
   * cleanup after an operation belongs in `use`.
   *
   * Code outside a hook, such as a consumer's method or a frame callback, must
   * write operation state through this. Foreign code can run during any DOM write
   * the kernel makes, and a direct write would change the running step.
   */
  requestStep(step: (this: void, operation: Operation | null) => void): void;
  /** Acts only while this operation is current and undecided. */
  requestCancel(reason?: unknown): void;
}>;

/** `Drag` as the kernel writes it. No public entry exports it. */
export type KernelDrag<Operation> = Writable<Drag<Operation>>;
