// Copy to packages/material-x/tests/scroll-field/zz-rk.browser.test.ts and run it with MX_TEST_ENGINES=<engine>. It writes
// zz-rk-*.json. The flings need Chromium.
// Real keys, a real wheel and a real press that turn a scroll back, with the page's main thread paused.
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

const RUNS = Number(20);
const MODES = ['none', 'aimed', 'random'];
const SERIES = ['arrows', 'page', 'glideUp', 'glidePage', 'press'];
const ALL = {
  arrows: {
    keys: '{ArrowDown}'.repeat(20) + '{ArrowUp}'.repeat(12),
    due: 48,
    events: 64,
  },
  page: { keys: '{ArrowDown}'.repeat(20) + '{PageUp}', due: 50, events: 42 },
  same: { keys: '{ArrowDown}'.repeat(10) + '{PageDown}', due: 60, events: 22 },
  glideUp: { notches: 3, keys: '{ArrowUp}' },
  glidePage: { notches: 3, keys: '{PageUp}' },
  glideDown: { notches: 3, keys: '{ArrowDown}' },
  home: { keys: '{ArrowDown}'.repeat(20) + '{Home}', due: 0, events: 42 },
  end: { keys: '{ArrowUp}'.repeat(20) + '{End}', due: 100, events: 42 },
  loopPage: {
    attrs: { value: '95', loop: '' },
    keys: '{ArrowDown}'.repeat(20) + '{PageUp}',
    due: 4,
    events: 42,
  },
  changed: {
    onInput: (f) => {
      f.max = f.max === 100 ? 101 : 100;
    },
    keys: '{ArrowDown}'.repeat(20) + '{ArrowUp}'.repeat(12),
    due: 48,
    events: 64,
  },
  flingUp: { fling: -200, keys: '{ArrowUp}' },
  flingPage: { fling: -200, keys: '{PageUp}' },
  press: { notches: 3, press: -1 },
};
function block(ms) {
  const t = performance.now();
  while (performance.now() - t < ms) {}
}
const cases = MODES.flatMap((mode) => SERIES.map((name) => ({ mode, name })));

it.each(cases)(
  '$mode $name',
  { timeout: 600_000, tags: ['playwright'] },
  async ({ mode, name }) => {
    const s = ALL[name];
    const results = [];
    for (let run = 0; run < RUNS; run += 1) {
      const field = await createField(s.attrs ?? { value: '40' });
      const scroller = getScroller(field);
      const log = [];
      const trace = [];
      const start = performance.now();
      const note = (t) =>
        trace.push(
          (performance.now() - start).toFixed(0) +
            ' ' +
            t +
            ' ' +
            (scroller.scrollTop / ROW).toFixed(2) +
            ' v' +
            field.value,
        );
      let chosen,
        after = 0,
        last = '',
        blocked = 0,
        acts = 0;
      for (const type of ['input', 'change'])
        field.addEventListener(type, () => {
          log.push(type[0] + field.value);
          note(type);
          if (chosen !== undefined) after += 1;
        });
      const act = (e) => {
        acts += 1;
        note(e.type + ' ' + (e.key ?? ''));
        last = e.key ?? 'press';
        setTimeout(() => {
          chosen = field.value;
          after = 0;
          note('chosen');
        });
        // mode 'atKey': the page pauses in the key's own task, after the field's listener
        if (
          mode === 'atKey' &&
          (s.press ? true : /Up/.test(last)) &&
          blocked < 1
        ) {
          blocked += 1;
          queueMicrotask(() => block(260));
        }
      };
      field.addEventListener('keydown', act);
      if (s.press) scroller.addEventListener('click', act);
      let prev = scroller.scrollTop;
      scroller.addEventListener('scroll', () => {
        note('scroll');
        const way = scroller.scrollTop - prev;
        prev = scroller.scrollTop;
        // mode 'aimed': one pause right after the first event that goes the old way after the turn
        if (
          mode === 'aimed' &&
          /Up|press/.test(last) &&
          way > 0 &&
          blocked < 1
        ) {
          blocked += 1;
          note('block');
          block(260);
          note('unblocked');
        }
      });
      scroller.addEventListener('scrollend', () => note('scrollend'));
      let timer;
      if (mode === 'random') {
        const tick = () => {
          note('block');
          block(260);
          timer = setTimeout(tick, 60 + Math.random() * 400);
        };
        timer = setTimeout(tick, Math.random() * 400);
      }
      if (s.onInput) field.addEventListener('input', () => s.onInput(field));
      getRange(field).focus();
      if (s.fling) {
        const [fx, fy] = centreOf(field);
        await commands.swipe([fx, fy], [fx, fy + s.fling], 30);
      }
      if (s.notches)
        await commands.wheel(...centreOf(field), 120, s.notches, 30);
      if (s.press) {
        const [x, y] = centreOf(field);
        await commands.pointerPress(x, y - ROW);
        await commands.pointerRelease();
      } else await userEvent.keyboard(s.keys);
      await whenRested(field);
      clearTimeout(timer);
      await new Promise((r) => setTimeout(r, 700));
      const middle = readMiddle(field).text;
      const isRight = s.due
        ? field.value === s.due &&
          log.length === s.events &&
          middle === String(s.due)
        : field.value === chosen && after === 0 && middle === String(chosen);
      results.push({
        isRight,
        value: field.value,
        middle,
        due: s.due ?? chosen,
        after,
        acts,
        blocked,
        log: log.slice(-16).join(' '),
        n: log.length,
        trace: trace.slice(-70),
      });
      field.remove();
    }
    await commands.writeFile(
      './zz-rk-' + mode + '-' + name + '-' + server.browser + '.json',
      JSON.stringify(results),
    );
    expect(results.length).toBe(RUNS);
  },
);
