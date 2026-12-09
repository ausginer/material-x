import { bind } from '@ydinjs/macros/bind.js';

/** A library's class: its users get a bound method and need no plugin. */
export class Counter {
  count = 0;

  increment(): number {
    this.count += 1;

    return this.count;
  }

  #report(this: void): string;
  @bind #report(): string {
    return `count is ${this.count}`;
  }

  /** The private method, detached: it stays bound to this instance. */
  reporter(): () => string {
    return this.#report;
  }
}
