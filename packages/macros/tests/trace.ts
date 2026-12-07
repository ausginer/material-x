// The helper of the test wrap macro `@traced`, imported by evaluated
// expansions. Each wrap counts its own calls, and records the function that it
// received.

type Method = (this: unknown, ...args: unknown[]) => unknown;

/** The functions that `trace` received, in order. */
export const received: Method[] = [];

export function trace(
  method: Method,
): (this: unknown, ...args: unknown[]) => [number, unknown] {
  received.push(method);
  let calls = 0;

  return function traced(this: unknown, ...args) {
    calls += 1;

    return [calls, method.apply(this, args)];
  };
}
