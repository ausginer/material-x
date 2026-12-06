import type { Macro } from '@ydinjs/macros';

/**
 * `@once`'s expansion, a macro of the example's own project: a wrap per
 * instance. The method takes a new name, and a field under its old name holds
 * this instance's wrap of the bound method.
 */
export const once: Macro = {
  decorator(context) {
    const { decorator, target } = context;
    if (
      target.type !== 'MethodDefinition' ||
      target.kind !== 'method' ||
      target.static ||
      target.key.type !== 'PrivateIdentifier'
    ) {
      return context.error(
        decorator,
        'once-target',
        '@once stands only on a private instance method',
      );
    }
    const name = target.key.name;
    const renamed = context.uniqueName(`#${name}`);
    context.rename(target, renamed);
    context.insertAtBodyStart(
      `\n  #${name} = ((method) => { let called = false; let result; return (...args) => called ? result : ((called = true), (result = method(...args))); })(this.${renamed}.bind(this));`,
    );

    return undefined;
  },
};
