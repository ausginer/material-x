/**
 * The witnesses of #811. Run it from packages/material-x:
 *
 * - node ../../.plan/tooltip-close-rows-1/probes/witnesses.ts busy
 *   Runs the four rows that expect one close 50 times each in Firefox, with
 *   the page's thread kept busy for 40 ms between the close and the wait. Then
 *   runs the two rows that expect no close so, against each mutation that fires
 *   a late one.
 * - node ../../.plan/tooltip-close-rows-1/probes/witnesses.ts mutations
 *   Runs the six rows 20 times each in Chromium against each mutation of the
 *   tooltips' behavior.
 *
 * Both also run the rows with the wait that they had before, one frame. The
 * script writes copies of the two test files and mutates the source, and
 * restores both at its end.
 */
import { execFile } from 'node:child_process';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SOURCE = 'src/tooltip/useTooltipBehavior.ts';
const FILES = ['tooltip', 'rich-tooltip'] as const;
const WAIT = 'await queuedTogglesFired();';
const ONE_CLOSE = [
  'should hide 1500 ms after the pointer leaves, with one close',
  'should close the first tooltip, with one close, when a second shows',
  'should close on close(), with one close',
  'should close on a click on a page button outside, with one close, and the button should get the click',
];
const NO_CLOSE = [
  'should fire no close on close() of a closed tooltip',
  'should be closed with no close once removed from the document while open',
];
const RUNS_PER_ROW = process.argv[2] === 'busy' ? 50 : 20;
const BUSY =
  'for (const end = performance.now() + 40; performance.now() < end; ) {}';

const FIRE = "host.dispatchEvent(new Event('close'));";
const CLOSE = '      popover.hidePopover();\n    }\n';
const DISCONNECTED = '    disconnected() {\n';

type Mutation = Readonly<{
  name: string;
  from: string;
  to: string;
  /** Whether it fires a `close` late, in a row that expects none. */
  late?: boolean;
}>;

const MUTATIONS: readonly Mutation[] = [
  { name: 'none', from: '', to: '' },
  { name: 'no close', from: FIRE, to: '' },
  { name: 'two closes in the toggle', from: FIRE, to: FIRE + FIRE },
  {
    name: 'two closes, the second in a task after the toggle',
    from: FIRE,
    // Not a timer, which two of the rows fake when the tooltip closes.
    to: FIRE + 'void scheduler.postTask(() => { ' + FIRE + ' });',
  },
  {
    name: 'close() of a closed tooltip fires close in a timer task',
    late: true,
    from: CLOSE,
    to: CLOSE.replace(
      '}\n',
      '} else { setTimeout(() => { ' + FIRE + ' }); }\n',
    ),
  },
  {
    name: 'close() of a closed tooltip queues a toggle, which fires close',
    late: true,
    from: CLOSE,
    to: CLOSE.replace(
      '}\n',
      '} else { popover.showPopover(); popover.hidePopover(); }\n',
    ),
  },
  {
    name: 'the removal fires close in a timer task',
    late: true,
    from: DISCONNECTED,
    to: DISCONNECTED + 'setTimeout(() => { ' + FIRE + ' });\n',
  },
  {
    name: 'a toggle of a removed tooltip fires close',
    from: "newState === 'closed' && host.isConnected",
    to: "newState === 'closed'",
  },
];

type Report = Readonly<{
  testResults: ReadonlyArray<
    Readonly<{
      name: string;
      message: string;
      assertionResults: ReadonlyArray<
        Readonly<{ title: string; status: string }>
      >;
    }>
  >;
}>;

const copy = (file: string, wait: string) =>
  'tests/tooltip/witness-' + wait + '-' + file + '.browser.test.ts';

