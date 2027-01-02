// How a scroll field follows quick keys that turn back (#1272): each press, each scroll that the field starts, each
// scroll and scrollend, each frame, and each input, with their times. The report says how to run it.
// @ts-nocheck
import { expect, it } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import {
  createField,
  getRange,
  getScroller,
  readMiddle,
  whenRested,
  ROW,
} from './scroll-field.fixtures.ts';

const RUNS = 20;
// The second turns back with one key, which goes ten numbers.
const SERIES = {
  arrows: {
    keys: '{ArrowDown}'.repeat(20) + '{ArrowUp}'.repeat(12),
    value: 48,
    events: 64,
  },
  page: { keys: '{ArrowDown}'.repeat(20) + '{PageUp}', value: 50, events: 42 },
};

it.each(Object.keys(SERIES))(
  'traces a turn back with %s',
  { timeout: 300_000 },
  async (name) => {
    const { keys, value, events: due } = SERIES[name];
    const results = [];
    for (let run = 0; run < RUNS; run += 1) {
      const field = await createField({ value: '40' });
      const scroller = getScroller(field);
      const trace = [];
      const start = performance.now();
      const at = () => (performance.now() - start).toFixed(0).padStart(5);
      const row = () => (scroller.scrollTop / ROW).toFixed(2);
      let source = 'timer';
      let events = 0;
      let isOver = false;
      const log = (text) => trace.push(at() + ' ' + text);
      const { scrollTo } = scroller;
      scroller.scrollTo = (options) => {
        log(
          '    scrollTo ' +
            (options.top / ROW).toFixed(2) +
            ' ' +
            options.behavior +
            ' from ' +
            row() +
            ' in ' +
            source,
        );
        scrollTo.call(scroller, options);
      };
      const during = (type, text) => {
        // The capture listener on the root runs before the field's own.
        field.shadowRoot.addEventListener(
          type,
          (event) => {
            source = type;
            log(text(event));
            setTimeout(() => {
              source = 'timer';
            });
          },
          { capture: true },
        );
      };
      during(
        'keydown',
        ({ key, timeStamp }) =>
          key +
          ' (sent ' +
          (timeStamp - start).toFixed(0) +
          ') at ' +
          row() +
          ', value ' +
          field.value,
      );
      during('scroll', () => '  scroll ' + row());
      during('scrollend', () => '  scrollend ' + row());
      for (const type of ['input', 'change']) {
        field.addEventListener(type, () => {
          events += 1;
          log('    ' + type + ' ' + field.value + ' in ' + source);
        });
      }
      const tick = () => {
        if (!isOver) {
          log('  frame ' + row());
          requestAnimationFrame(tick);
        }
      };
      tick();
      getRange(field).focus();
      await userEvent.keyboard(keys);
      await whenRested(field);
      isOver = true;
      results.push({
        run,
        isRight: field.value === value && events === due,
        value: field.value,
        middle: readMiddle(field).text,
        events,
        trace,
      });
      field.remove();
    }
    await commands.writeFile(
      './zz-keys-' + name + '-' + server.browser + '.json',
      JSON.stringify(results),
    );
    expect(results.length).toBe(RUNS);
  },
);

// A scroll that tells of no finger and no wheel, as an assistive technology's, and goes on after quick keys.
it('goes on after quick keys', { timeout: 60_000 }, async () => {
  const results = [];
  for (const top of [80, 10]) {
    for (let run = 0; run < 5; run += 1) {
      const field = await createField({ value: '40' });
      const log = [];
      const trace = [];
      const start = performance.now();
      const scroller = getScroller(field);
      const note = (text) =>
        trace.push(
          (performance.now() - start).toFixed(0) +
            ' ' +
            text +
            ' ' +
            (scroller.scrollTop / ROW).toFixed(2) +
            ' value ' +
            field.value,
        );
      for (const type of ['scroll', 'scrollend', 'keydown']) {
        field.shadowRoot.addEventListener(type, () => note(type), {
          capture: true,
        });
      }
      const { scrollTo } = scroller;
      scroller.scrollTo = (options) => {
        note(
          'scrollTo ' +
            (options.top / ROW).toFixed(2) +
            ' ' +
            options.behavior +
            ' from',
        );
        scrollTo.call(scroller, options);
      };
      field.addEventListener('change', () => log.push(field.value));
      getRange(field).focus();
      await userEvent.keyboard('{ArrowDown}'.repeat(3));
      getScroller(field).scrollTo({ top: top * ROW, behavior: 'smooth' });
      await whenRested(field);
      results.push({
        isRight: field.value === top,
        value: field.value,
        events: 'to ' + top + ' changes ' + log.join(','),
        trace,
      });
      field.remove();
    }
  }
  await commands.writeFile(
    './zz-keys-unreported-' + server.browser + '.json',
    JSON.stringify(results),
  );
});
