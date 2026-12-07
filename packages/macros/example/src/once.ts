/**
 * Runs a private method once per instance, and returns its first result on
 * every later call. The build expands it with `once.macro.ts`.
 */
export function once<
  This,
  // oxlint-disable-next-line no-explicit-any
  Value extends (this: This, ...args: any[]) => unknown,
>(
  _method: Value,
  _context: ClassMethodDecoratorContext<This, Value> & {
    static: false;
    private: true;
  },
): void {
  throw new Error('@once runs only through @ydinjs/macros');
}
