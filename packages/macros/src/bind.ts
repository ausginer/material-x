/**
 * Binds a method to each instance: every read of `this.method` or
 * `this.#method` gets one function bound to that instance. The build expands
 * it, so it never runs.
 *
 * Stands on a public or private instance method with a body, with no
 * arguments.
 *
 * A decorator doesn't change a method's type, so give each signature of a
 * `@bind` method a `this: void` overload, directly above the implementation,
 * whether or not anything reads the method detached. A linter's
 * `unbound-method` rule then accepts a detached read. `@ydinjs/macros` doesn't
 * check for the overload: a `@bind` method without it builds.
 *
 * @example
 * ```ts
 * class Menu {
 *   open(this: void): void;
 *   @bind
 *   open(): void {}
 *
 *   #onKey(this: void, event: KeyboardEvent): void;
 *   @bind #onKey(event: KeyboardEvent): void {}
 * }
 * ```
 */
export function bind<
  This,
  // oxlint-disable-next-line no-explicit-any
  Value extends (this: This, ...args: any[]) => unknown,
>(
  _method: Value,
  _context: ClassMethodDecoratorContext<This, Value> & { static: false },
): void {
  throw new Error('@bind runs only through @ydinjs/macros');
}
