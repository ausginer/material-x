/**
 * `drag:DRD-77` property 1: `requestStep` and `use` take a function and nothing
 * else, at a `Drag` and at the controller, and the function's type declares
 * `this: void`. Checked by `tsrs`, with no run.
 */
import { bind } from '@ydinjs/macros/bind.js';
import { assertType, describe, it } from 'vitest';
import {
  draggable,
  type BehaviorOperation,
  type Outcome,
} from '../src/draggable.ts';

const root = document.createElement('div');
const receiver = {};

function step(operation: BehaviorOperation | null): void {
  assertType(operation);
}

function dispose(outcome?: Outcome | null): void {
  assertType(outcome);
}

describe('drag:DRD-77 no receiver argument', () => {
  it('should refuse a second argument at a Drag', () => {
    draggable(root, {
      admit: () => null,
      activate(drag) {
        drag.requestStep(step);
        drag.use(dispose);
        // @ts-expect-error A step takes no receiver.
        drag.requestStep(step, receiver);
        // @ts-expect-error A disposer takes no receiver.
        drag.use(dispose, receiver);
        return null;
      },
    });
  });

  it('should refuse a second argument at the controller', () => {
    const panel = draggable(root, { admit: () => null, activate: () => null });

    panel.requestStep(step);
    panel.use(() => {
      dispose();
    });
    // @ts-expect-error A step takes no receiver.
    panel.requestStep(step, receiver);
    // @ts-expect-error A disposer takes no receiver.
    panel.use(dispose, receiver);
  });

  it('should refuse operation cleanup that takes an operation', () => {
    draggable(root, {
      admit: () => null,
      activate(drag) {
        // @ts-expect-error Operation cleanup receives nothing.
        drag.use((operation: BehaviorOperation) => {
          assertType(operation);
        });
        return null;
      },
    });
  });
});

describe('drag:DRD-79 a disposer takes no argument', () => {
  it('should refuse a disposer that declares a parameter at a Drag', () => {
    draggable(root, {
      admit: () => null,
      activate(drag) {
        // @ts-expect-error A disposer reads `drag.outcome`, and receives nothing.
        drag.use((outcome: Outcome | null) => {
          assertType(outcome);
        });
        return null;
      },
    });
  });
});

/** Methods that read their receiver: one declared on it, one bound. */
class Axis {
  count = 0;

  declared(this: Axis, operation?: BehaviorOperation | Outcome | null): void {
    this.count += operation ? 1 : 0;
  }

  bound(this: void, operation?: BehaviorOperation | Outcome | null): void;
  @bind
  bound(operation?: BehaviorOperation | Outcome | null): void {
    this.count += operation ? 1 : 0;
  }
}

describe('drag:DRD-77 property 1 this: void', () => {
  it('should refuse a method that declares another receiver at the four signatures', () => {
    const axis = new Axis();
    const panel = draggable(root, {
      admit: () => null,
      activate(drag) {
        // @ts-expect-error The step is called with no receiver.
        // oxlint-disable-next-line typescript/unbound-method -- never called: the row reads only its type
        drag.requestStep(axis.declared);
        // @ts-expect-error The disposer is called with no receiver.
        // oxlint-disable-next-line typescript/unbound-method -- never called: the row reads only its type
        drag.use(axis.declared);
        return null;
      },
    });

    // @ts-expect-error The step is called with no receiver.
    // oxlint-disable-next-line typescript/unbound-method -- never called: the row reads only its type
    panel.requestStep(axis.declared);
    // @ts-expect-error The disposer is called with no receiver.
    // oxlint-disable-next-line typescript/unbound-method -- never called: the row reads only its type
    panel.use(axis.declared);
  });

  it('should accept an arrow and a method with a this: void overload', () => {
    const axis = new Axis();
    const panel = draggable(root, {
      admit: () => null,
      activate(drag) {
        drag.requestStep((operation) => {
          axis.declared(operation);
        });
        drag.requestStep(axis.bound);
        drag.use(() => {
          axis.declared(drag.outcome);
        });
        drag.use(axis.bound);
        return null;
      },
    });

    panel.requestStep((operation) => {
      axis.declared(operation);
    });
    panel.requestStep(axis.bound);
    panel.use(() => {
      axis.declared();
    });
    panel.use(axis.bound);
  });
});
