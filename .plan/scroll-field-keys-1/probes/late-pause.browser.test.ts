// Copy to packages/material-x/tests/scroll-field/ and run it with --silent=false --reporter=verbose.
// A pause of the page that begins some time after the last move: does a move that comes less than 200ms after that one
// still belong to the movement? And how long after the last scroll event does the `change` come without a pause?
// @ts-nocheck
import { it } from 'vitest';
import { commands, server } from 'vitest/browser';
import { centreOf, nextFrame } from '../browser.ts';
import {
  createField,
  getScroller,
  recordEvents,
  ROW,
  whenFree,
  whenRested,
} from './scroll-field.fixtures.ts';

const N = 12;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
function block(ms) {
  const end = performance.now() + ms;
  while (performance.now() < end);
}
function report(name, seen) {
  console.log(
    'READ ' + JSON.stringify({ browser: server.browser, name, seen }),
  );
}

// The test stands in for the move that waits, as the rows do.
it.each([0, 100, 140, 160, 175, 190])(
  'stands in, a pause from %dms on',
  { timeout: 300_000 },
  async (from) => {
    const seen = {};
    for (let run = 0; run < N; run += 1) {
      const field = await createField({ value: '40' });
      const scroller = getScroller(field);
      const log = recordEvents(field);
      await whenFree();
      const turn = () => {
        for (let step = 0; step < 2; step += 1) {
          scroller.dispatchEvent(new WheelEvent('wheel', { deltaY: ROW / 2 }));
          scroller.scrollBy({ top: ROW / 2, behavior: 'instant' });
          scroller.dispatchEvent(new Event('scroll'));
        }
      };
      turn();
      await nextFrame();
      await nextFrame();
      scroller.dispatchEvent(new Event('scroll'));
      const start = performance.now();
      if (from) await sleep(from);
      const began = performance.now() - start;
      // A page that is already late by itself says nothing of this case.
      const isLate = began >= 198;
      block(260);
      await sleep(20);
      turn();
      await whenRested(field);
      const key = (isLate ? 'late ' : '') + log.join(' ');
      seen[key] = (seen[key] ?? 0) + 1;
      field.remove();
    }
    report('from ' + from, seen);
  },
);

it(
  'a real wheel whose next step comes in a pause that begins late',
  { timeout: 300_000, tags: ['playwright'] },
  async () => {
    const seen = [];
    for (let run = 0; run < 2 * N; run += 1) {
      const field = await createField({ value: '40' });
      const scroller = getScroller(field);
      const log = recordEvents(field);
      await whenFree();
      const made = [];
      scroller.addEventListener(
        'wheel',
        (event) => {
          made.push(event.timeStamp);
          if (made.length === 1) {
            setTimeout(() => block(150), 160);
          }
        },
        { passive: true },
      );
      await commands.wheel(...centreOf(field), ROW, 2, 165);
      await whenRested(field);
      seen.push(Math.round(made[1] - made[0]) + ': ' + log.join(' '));
      field.remove();
    }
    report('real wheel', seen);
  },
);

it('the change without a pause', { timeout: 300_000 }, async () => {
  const seen = [];
  for (let run = 0; run < 2 * N; run += 1) {
    const field = await createField({ value: '40' });
    const scroller = getScroller(field);
    await whenFree();
    let last = 0;
    let changed = 0;
    scroller.addEventListener('scroll', () => {
      last = performance.now();
    });
    field.addEventListener('change', () => {
      changed = performance.now();
    });
    scroller.scrollTo({ top: 42 * ROW, behavior: 'instant' });
    await whenRested(field);
    seen.push(Math.round(changed - last));
    field.remove();
  }
  report(
    'change',
    seen.toSorted((a, b) => a - b),
  );
});
