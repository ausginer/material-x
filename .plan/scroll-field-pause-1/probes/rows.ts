// Repeats rows of the scroll field's tests, in one engine, with a disturbance and a mutation of the field, and prints how many runs passed.
// Run it with Node from the repository's root: node .plan/scroll-field-pause-1/probes/rows.ts '<JSON of a Job>'
// It writes copies of the tests beside them, mutates the field's source, and takes both back. Don't run two at once in one worktree.
import { execFileSync, spawn } from 'node:child_process';
import { readFile, rm, writeFile } from 'node:fs/promises';

type Job = Readonly<{
  engine: 'chromium' | 'firefox' | 'webkit';
  /** A pattern of the rows' titles. */
  rows: string;
  file: 'scroll-field-scrolling' | 'scroll-field-zoom' | 'scroll-field';
  runs: number;
  /**
   * blocked: the page is blocked for 260ms in every 600ms. busy60: for up to 60ms in each frame. late300: a pause of 300ms within the steps.
   * late48: each step of a glide is 48ms late. oneframe: a smooth scroll is over in one frame. stalled: stall.sh stops Firefox's main process.
   * gap: after the 32nd key and one event that still goes the old way, the field gets no scroll event for 300ms.
   */
  with?: readonly string[];
  mutation?: keyof typeof MUTATIONS;
  /** The commit whose tests are read, and the worktree's without it. */
  tests?: string;
}>;

const REDRAWN = '        redraw(middle);\n      } else if (isPlaced)';
const afterRedraw = (code: string) =>
  [REDRAWN, REDRAWN.replace('\n', () => '\n        ' + code + '\n')] as const;

const MUTATIONS = {
  'a small step ends the movement at its scrollend': [
    'if (isGlideNearEnd(turn)) {\n        travel',
    'if (!isNotch(turn) || isGlideNearEnd(turn)) {\n        travel',
  ],
  'a notch ends the movement at its scrollend': [
    'if (isGlideNearEnd(turn)) {\n        travel',
    'if (isNotch(turn) || isGlideNearEnd(turn)) {\n        travel',
  ],
  'a small step has no number of its own': [
    'return closest === start && distanceTo(start) >= 1',
    'return false',
  ],
  'each notch is rounded by itself': [
    'asked: clamp(from + delta,',
    'asked: clamp(Math.ceil((from + delta) / height) * height,',
  ],
  'a notch forgets the ones before it': [
    'let from = turn?.asked ?? start * height;',
    'let from = start * height;',
  ],
  'a finger ends the hold after a zoom': [
    "if (hold === 'until-act') {",
    'if (hold) {',
  ],
  'a finger that is down holds the change of a disabled field': [
    '(isTouched && !scroller.inert)',
    'isTouched',
  ],
  'a touchmove starts the rest of a disabled field again': [
    "if (hold === 'until-act') {",
    "if (scroller.inert) wait();\n      if (hold === 'until-act') {",
  ],
  'a scroll event starts the rest of a disabled field again': [
    'for a finger that goes on.\n      if (!scroller.inert) {',
    'for a finger that goes on.\n      if (hold) {',
  ],
  W1: afterRedraw('travel(chosen);'),
  W2: afterRedraw(
    "scroller.scrollTo({ top: scroller.scrollTop, behavior: 'instant' });",
  ),
  W6: afterRedraw(
    'if (destination === null && chosen - rested >= 3) travel(chosen);',
  ),
  'the field goes back to its own number': [
    'if (left - nearest < rowHeight() / 2) {',
    'if (left - nearest < Infinity) {',
  ],
  'a notch starts from the place that is reached': [
    'let start = turn?.start ?? destination ?? rested;',
    'let start = turn?.start ?? reachedPlace();',
  ],
  'the field does not go on at the end of a glide': [
    '      isGlideNearEnd(turn) &&\n      (Math',
    '      false &&\n      (Math',
  ],
  'a number that is written back is put in the middle': [
    'if (nextIndex === index && nextRows === rows) {\n',
    'if (nextIndex === index && nextRows === rows) {\n        present();\n',
  ],
  "a finger's move does not end the hold": [
    "if (hold === 'until-act') {",
    'if (false) {',
  ],
  'the field never waits for an older scroll': [
    'olderSign = isReplacing ? undefined : 0;',
    'olderSign = 0;',
  ],
  /** No fault: it prints each scroll that the field ignores because it still holds its first number. */
  'trace of the hold': [
    '    if (hold) {\n      if',
    "    if (hold) {\n      if (hold === 'until-act') console.log('LEFT at a hold ' + Math.round(performance.now()) + ' ' + (scroller.scrollTop - middle * rowHeight()));\n      if",
  ],
  'one timer of 200ms': [
    'rest = setTimeout(() => {\n      rest = setTimeout(end, REST_END_MS);\n    }, REST_MS - REST_END_MS);',
    'rest = setTimeout(end, REST_MS);',
  ],
  'no comparison of the zoom at a scroll event': [
    'if (!hasPosition() || followZoom()) {\n      return;\n    }\n\n    if (hold)',
    'if (!hasPosition()) {\n      return;\n    }\n\n    if (hold)',
  ],
  'no comparison of the zoom at the end of the 200ms': [
    '!scroller.inert) || followZoom()) {',
    '!scroller.inert)) {',
  ],
} as const;

