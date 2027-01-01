/**
 * The public authoring API and the single-pass kernel behind it.
 *
 * The library runs only inside a pass: one synchronous run from a native event,
 * a frame, a settled verdict or a request made while idle. Passes do not nest. A
 * pass is a sequence of steps. Foreign code reached during a step can only fill
 * a request slot, and `#applyRequests` is the one reader of the slots, between
 * steps.
 *
 * A behavior receives `Drag`, which has no path to the session, and a step
 * receives the behavior's operation.
 */
import { bind } from '@ydinjs/macros/bind.js';
import { DragFault } from '../fault.ts';
import type { Admission } from './admission.ts';
import type { Behavior, BehaviorOperation } from './behavior.ts';
import { Stack, type DisposableDragStack } from './disposable-drag-stack.ts';
import type { Fallible } from './drag.ts';
import { Session } from './session.ts';

/**
 * What the page holds of a `draggable`: it cancels the current operation, runs a
 * step in it, and ends the controller. Call each method on the controller, as in
 * `controller.requestDestroy()`: a method may depend on the controller as its
 * receiver.
 */
export interface DraggableController<Operation> {
  /**
   * Runs `step` with the current operation, while no hook and no other step runs.
   * Write an operation's state through it from code outside a hook, such as a method
   * that the page calls. `Drag.requestStep` does the same for one operation alone,
   * and says when the step runs.
   *
   * The same function requested again before it runs runs once.
   *
   * @param step - Receives the operation that `activate` returned, from the end of
   *   activation until the drop or the decision, and `null` otherwise. It is called
   *   as a function, with no receiver, so pass a bound method or an arrow.
   */
  requestStep(step: (this: void, operation: Operation | null) => void): void;
  /**
   * Cancels the current operation, and gives `reason` to its outcome. An outcome
   * that is already decided stands. Nothing happens on an idle controller.
   */
  requestCancel(reason?: unknown): void;
  /**
   * Ends the controller: it removes the listeners of the root, releases a running
   * operation without its `settle` and `end`, and runs the disposers of `use`. Every
   * call returns one promise, settled after that teardown.
   */
  requestDestroy(): Promise<void>;
  /**
   * Controller-lifetime cleanup: runs on destruction, last in first out, and
   * every disposer runs whatever another one throws. Added after teardown, it
   * runs at once. It is called as a function, with no receiver, so pass a bound
   * method or an arrow, as in `controller.use(() => lifter.cancelLanding())`.
   * Every call is its own entry, so a disposer registered twice runs twice.
   */
  use(dispose: (this: void) => void): void;
}

const DEFAULT_THRESHOLD = 8;

/**
 * Events a controller of this library copy has admitted. Bubbling reaches the
 * innermost root first, so the innermost admitting root wins and an outer root
 * sees only what its inner roots declined.
 */
const admitted = new WeakSet<Event>();

/**
 * Whether a hop before the subject is marked `data-drag-ignore`. The consumer
 * owns that attribute, and the library infers nothing about element types.
 */
function ownsInteraction(event: Event, subject: EventTarget): boolean {
  for (const hop of event.composedPath()) {
    if (hop === subject) {
      return false;
    }

    // A path also holds the shadow roots, the document and the window.
    if ((hop as Partial<Element>).matches?.('[data-drag-ignore]')) {
      return true;
    }
  }

  return false;
}

type Step<Operation extends BehaviorOperation> = (
  this: void,
  operation: Operation | null,
) => void;

type Disposer = (this: void) => void;

/**
 * What exists across operations or with no operation: the root's listeners,
 * admission, the pass, the deferred steps, destruction, the reader and the slot
 * that holds the current session. Its members without `#` are the public
 * methods and the session's way in. `draggable` returns the instance typed as
 * `DraggableController`, which names only the public methods.
 */
export class Gesture<
  State,
  Verdict,
  Operation extends BehaviorOperation<Verdict>,
