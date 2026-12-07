import { bind } from '@ydinjs/macros/bind.js';

export class Counter {
  count = 0;

  @bind
  increment(): number {
    this.count += 1;
    return this.count;
  }
}
