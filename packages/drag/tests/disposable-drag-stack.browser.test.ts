/** `drag:DRD-80` properties 1 to 3: the disposer stack and its polyfill. */
import { describe, expect, it } from 'vitest';
import { createDisposableDragStack } from '../src/kernel/disposable-drag-stack.ts';
import { DisposableStackPolyfill } from '../src/kernel/disposable-stack-polyfill.ts';

describe('DisposableStackPolyfill', () => {
  it('should run its callbacks last in first out', () => {
    const stack = new DisposableStackPolyfill();
    const log: string[] = [];

    stack.defer(() => {
      log.push('first');
    });
    stack.defer(() => {
      log.push('second');
    });
    stack.defer(() => {
      log.push('third');
    });
    stack.dispose();

    expect(log).toEqual(['third', 'second', 'first']);
  });

  it('should do nothing on a second dispose', () => {
    const stack = new DisposableStackPolyfill();
    let runs = 0;

    stack.defer(() => {
      runs += 1;
    });
    stack.dispose();
    stack.dispose();

    expect(runs).toBe(1);
  });
});

describe('createDisposableDragStack', () => {
  it.runIf('DisposableStack' in globalThis)(
    'should return the native stack where the engine has one',
    () => {
      expect(createDisposableDragStack()).toBeInstanceOf(DisposableStack);
    },
  );

  it.skipIf('DisposableStack' in globalThis)(
    'should return the polyfill where the engine has no native stack',
    () => {
      expect(createDisposableDragStack()).toBeInstanceOf(
        DisposableStackPolyfill,
      );
    },
  );
});
