// Review probe of #721, run under the report's W7 (`disabled` ignored). Copied
// into tests/list/ to run, untracked, and removed after. It reads a disabled
// item's press one frame after a real pointer press, as the existing
// _disabled pointer input_ row reads its corner.
import { afterEach, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import { nextFrame } from '../browser.ts';
import { centerOf, cornersOf, implementationOf, mountItem, pressesOf, targetOf } from './list-item-press.fixtures.ts';
afterEach(async () => { await commands.pointerRelease().catch(() => {}); document.body.replaceChildren(); });
it.each(['mx-list-button-item', 'mx-list-link-item'] as const)('%s', async (tag) => {
  const item = await mountItem(tag, { disabled: true });
  const downs: string[] = [];
  implementationOf(item).addEventListener('pointerdown', () => downs.push('down'));
  const before = cornersOf(implementationOf(item))[0];
  await commands.pointerPress(...centerOf(item));
  await nextFrame();
  const p = pressesOf(item).at(-1);
  expect.soft(JSON.stringify({ downs, target: targetOf(item), time: p?.currentTime, before, after: cornersOf(implementationOf(item))[0] }), 'PROBE ' + tag).toBe('x');
});