const TESTS = 'packages/material-x/tests/scroll-field/';
const SOURCE = 'packages/material-x/src/scroll-field/hooks/useScrolling.ts';
const PAUSE =
  'for (const end = performance.now() + 300; performance.now() < end; ) await nextFrame();';

const job = JSON.parse(process.argv[2]!) as Job;
const has = (name: string) => job.with?.includes(name) === true;

function swap(text: string, from: string, to: string): string {
  if (text.split(from).length !== 2) {
    throw new Error('not found once: ' + from);
  }

  return text.replace(from, () => to);
}
const read = async (path: string) =>
  job.tests
    ? execFileSync('git', ['show', job.tests + ':' + path], {
        encoding: 'utf8',
      })
    : await readFile(path, 'utf8');

let fixtures = await read(TESTS + 'scroll-field.fixtures.ts');
let tests = await read(TESTS + job.file + '.browser.test.ts');
tests = tests.replace('./scroll-field.fixtures.ts', './zz.fixtures.ts');

if (has('late300')) {
  fixtures = fixtures.replaceAll(
    'await commands.wheel(...centreOf(field), deltaY, count, gap);',
    () =>
      '{ const half = Math.ceil((count ?? 1) / 2); await commands.wheel(...centreOf(field), deltaY, half, gap); ' +
      PAUSE +
      ' if ((count ?? 1) > half) await commands.wheel(...centreOf(field), deltaY, (count ?? 1) - half, gap); }',
  );

  if (job.file === 'scroll-field-scrolling') {
    tests = swap(
      tests,
      'const end = at + way;\n',
      'const end = at + way;\n      let moves = 0;\n',
    );
    tests = swap(
      tests,
      'at += Math.sign(way) * Math.min(5, Math.abs(end - at));',
      'if (++moves === 26) ' +
        PAUSE +
        '\n        at += Math.sign(way) * Math.min(5, Math.abs(end - at));',
    );

    if (!job.tests) {
      tests = swap(
        tests,
        'count < 40; count += 1) {\n',
        'count < 40; count += 1) {\n      if (count === 20) ' + PAUSE + '\n',
      );
    }
  }
}

if (has('late48')) {
  fixtures = swap(
    fixtures,
    "behavior: 'instant' });\n    // oxlint-disable-next-line no-await-in-loop -- each frame follows the last\n    await nextFrame();",
    "behavior: 'instant' });\n    await nextFrame();\n    await new Promise((resolve) => setTimeout(resolve, 48));",
  );
}

if (has('gap')) {
  fixtures = swap(
    fixtures,
    '  container.append(field);\n  onTestFinished(() => field.remove());',
    '  container.append(field);\n  dropFrames(field);\n  onTestFinished(() => field.remove());',
  );
  fixtures +=
    "function dropFrames(field: ScrollField): void { const scroller = getScroller(field); let until = 0; let keys = 0; let last = 0; field.addEventListener('keydown', () => { keys += 1; last = scroller.scrollTop; }, { capture: true }); for (const type of ['scroll', 'scrollend']) field.shadowRoot!.addEventListener(type, (event) => { if (performance.now() < until) { event.stopImmediatePropagation(); return; } if (keys === 32 && !until && type === 'scroll' && scroller.scrollTop > last) { until = performance.now() + 300; console.log('LEFT at a gap'); } }, { capture: true }); }\n";
}

if (
  job.file === 'scroll-field-scrolling' &&
  job.rows.includes('the page keeps')
) {
  const at = tests.indexOf(
    'await finger.lift();',
    tests.indexOf('should follow it back from a number that the page keeps'),
  );
  tests =
    tests.slice(0, at) +
    "{ const place = getScroller(field).scrollTop / ROW; const left = Math.abs(place - Math.floor(place) - 0.5) * ROW; console.log('LEFT at ' + place.toFixed(2) + ', ' + left.toFixed(0) + 'px from a half'); expect(left).toBeGreaterThanOrEqual(10); }\n    " +
    tests.slice(at);
}

