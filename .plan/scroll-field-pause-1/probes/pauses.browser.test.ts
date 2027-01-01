// Copy to packages/material-x/tests/scroll-field/, with the fixtures of 5af64a08e beside it as held.fixtures.ts, and apply
// wheel-command.patch.txt. VITE_ONLY, VITE_HELD, VITE_BLOCKED, VITE_EVERY and VITE_N pick the runs. VITE_WAY is for a
// source with pause-ways.patch.txt of .plan/scroll-field-keys-1/probes/. Run it with --silent=false --reporter=verbose.
import { it, onTestFinished, vi } from 'vitest';
import { commands, server } from 'vitest/browser';
import type ScrollField from '../../src/scroll-field/scroll-field.ts';
import { centreOf, nextFrame } from '../browser.ts';
import {
  countChanges,
  createBox,
  createField,
  createPlainScroller,
  getScroller,
  holdMovement,
  readMiddle,
  recordEvents,
  REST_MS,
  ROW,
  turnWheel,
  whenFree,
  whenRested,
} from './held.fixtures.ts';

const N = Number(import.meta.env['VITE_N'] ?? 6);
const isChromium = server.browser === 'chromium';
function block() {
  const id = setInterval(
    () => {
      const until = performance.now() + 260;
      while (performance.now() < until);
    },
    Number(import.meta.env['VITE_EVERY'] ?? 600),
  );
  onTestFinished(() => clearInterval(id));
}
/** Each run of a 200ms timer, which the field alone has in these rows. */
const fires: number[] = [];
const real = window.setTimeout.bind(window);
window.setTimeout = ((run: () => void, ms?: number, ...rest: unknown[]) =>
  real(
    ms === 200
      ? () => {
          fires.push(performance.now());
          run();
        }
      : run,
    ms,
    ...rest,
  )) as typeof setTimeout;
/** When the browser made each event of the input, and when the page had it. */
function trace(field: ScrollField, type: string) {
  const made: number[] = [];
  const changes: number[] = [];
  const got: number[] = [];
  fires.length = 0;
  getScroller(field).addEventListener(
    type,
    (e) => {
      made.push(e.timeStamp);
      got.push(performance.now());
    },
    { passive: true },
  );
  field.addEventListener('change', () => changes.push(performance.now()));
  return () => {
    const gaps = made.slice(1).map((t, i) => Math.round(t - made[i]!));
    // The timer ended a movement between two steps. `made` is the time between the two as the browser made them, `waited` how long the second already waited.
    const between = fires.flatMap((f) => {
      const k = got.findIndex((g) => g > f);
      return k > 0
        ? [
            {
              step: k,
              made: Math.round(made[k]! - made[k - 1]!),
              got: Math.round(got[k]! - got[k - 1]!),
              waited: Math.round(f - made[k]!),
            },
          ]
        : [];
    });
    return {
      between,
      n: made.length,
      maxGap: Math.max(0, ...gaps),
      over200: gaps.filter((g) => g > 200).length,
      changesAt: changes.map((c) => Math.round(c - made[0]!)),
      stepsBeforeChange: changes.map((c) => made.filter((m) => m < c).length),
    };
  };
}
const ROWS: Record<string, (held: boolean) => Promise<unknown>> = {
  async small(isHeld) {
    const field = await createField({ value: '40' });
    const log = recordEvents(field);
    const read = trace(field, 'wheel');
    if (isHeld) {
      await whenFree();
      const h = holdMovement(field);
      await h.turnWheel(8, 26, 40);
      await h.rest();
    } else await turnWheel(field, 8, 26, 40);
    return {
      ok: field.value === 44 && countChanges(log) === 1,
      value: field.value,
      changes: countChanges(log),
      ...read(),
    };
  },
  async notches(isHeld) {
    const field = await createField({ max: '1000', value: '40' });
    const log = recordEvents(field);
    const read = trace(field, 'wheel');
    if (isHeld) {
      await whenFree();
      const h = holdMovement(field);
      await h.turnWheel(120, 40, 40);
      await h.rest();
    } else await turnWheel(field, 120, 40, 40);
    return {
      ok: field.value === 133 && countChanges(log) === 1,
      value: field.value,
      changes: countChanges(log),
      ...read(),
    };
  },
};

