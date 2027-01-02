// Copy to packages/material-x/tests/scroll-field/ of 723f49a8f. VITE_ONLY, VITE_BLOCKED and VITE_N pick the runs.
// VITE_BLOCKED=true blocks the page for 260ms in every 600ms. VITE_GAP=true takes the frames from turnBack and turnBackHeld. Run one engine at a time, with --silent=false.
import { it, onTestFinished, vi } from 'vitest';
import { commands, server, userEvent } from 'vitest/browser';
import type ScrollField from '../../src/scroll-field/scroll-field.ts';
import { centreOf, nextFrame } from '../browser.ts';
import {
  countChanges,
  createField,
  getRange,
  getScroller,
  holdMovement,
  readMiddle,
  recordEvents,
  ROW,
  turnWheel,
  whenFree,
  whenRested,
  whenStill,
} from './scroll-field.fixtures.ts';

const N = Number(import.meta.env['VITE_N'] ?? 10);
const IS_BLOCKED = import.meta.env['VITE_BLOCKED'] === 'true';
const ONLY = String(import.meta.env['VITE_ONLY'] ?? '').split(',');

type Result = { ok: boolean; [name: string]: unknown };

const real = { set: window.setTimeout.bind(window) };
let lines: string[] = [];
let start = 0;
const at = (time = performance.now()) => Math.round(time - start);
const say = (text: string, time?: number) => lines.push(`${at(time)} ${text}`);

// The field's timers of its rest, with how late each ran.
window.setTimeout = ((run: () => void, ms?: number, ...rest: unknown[]) => {
  const due = performance.now() + (ms ?? 0);
  return real.set(
    ms === 200 || ms === 150 || ms === 50
      ? () => {
          say(`TIMER${ms} late ${Math.round(performance.now() - due)}`);
          run();
        }
      : run,
    ms,
    ...rest,
  );
}) as typeof setTimeout;