const imports =
  tests.lastIndexOf(
    "';\n",
    tests.indexOf('\n\n', tests.lastIndexOf("} from './zz.fixtures.ts")),
  ) + 3;
const disturb = [
  has('blocked') &&
    'beforeEach(() => { const id = setInterval(() => { const end = performance.now() + 260; while (performance.now() < end); }, 600); return () => clearInterval(id); });',
  has('busy60') &&
    'beforeEach(() => { let isOver = false; const busy = () => { const end = performance.now() + Math.random() * 60; while (performance.now() < end); if (!isOver) requestAnimationFrame(busy); }; requestAnimationFrame(busy); return () => { isOver = true; }; });',
  has('oneframe') &&
    "const native = Element.prototype.scrollTo; Element.prototype.scrollTo = function (options) { native.call(this, { ...options, behavior: 'instant' }); };",
].filter(Boolean);
tests =
  "import { beforeEach } from 'vitest';\n" +
  tests.slice(0, imports) +
  disturb.join('\n') +
  '\ndescribe.each(Array.from({ length: ' +
  job.runs +
  " }, (_, run) => run))('RUN %d', () => {\n" +
  tests.slice(imports) +
  '\n});\n';

const copies = [TESTS + 'zz.fixtures.ts', TESTS + 'zz-rows.browser.test.ts'];
const source = await readFile(SOURCE, 'utf8');
const report = process.cwd() + '/' + TESTS + 'zz-report.json';

try {
  if (job.mutation) {
    await writeFile(SOURCE, swap(source, ...MUTATIONS[job.mutation]));
  }

  await writeFile(copies[0]!, fixtures);
  await writeFile(copies[1]!, tests);
  const vitest = [
    'exec',
    'vitest',
    'run',
    '-c',
    'vitest.config.ts',
    '--silent=false',
    '--reporter=default',
    '--reporter=json',
    '--outputFile.json=' + report,
    'tests/scroll-field/zz-rows',
    '-t',
    job.rows,
  ];
  const stall =
    process.cwd() + '/.plan/scroll-field-pause-1/probes/stall.sh.txt';
  const [command, args] = has('stalled')
    ? ['bash', [stall, 'firefox-parent', '0.3', '0.37', 'aube', ...vitest]]
    : ['aube', vitest];
  const child = spawn(command, args, {
    cwd: 'packages/material-x',
    env: { ...process.env, MX_TEST_ENGINES: job.engine },
  });
  let output = '';
  child.stdout.on('data', (data) => {
    output += data;
  });
  child.stderr.on('data', (data) => {
    output += data;
  });
  await new Promise((resolve) => child.on('close', resolve));
  const { testResults } = JSON.parse(await readFile(report, 'utf8')) as {
    testResults: ReadonlyArray<{
      assertionResults: ReadonlyArray<{
        title: string;
        status: string;
        failureMessages: readonly string[];
      }>;
    }>;
  };
  const counts = new Map<
    string,
    { passed: number; failed: number; why: Set<string> }
  >();

  for (const { title, status, failureMessages } of testResults.flatMap(
    ({ assertionResults }) => assertionResults,
  )) {
    if (status !== 'passed' && status !== 'failed') continue;
    const count = counts.get(title) ?? { passed: 0, failed: 0, why: new Set() };
    count[status] += 1;
    if (failureMessages[0])
      count.why.add(failureMessages[0].split('\n')[0]!.slice(0, 160));
    counts.set(title, count);
  }

  console.log(
    '## ' +
      [
        job.engine,
        job.tests ?? 'worktree',
        ...(job.with ?? ['undisturbed']),
        job.mutation ? 'mutation: ' + job.mutation : 'no mutation',
      ].join(' | '),
  );
  for (const [title, { passed, failed, why }] of counts) {
    console.log(
      '   ' +
        passed +
        ' of ' +
        (passed + failed) +
        ' passed: ' +
        title +
        [...why]
          .slice(0, 3)
          .map((line) => '\n      ' + line)
          .join(''),
    );
  }
  if (!counts.size) console.log(output.slice(-3000));
  const errors = output.match(/^.*Error: .*$/gmu);
  if (errors)
    console.log(
      [...new Set(errors)]
        .slice(0, 6)
        .map((line) => '      ' + line.trim())
        .join('\n'),
    );
  const left = output.match(/LEFT at .*/gu);
  if (left) console.log('   ' + left.join(' | '));
} finally {
  await writeFile(SOURCE, source);
  await Promise.all(
    [...copies, report].map(async (path) => await rm(path, { force: true })),
  );
}
