import { bind } from '@ydinjs/macros/bind.js';
import { describe, expect, it } from 'vitest';

class Counter {
  count = 0;

  increment(this: void): number;
  @bind
  increment(): number {
    this.count += 1;

    return this.count;
  }

  #decrement(this: void): number;
  @bind
  #decrement(): number {
    this.count -= 1;

    return this.count;
  }

  get decrement(): () => number {
    return this.#decrement;
  }
}

// The shared Vite configuration runs `@ydinjs/macros`, so a module of this
// repository may use `@bind`, and the browser never sees the decorator.
describe('@bind', () => {
  it('should bind a public method to its instance', () => {
    const counter = new Counter();
    // The detached read is what the row tests, and `@bind` makes it safe.
    const { increment } = counter;

    expect(increment()).toBe(1);
  });

  it('should bind a private method to its instance', () => {
    const counter = new Counter();
    const { decrement } = counter;

    expect(decrement()).toBe(-1);
  });
});