/** Records what the page sees of a field, and each gap of more than 60ms in its frames and in its tasks. */
function trace(field: ScrollField): () => void {
  lines = [];
  start = performance.now();
  const scroller = getScroller(field);
  const rows = () => (scroller.scrollTop / ROW).toFixed(2);
  for (const type of [
    'wheel',
    'touchstart',
    'touchmove',
    'touchend',
    'scroll',
    'scrollend',
  ]) {
    scroller.addEventListener(
      type,
      (event) =>
        say(
          `${type}@${rows()}${type.startsWith('scroll') ? '' : ` waited ${Math.round(performance.now() - event.timeStamp)}`}`,
        ),
      { passive: true },
    );
  }
  for (const type of ['input', 'change']) {
    field.addEventListener(type, () => say(`${type} ${field.value}`));
  }
  const go = scroller.scrollTo.bind(scroller);
  const spy = vi.spyOn(scroller, 'scrollTo').mockImplementation((...args) => {
    const options = args[0] as ScrollToOptions;
    say(
      `scrollTo ${(options.top! / ROW).toFixed(2)} ${options.behavior} from ${rows()}`,
    );
    go(...args);
  });
  let isOn = true;
  let frame = performance.now();
  const tick = (now: number) => {
    const seen = performance.now();
    if (seen - frame > 60) say(`FRAMEGAP ${Math.round(seen - frame)}`);
    frame = seen;
    void now;
    if (isOn) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  let task = performance.now();
  const id = setInterval(() => {
    const now = performance.now();
    if (now - task > 60) say(`TASKGAP ${Math.round(now - task)}`);
    task = now;
  }, 10);
  return () => {
    isOn = false;
    clearInterval(id);
    spy.mockRestore();
  };
}

/**
 * After the last key and one scroll event that still goes the old way, the field gets no scroll event for 300ms, as when
 * the browser draws no frame.
 */
function dropFrames(field: ScrollField): void {
  const scroller = getScroller(field);
  let until = 0;
  let keys = 0;
  let last = 0;
  field.addEventListener(
    'keydown',
    () => {
      keys += 1;
      last = scroller.scrollTop;
    },
    { capture: true },
  );
  for (const type of ['scroll', 'scrollend'])
    field.shadowRoot!.addEventListener(
      type,
      (event) => {
        if (performance.now() < until) {
          event.stopImmediatePropagation();
          return;
        }
        if (
          keys === 32 &&
          !until &&
          type === 'scroll' &&
          scroller.scrollTop > last
        ) {
          until = performance.now() + 300;
          say('GAP starts');
        }
      },
      { capture: true },
    );
}

const ROWS: Record<string, () => Promise<Result>> = {
  async smooth() {
    const field = await createField({ value: '40' });
    const log = recordEvents(field);
    const scroller = getScroller(field);
    await whenFree();
    const stop = trace(field);
    scroller.scrollTo({ top: 22.4 * ROW, behavior: 'instant' });
    await nextFrame();
    await nextFrame();
    const from = scroller.scrollTop;
    const until = performance.now() + 2000;
    while (scroller.scrollTop === from && performance.now() < until) {
      await new Promise((resolve) => real.set(resolve, 5));
    }
    say('TEST scrolls to 0');
    scroller.scrollTo({ top: 0, behavior: 'smooth' });
    await whenRested(field);
    stop();
    return {
      ok:
        field.value === 0 &&
        scroller.scrollTop === 0 &&
        countChanges(log) === 1,
      value: field.value,
      changes: countChanges(log),
    };
  },
  async lastStep() {
    const field = await createField({ value: '40' });
    const scroller = getScroller(field);
    if (ONLY.includes('lastStepHeld')) {
      await whenFree();
      holdMovement(field);
    }
    const stop = trace(field);
    const goings: number[] = [];
    vi.spyOn(scroller, 'scrollTo').mockImplementation((options) => {
      const { top } = options as unknown as ScrollToOptions;
      say(
        `GOES to ${(top! / ROW).toFixed(2)} from ${(scroller.scrollTop / ROW).toFixed(2)}`,
      );
      goings.push(top!);
    });
    field.shadowRoot!.addEventListener(
      'scrollend',
      (event) => {
        if (event.isTrusted) event.stopPropagation();
      },
      { capture: true },
    );
    const scroll = async (way: number) => {
      const scrolled = new Promise((resolve) => {
        scroller.addEventListener('scroll', resolve, { once: true });
      });
      say(`TEST moves by ${way}`);
      scroller.scrollTop += way;
      await scrolled;
    };
    scroller.dispatchEvent(
      new WheelEvent('wheel', { deltaY: 120, cancelable: true }),
    );
    await scroll(40);
    await scroll(70);
    const before = [...goings];
    await scroll(10);
    stop();
    return {
      ok: before.length === 0 && String(goings) === String(43 * ROW),
      before,
      goings,
    };
  },
  async turnBack() {
    const field = await createField({ value: '40' });
    const log = recordEvents(field);
    getRange(field).focus();
    if (import.meta.env['VITE_GAP'] === 'true') dropFrames(field);
    const stop = trace(field);
    await userEvent.keyboard('{ArrowDown}'.repeat(20) + '{ArrowUp}'.repeat(12));
    await whenRested(field);
    stop();
    return {
      ok:
        field.value === 48 &&
        log.length === 64 &&
        readMiddle(field).text === '48',
      value: field.value,
      events: log.length,
      middle: readMiddle(field).text,
    };
  },
  async turnBackHeld() {
    const field = await createField({ value: '40' });
    const log = recordEvents(field);
    await whenFree();
    const held = holdMovement(field);
    getRange(field).focus();
    if (import.meta.env['VITE_GAP'] === 'true') dropFrames(field);
    const stop = trace(field);
    await userEvent.keyboard('{ArrowDown}'.repeat(20) + '{ArrowUp}'.repeat(12));
    await whenStill(getScroller(field));
    await held.rest();
    stop();
    const { value } = field;
    return {
      ok: value === 48 && log.length === 64 && readMiddle(field).text === '48',
      value,
      events: log.length,
      middle: readMiddle(field).text,
    };
  },
  async writeBack() {
    const field = await createField({ value: '40' });
    field.addEventListener('input', () => {
      const { value } = field;
      field.value = value;
    });
    field.focus();
    const stop = trace(field);
    const tops: number[] = [];
    getScroller(field).addEventListener('scroll', () => {
      tops.push(getScroller(field).scrollTop);
    });
    await userEvent.keyboard('{ArrowDown}');
    await whenRested(field);
    stop();
    return {
      ok: tops.length > 2 && tops[0]! < 41 * ROW && tops.at(-1) === 41 * ROW,
      tops: tops.map((top) => +(top / ROW).toFixed(2)),
    };
  },
  async notches() {
    const field = await createField({ max: '1000', value: '40' });
    const log = recordEvents(field);
    const stop = trace(field);
    await turnWheel(field, 120, 40, 40);
    stop();
    return {
      ok: field.value === 133 && countChanges(log) === 1,
      value: field.value,
      changes: countChanges(log),
    };
  },
  async smoothHeld() {
    const field = await createField({ value: '40' });
    const log = recordEvents(field);
    const scroller = getScroller(field);
    await whenFree();
    const held = holdMovement(field);
    const stop = trace(field);
    const scrolled = new Promise((resolve) => {
      scroller.addEventListener('scroll', resolve, { once: true });
    });
    scroller.scrollTo({ top: 22.4 * ROW, behavior: 'instant' });
    await scrolled;
    vi.advanceTimersByTime(200);
    say('TEST scrolls to 0');
    scroller.scrollTo({ top: 0, behavior: 'smooth' });
    await whenStill(scroller);
    await held.rest();
    stop();
    return {
      ok:
        field.value === 0 &&
        scroller.scrollTop === 0 &&
        countChanges(log) === 1,
      value: field.value,
      changes: countChanges(log),
    };
  },
  async lastStepHeld() {
    return await ROWS['lastStep']!();
  },
  async smallHeldLate() {
    const field = await createField({ value: '40' });
    const log = recordEvents(field);
    await whenFree();
    const held = holdMovement(field);
    const stop = trace(field);
    for (let part = 0; part < 2; part += 1) {
      await commands.wheel(...centreOf(field), 8, 13, 40);
      const until = performance.now() + 300;
      while (performance.now() < until) await nextFrame();
    }
    await whenStill(getScroller(field));
    await held.rest();
    stop();
    return {
      ok: field.value === 44 && countChanges(log) === 1,
      value: field.value,
      changes: countChanges(log),
    };
  },
  /** The test makes the glide itself, and the twentieth notch comes 300ms late. */
  async notchesStandIn() {
    const field = await createField({ max: '1000', value: '40' });
    const scroller = getScroller(field);
    await whenFree();
    holdMovement(field);
    const stop = trace(field);
    const goings: number[] = [];
    vi.spyOn(scroller, 'scrollTo').mockImplementation((options) => {
      goings.push((options as unknown as ScrollToOptions).top! / ROW);
    });
    const scroll = async (way: number) => {
      const scrolled = new Promise((resolve) => {
        scroller.addEventListener('scroll', resolve, { once: true });
      });
      scroller.scrollTop += way;
      await scrolled;
    };
    for (let count = 0; count < 40; count += 1) {
      if (count === 20) await new Promise((resolve) => real.set(resolve, 300));
      scroller.dispatchEvent(
        new WheelEvent('wheel', { deltaY: 120, cancelable: true }),
      );
      await scroll(100);
    }
    const early = [...goings];
    for (const way of [700, 50, 50]) await scroll(way);
    stop();
    return {
      ok: early.length === 0 && String(goings) === '133',
      early,
      goings,
    };
  },
  async notchesHeld() {
    const field = await createField({ max: '1000', value: '40' });
    const log = recordEvents(field);
    await whenFree();
    const held = holdMovement(field);
    const stop = trace(field);
    await held.turnWheel(120, 40, 40);
    await held.rest();
    stop();
    return {
      ok: field.value === 133 && countChanges(log) === 1,
      value: field.value,
      changes: countChanges(log),
    };
  },
  /** Every tenth notch comes 300ms after the one before it. */
  async notchesHeldLate() {
    const field = await createField({ max: '1000', value: '40' });
    const log = recordEvents(field);
    await whenFree();
    const held = holdMovement(field);
    const stop = trace(field);
    for (let part = 0; part < 4; part += 1) {
      await commands.wheel(...centreOf(field), 120, 10, 40);
      const until = performance.now() + 300;
      while (performance.now() < until) await nextFrame();
    }
    await whenStill(getScroller(field));
    await held.rest();
    stop();
    return {
      ok: field.value === 133 && countChanges(log) === 1,
      value: field.value,
      changes: countChanges(log),
    };
  },
  async pageKeeps() {
    const field = await createField({ value: '40' });
    const log = recordEvents(field);
    const scroller = getScroller(field);
    field.addEventListener('input', () => {
      if (field.value > 42) {
        say(
          `PAGE writes 42 for ${field.value} at ${(scroller.scrollTop / ROW).toFixed(2)}`,
        );
        field.value = 42;
      }
    });
    const stop = trace(field);
    const [x, y] = centreOf(field);
    let finger = y;
    await commands.touch('touchStart', [x, finger]);
    for (const way of [-5 * ROW, 8 * ROW]) {
      const end = finger + way;
      say(`TEST turns to ${way / ROW} rows`);
      while (finger !== end) {
        finger += Math.sign(way) * Math.min(5, Math.abs(end - finger));
        await commands.touch('touchMove', [x, finger]);
        await nextFrame();
      }
    }
    say('TEST lifts');
    await commands.touch('touchEnd');
    await whenRested(field);
    stop();
    return {
      ok:
        field.value === 34 &&
        readMiddle(field).text === '34' &&
        countChanges(log) === 1,
      value: field.value,
      changes: countChanges(log),
    };
  },
};

for (const name of ONLY) {
  it(name, { timeout: 550_000, tags: ['playwright'] }, async () => {
    if (IS_BLOCKED) {
      const id = setInterval(() => {
        const until = performance.now() + 260;
        while (performance.now() < until);
      }, 600);
      onTestFinished(() => clearInterval(id));
    }
    let good = 0;
    let gaps = 0;
    for (let run = 0; run < N; run += 1) {
      const result = await ROWS[name]!();
      for (const field of document.querySelectorAll('mx-scroll-field'))
        field.remove();
      vi.useRealTimers();
      if (result.ok) good += 1;
      if (lines.some((line) => line.includes('GAP starts'))) gaps += 1;
      if (!result.ok || run === 0) {
        console.log(
          `READ ${server.browser} ${name} run ${run} ${JSON.stringify(result)}\n  ${lines.join(' | ')}`,
        );
      }
    }
    console.log(
      `READ ${server.browser} ${name} blocked=${IS_BLOCKED} good ${good} of ${N}, ${gaps} with the gap`,
    );
  });
}
