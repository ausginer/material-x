import { nameOf } from './name-of.ts';
import { once } from './once.ts';
import { bind } from '@ydinjs/macros/bind.js';

class Counter {
  count = 0;

  increment(this: void): void;
  @bind
  increment(): void {
    this.count += 1;
    render();
  }

  #describe(this: void, label: string): string;
  @bind #describe(label: string): string {
    return `${label}: count is ${this.count}`;
  }

  @once #firstSeen(): string {
    return `first seen at count ${this.count}`;
  }

  readCount(): string {
    const describe = this.#describe;

    return describe('a detached private method');
  }

  firstSeen(): string {
    // oxlint-disable-next-line typescript/unbound-method -- `@once` wraps it per instance and calls it on that instance
    const read = this.#firstSeen;

    return read();
  }

  static isPrivateBound(other: object): boolean {
    return #describe in other;
  }
}

const counter = new Counter();
const other = new Counter();
const out = document.querySelector('#out')!;

function render(): void {
  out.textContent = [
    counter.readCount(),
    `instance owns increment: ${Object.hasOwn(counter, 'increment')}`,
    `the prototype's increment is unbound: ${Counter.prototype.increment !== counter.increment}`,
    `two instances, two bound functions: ${counter.increment !== other.increment}`,
    `#describe in counter: ${Counter.isPrivateBound(counter)}, in {}: ${Counter.isPrivateBound({})}`,
    `@once, a macro of this project: ${counter.firstSeen()}`,
    `nameOf, a call macro of this project: ${nameOf(counter.increment)}`,
    `the class's source after expansion:\n${Counter.toString()}`,
  ].join('\n');
}

const { increment } = counter;
increment();
document.querySelector('#increment')!.addEventListener('click', increment);
