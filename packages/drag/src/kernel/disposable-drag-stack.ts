import { DisposableStackPolyfill } from './disposable-stack-polyfill.ts';

/**
 * The part of `DisposableStack` that drag uses. No callback throws: the owner
 * wraps each one to report its throw. Whether the stack is closed is its
 * owner's state, so the owner runs a late callback itself instead of deferring
 * it.
 */
export interface DisposableDragStack {
  defer(onDispose: () => void): void;
  dispose(): void;
}

const Stack: new () => DisposableDragStack =
  'DisposableStack' in globalThis ? DisposableStack : DisposableStackPolyfill;

/**
 * The engine's `DisposableStack` where it has one, and the polyfill otherwise.
 */
export function createDisposableDragStack(): DisposableDragStack {
  return new Stack();
}
