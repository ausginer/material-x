import type { Macro } from './types.ts';

/**
 * `@bind`'s expansion. A public method keeps its place on the prototype, and
 * a field under its name binds it. A private method takes a new name, and a
 * field under its old name binds it. The fields go first in the class body,
 * because a field placed earlier would read the unbound method.
 */
export const bind: Macro = {
  decorator(context) {
    const { decorator, target } = context;
    if (context.arguments) {
      return context.error(
        decorator,
        'bind-target',
        '@bind takes no arguments',
      );
    }
    if (
      target.type !== 'MethodDefinition' ||
      target.kind !== 'method' ||
      target.static ||
      target.computed ||
      !target.value.body
    ) {
      return context.error(
        decorator,
        'bind-target',
        '@bind stands only on an instance method with a body and a static name',
      );
    }
    const { key } = target;
    if (key.type === 'PrivateIdentifier') {
      const renamed = context.uniqueName(`#${key.name}`);
      context.rename(target, renamed);
      context.insertAtBodyStart(
        `\n  #${key.name} = this.${renamed}.bind(this);`,
      );
    } else if (key.type === 'Identifier') {
      context.insertAtBodyStart(
        `\n  ${key.name} = this.${key.name}.bind(this);`,
      );
    } else {
      context.error(decorator, 'bind-target', '@bind needs a named method');
    }

    return undefined;
  },
};
