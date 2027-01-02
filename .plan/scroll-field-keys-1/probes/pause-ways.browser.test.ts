// Copy to packages/material-x/tests/scroll-field/ and apply pause-ways.patch.txt. Run it with --silent=false --reporter=verbose.
import { it } from 'vitest';
import { commands, server } from 'vitest/browser';
import type ScrollField from '../../src/scroll-field/scroll-field.ts';
import { centreOf, nextFrame } from '../browser.ts';
import {
  countChanges,
  createBox,
  createField,
  getScroller,
  recordEvents,
  ROW,
} from './scroll-field.fixtures.ts';

// How a field that has stood still for 200ms hears of the steps that the
// browser made while the page was blocked. `__s` picks the way in the patched
// source (pause-ways.patch.txt).
const env = import.meta.env as Record<string, string | undefined>;
const N = Number(env['VITE_N'] ?? 3);
const list = (name: string, all: string) => (env[name] ?? all).split(',');
const WAYS = list('VITE_WAYS', 'none,again,frame,frameLate,frame2,short');
const ENDS = list('VITE_ENDS', '0,190,197,205,230,260,400');
const CASES = list('VITE_CASES', 'small');

function busy(until: number) {
  while (performance.now() < until);
}
/** Waits for a `change` and for a second without another. */
async function settle(log: readonly string[]) {
  const start = performance.now();
  let seen = log.length;
  let since = start;
  while (performance.now() - start < 9000) {
    await nextFrame();
    if (log.length !== seen) {
      seen = log.length;
      since = performance.now();
    }
    if (log.at(-1)?.startsWith('change') && performance.now() - since > 1000)
      return;
  }
}
type Run = {
  ok: boolean;
  value: number;
  changes: number;
  made?: number;
  got?: number;
  waited?: number;
  afterLast: number;
  lateBy?: number;
};
async function run(name: string, end: number): Promise<Run> {
  const box = createBox('');
  const field = await createField(
    { value: '40', max: name === 'notches' ? '1000' : '100' },
    box,
  );
  const scroller = getScroller(field);
  const log = recordEvents(field);
  const isTouch = name === 'zoom' || name === 'drag';
  const steps: [made: number, got: number][] = [];
  let armed = false;
  let blockedAt = 0;
  let lastScroll = 0;
  let changed = 0;
  scroller.addEventListener(
    isTouch ? 'touchmove' : 'wheel',
    (e) => {
      steps.push([e.timeStamp, performance.now()]);
      if (!isTouch && steps.length === (name === 'small' ? 13 : 20))
        armed = true;
    },
    { passive: true },
  );
  field.addEventListener('input', () => {
    if (name === 'zoom' && field.value === 42) {
      box.style.zoom = '1.25';
      armed = true;
    }
  });
  field.addEventListener('change', () => {
    changed = performance.now();
  });
  // After the field's own listener, which starts the 200ms.
  scroller.addEventListener('scroll', () => {
    lastScroll = performance.now();
    if (armed && end && !blockedAt) {
      blockedAt = lastScroll;
      setTimeout(() => busy(blockedAt + end), 0);
    }
  });
  await new Promise((r) => {
    setTimeout(r, 300);
  });
  const [x, y] = centreOf(field);
  if (name === 'small') await commands.wheel(x, y, 8, 26, -40);
  else if (name === 'notches') await commands.wheel(x, y, 120, 40, -40);
  else await commands.swipe([x, y], [x, y - 5 * ROW], 1200);
  await settle(log);
  const want = { small: 44, notches: 133, zoom: 42, drag: 45 }[name]!;
  const k = blockedAt ? steps.findIndex(([, got]) => got > blockedAt + 50) : -1;
  return {
    ok: field.value === want && countChanges(log) === 1,
    value: field.value,
    changes: countChanges(log),
    ...(k > 0 && {
      made: Math.round(steps[k]![0] - steps[k - 1]![0]),
      got: Math.round(steps[k]![1] - steps[k - 1]![1]),
      waited: Math.round(blockedAt + end - steps[k]![0]),
    }),
    afterLast: Math.round(changed - lastScroll),
  };
}
for (const name of CASES)
  for (const way of WAYS)
    for (const end of ENDS)
      it(
        `${name} ${way} ${end}`,
        { timeout: 300_000, tags: ['playwright'] },
        async () => {
          (globalThis as any).__s = way;
          const runs: Run[] = [];
          for (let i = 0; i < N; i += 1) {
            runs.push(await run(name, Number(end)));
            document.querySelector('mx-scroll-field')?.parentElement?.remove();
          }
          console.log(
            'READ ' +
              JSON.stringify({
                browser: server.browser,
                name,
                way,
                end,
                right: runs.filter((r) => r.ok).length,
                of: N,
                runs,
              }),
          );
        },
      );
