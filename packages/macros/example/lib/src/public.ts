import { bind } from '@ydinjs/macros/bind.js';

/**
 * `@bind` on a public method: a field under the method's name binds it. The
 * plugin strips this module's types after the expansion, so rolldown reads
 * the field beside its method as JavaScript.
 */
export class PublicCounter {
  count = 0;

  increment(this: void): number;
  @bind
  increment(): number {
    this.count += 1;

    return this.count;
  }
}
