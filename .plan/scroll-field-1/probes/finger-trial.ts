// Runs another probe of the scroll field with a trial for the second recheck's recheck-2-1 (#956) written into the built script.
// It is a reading and no code to copy.
//   TRIAL=<finger|move|offset> [FLING=1] DISPLAY=:96 node .plan/scroll-field-1/probes/finger-trial.ts <the probe> [its arguments]
// With FLING, the finger of recheck-2-firefox-finger.ts lifts while it moves.
// @ts-nocheck
import { spawnSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const TRIALS = {
  // A page's write doesn't hold the field under a finger that is down.
  finger: [['hold ??= "until-act";', 'if (!isTouched) hold ??= "until-act";']],
  // A page's write holds the field, and the finger's next move ends that.
  move: [
    [
      'scroller.addEventListener("touchend", release);',
      'scroller.addEventListener("touchmove", () => { if (hold === "until-act") hold = null; }, { passive: true }); scroller.addEventListener("touchend", release);',
    ],
  ],
  // As `finger`, and the part of a row that the finger has gone past the number stays.
  offset: [
    ['hold ??= "until-act";', 'if (!isTouched) hold ??= "until-act";'],
    [
      'if (isPlaced) present();',
      'if (isPlaced) { const part = isTouched ? scroller.scrollTop - middle * rowHeight() : 0; present(); if (part) { scroller.scrollTo({ top: middle * rowHeight() + part, behavior: "instant" }); top = scroller.scrollTop; } }',
    ],
  ],
};
const [, , probe, ...args] = process.argv;
const changes = TRIALS[process.env.TRIAL] ?? [];
const plugin =
  "{ name: 'trial', transform(code, id) { if (!id.endsWith('/hooks/useScrolling.js')) return null; let next = code; for (const [from, to] of " +
  JSON.stringify(changes) +
  ") { if (!next.includes(from)) throw new Error('not found: ' + from); next = next.replace(from, () => to); } return next; } },";
let text = readFileSync(probe, 'utf8');
const swap = (from, to) => {
  if (!text.includes(from)) throw new Error('not in the probe: ' + from);
  text = text.replace(from, () => to);
};
if (changes.length)
  if (text.includes('plugins: [')) swap('plugins: [', 'plugins: [' + plugin);
  else
    swap(
      "platform: 'browser',",
      "platform: 'browser', plugins: [" + plugin + '],',
    );
if (process.env.FLING) swap('await sleep(100);', '');
const copy = join(dirname(probe), '.trial-' + process.pid + '.ts');
writeFileSync(copy, text);
try {
  console.log(
    '# trial: ' +
      (process.env.TRIAL ?? 'none') +
      (process.env.FLING ? ', the finger lifts while it moves' : ''),
  );
  process.exitCode = spawnSync('node', [copy, ...args], {
    stdio: 'inherit',
  }).status;
} finally {
  rmSync(copy, { force: true });
}
