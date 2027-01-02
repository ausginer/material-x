// What a key does that turns back while a wheel's glide goes on (#1272): the value right after the key has to stay,
// with no further input. report.md says how the other probe is run, and this one is run in the same way.
// @ts-nocheck
import { expect, it } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import { centreOf } from '../browser.ts';
import {
  createField,
  getRange,
  getScroller,
  readMiddle,
  whenRested,
  ROW,
} from './scroll-field.fixtures.ts';

const RUNS = 20;
const SERIES = {
  // A key after the browser's own glide, which the field didn't start.
  'glide, ArrowUp': { notches: 3, keys: '{ArrowUp}' },
  'glide, PageUp': { notches: 3, keys: '{PageUp}' },
  'long glide, ArrowUp': { notches: 8, keys: '{ArrowUp}' },
  // The same way as the glide, in which nothing has to turn.
  'glide, ArrowDown': { notches: 3, keys: '{ArrowDown}' },
};

it.each(Object.keys(SERIES))(
  'turns back with %s',
  { timeout: 300_000, tags: ['playwright'] },
  async (name) => {
    const { notches, keys } = SERIES[name];
    const results = [];
    for (let run = 0; run < RUNS; run += 1) {
      const field = await createField({ value: '40' });
      const scroller = getScroller(field);
      const log = [];
      let chosen;
      let after = 0;
      let at;
      let farthest;
      for (const type of ['input', 'change']) {
        field.addEventListener(type, () => {
          log.push(type[0] + field.value);
          if (chosen !== undefined && type === 'input') after += 1;
        });
      }
      getRange(field).focus();
      field.addEventListener('keydown', () => {
        at = scroller.scrollTop / ROW;
        queueMicrotask(() =>
          setTimeout(() => {
            chosen = field.value;
            farthest = scroller.scrollTop / ROW;
          }),
        );
      });
      scroller.addEventListener('scroll', () => {
        if (chosen !== undefined)
          farthest = Math.max(farthest, scroller.scrollTop / ROW);
      });
      await commands.wheel(...centreOf(field), 120, notches, 30);
      await userEvent.keyboard(keys);
      await whenRested(field);
      results.push({
        isRight:
          field.value === chosen &&
          after === 0 &&
          readMiddle(field).text === String(chosen),
        at: at.toFixed(2),
        chosen,
        value: field.value,
        after,
        farthest: farthest.toFixed(2),
        log: log.join(' '),
      });
      field.remove();
    }
    await commands.writeFile(
      './zz-glide-' +
        name.replaceAll(/\W+/g, '-') +
        '-' +
        server.browser +
        '.json',
      JSON.stringify(results),
    );
    expect(results.length).toBe(RUNS);
  },
);