/** Steps that wait for no answer of the page, as a user's do. */
const free = async (
  field: ScrollField,
  deltaY: number,
  count: number,
  max: number,
) => {
  const log = recordEvents(field);
  const read = trace(field, 'wheel');
  let asked = 0;
  getScroller(field).addEventListener(
    'wheel',
    (e) => {
      asked += e.deltaY;
    },
    { passive: true },
  );
  const scroller = getScroller(field);
  const steps: [made: number, got: number][] = [];
  scroller.addEventListener(
    'wheel',
    (e) => {
      steps.push([e.timeStamp, performance.now()]);
    },
    { passive: true },
  );
  const ways: unknown[] = [];
  const go = scroller.scrollTo.bind(scroller);
  const spy = vi.spyOn(scroller, 'scrollTo').mockImplementation((...args) => {
    const now = performance.now();
    const from = scroller.scrollTop;
    setTimeout(
      () =>
        ways.push({
          rowsFrom: +(from / ROW).toFixed(2),
          to: (args[0] as ScrollToOptions).top! / ROW,
          sinceLastGot: Math.round(
            now - (steps.findLast(([, got]) => got <= now)?.[1] ?? now),
          ),
          waiting: steps.filter(([made, got]) => made < now && got > now)
            .length,
          later: steps.filter(([made]) => made >= now).length,
        }),
      2000,
    );
    go(...args);
  });
  const plain = await createPlainScroller();
  await commands.wheel(...centreOf(field), deltaY, count, -40);
  await whenRested(field);
  await whenRested(field);
  await new Promise((r) => {
    setTimeout(r, 2000);
  });
  spy.mockRestore();
  void plain;
  return {
    ways,
    ok: field.value === max && countChanges(log) === 1,
    value: field.value,
    changes: countChanges(log),
    asked,
    ...read(),
  };
};
ROWS['freeSmall'] = async () =>
  await free(await createField({ value: '40' }), 8, 26, 44);
ROWS['freeNotches'] = async () =>
  await free(await createField({ max: '1000', value: '40' }), 120, 40, 133);