/** Runs the copies and returns, by wait and title, the passes and the runs. */
async function run(
  engine: string,
  titles: readonly string[],
): Promise<readonly string[]> {
  const output = join(tmpdir(), 'close-rows-' + process.pid + '.json');
  const log = await new Promise<string>((resolve) => {
    execFile(
      'aube',
      [
        'exec',
        'vitest',
        'run',
        '-c',
        'vitest.config.ts',
        '--reporter=default',
        '--reporter=json',
        '--outputFile=' + output,
        ...['after', 'before'].flatMap((wait) =>
          FILES.map((file) => copy(file, wait)),
        ),
      ],
      {
        env: { ...process.env, MX_TEST_ENGINES: engine, NO_COLOR: '1' },
        maxBuffer: 2 ** 28,
      },
      (_, stdout, stderr) => resolve(stdout + stderr),
    );
  });
  const text = await readFile(output, 'utf8').catch(() => {
    throw new Error(log);
  });
  await rm(output);
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  const { testResults } = JSON.parse(text) as Report;

  const rows = ['after', 'before'].flatMap((wait) =>
    titles.map((title) => {
      const results = testResults
        .filter(({ name }) => name.includes('witness-' + wait + '-'))
        .flatMap(({ assertionResults }) => assertionResults)
        .filter((result) => result.title.startsWith(title))
        .filter(({ status }) => status === 'passed' || status === 'failed');
      const passed = results.filter(({ status }) => status === 'passed');

      return (
        (wait === 'after' ? 'queued toggles' : 'one frame     ') +
        '  ' +
        passed.length +
        ' of ' +
        results.length +
        ' passed  ' +
        title
      );
    }),
  );
  // What the failed runs read, with the waits that read it. The stack of a
  // Firefox error, which the JSON report has, doesn't hold the message.
  const read = new Set<string>();
  let waits = new Set<string>();
  let inFailures = false;

  for (const line of log.split('\n')) {
    const wait = /^\s*FAIL\s.*witness-(after|before)-/u.exec(line)?.[1];
    const message = /^\s*AssertionError: (.*)/u.exec(line)?.[1];

    if (wait) {
      // The failures that share an error are listed together above it.
      waits = inFailures ? waits : new Set();
      waits.add(wait === 'after' ? 'queued toggles' : 'one frame');
      inFailures = true;
    } else if (message) {
      read.add([...waits].join(' and ') + ': ' + message);
      inFailures = false;
    }
  }

  return [...rows, ...[...read].map((message) => '  read by ' + message)];
}

/** Writes the copies that keep only the rows of titles, with each wait. */
async function writeCopies(
  titles: readonly string[],
  busy: boolean,
): Promise<void> {
  for (const file of FILES) {
    let text = await readFile(
      'tests/tooltip/' + file + '.browser.test.ts',
      'utf8',
    );

    for (const title of titles) {
      text = text.replace(
        "it('" + title + "', ",
        () =>
          'it.only.each(Array.from({ length: ' +
          RUNS_PER_ROW +
          " }, (_, run) => run))('" +
          title +
          " [run %i]', ",
      );
    }

    if (busy) {
      text = text
        .replaceAll(WAIT, () => BUSY + '\n' + WAIT)
        // The page button's click comes after the press outside has closed the
        // tooltip, and before the frame that the click's helper waits.
        .replace('      clicks += 1;\n', (line) => line + BUSY + '\n');
    }

    await writeFile(copy(file, 'after'), text);
    await writeFile(
      copy(file, 'before'),
      text.replaceAll(WAIT, 'await nextFrame();'),
    );
  }
}

const source = await readFile(SOURCE, 'utf8');

try {
  if (process.argv[2] === 'busy') {
    await writeCopies(ONE_CLOSE, true);
    console.log('== firefox, 40 ms busy between the close and the wait');
    console.log((await run('firefox', ONE_CLOSE)).join('\n'));
    await writeCopies(NO_CLOSE, true);

    for (const { name, from, to, late } of MUTATIONS) {
      if (late) {
        await writeFile(
          SOURCE,
          source.replace(from, () => to),
        );
        console.log('== firefox, 40 ms busy, mutation: ' + name);
        console.log((await run('firefox', NO_CLOSE)).join('\n'));
      }
    }
  } else {
    const titles = [...ONE_CLOSE, ...NO_CLOSE];
    await writeCopies(titles, false);

    for (const { name, from, to } of MUTATIONS) {
      if (source.split(from).length !== 2 && from) {
        throw new Error('not one match: ' + name);
      }

      await writeFile(SOURCE, from ? source.replace(from, () => to) : source);
      console.log('== chromium, mutation: ' + name);
      console.log((await run('chromium', titles)).join('\n'));
    }
  }
} finally {
  await writeFile(SOURCE, source);

  for (const file of FILES) {
    for (const wait of ['after', 'before']) {
      await rm(copy(file, wait), { force: true });
    }
  }
}
