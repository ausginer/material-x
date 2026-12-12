// Review probe of #721. Copied into tests/list/ to run, untracked, and removed
// after. It reads the values that L-2 mixes, with L-2's own setup, and the
// corners that a percentage in --md-list-item-container-shape draws.
import { afterEach, describe, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import {
  containerOf, cornersOf, finishTransitions, implementationOf, ITEM_CASES,
  mixedValuesOf, mountItem, pointerPress, pressOf, pressValueOf, seek,
} from './list-item-press.fixtures.ts';

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
  document.body.replaceChildren();
});

describe.each(ITEM_CASES)('%s', (_, tag, actions) => {
  it('L-2 reading', async () => {
    const item = await mountItem(tag, { actions });
    await pointerPress(implementationOf(item));
    finishTransitions(item);
    seek(pressOf(item), 139);
    const [rest, pressed] = mixedValuesOf(containerOf(item));
    expect.soft(JSON.stringify({ rest, pressed, value: pressValueOf(item), corners: cornersOf(containerOf(item)), focus: item.matches(':focus-within'), hover: item.matches(':hover') }), 'PROBE ' + tag + ' ' + actions).toBe('x');
  });
});

it('percent public shape', async () => {
  const item = await mountItem('mx-list-button-item');
  item.style.setProperty('--md-list-item-container-shape', '50%');
  const item2 = await mountItem('mx-list-item');
  item2.style.setProperty('--md-list-item-container-shape', '50%');
  await new Promise((r) => requestAnimationFrame(() => r(null)));
  finishTransitions(item);
  expect.soft(JSON.stringify({ button: getComputedStyle(containerOf(item)).borderTopLeftRadius, rest: getComputedStyle(containerOf(item)).getPropertyValue('--_rest-container-shape'), static: getComputedStyle(item2).borderTopLeftRadius }), 'PROBE percent').toBe('x');
});
