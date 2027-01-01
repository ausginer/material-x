/**
 * `dropTargets()`: drag and drop for `freeDrag`. While the drag is over a
 * target, that target has the `data-drop-over` attribute, and the drop's request
 * names it. A composition without it carries none of this code.
 */
import { bind } from '@ydinjs/macros/bind.js';
import type { Drag } from '../draggable.ts';
import { FrameTask } from '../shared/invalidation.ts';

export type DropTargetsOptions = Readonly<{
  /**
   * The targets, pulled once per operation, at activation. Where targets
   * overlap, the first in the array wins.
   */
  targets(): readonly HTMLElement[];
}>;

/** What a drop-target capability may use of the operation. Nothing enforces it at runtime. */
export type DropTargetDrag = Pick<Drag, 'x' | 'y' | 'use' | 'requestStep'>;

/**
 * One operation's drop-target state. `freeDrag` creates it in `activate`, the
 * operation holds it, and the operation's release ends it.
 */
export interface DropTargetTracker {
  /** The target under the pointer at the last resolution, or `null`. */
  readonly current: HTMLElement | null;
  /** Called on each sample. It reads no layout, and resolves at the next frame, in a step. */
  move(): void;
  /** Called in the drop step. It resolves at the release position now. */
  drop(): void;
  /**
   * Called on scroll, resize and the controller's `invalidate()`, and at the drop
   * before `drop()`. It only marks the rects stale.
   */
  invalidate(): void;
}

/**
 * The value a `freeDrag` config holds as `targets`. It holds no state, so one
 * config serves every controller. `freeDrag` calls it once per operation, from
 * `activate`, after the lift's acquisition. Whatever it acquires is released
 * through `drag.use`, registered before it runs consumer code. A third party may
 * supply its own.
 */
export type DropTargets = (
  drag: DropTargetDrag,
  window: Window,
) => DropTargetTracker;

const OVER = 'data-drop-over';

class ElementTargetTracker implements DropTargetTracker {
  readonly #drag: DropTargetDrag;
  readonly #frame: FrameTask;
  readonly #rects: DOMRectReadOnly[] = [];
  readonly #elements: readonly HTMLElement[];
  #stale = true;
  #current: HTMLElement | null = null;

  constructor(
    drag: DropTargetDrag,
    window: Window,
    options: DropTargetsOptions,
  ) {
    this.#drag = drag;
    this.#frame = new FrameTask(window, () => {
      // A frame is foreign code, so its write goes through a step.
      drag.requestStep(this.#resolve);
    });

    // Registered before the consumer's `targets()` runs, so the release covers a
    // throw from it as well as a terminal, a cancel or destruction.
    drag.use(this.#release);
    this.#elements = options.targets();
  }

  get current(): HTMLElement | null {
    return this.#current;
  }

  move(): void {
    this.#frame.schedule();
  }

  drop(): void {
    this.#frame.cancel();
    this.#resolve();
  }

  invalidate(): void {
    this.#stale = true;
  }

  #mark(next: HTMLElement | null): void {
    if (next !== this.#current) {
      this.#current?.removeAttribute(OVER);
      next?.setAttribute(OVER, '');
      this.#current = next;
    }
  }

  /**
   * Reads layout only when stale, and allocates nothing otherwise. Bound, because
   * a frame passes it to `requestStep` alone.
   */
  #resolve(this: void): void;
  @bind
  #resolve(): void {
    if (this.#stale) {
      this.#stale = false;

      for (let i = 0; i < this.#elements.length; i += 1) {
        this.#rects[i] = this.#elements[i]!.getBoundingClientRect();
      }
    }

    const { x, y } = this.#drag;
    let hit: HTMLElement | null = null;

    for (let i = 0; i < this.#elements.length && !hit; i += 1) {
      const rect = this.#rects[i]!;

      if (
        x >= rect.left &&
        x < rect.right &&
        y >= rect.top &&
        y < rect.bottom
      ) {
        hit = this.#elements[i]!;
      }
    }

    this.#mark(hit);
  }

  /** Bound, because the constructor passes it to `use` alone. */
  #release(this: void): void;
  @bind
  #release(): void {
    this.#frame.cancel();
    this.#mark(null);
  }
}

/**
 * Adds drag and drop to `freeDrag`: the target under the pointer has the
 * `data-drop-over` attribute during the drag, so a page can style it, and the
 * request of the drop names it. Give it to `freeDrag` as `targets`.
 *
 * In this example, a card moves into the zone that it is dropped on:
 *
 * ```ts given card: HTMLElement
 * import { freeDrag, FreeDragResolution } from '@ydinjs/drag/free-drag.js';
 *
 * freeDrag(card, {
 *   targets: dropTargets({
 *     targets: () => [...document.querySelectorAll<HTMLElement>('.zone')],
 *   }),
 *   onDrop: ({ target }) =>
 *     target ? FreeDragResolution.accept() : FreeDragResolution.reject(),
 *   onEnd(result) {
 *     if (result.type === 'accepted') {
 *       result.request.target!.append(card);
 *     }
 *   },
 * });
 * ```
 *
 * Commit an accepted drop in `onEnd`, as here. Without that, the dragged element is
 * back at its old place after the drop.
 *
 * The attribute follows the pointer at most once per frame, and is removed however
 * the drag ends. The targets are measured at the first use in each drag, after a
 * scroll, a resize or the controller's `invalidate()`, and at the drop. Call
 * `invalidate()` when they move for another reason.
 */
export function dropTargets(options: DropTargetsOptions): DropTargets {
  return (drag, window) => new ElementTargetTracker(drag, window, options);
}
