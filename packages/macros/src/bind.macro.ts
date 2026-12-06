import type { Macro } from './types.ts';

/**
 * `@bind`'s expansion: a wrap per instance that binds the method. A public
 * method stays on the prototype, and a field under its name binds it. A
 * private method takes a new name, and a field under its old name binds it.
 */
export const bind: Macro = {
  decorator(context) {
    const { decorator, target } = context;

    if (context.arguments) {
      context.error(decorator, 'bind-target', '@bind takes no arguments');
    }

    if (
      target.type !== 'MethodDefinition' ||
      target.kind !== 'method' ||
      target.static ||
      target.computed ||
      !target.value.body
    ) {
      context.error(
        decorator,
        'bind-target',
        '@bind stands only on an instance method with a body and a key that is not computed',
      );
    }

    context.wrapInstanceValue((method) => `${method}.bind(this)`);
  },
};