/** The test's own steps come late, and the page isn't blocked. */
ROWS['lateNotches'] = async (isHeld) => {
  const field = await createField({ max: '1000', value: '40' });
  const log = recordEvents(field);
  const read = trace(field, 'wheel');
  await whenFree();
  const h = isHeld ? holdMovement(field) : undefined;
  for (let i = 0; i < 4; i += 1) {
    await commands.wheel(...centreOf(field), 120, 10, 40);
    const until = performance.now() + 300;
    while (performance.now() < until) await nextFrame();
  }
  await whenRested(field);
  if (h) await h.rest();
  return {
    ok: field.value === 133 && countChanges(log) === 1,
    value: field.value,
    changes: countChanges(log),
    ...read(),
  };
};
ROWS['lateSmall'] = async (isHeld) => {
  const field = await createField({ value: '40' });
  const log = recordEvents(field);
  const read = trace(field, 'wheel');
  await whenFree();
  const h = isHeld ? holdMovement(field) : undefined;
  for (let i = 0; i < 2; i += 1) {
    await commands.wheel(...centreOf(field), 8, 13, 40);
    const until = performance.now() + 300;
    while (performance.now() < until) await nextFrame();
  }
  await whenRested(field);
  if (h) await h.rest();
  return {
    ok: field.value === 44 && countChanges(log) === 1,
    value: field.value,
    changes: countChanges(log),
    ...read(),
  };
};
if (isChromium) {
  ROWS['disabled'] = async (isHeld) => {
    const field = await createField({ value: '40' });
    const log = recordEvents(field);
    const times: number[] = [];
    if (isHeld) {
      await whenFree();
      holdMovement(field);
    }
    field.addEventListener('input', () => {
      field.disabled = true;
      times.push(performance.now());
    });
    field.addEventListener('change', () => {
      times.push(performance.now());
    });
    const [x, y] = centreOf(field);
    await commands.touch('touchStart', [x, y]);
    let way = 0;
    while (!field.disabled) {
      way += 15;
      await commands.touch('touchMove', [x, y - way]);
    }
    if (isHeld) {
      const seen: number[] = [];
      for (const ms of [REST_MS / 2, REST_MS / 2 - 1, 1]) {
        way += 5;
        await commands.touch('touchMove', [x, y - way]);
        await nextFrame();
        await nextFrame();
        vi.advanceTimersByTime(ms);
        seen.push(countChanges(log));
      }
      await commands.touch('touchEnd');
      return {
        ok: String(seen) === '0,0,1' && String(log) === 'input 41,change 41',
        seen,
        log: String(log),
      };
    }
    const start = performance.now();
    while (performance.now() - start < 3 * REST_MS) {
      way += 5;
      await commands.touch('touchMove', [x, y - way]);
      await nextFrame();
    }
    const before = String(log);
    await commands.touch('touchEnd');
    await whenRested(field);
    const waited = Math.round(times[1]! - times[0]!);
    return {
      ok: before === 'input 41,change 41' && waited < 300,
      before,
      waited,
    };
  };
  ROWS['zoom'] = async (isHeld) => {
    const box = createBox('');
    const field = await createField({ value: '40' }, box);
    const log = recordEvents(field);
    const read = trace(field, 'touchmove');
    field.addEventListener('input', () => {
      if (field.value === 42) box.style.zoom = '1.25';
    });
    let h;
    if (isHeld) {
      await whenFree();
      h = holdMovement(field);
    }
    const [x, y] = centreOf(field);
    let at = y;
    await commands.touch('touchStart', [x, at]);
    while (at > y - 5 * ROW) {
      at -= Math.min(5, at - (y - 5 * ROW));
      await commands.touch('touchMove', [x, at]);
      await nextFrame();
    }
    let lifted = false;
    const up = new Promise<void>((resolve) => {
      getScroller(field).addEventListener(
        'touchend',
        () => {
          lifted = true;
          resolve();
        },
        { once: true, passive: true },
      );
    });
    await commands.touch('touchEnd');
    const liftedAtOnce = lifted;
    if (import.meta.env['VITE_UP']) await up;
    if (h) await h.rest();
    else await whenRested(field);
    return {
      ok: field.value === 42 && String(log) === 'input 41,input 42,change 42',
      value: field.value,
      middle: readMiddle(field).text,
      log: String(log),
      liftedAtOnce,
      ...read(),
    };
  };
}
(globalThis as any).__s = import.meta.env['VITE_WAY'] ?? 'none';
const ONLY = String(import.meta.env['VITE_ONLY'] ?? '');
for (const name of Object.keys(ROWS))
  if (ONLY && !ONLY.split(',').includes(name)) delete ROWS[name];
const HELD = String(import.meta.env['VITE_HELD'] ?? 'false,true')
  .split(',')
  .map((x) => x === 'true');
const BLOCKED = String(import.meta.env['VITE_BLOCKED'] ?? 'false,true')
  .split(',')
  .map((x) => x === 'true');
for (const [name, run] of Object.entries(ROWS))
  for (const isHeld of HELD)
    for (const isBlocked of BLOCKED)
      it(
        `${name} ${isHeld ? 'held' : 'asIs'} ${isBlocked ? 'blocked' : 'quiet'}`,
        { timeout: 300_000, tags: ['playwright'] },
        async () => {
          if (isBlocked) block();
          let good = 0;
          const bad: unknown[] = [];
          const fine: unknown[] = [];
          for (let i = 0; i < N; i += 1) {
            const r = (await run(isHeld)) as { ok: boolean };
            vi.useRealTimers();
            if (r.ok) {
              good += 1;
              fine.push(r);
            } else bad.push(r);
            for (const f of document.querySelectorAll('mx-scroll-field'))
              f.remove();
          }
          console.log(
            'READ ' +
              JSON.stringify({
                browser: server.browser,
                name,
                isHeld,
                isBlocked,
                good,
                of: N,
                bad: bad,
                fine: fine.slice(0, 3),
              }),
          );
        },
      );
