import type { Admission } from './admission.ts';
import type { Drag } from './drag.ts';
import type { Outcome } from './outcome.ts';

/**
 * Asks for a drop's verdict, which `drop()` returns. It is called once, and may
 * return the verdict or a thenable for it. `signal` aborts when a cancel or a
 * destruction decides the outcome before the verdict arrives.
 */
export type VerdictAwaiter<Verdict> = (
  signal: AbortSignal,
) => Verdict | PromiseLike<Verdict>;

/**
 * One activated operation's hooks, from `start` to `end`. `activate` returns it,
 * and steps receive it.
 */
export interface BehaviorOperation<Verdict = unknown> {
  /** The consumer's notification. From here `end` is guaranteed. */
  start?(): void;
  move?(): void;
  /** Returns the verdict to wait for, or `null` to skip it. */
  drop?(): VerdictAwaiter<Verdict> | null;
  /**
   * The outcome is decided, and `drag.signal` has not aborted yet. Runs only if
   * `start` was reached.
   */
  settle?(outcome: Outcome<Verdict>): void;
  /**
   * Runs after release, in the same task as the decision. Focus returns after it,
   * so a reorder here keeps focus.
   */
  end?(outcome: Outcome<Verdict>): void;
}

/** What lasts as long as the controller: admission and activation. */
export interface Behavior<
  State = undefined,
  Verdict = unknown,
  Operation extends BehaviorOperation<Verdict> = BehaviorOperation<Verdict>,
> {
  /** Pointer travel that activates, in viewport pixels. Defaults to 8. */
  readonly threshold?: number;
  /** A primary press on the root. Return `null` to decline. */
  admit(event: PointerEvent): Admission<State> | null;
  /**
   * A key on the root. An admission runs one complete operation with no pointer:
   * activate, start, drop, settle and end. The key's default is then prevented.
   */
  command?(event: KeyboardEvent): Admission<State> | null;
  /**
   * Sets up the operation, once the pointer has crossed the threshold or `command`
   * has admitted a key. Do everything that can fail here. Return the operation,
   * whose hooks run until `end`, or `null` to decline quietly. A throw is a fault.
   * After `null` or a throw, neither `start` nor `end` runs.
   *
   * @param state - The `state` of the admission.
   */
  activate(drag: Drag<Operation>, state: State): Operation | null;
}
