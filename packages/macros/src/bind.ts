/**
 * Binds a method to each instance: every read of `this.method` or
 * `this.#method` gets one function bound to that instance. The build expands
 * it, so it never runs.
 *
 * Stands on a public or private instance method with a body, with no
 * arguments.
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
