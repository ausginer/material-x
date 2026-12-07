import { describe, expect, it } from 'vitest';
import { Counter } from './fixtures/macros/counter.ts';

describe('a Node test project', () => {
  it('should expand @bind in a module that a test imports', () => {
    // eslint-disable-next-line @typescript-eslint/unbound-method -- @bind binds it to each instance
    const { increment } = new Counter();

    expect(increment()).toBe(1);
  });
});
