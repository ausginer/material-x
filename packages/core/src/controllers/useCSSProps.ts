import type { ControlledElement } from '../element.ts';
import { useConnected } from './useConnected.ts';

/**
 * Error thrown when a CSS variable cannot be parsed as the expected shape.
 */
export class CSSVariableError extends Error {
  override readonly name: string = this.constructor.name;

  /**
   * Creates a parse error for a CSS variable on a specific element.
   *
   * @param cssVar - Variable name or key used for reporting.
   * @param element - Element whose computed variable value was invalid.
   */
  constructor(cssVar: string, element: HTMLElement) {
    super(`Invalid value for ${cssVar} on element '${element.localName}'`);
  }
}

export type CSSPropParser<T> = (
  value: string,
  target: HTMLElement,
  name: `--${string}`,
) => T;

/**
 * Reads a CSS `<time>` in milliseconds, for a {@link CSSPropDescription}. A
 * value that ends in `ms`, in any case, is read in milliseconds, and any other
 * in seconds. A minifier such as lightningcss prints a time of 100 ms or more
 * in seconds and a shorter one in milliseconds, so a property can hold either.
 *
 * @throws {@link CSSVariableError} when the value has no number.
 */
export function parseMs(
  value: string,
  target: HTMLElement,
  name: `--${string}`,
): number {
  const result =
    parseFloat(value) * (value.slice(-2).toLowerCase() === 'ms' ? 1 : 1000);

  if (isNaN(result)) {
    throw new CSSVariableError(name, target);
  }

  return result;
}

export type CSSPropDescription<T> = readonly [
  name: `--${string}`,
  parse: CSSPropParser<T>,
];

export type CSSPropsResult<
  T extends Readonly<Record<PropertyKey, CSSPropDescription<any>>>,
> = Readonly<{
  [K in keyof T]: ReturnType<T[K][1]>;
}>;

/**
 * Gives a component's script the values that its styles keep in CSS variables,
 * such as the duration and the easing of an animation. They are read and parsed
 * once in a connection, so the browser doesn't have to compute the style at
 * each use.
 *
 * In this example, a component fades in with the timing of its styles:
 *
 * ```ts given host: import('../element.ts').ControlledElement
 * const getMotion = useCSSProps(host, {
 *   duration: ['--fade-duration', parseMs],
 *   easing: ['--fade-easing', String],
 * });
 *
 * function fadeIn() {
 *   host.animate({ opacity: [0, 1] }, getMotion());
 * }
 * ```
 *
 * The component calls `useCSSProps` in its constructor, and `fadeIn` at each
 * fade.
 *
 * The caller makes sure that:
 *
 * - The variables don't depend on the host's state. They are read at the first
 *   call of the returned function in a connection, and a later change doesn't
 *   reach the values until the host connects again.
 * - The returned function is called while the host is connected, so the caller
 *   ends its work when the host disconnects. On a disconnected host with no
 *   values kept, the style is empty, and a parser may throw.
 *
 * @typeParam T - Mapping from consumer-facing keys to CSS prop descriptions.
 * @param host - Element whose computed CSS variables should be read.
 * @param props - Mapping from output keys to CSS prop descriptions.
 * @param target - Element passed to each parse callback.
 * @returns Function that returns a readonly object containing parsed values
 *   under the same keys. An error that a parser throws is thrown by that call,
 *   and the next call reads again.
 */
export function useCSSProps<
  const T extends Readonly<Record<PropertyKey, CSSPropDescription<any>>>,
>(
  host: ControlledElement,
  props: T,
  target: HTMLElement = host,
): () => CSSPropsResult<T> {
  let result: Partial<Record<keyof T, unknown>> | null = null;

  useConnected(host, () => {
    result = null;
  });

  return () => {
    if (!result) {
      const styles = getComputedStyle(host);
      const values: Partial<Record<keyof T, unknown>> = {};

      for (const [key, [name, parse]] of Object.entries(props)) {
        values[key] = parse(styles.getPropertyValue(name).trim(), target, name);
      }

      // Assigned last, so that a read that throws isn't kept.
      result = values;
    }

    return result as CSSPropsResult<T>;
  };
}
