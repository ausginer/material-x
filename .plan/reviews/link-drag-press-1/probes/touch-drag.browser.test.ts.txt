// Review probe of #726. Copied into tests/list/ to run, untracked, and removed
// after. A touch still in the ripple's delay when a drag starts from the
// target: `repo:RD-166` property 2 says it presses nothing. Playwright drives
// no touch drag, so the touch's pointer events and the `dragstart` are
// dispatched, and the timers are faked.
import { afterEach, expect, it, vi } from 'vitest';
import { implementationOf, mountItem, targetOf } from './list-item-press.fixtures.ts';

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

it('presses nothing for a touch in its delay when a drag starts', async () => {
  const item = await mountItem('mx-list-link-item');
  const target = implementationOf(item);
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  target.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true, isPrimary: true, pointerId: 7, pointerType: 'touch' }));
  vi.advanceTimersByTime(50);
  target.dispatchEvent(new DragEvent('dragstart', { bubbles: true, composed: true, cancelable: true }));
  vi.advanceTimersByTime(200);
  const afterDelay = targetOf(item);
  document.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, composed: true, isPrimary: true, pointerId: 7, pointerType: 'touch' }));
  vi.advanceTimersByTime(10);

  expect([afterDelay, targetOf(item)]).toEqual([null, null]);
});
