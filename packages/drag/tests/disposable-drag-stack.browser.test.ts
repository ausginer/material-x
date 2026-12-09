/**
 * `drag:DRD-80`: the disposer stack, its polyfill, and the two owners of a
 * stack, `Gesture` and the session, run over the polyfill in every engine.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Drag } from '../src/draggable.ts';
import type * as StackModule from '../src/kernel/disposable-drag-stack.ts';
import { DisposableStackPolyfill } from '../src/kernel/disposable-stack-polyfill.ts';
import {
  dragAndDrop,
  faultMessages,
  log,
  makeList,
  managed,
  targetOf,
} from './support/harness.ts';
import { stackSubstitute } from './support/stack-substitute.ts';

describe('DisposableStackPolyfill', () => {
  it('should run its callbacks last in first out', () => {
    const stack = new DisposableStackPolyfill();
    const order: string[] = [];

    stack.defer(() => {
      order.push('first');
    });
    stack.defer(() => {
      order.push('second');
    });
    stack.defer(() => {
      order.push('third');
    });
    stack.dispose();

    expect(order).toEqual(['third', 'second', 'first']);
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

describe('Stack', () => {
  // The source projects mock the module to substitute the polyfill per row, so
  // the module's own `Stack` is read from the module itself.
  const actual = async () =>
    await vi.importActual<typeof StackModule>(
      '../src/kernel/disposable-drag-stack.ts',
    );

  it.runIf('DisposableStack' in globalThis)(
    'should be the native stack where the engine has one',
    async () => {
      expect((await actual()).Stack).toBe(DisposableStack);
    },
  );

  it.skipIf('DisposableStack' in globalThis)(
    'should be the polyfill where the engine has no native stack',
    async () => {
      expect((await actual()).Stack).toBe(DisposableStackPolyfill);
    },
  );
});

describe('drag:DRD-80 the owners over DisposableStackPolyfill', () => {
  let built = 0;

  beforeEach(() => {
    built = 0;
    stackSubstitute.Stack = class extends DisposableStackPolyfill {
      constructor() {
        super();
        built += 1;
      }
    };
  });

  afterEach(() => {
    stackSubstitute.Stack = null;
  });

  it("should build the controller's and the session's stacks from the polyfill", async () => {
    const list = makeList(2);

    managed(list, {
      admit: (event) => ({ item: targetOf(event) }),
      activate: () => ({}),
    });
    await dragAndDrop('#r0', 30);

    expect(built).toBe(2);
  });

  it("should run a session's disposers last in first out at release", async () => {
    const list = makeList(2);

    managed(list, {
      admit: (event) => ({ item: targetOf(event) }),
      activate(drag) {
        drag.use(() => {
          log.push('first');
        });
        drag.use(() => {
          log.push('second');
        });
        return {};
      },
    });
    await dragAndDrop('#r0', 30);

    expect(log).toEqual(['second', 'first']);
  });

  it('should run every session disposer when one throws, and report the throw once', async () => {
    const list = makeList(2);

    managed(list, {
      admit: (event) => ({ item: targetOf(event) }),
      activate(drag) {
        drag.use(() => {
          log.push('first');
        });
        drag.use(() => {
          throw new Error('from a disposer');
        });
        drag.use(() => {
          log.push('last');
        });
        return {};
      },
    });
    await dragAndDrop('#r0', 30);

    expect({ log, faults: faultMessages() }).toEqual({
      log: ['last', 'first'],
      faults: ['from a disposer'],
    });
  });

  it('should run a session disposer used in the walk or after release at once', async () => {
    const list = makeList(2);
    let kept: Drag | null = null;

    managed(list, {
      admit: (event) => ({ item: targetOf(event) }),
      activate(drag) {
        kept = drag;
        drag.use(() => {
          log.push('first');
        });
        drag.use(() => {
          log.push('adder');
          drag.use(() => {
            log.push('nested');
          });
        });
        return {};
      },
    });
    await dragAndDrop('#r0', 30);
    kept!.use(() => {
      log.push('late');
    });

    expect(log).toEqual(['adder', 'nested', 'first', 'late']);
  });

  it("should run the controller's disposers last in first out at teardown", async () => {
    const list = makeList(2);
    const panel = managed(list, {
      admit: () => null,
      activate: () => null,
    });

    panel.use(() => {
      log.push('first');
    });
    panel.use(() => {
      log.push('second');
    });
    await panel.requestDestroy();

    expect(log).toEqual(['second', 'first']);
  });

  it('should run every controller disposer when one throws, and report the throw once', async () => {
    const list = makeList(2);
    const panel = managed(list, {
      admit: () => null,
      activate: () => null,
    });

    panel.use(() => {
      log.push('first');
    });
    panel.use(() => {
      throw new Error('from a disposer');
    });
    panel.use(() => {
      log.push('last');
    });
    await panel.requestDestroy();

    expect({ log, faults: faultMessages() }).toEqual({
      log: ['last', 'first'],
      faults: ['from a disposer'],
    });
  });

  it('should run a controller disposer used in the walk or after teardown at once', async () => {
    const list = makeList(2);
    const panel = managed(list, {
      admit: () => null,
      activate: () => null,
    });

    panel.use(() => {
      log.push('first');
    });
    panel.use(() => {
      log.push('adder');
      panel.use(() => {
        log.push('nested');
      });
    });
    await panel.requestDestroy();
    panel.use(() => {
      log.push('late');
    });

    expect(log).toEqual(['adder', 'nested', 'first', 'late']);
  });
});
