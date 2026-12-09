/**
 * The source projects' setup: the oracles wrap the classes in `src`.
 */
import { vi } from 'vitest';
import { Gesture } from '../../src/kernel/gesture.ts';
import { RectIndex } from '../../src/sortable/rect-index.ts';
import { installOracles } from './oracles.ts';

// A `Stack` that builds `stackSubstitute.Stack` when a row names one, and the
// module's own otherwise.
vi.mock(
  import('../../src/kernel/disposable-drag-stack.ts'),
  async (importOriginal) => {
    const original = await importOriginal();
    const { stackSubstitute } = await import('./stack-substitute.ts');

    return {
      ...original,
      Stack: new Proxy(original.Stack, {
        construct: () => new (stackSubstitute.Stack ?? original.Stack)(),
      }),
    };
  },
);

installOracles(RectIndex, Gesture);
