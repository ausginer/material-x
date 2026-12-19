/**
 * The item's reduced motion: with `prefers-reduced-motion: reduce`, a selected
 * item shows its full indicator at once.
 */
import { describe, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import {
  createBar,
  fillScale,
  fillTransition,
  selectFromComputedStyle,
} from './navigation.fixtures.ts';

describe('mx-navigation-item reduced motion', { tags: ['playwright'] }, () => {
  it('should show the full indicator at once with reduced motion', async () => {
    await commands.emulateReducedMotion(true);
    const { items } = await createBar();
    const item = items[1]!;

    selectFromComputedStyle(item);

    expect([fillTransition(item), fillScale(item)]).toEqual([
      undefined,
      [1, 1],
    ]);
  });
});
