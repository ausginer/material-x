/**
 * The item's reduced motion, in a file of its own. In WebKit, once the fill's
 * transition has run in a document, the item's sheet doesn't apply its
 * `prefers-reduced-motion` rule when the query starts to match. A fresh
 * document reads the item's own rule.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import {
  createBar,
  fillScale,
  fillTransition,
  selectFromComputedStyle,
} from './navigation.fixtures.ts';

describe('mx-navigation-item reduced motion', () => {
  afterEach(async () => {
    await commands.emulateReducedMotion(false);
  });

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
