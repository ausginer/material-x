import type { DisposableDragStack } from '../../src/kernel/disposable-drag-stack.ts';

/**
 * The class that the source projects' `Stack` builds, when a row names one.
 * `null` builds the module's own `Stack`. The setup file mocks
 * `disposable-drag-stack.ts` with a `Stack` that reads this at each
 * construction, because the setup file imports `Gesture` before any row file
 * runs, so a row file's own mock can't reach the owners.
 */
export const stackSubstitute: {
  Stack: (new () => DisposableDragStack) | null;
} = { Stack: null };
