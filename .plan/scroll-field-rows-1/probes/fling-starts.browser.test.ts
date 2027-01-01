// When does the field begin its own way after a fling, and which rule tells a cut fling from one that ran out (#1277 r4)?
// Copy the file to packages/material-x/tests/scroll-field/, add the command `cpu` of
// .plan/reviews/scroll-field-rows-1/checks/changes.txt when RATE isn't 1, and run there:
//   aube exec vitest run -c vitest.config.ts --silent=false --reporter=verbose --project '*browser*' <the copy>
// checks/fling-starts.txt has the readings and names the constants of each. This answers one question and is no draft of the row.
// @ts-nocheck
import { expect, it, onTestFinished, vi } from 'vitest';
import { commands } from 'vitest/browser';
import { centreOf } from '../browser.ts';
import {
  countChanges,
  createField,
  getScroller,
  readMiddle,
  recordEvents,
  REST_MS,
  ROW,
  whenRested,
} from './scroll-field.fixtures.ts';

const RUNS = 5;
/** Emulation.setCPUThrottlingRate. */
const RATE = 1;
/** The way of the finger in pixels. */
const WAY = 200;
/** One task of so many ms, 100ms after the fling's last `scroll`. */
const TASK = 0;
/** A task of so many ms after each `scroll`. */
const EACH = 0;
/** The same, in a frame's callback. */
const FRAME = 0;

const block = (ms) => {
  const since = performance.now();
  while (performance.now() - since < ms) {}
};

it.each(Array.from({ length: RUNS }, (_, i) => i))(
  'fling %i',
  { timeout: 60_000 },
  async () => {
    if (RATE !== 1) {
      await commands.cpu(RATE);
    }
    document.body.style.paddingBlockStart = '300px';
    onTestFinished(() => {
      document.body.style.paddingBlockStart = '';
    });
    const field = await createField({ max: '2000', value: '1000' });
    const log = recordEvents(field);
    const scroller = getScroller(field);
    let scrolled = Infinity;
    let hasEnded = false;
    // Both run before the field's own listeners.
    field.shadowRoot.addEventListener(
      'scroll',
      () => {
        scrolled = performance.now();
        hasEnded = false;
      },
      { capture: true },
    );
    field.shadowRoot.addEventListener(
      'scrollend',
      () => {
        hasEnded = true;
      },
      { capture: true },
    );
    const starts = [];
    const native = scroller.scrollTo.bind(scroller);
    vi.spyOn(scroller, 'scrollTo').mockImplementation((options) => {
      starts.push({
        place: +(scroller.scrollTop / ROW).toFixed(2),
        rest: Math.round(performance.now() - scrolled),
        hasEnded,
      });
      native(options);
    });
    let timer;
    let isDone = false;
    scroller.addEventListener('scroll', () => {
      if (TASK && !isDone && scroller.scrollTop > 1031 * ROW) {
        clearTimeout(timer);
        timer = setTimeout(() => {
          isDone = true;
          block(TASK);
        }, 100);
      }
      if (EACH && scroller.scrollTop > 1005 * ROW) {
        setTimeout(() => block(EACH));
      }
      if (FRAME && scroller.scrollTop > 1005 * ROW) {
        requestAnimationFrame(() => block(FRAME));
      }
    });
    const changed = new Promise((resolve) => {
      field.addEventListener('change', resolve, { once: true });
    });
    const [x, y] = centreOf(field);
    await commands.swipe([x, y], [x, y - WAY], 30);
    await whenRested(field);
    const isFixedWaitEnough = countChanges(log) > 0;
    await changed;
    await whenRested(field);

    const place = starts.at(-1)?.place ?? scroller.scrollTop / ROW;
    const isEarly = starts.some(
      (start) => !start.hasEnded && start.rest < REST_MS - 5,
    );
    const ok =
      !isEarly &&
      place > 1030 &&
      field.value === Math.round(place) &&
      readMiddle(field).offset === 0 &&
      countChanges(log) === 1;
    console.log(
      'FLING',
      JSON.stringify({
        ok,
        isEarly,
        value: field.value,
        changes: countChanges(log),
        isFixedWaitEnough,
        starts,
      }),
    );
    expect(ok).toBe(true);
  },
);
