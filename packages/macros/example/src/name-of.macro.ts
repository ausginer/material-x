import type { Macro } from '@ydinjs/macros';

/**
 * `nameOf`'s expansion, a call macro of the example's own project: it
 * replaces the call with its argument's source text, as a string literal.
 */
export const nameOf: Macro = {
  call(context) {
    const [argument] = context.arguments;

    if (argument && context.arguments.length === 1) {
      context.replace(
        JSON.stringify(context.source.slice(argument.start, argument.end)),
      );
    } else {
      context.error(context.call, 'name-of', 'nameOf takes one argument');
    }
  },
};
