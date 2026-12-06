import { bind } from '@ydinjs/macros/bind.js';

/**
 * `@bind` on a public method. tsdown fails to build it: rolldown refuses the
 * expansion's field beside the method of the same name in a `.ts` module.
 */
export class PublicCounter {
  count = 0;

  @bind
  increment(): number {
    this.count += 1;

    return this.count;
  }
}
