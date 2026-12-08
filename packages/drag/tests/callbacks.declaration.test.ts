/**
 * `drag:DRD-77` property 1: `requestStep` and `use` take a function and nothing
 * else, at a `Drag` and at the controller. Checked by `tsrs`, with no run.
 */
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
        // @ts-expect-error Operation cleanup receives an outcome, not an operation.
        drag.use((operation: BehaviorOperation) => {
          assertType(operation);
        });
        return null;
      },
    });
  });
});
