/**
 * The source text of an expression, as a string: `nameOf(counter)` is
 * `'counter'`. The build expands it with `name-of.macro.ts`.
 */
export function nameOf(_value: unknown): string {
  throw new Error('nameOf runs only through @ydinjs/macros');
}
