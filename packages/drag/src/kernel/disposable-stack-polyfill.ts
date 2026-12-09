// TODO: delete this module, and the test for `DisposableStack` in `Stack`'s
// definition in `disposable-drag-stack.ts`, once every engine the package
// supports ships `DisposableStack`. On 2026-12-09, Safari doesn't.

import type { DisposableDragStack } from './disposable-drag-stack.ts';

/**
 * `DisposableDragStack` for an engine without `DisposableStack`. It catches
 * nothing, so it has no `SuppressedError`.
 */
export class DisposableStackPolyfill implements DisposableDragStack {
  readonly #callbacks: Array<() => void> = [];

  defer(onDispose: () => void): void {
    this.#callbacks.push(onDispose);
  }

  /** Last in first out. Empties the stack, so a second call does nothing. */
  dispose(): void {
    for (
      let onDispose = this.#callbacks.pop();
      onDispose;
      onDispose = this.#callbacks.pop()
    ) {
      onDispose();
    }
  }
}
