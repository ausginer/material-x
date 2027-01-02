// Copy to packages/material-x/tests/scroll-field/ and apply pause-ways.patch.txt. Run it with --silent=false --reporter=verbose.
import { it } from 'vitest';
import { server, userEvent } from 'vitest/browser';
import { nextFrame } from '../browser.ts';
import {
  createBox,
  createField,
  getRange,
  getScroller,
  readMiddle,
  recordEvents,
  ROW,
  whenFree,
  whenRested,
} from './scroll-field.fixtures.ts';

// Can a row show in every run that a step that waits for a paused page belongs
// to the movement? The test stands in for that step: it comes 20ms after the
// pause, when the field's 200ms are long over. `__s` picks the way in the
// patched source (pause-ways.patch.txt).
const N = Number(import.meta.env['VITE_N'] ?? 10);
/**
 * Pauses the page for 260ms, and then gives what waited. The browser's own
 * events of the last move come before the pause.
 */
async function pause(then: () => void): Promise<void> {
  await nextFrame();
  await nextFrame();
  const until = performance.now() + 260;
  while (performance.now() < until);
  return new Promise((resolve) => {
    setTimeout(() => {
      then();
      resolve();
    }, 20);
  });
}
function to(scroller: HTMLElement, ...places: readonly number[]) {
  for (const place of places) {
    scroller.scrollTo({ top: place * ROW, behavior: 'instant' });
    scroller.dispatchEvent(new Event('scroll'));
  }
}
const ROWS: Record<string, () => Promise<string>> = {
  async small() {
    const field = await createField({ value: '40' });
    const scroller = getScroller(field);
    const log = recordEvents(field);
    await whenFree();
    const step = () => {
      scroller.dispatchEvent(new WheelEvent('wheel', { deltaY: 8 }));
      scroller.scrollBy({ top: 8, behavior: 'instant' });
      scroller.dispatchEvent(new Event('scroll'));
    };
    for (let i = 0; i < 13; i += 1) {
      step();
      await nextFrame();
    }
    await pause(step);
    for (let i = 0; i < 12; i += 1) {
      step();
      await nextFrame();
    }
    await whenRested(field);
    await whenRested(field);
    return log.join(' ') + ' | ' + readMiddle(field).text;
  },
  async key() {
    const field = await createField({ value: '40' });
    const scroller = getScroller(field);
    const log = recordEvents(field);
    await whenFree();
    field.addEventListener('keydown', () => to(scroller, 42, 44), {
      capture: true,
      once: true,
    });
    let waited: Promise<void> | undefined;
    field.addEventListener(
      'change',
      () => {
        to(scroller, 45.5, 47);
        waited = pause(() => to(scroller, 45, 43));
      },
      { once: true },
    );
    getRange(field).focus();
    await userEvent.keyboard('{ArrowUp}');
    await waited;
    await whenRested(field);
    await whenRested(field);
    return log.join(' ') + ' | ' + readMiddle(field).text;
  },
  async zoom() {
    const box = createBox('');
    const field = await createField({ value: '40' }, box);
    const scroller = getScroller(field);
    const log = recordEvents(field);
    await whenFree();
    to(scroller, 41, 42);
    box.style.zoom = '1.25';
    await nextFrame();
    await nextFrame();
    const by = (way: number) => {
      scroller.scrollBy({ top: way, behavior: 'instant' });
      scroller.dispatchEvent(new Event('scroll'));
    };
    by(8);
    await pause(() => by(1.2 * 1.25 * ROW));
    await whenRested(field);
    await whenRested(field);
    return log.join(' ') + ' | ' + readMiddle(field).text;
  },
};
for (const way of ['none', 'split50'])
  for (const [name, run] of Object.entries(ROWS))
    it(way + ' ' + name, { timeout: 300_000 }, async () => {
      (globalThis as any).__s = way;
      const seen: Record<string, number> = {};
      for (let i = 0; i < N; i += 1) {
        const r = await run();
        seen[r] = (seen[r] ?? 0) + 1;
        document.querySelectorAll('mx-scroll-field').forEach((f) => f.remove());
      }
      console.log(
        'READ ' + JSON.stringify({ browser: server.browser, way, name, seen }),
      );
    });
