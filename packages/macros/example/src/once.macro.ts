import type { Macro } from '@ydinjs/macros';

/**
 * `@once`'s expansion, a macro of the example's own project: a wrap per
 * instance that returns the first result of the method it wraps.
 */
export const once: Macro = {
  decorator(context) {
    context.wrapInstanceValue(
      (method) =>
        `((method) => { let called = false; let result; return (...args) => called ? result : ((called = true), (result = method.apply(this, args))); })(${method})`,
    );
  },
};
