// Review probe of #721 (untracked while run): a pressed mx-list-link-item
// dragged off itself, and the static item's hover while pressed off itself.
import { afterEach, expect, it } from 'vitest';
import { commands } from 'vitest/browser';
import { nextFrame } from '../browser.ts';
import {
  centerOf, implementationOf, mountItem, pointerPress, pressesOf, targetOf,
} from './list-item-press.fixtures.ts';

afterEach(async () => {
  await commands.pointerRelease().catch(() => {});
  document.body.replaceChildren();
});

it('link item dragged off while pressed', async () => {
  const item = await mountItem('mx-list-link-item');
  const events: string[] = [];
  for (const type of ['pointercancel', 'pointerup', 'dragstart', 'dragend']) {
    document.addEventListener(type, () => events.push(type), true);
  }
  await pointerPress(implementationOf(item));
  const [x, y] = centerOf(implementationOf(item));
  await commands.pointerMove(x, y + 400, 3);
  await nextFrame();
  await nextFrame();
  const during = { target: targetOf(item), springs: pressesOf(item).length, events: [...events] };
  await commands.pointerRelease();
  await nextFrame();
  const after = { target: targetOf(item), events: [...events] };
  await pointerPress(document.body);
  await commands.pointerRelease();
  const later = { target: targetOf(item), events: [...events] };
  expect.soft(JSON.stringify({ during, after, later }), 'PROBE link-drag').toBe('x');
});

it('static item hover and active while pressed off itself', async () => {
  const item = await mountItem('mx-list-item');
  await commands.pointerPress(...centerOf(item));
  const [x, y] = centerOf(item);
  await commands.pointerMove(x, y + 400, 3);
  await nextFrame();
  expect.soft(JSON.stringify({ hover: item.matches(':hover'), active: item.matches(':active') }), 'PROBE static').toBe('x');
});
