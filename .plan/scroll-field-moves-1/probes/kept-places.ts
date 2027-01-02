// The trial of `repo:RD-225`'s amendment of 2026-12-31: the rows keep their places while a movement goes on.
// It runs the feature proof's probe with one more variant, `kept`, and three more parts: edges, pair and race.
// The variant is useScrolling.ts of 6119a9f37 with kept-places.patch.txt. It is diagnostic, and no code to copy.
//   Xvfb :98 -screen 0 1280x1000x24 &
//   DISPLAY=:98 node .plan/scroll-field-moves-1/probes/kept-places.ts <chromium|firefox|webkit> <part> [runs] [kept|head|before]
// Run it from the repository's root, with material-x built.
// @ts-nocheck
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const PROOF = '.plan/reviews/scroll-field-moves-1/probes/feature-proof.ts';
const SOURCE = 'packages/material-x/src/scroll-field/hooks/useScrolling.ts';
const PARTS = String.raw`
if (part === 'edges') {
  // The ends of a list whose first number changes during a movement, against a list that is so from the start.
  const users = {
    '5 notches up, 120ms apart': async () => {
      for (let i = 0; i < 5; i += 1) {
        await notch(-1);
        await wait(120);
      }
    },
    '5 notches up, 1s, and one more': async () => {
      for (let i = 0; i < 5; i += 1) {
        await notch(-1);
        await wait(120);
      }
      await wait(1000);
      await notch(-1);
    },
    '5 quick ArrowUp': async () => {
      await page.evaluate(() => f.focus());
      for (let i = 0; i < 5; i += 1) await page.keyboard.press('ArrowUp');
    },
  };
  for (const [title, attributes, act] of [
    ['min 38', { value: '40', min: '38' }, ''],
    ['min 38 for 0 at the 1st input', { value: '40' }, 'if (n === 1) f.min = 38;'],
    ['min 0', { value: '40' }, ''],
    ['min 0 for 37 at the 1st input', { value: '40', min: '37' }, 'if (n === 1) f.min = 0;'],
    ['no loop, from 3', { value: '3' }, ''],
    ['loop removed at the 1st input, from 3', { value: '3', loop: '' }, 'if (n === 1) f.loop = false;'],
    ['loop, from 3', { value: '3', loop: '' }, ''],
    ['loop set at the 1st input, from 3', { value: '3' }, 'if (n === 1) f.loop = true;'],
  ])
    for (const [user, does] of Object.entries(users)) {
      const all = [];
      for (let i = 0; i < RUNS; i += 1) {
        at = await make({ max: '1000', ...attributes }, act);
        await hover(at);
        await does();
        await still();
        all.push((await read()).replace(/, back.*/, ''));
      }
      print(user + ': ' + title, all);
    }
}
if (part === 'pair') {
  // Two fields of a range. Each input of the first one, which a script moves by a number every 60ms, changes the first number of the second one, which the user scrolls.
  for (const isChanged of [false, true]) {
    const all = [];
    for (let i = 0; i < RUNS; i += 1) {
      at = await make({ value: '40', max: '1000' });
      await hover(at);
      await page.evaluate((changes) => {
        let start = 0;
        window.timer = setInterval(() => {
          start += 1;
          if (changes && start < 20) f.min = start;
        }, 60);
      }, isChanged);
      for (let k = 0; k < 5; k += 1) {
        await notch();
        await wait(120);
      }
      await still();
      await page.evaluate(() => clearInterval(timer));
      all.push(await read());
    }
    print('5 notches, 120ms apart, ' + (isChanged ? 'min one more every 60ms' : 'no act'), all);
  }
}
if (part === 'fling') {
  // A fling, with the place that the finger left at and the one of the first scrollend. That is where the glide ended,
  // except with the variant head, whose own scroll gives one while the finger is still down. A place has the value and the part of a row,
  // so 50 and 0.85 is 49.85.
  for (const title of ['no act', 'another max', 'another min', 'loop, set and removed']) {
    const all = [];
    for (let i = 0; i < RUNS; i += 1) {
      at = await make({ value: '40', max: '1000' }, CHANGES[title]);
      await page.evaluate(() => {
        const place = () => (Math.round(s.scrollTop) % 52) / 52;
        s.addEventListener('scrollend', () => { window.ended ??= f.value + ' and ' + place().toFixed(2); }, true);
        s.addEventListener('touchend', () => { window.left ??= f.value + ' and ' + place().toFixed(2); }, true);
        window.ended = undefined;
        window.left = undefined;
      });
      await fling(at);
      await still();
      all.push((await read()) + ', the glide ended at ' + (await page.evaluate(() => ended + ', left at ' + left)));
    }
    print('a fling: ' + title, all);
  }
}
if (part === 'race') {
  // The field rests on 40 and gets 1000 more numbers at its start. A notch comes within some milliseconds of that.
  for (const gap of [0, 3, 8, 12]) {
    const all = [];
    for (let i = 0; i < RUNS; i += 1) {
      at = await make({ value: '40', max: '1000' });
      await hover(at);
      await page.evaluate((ms) => {
        setTimeout(() => {
          f.min = -1000;
        }, 12 - ms);
      }, gap);
      await notch();
      await still();
      all.push(await read());
    }
    print('a notch sent about ' + (12 - gap) + 'ms before min 0 became -1000 at rest', all);
  }
}
`;

const [, , engine, part, runs = '5', variant = 'kept'] = process.argv;
const directory = mkdtempSync(join(tmpdir(), 'kept-places-'));
const trial = join(directory, 'useScrolling.ts');
// Beside this file, so that its imports resolve.
const probe = resolve(import.meta.dirname, `.kept-places-${process.pid}.ts`);

function replaceOnce(text, old, next) {
  if (text.split(old).length !== 2) {
    throw new Error(`not found once: ${old}`);
  }

  return text.replace(old, () => next);
}

try {
  writeFileSync(
    trial,
    execFileSync('git', ['show', `6119a9f37:${SOURCE}`], { encoding: 'utf8' }),
  );
  execFileSync('patch', [
    '--quiet',
    trial,
    resolve(import.meta.dirname, 'kept-places.patch.txt'),
  ]);

  let text = readFileSync(PROOF, 'utf8');
  text = replaceOnce(
    text,
    "        if (variant === 'before')",
    `        if (variant === 'kept')
          return {
            code: (await import('node:fs'))
              .readFileSync(${JSON.stringify(trial)}, 'utf8')
              .replace("'../rows.ts'", "'../rows.js'")
              .replaceAll('--_places', names[0])
              .replaceAll('--_middle', names[1]),
            moduleType: 'ts',
          };
        if (variant === 'before')`,
  );
  text = replaceOnce(
    text,
    'await browser.close();',
    `${PARTS}\nawait browser.close();`,
  );
  writeFileSync(probe, text);
  const { status } = spawnSync(
    process.execPath,
    [probe, engine, part, runs, variant],
    { stdio: 'inherit' },
  );
  process.exitCode = status ?? 1;
} finally {
  rmSync(probe, { force: true });
  rmSync(directory, { recursive: true, force: true });
}