>
  implements DraggableController<Operation>, Fallible
{
  readonly #root: HTMLElement;
  readonly #behavior: Behavior<State, Verdict, Operation>;
  readonly #window: Window & typeof globalThis;
  readonly #threshold: number;
  readonly #listeners = new AbortController();
  /** Controller-lifetime cleanup, run at teardown, last in first out. */
  readonly #disposers: DisposableDragStack = new Stack();

  /**
   * Deferred steps, the next one last: a request adds at the front and the
   * reader takes from the back. Empty on the hot path.
   */
  readonly #steps: Array<Step<Operation>> = [];

  #session: Session<State, Verdict, Operation> | null = null;
  #running = false;

  /** Set by the first destruction request, which also closes the controller. */
  #destroyed: Promise<void> | null = null;
  /** The destruction request slot: non-null until teardown has been applied. */
  #resolveDestroyed: (() => void) | null = null;

  constructor(
    root: HTMLElement,
    behavior: Behavior<State, Verdict, Operation>,
  ) {
    this.#root = root;
    this.#behavior = behavior;
    this.#window = root.ownerDocument.defaultView!;
    this.#threshold = behavior.threshold ?? DEFAULT_THRESHOLD;

    root.addEventListener('pointerdown', this, {
      signal: this.#listeners.signal,
    });

    if (behavior.command) {
      root.addEventListener('keydown', this, {
        signal: this.#listeners.signal,
      });
    }
  }

  /**
   * The one pass: runs `step`, if any, as its first step, called with
   * `argument` and no receiver, then the reader. A throw from `step` is a fault.
   *
   * - **Input** passes the receiving object's bound private method and the
   *   event. A running pass refuses it, and it is lost.
   * - **A request** that has filled its slot passes nothing. A running pass's
   *   reader applies it.
   * - **A step requested while idle** passes the step and the operation.
   * - **A verdict's fault while idle** passes the bound `raise` and the error.
   *
   * After teardown, everything is refused. Destruction requested while idle is
   * not refused, because its slot is still filled. Nothing is allocated here, so
   * a pointer sample allocates nothing.
   */
  enter(): void;
  enter<A>(step: (this: void, argument: A) => void, argument: A): void;
  enter(
    step?: (this: void, argument: unknown) => void,
    argument?: unknown,
  ): void {
    if (this.#running || (this.#destroyed && !this.#resolveDestroyed)) {
      return;
    }

    this.#running = true;

    try {
      if (step) {
        try {
          step(argument);
        } catch (error) {
          this.raise(error);
        }
      }

      this.#applyRequests();
    } finally {
      this.#running = false;
    }
  }

  handleEvent(event: KeyboardEvent | PointerEvent): void {
    if (event.type === 'pointerdown') {
      this.enter(this.#press, event as PointerEvent);
    } else {
      this.enter(this.#command, event as KeyboardEvent);
    }
  }

  /**
   * Reports when caught, and decides if nothing has. The slot is filled before
   * the report, because `reportError` dispatches synchronously and a listener's
   * cancel must find the outcome already decided.
   */
  raise(this: void, error: unknown): void;
  @bind
  raise(error: unknown): void {
    const fault = new DragFault(error);

    this.#session?.decide(fault, 'fault');
    reportError(fault);
  }

  /**
   * A verdict's fault: raised in the running pass, whose reader then applies it,
   * or else in a new pass.
   */
  raiseInPass(error: unknown): void {
    if (this.#running) {
      this.raise(error);
    } else {
      this.enter(this.raise, error);
    }
  }

  /** Clears the slot. The session calls it when its operation ends. */
  detach(): void {
    this.#session = null;
  }

  /** The session's `Drag` forwards its steps here. */
  requestStep(step: Step<Operation>): void {
    if (this.#destroyed) {
      return;
    }

    if (this.#running) {
      // Steps coalesce by identity. A running step is no longer waiting, so a
      // request it makes for itself adds it again.
      if (!this.#steps.includes(step)) {
        this.#steps.unshift(step);
      }
    } else {
      // Requested while idle, the step is the first step of its own pass. The
      // list stays empty, so an idle request allocates nothing.
      this.enter(step, this.#session ? this.#session.stepTarget() : null);
    }
  }

  requestCancel(reason?: unknown): void {
    if (this.#session) {
      this.#session.decide(reason, 'request');
      this.enter();
    }
  }

  requestDestroy(): Promise<void> {
    if (!this.#destroyed) {
      this.#destroyed = new Promise((resolve) => {
        this.#resolveDestroyed = resolve;
      });
      this.enter();
    }

    return this.#destroyed;
  }

  use(dispose: Disposer): void {
    const run = () => {
      try {
        dispose();
      } catch (error) {
        this.raise(error);
      }
    };

    if (this.#destroyed && !this.#resolveDestroyed) {
      run();
    } else {
      // Every registration is its own entry, so the same disposer runs once per
      // call.
      this.#disposers.defer(run);
    }
  }

  /**
   * Between steps, the one reader of the slots. Precedence is statement order:
   * destruction, deferred steps, then the session's decision and its next step.
   * A request made by anything run here is seen on the next turn.
   */
  #applyRequests(): void {
    for (;;) {
      try {
        if (this.#resolveDestroyed) {
          this.#teardown();
          return;
        }

        if (this.#steps.length > 0) {
          this.#steps.pop()!(this.#session ? this.#session.stepTarget() : null);
        } else if (!this.#session?.advance()) {
          return;
        }
      } catch (error) {
        this.raise(error);
      }
    }
  }

  #press(this: void, event: PointerEvent): void;
  @bind
  #press(event: PointerEvent): void {
    if (
      event.button === 0 &&
      event.isPrimary &&
      !this.#session &&
      !admitted.has(event)
    ) {
      const admission = this.#behavior.admit(event);

      if (
        admission &&
        !ownsInteraction(event, admission.handle ?? admission.item)
      ) {
        admitted.add(event);
        this.#open(
          admission,
          event.clientX,
          event.clientY,
          event.timeStamp,
          event.pointerId,
        );
      }
    }
  }

  #command(this: void, event: KeyboardEvent): void;
  @bind
  #command(event: KeyboardEvent): void {
    if (this.#session || admitted.has(event)) {
      return;
    }

    const admission = this.#behavior.command!(event);

    if (
      admission &&
      !ownsInteraction(event, admission.handle ?? admission.item)
    ) {
      admitted.add(event);
      event.preventDefault();
      this.#open(admission, 0, 0, event.timeStamp);
    }
  }

  #open(
    admission: Admission<State>,
    x: number,
    y: number,
    timeStamp: number,
    pointerId?: number,
  ): void {
    this.#session = new Session(
      this,
      this.#behavior,
      this.#root,
      this.#window,
      this.#threshold,
      admission,
      x,
      y,
      timeStamp,
      pointerId,
    );
  }

  /** Destruction applied: closed first, then everything released, once. */
  #teardown(): void {
    // Taken before they are cleared.
    const session = this.#session;
    const resolveDestroyed = this.#resolveDestroyed!;

    this.#resolveDestroyed = null;
    this.#session = null;
    this.#steps.length = 0;
    session?.terminate();

    // Last in first out. A `use` from a disposer runs at once, because the
    // destruction slot is already cleared.
    this.#disposers.dispose();
    this.#listeners.abort();
    resolveDestroyed();
  }
}
