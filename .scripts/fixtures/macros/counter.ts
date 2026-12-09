import { bind } from '@ydinjs/macros/bind.js';

export class Counter {
  count = 0;

  increment(this: void): number;
  @bind
  increment(): number {
    this.count += 1;
    return this.count;
  }
}
