/* oxlint-disable no-await-in-loop, no-console, no-template-curly-in-string -- a measurement script: serial, printing, and its injections are source text */
/* eslint-disable @typescript-eslint/strict-void-return -- a frame's promise and `promisify` take these callbacks as they are */
/**
 * Before/after cost in one browser process: production's `src` at an earlier
 * revision, production, and production again as the noise floor. Arms are
 * interleaved and every run has a fresh page. CDP metrics, so Chromium only and
 * headless, with no real compositing cost.
 *
 * `node bench/compare.ts --before <revision> [--rounds n] [--rows validation]
 * [--only text] [--out file]` runs the comparison, with the before arm built from
 * production's `src` at `revision`. A comparison, `--profile` and `--attribute`
 * without `--before` end with an error.
 * `node bench/compare.ts --prove [--out file]` injects a known cost into a scratch
 * copy of production, and exits non-zero unless the comparison flags each one
 * expected to flag and flags none expected to stay quiet, or if the control flags
 * against itself. The one quiet injection, one empty pass per frame, is the bytes
 * rule's specificity witness: kernel code that runs on every frame and allocates no
 * object stays under the rule. Its quiet result counts only when an injection
 * expected to flag ran on its row in the same run. With `--only a|b`, only the
 * injections whose name contains one of the texts run, and the A/A pass runs in
 * full. Every selected injection is applied before a browser starts, and the first
 * one whose text does not occur exactly once, or whose patch leaves the bundle
 * unchanged, ends the run.
 * `--prove --dry` stops after that check: it launches no browser, and exits 0 when
 * every selected injection applies.
 * `tests/compare.node.test.ts` runs `--prove --dry` and `--floors --dry` with
 * drag's node tests, so a change of `src` that makes an injection stale fails them,
 * and the same change repairs the injection.
 * `node bench/compare.ts --floors [--only a|b] [--out file]` runs the detection
 * floors: graded injections, each run as a `--prove` injection is, that record
 * their verdicts and readings and never change the exit code. `--prove` doesn't
 * run them, and `--floors --dry` applies them with no browser. Their work is a
 * fixed number of loop iterations, calibrated once at 60 per µs; the size is
 * nominal, and the reading's median script difference is the measured one.
 * `node bench/compare.ts --rejudge <file>` applies `judge` to a recorded run,
 * against the before arms the recording holds.
 * `node bench/compare.ts --profile --before <revision> --only <row>` profiles one
 * run of a row per arm, and `--attribute` gives the retained row's growth per
 * constructor per arm.
 * `node bench/compare.ts --trace <revision> --out <directory> [--only text] [--dry]`
 * records Chrome traces of short forms of the move and press rows, with the set-up
 * outside each trace, on production's `src` at `revision`. It applies no injection
 * and judges nothing. `--dry` builds the arm and lists the scenarios, with no
 * browser.
 *
 * A row whose id starts with `in the page:` mirrors the CDP row named by the rest
 * of its id, and drives its timed window from inside the page: one evaluation
 * dispatches every event as a `PointerEvent` of Chrome's mouse and awaits the
 * frames the CDP row awaits. Each CDP row's event costs an input command and, on
 * a move, an evaluation, and their script is most of the row's own, so an
 * in-page row's script is closer to the library's. A move row's press and
 * crossing are CDP input before the window; every event of a cycle is in the
 * window, because the press, activation and drop are what it measures. The
 * driver-alone row dispatches the 20-item move row's events to a list with no
 * behavior, which measures the driver's own share. These rows are validation
 * rows.
 *
 * The rules are stated before running, in `judge`'s comment.
 */
import { execFile as execFileCallback } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { cpus, loadavg, tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs, promisify } from 'node:util';
import { gzip as gzipCallback } from 'node:zlib';
import { macros } from '@ydinjs/macros/vite';
import { type Browser, type CDPSession, chromium, type Page } from 'playwright';
import { rolldown } from 'rolldown';
import { retainedObjects } from './heap-snapshot.ts';

const execFile = promisify(execFileCallback);
const gzip = promisify(gzipCallback);
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const BOX_QUAD = join(ROOT, '../box-quad/src/index.ts');
// Aliased because an injection's copy of `src` is outside the workspace, where the
// package does not resolve.
const BIND = fileURLToPath(import.meta.resolve('@ydinjs/macros/bind.js'));
const MOVES = 300;
const PRESSES = 100;
const CYCLES = 50;
const KEYS = 50;
const OPERATIONS = 200;
const ANIMATION_WAIT = 90;
const X = 140;
const Y0 = 40 + 40 * 2 + 20;
const ROWS = 9;

/** What the page's lab bundle installs. */
declare const lab: Readonly<{
  log: readonly string[];
  sortable(options: LabOptions): void;
  freeDrag(): void;
  noLift(): void;
  list(count: number): void;
  destroy(): Promise<void>;
}>;

type Metrics = Readonly<Record<string, number>>;
type Reading = Readonly<Record<string, number>>;

/** The 0-based line at which a module's code starts in a bundle, and its key. */
type ModuleStart = Readonly<{ line: number; key: string }>;

/**
 * A lab bundle, and the key of the module each of its 0-based lines comes from,
 * or `null` for a line that the bundle's source map places in no single module.
 */
type Bundle = Readonly<{ code: string; lines: ReadonlyArray<string | null> }>;

const BASE64 =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/**
 * The source index of each segment of a source map's `mappings`, per generated
 * line. A segment's fields are Base64 VLQs, each relative to the previous
 * segment's, and its second field, when present, is the source index. A VLQ digit
 * carries 5 bits, low first, and 32 marks that another digit follows. The lowest
 * bit of the value is its sign.
 */
function sourcesPerLine(mappings: string): number[][] {
  let source = 0;

  return mappings.split(';').map((line) => {
    const sources: number[] = [];

    for (const segment of line ? line.split(',') : []) {
      const fields: number[] = [];
      let value = 0;
      let scale = 1;

      for (const char of segment) {
        const digit = BASE64.indexOf(char);

        value += (digit % 32) * scale;
        scale *= 32;

        if (digit < 32) {
          const magnitude = Math.floor(value / 2);

          fields.push(value % 2 === 1 ? -magnitude : magnitude);
          value = 0;
          scale = 1;
        }
      }

      if (fields.length > 1) {
        source += fields[1]!;
        sources.push(source);
      }
    }

    return sources;
  });
}

/**
 * Lab source bundled into an IIFE, unminified so that functions keep their names.
 * Each line is placed by the bundle's source map in the module that holds its
 * source. A module's key is its path under `sourceRoot`, such as
 * `kernel/session.ts`, so that every arm built from this package's source keys a
 * module alike. Any other module is keyed by its path from the package, such as
 * `bench/lab.ts`.
 */
async function bundle(lab: string, sourceRoot: string): Promise<Bundle> {
  const built = await rolldown({
    input: lab,
    platform: 'browser',
    resolve: {
      alias: { '@ydinjs/box-quad': BOX_QUAD, '@ydinjs/macros/bind.js': BIND },
    },
    // `--before` builds source from an earlier revision, and that source reads `__DEV__`.
    // The define reproduces that revision's own `tsdown` define. The current source
    // does not read it.
    transform: { define: { __DEV__: 'false' } },
    plugins: [
      macros(),
      {
        name: 'arm-source',
        resolveId(id) {
          return id.startsWith('../src/')
            ? join(sourceRoot, id.slice('../src/'.length))
            : null;
        },
      },
    ],
    onLog(level, log, handler) {
      if (log.code === 'UNRESOLVED_IMPORT') {
        throw new Error(`compare: ${log.message}`);
      }

      handler(level, log);
    },
  });

  try {
    const { output } = await built.generate({
      format: 'iife',
      name: 'labExports',
      sourcemap: true,
      // Absolute, so that a source is matched with the module it names.
      sourcemapPathTransform: (source, map) => resolve(dirname(map), source),
    });

    const [chunk] = output;
    const ids = new Set(chunk.moduleIds);
    const keys = chunk.map!.sources.map((path) => {
      if (!ids.has(path)) {
        throw new Error(`compare: the source map names ${path}, not a module`);
      }

      const key = relative(sourceRoot, path);

      return key.startsWith('..') ? relative(ROOT, path) : key;
    });
    const lines = sourcesPerLine(chunk.map!.mappings).map((sources) => {
      const placed = new Set(sources);

      return placed.size === 1 ? keys[sources[0]!]! : null;
    });

    return { code: chunk.code, lines };
  } finally {
    await built.close();
  }
}

/** The key of the module whose code holds `line`. A line with none ends the run. */
function moduleAt(lines: ReadonlyArray<string | null>, line: number): string {
  const key = lines[line];

  if (!key) {
    throw new Error(
      `compare: the source map places line ${line + 1} of the lab bundle in no single module`,
    );
  }

  return key;
}

/** Where each module's run of lines starts, for a record. */
function moduleStarts(lines: ReadonlyArray<string | null>): ModuleStart[] {
  const starts: ModuleStart[] = [];

  lines.forEach((key, line) => {
    if (key && key !== starts.at(-1)?.key) {
      starts.push({ line, key });
    }
  });

  return starts;
}

interface PageContext {
  readonly browser: Browser;
  readonly arm: Arm;
  readonly page: Page;
  readonly cdp: CDPSession;
  readonly metrics: () => Promise<Metrics>;
}

/** One arm: its lab bundle, and whether its library restores focus itself. */
type Arm = Bundle & Readonly<{ restoresFocus: boolean }>;

async function openPage(browser: Browser, arm: Arm): Promise<PageContext> {
  const page = await browser.newPage({ viewport: { width: 900, height: 700 } });

  await page.setContent('<!doctype html><body style="margin:40px"></body>');
  await page.addScriptTag({ content: arm.code });
  page.on('pageerror', (error) => {
    console.log(`page error: ${error.message}`);
  });

  const cdp = await page.context().newCDPSession(page);

  await cdp.send('Performance.enable');

  const metrics = async (): Promise<Metrics> =>
    Object.fromEntries(
      (await cdp.send('Performance.getMetrics')).metrics.map(
        ({ name, value }) => [name, value],
      ),
    );

  return { browser, arm, page, cdp, metrics };
}

const delta = (before: Metrics, after: Metrics, count: number): Reading => ({
  layouts: after['LayoutCount']! - before['LayoutCount']!,
  // Not judged. These say where a task-time difference went.
  layoutUs:
    ((after['LayoutDuration']! - before['LayoutDuration']!) * 1e6) / count,
  styleUs:
    ((after['RecalcStyleDuration']! - before['RecalcStyleDuration']!) * 1e6) /
    count,
  scriptUs:
    ((after['ScriptDuration']! - before['ScriptDuration']!) * 1e6) / count,
  taskUs: ((after['TaskDuration']! - before['TaskDuration']!) * 1e6) / count,
});

type LabOptions = Readonly<{
  count: number;
  cached: boolean;
  landed: boolean;
  refocus: boolean;
}>;

const mount = (page: Page, options: LabOptions): Promise<void> =>
  page.evaluate((opts) => {
    lab.sortable(opts);
  }, options);

/** The press of `grabAndCross`: a move to the third row, and the button down. */
async function grab(page: Page): Promise<void> {
  await page.mouse.move(X, Y0);
  await page.mouse.down();
}

/** The crossing of `grabAndCross`: past the threshold, then 50 ms. */
async function cross(page: Page): Promise<void> {
  await page.mouse.move(X, Y0 + 12, { steps: 2 });
  await page.mouse.move(X, Y0 + 20);
  await page.waitForTimeout(50);
}

async function grabAndCross(page: Page): Promise<void> {
  await grab(page);
  await cross(page);
}

const movePhase = (i: number): number =>
  Y0 + 20 + Math.abs(((i / 60) % 2) - 1) * ROWS * 40;

interface Scenario {
  readonly id: string;
  /** The rule stated before running, in the handoff's terms. */
  readonly rule: 'exact-and-floor' | 'floor' | 'report' | 'retained' | 'bytes';
  readonly arms: 'sortable' | 'free-drag' | 'no-lift' | 'all';
  run(context: PageContext): Promise<Reading>;
}

function movesScenario(count: number): Scenario {
  return {
    id: `300 moves, one frame each, ${count} items`,
    rule: 'exact-and-floor',
    arms: 'sortable',
    async run({ page, metrics }) {
      await mount(page, { count, cached: true, landed: true, refocus: false });
      await grabAndCross(page);

      const before = await metrics();

      for (let i = 0; i < MOVES; i += 1) {
        await page.mouse.move(X, movePhase(i));
        await page.evaluate(() => new Promise(requestAnimationFrame));
      }

      const after = await metrics();

      await page.mouse.up();
      return delta(before, after, MOVES);
    },
  };
}

/**
 * The fields of Chrome's mouse, which is pointer 1 and which CDP's input drives, so
 * that an in-page event reaches the library as that pointer's input does.
 */
const MOUSE = {
  pointerId: 1,
  pointerType: 'mouse',
  isPrimary: true,
  bubbles: true,
  cancelable: true,
  composed: true,
} as const;

/**
 * The in-page mirror of `movesScenario`: the same press, crossing and positions.
 * Each move is dispatched to the list, where the root's pointer capture sends a
 * real one, with the button held. With `mounted` false, no behavior is mounted,
 * and the row measures the driver's own share.
 */
function inPageMovesScenario(count: number, mounted: boolean): Scenario {
  return {
    id: mounted
      ? `in the page: 300 moves, one frame each, ${count} items`
      : `in the page: driver alone, 300 moves, ${count} items, no behavior`,
    rule: mounted ? 'exact-and-floor' : 'report',
    arms: 'sortable',
    async run({ page, metrics }) {
      if (mounted) {
        await mount(page, {
          count,
          cached: true,
          landed: true,
          refocus: false,
        });
      } else {
        await page.evaluate((rows) => {
          lab.list(rows);
        }, count);
      }

      await grabAndCross(page);

      const before = await metrics();

      await page.evaluate(
        async ({ mouse, x, ys }) => {
          const root = document.querySelector('#i0')!.parentElement!;

          for (const y of ys) {
            root.dispatchEvent(
              new PointerEvent('pointermove', {
                ...mouse,
                button: -1,
                buttons: 1,
                clientX: x,
                clientY: y,
              }),
            );
            await new Promise(requestAnimationFrame);
          }
        },
        {
          mouse: MOUSE,
          x: X,
          ys: Array.from({ length: MOVES }, (_, i) => movePhase(i)),
        },
      );

      const after = await metrics();

      await page.mouse.up();
      return delta(before, after, MOVES);
    },
  };
}

type HeapNode = Readonly<{
  callFrame: Readonly<{
    functionName: string;
    scriptId: string;
    lineNumber: number;
  }>;
  selfSize: number;
  children: readonly HeapNode[];
}>;

/**
 * The V8 script id of the page's lab bundle. A sampled frame of an inline script
 * has no url, so the script is found from one of the bundle's functions, before
 * sampling starts.
 */
async function labScriptId(cdp: CDPSession): Promise<string | undefined> {
  const { result } = await cdp.send('Runtime.evaluate', {
    expression:
      "Object.values(lab).find((value) => typeof value === 'function')",
  });
  const { internalProperties } = await cdp.send('Runtime.getProperties', {
    objectId: result.objectId!,
    ownProperties: true,
  });

  return (
    internalProperties?.find(({ name }) => name === '[[FunctionLocation]]')
      ?.value?.value as { scriptId: string } | undefined
  )?.scriptId;
}

/**
 * Bytes per move by function, with no harness `evaluate` during the run. A frame
 * in the lab bundle is keyed `<module>:<function>`, such as
 * `kernel/session.ts:#move`.
 */
async function samplingProfile(
  context: PageContext,
  moves: (i: number) => Promise<void>,
): Promise<Reading> {
  const { cdp, arm } = context;
  const labScript = await labScriptId(cdp);

  await cdp.send('HeapProfiler.enable');
  await cdp.send('HeapProfiler.startSampling', {
    samplingInterval: 64,
    includeObjectsCollectedByMajorGC: true,
    includeObjectsCollectedByMinorGC: true,
  });

  for (let i = 0; i < MOVES; i += 1) {
    await moves(i);
  }

  const { profile } = await cdp.send('HeapProfiler.stopSampling');
  const bytes = new Map<string, number>();
  // A built-in such as `push` has no script, and its bytes belong to its caller.
  // Counted under its own name, the kernel's allocation would escape the rule.
  const walk = (node: HeapNode, caller: string): void => {
    const { scriptId, lineNumber, functionName } = node.callFrame;
    const module =
      scriptId === labScript ? moduleAt(arm.lines, lineNumber) : null;
    const name =
      scriptId === '0' && caller
        ? caller
        : `${module ? `${module}:` : ''}${functionName || '(anonymous)'}`;

    bytes.set(name, (bytes.get(name) ?? 0) + node.selfSize);
    node.children.forEach((child) => {
      walk(child, name);
    });
  };

  walk(profile.head, '');
  return Object.fromEntries(
    [...bytes]
      .map(([name, size]) => [name, Math.round(size / MOVES)] as const)
      .filter(([, size]) => size > 0),
  );
}

/**
 * Mounts a 20-item sortable, runs `operations` landed cycles, destroys it and reads
 * the retained JavaScript objects after forced GC, with `JSHeapUsedSize` beside
 * them for continuity.
 */
async function operateAndDestroy(
  { page, cdp, metrics }: PageContext,
  operations: number,
): Promise<
  Readonly<{
    objects: number;
    heap: number;
    byName: Readonly<Record<string, number>>;
  }>
> {
  await mount(page, { count: 20, cached: true, landed: true, refocus: false });

  for (let i = 0; i < operations; i += 1) {
    await page.mouse.move(X, Y0);
    await page.mouse.down();
    await page.mouse.move(X, Y0 + 12, { steps: 2 });
    await page.mouse.move(X, Y0 + 45);
    await page.evaluate(() => new Promise(requestAnimationFrame));
    await page.mouse.up();
    await page.waitForTimeout(ANIMATION_WAIT);
  }

  await page.evaluate(async () => {
    await lab.destroy();
  });
  await page.waitForTimeout(300);
  await page.mouse.move(800, 600);
  await page.waitForTimeout(50);

  const { bytes, byName } = await retainedObjects(cdp);

  return {
    objects: bytes,
    heap: (await metrics())['JSHeapUsedSize']!,
    byName,
  };
}

const SCENARIOS: readonly Scenario[] = [
  movesScenario(20),
  movesScenario(2000),
  {
    id: 'bytes per move by function, 20 items',
    rule: 'bytes',
    arms: 'sortable',
    async run(context) {
      const { page } = context;

      await mount(page, {
        count: 20,
        cached: true,
        landed: true,
        refocus: false,
      });
      await grabAndCross(page);

      const reading = await samplingProfile(context, async (i) => {
        await page.mouse.move(X, movePhase(i));
        await page.waitForTimeout(16);
      });

      await page.mouse.up();
      return reading;
    },
  },
  ...[20, 2000].flatMap((count) =>
    [false, true].map((cached): Scenario => ({
      id: `press and release below the threshold, ${count} items, ${cached ? 'cached array' : '[...root.children]'}`,
      rule: 'report',
      arms: 'sortable',
      async run({ page, metrics }) {
        await mount(page, { count, cached, landed: false, refocus: false });
        await page.mouse.move(X, Y0);
        await page.waitForTimeout(30);

        const before = await metrics();

        for (let i = 0; i < PRESSES; i += 1) {
          await page.mouse.down();
          await page.mouse.up();
        }

        const after = await metrics();

        return delta(before, after, PRESSES);
      },
    })),
  ),
  ...[20, 2000].flatMap((count) =>
    [false, true].map((landed): Scenario => ({
      id: `50 activate-and-drop cycles, ${count} items, ${landed ? 'with' : 'no'} landing`,
      rule: 'exact-and-floor',
      arms: 'sortable',
      async run({ page, metrics, arm }) {
        await mount(page, {
          count,
          cached: true,
          landed,
          // A press focuses a row. An arm whose library does not restore focus
          // gets the consumer's repair.
          refocus: !arm.restoresFocus,
        });
        await page.waitForTimeout(30);

        const before = await metrics();

        for (let i = 0; i < CYCLES; i += 1) {
          await page.mouse.move(X, Y0);
          await page.mouse.down();
          await page.mouse.move(X, Y0 + 12, { steps: 2 });
          await page.mouse.move(X, Y0 + 45);
          await page.evaluate(() => new Promise(requestAnimationFrame));
          await page.mouse.up();

          // A press during a row animation can hit the gap it is closing, so each
          // cycle waits for the animation to end. Node's timer adds nothing to the
          // page's own metrics.
          await page.waitForTimeout(ANIMATION_WAIT);
        }

        const after = await metrics();
        const ended = await page.evaluate(() => lab.log.length);

        if (ended !== CYCLES) {
          throw new Error(
            `${ended} of ${CYCLES} cycles ended: ${JSON.stringify(await page.evaluate(() => lab.log.slice(0, 6)))}`,
          );
        }

        return delta(before, after, CYCLES);
      },
    })),
  ),
  ...[20, 2000].map((count): Scenario => ({
    id: `50 keyboard reorders, ${count} items, with focus restoration`,
    rule: 'exact-and-floor',
    arms: 'sortable',
    async run({ page, metrics, arm }) {
      await mount(page, {
        count,
        cached: true,
        landed: false,
        refocus: !arm.restoresFocus,
      });
      await page.evaluate(() => {
        document.querySelector<HTMLElement>('#i3')!.focus();
      });

      const before = await metrics();

      for (let i = 0; i < KEYS; i += 1) {
        await page.keyboard.press(i % 2 === 0 ? 'ArrowDown' : 'ArrowUp');
      }

      const after = await metrics();
      const ended = await page.evaluate(() => lab.log.length);

      if (ended !== KEYS) {
        throw new Error(`${ended} of ${KEYS} keyboard reorders ended`);
      }

      return delta(before, after, KEYS);
    },
  })),
  {
    id: `${OPERATIONS} operations, then destroy: retained JavaScript objects`,
    rule: 'retained',
    arms: 'sortable',
    async run(context) {
      const empty = await openPage(context.browser, context.arm);
      let zero: Awaited<ReturnType<typeof operateAndDestroy>>;

      try {
        zero = await operateAndDestroy(empty, 0);
      } finally {
        await empty.page.close();
      }

      const operated = await operateAndDestroy(context, OPERATIONS);

      return {
        growth: operated.objects - zero.objects,
        objects0: zero.objects,
        objects200: operated.objects,
        heap0: zero.heap,
        heap200: operated.heap,
      };
    },
  },
  {
    id: 'free drag, 300 moves, one frame each',
    rule: 'exact-and-floor',
    arms: 'free-drag',
    async run({ page, metrics }) {
      await page.evaluate(() => {
        lab.freeDrag();
      });
      await page.mouse.move(100, 60);
      await page.mouse.down();
      await page.mouse.move(100, 80, { steps: 2 });
      await page.waitForTimeout(50);

      const before = await metrics();

      for (let i = 0; i < MOVES; i += 1) {
        await page.mouse.move(100 + (i % 200), 80 + (i % 100));
        await page.evaluate(() => new Promise(requestAnimationFrame));
      }

      const after = await metrics();

      await page.mouse.up();
      return delta(before, after, MOVES);
    },
  },
  {
    id: 'draggable no-lift, move: script',
    rule: 'report',
    arms: 'no-lift',
    async run({ page, metrics }) {
      await page.evaluate(() => {
        lab.noLift();
      });
      await page.mouse.move(100, 60);
      await page.mouse.down();
      await page.mouse.move(100, 80, { steps: 2 });
      await page.waitForTimeout(50);

      const before = await metrics();

      for (let i = 0; i < MOVES; i += 1) {
        await page.mouse.move(100 + (i % 200), 80 + (i % 100));
        await page.evaluate(() => new Promise(requestAnimationFrame));
      }

      const after = await metrics();

      await page.mouse.up();
      return delta(before, after, MOVES);
    },
  },
  {
    id: 'draggable no-lift, move: bytes per move by function',
    rule: 'bytes',
    arms: 'no-lift',
    async run(context) {
      const { page } = context;

      await page.evaluate(() => {
        lab.noLift();
      });
      await page.mouse.move(100, 60);
      await page.mouse.down();
      await page.mouse.move(100, 80, { steps: 2 });
      await page.waitForTimeout(50);

      const reading = await samplingProfile(context, async (i) => {
        await page.mouse.move(100 + (i % 200), 80 + (i % 100));
        await page.waitForTimeout(16);
      });

      await page.mouse.up();
      return reading;
    },
  },
  inPageMovesScenario(20, true),
  inPageMovesScenario(2000, true),
  {
    id: 'in the page: 50 activate-and-drop cycles, 20 items, no landing',
    rule: 'exact-and-floor',
    arms: 'sortable',
    async run({ page, metrics, arm }) {
      await mount(page, {
        count: 20,
        cached: true,
        landed: false,
        refocus: !arm.restoresFocus,
      });
      await page.waitForTimeout(30);

      const before = await metrics();

      await page.evaluate(
        async ({ mouse, x, y0, cycles, wait }) => {
          const root = document.querySelector('#i0')!.parentElement!;
          // Where the platform sends a pointer event: to the element capturing
          // the pointer, or else to the element under it.
          const send = (
            type: string,
            y: number,
            button: number,
            buttons: number,
          ): void => {
            const target = root.hasPointerCapture(mouse.pointerId)
              ? root
              : document.elementFromPoint(x, y)!;

            target.dispatchEvent(
              new PointerEvent(type, {
                ...mouse,
                button,
                buttons,
                clientX: x,
                clientY: y,
              }),
            );
          };

          // The CDP row's input: a move to the press, the press, two steps of
          // 6 px, a move past the gap, one frame and the release.
          for (let i = 0; i < cycles; i += 1) {
            send('pointermove', y0, -1, 0);
            send('pointerdown', y0, 0, 1);
            send('pointermove', y0 + 6, -1, 1);
            send('pointermove', y0 + 12, -1, 1);
            send('pointermove', y0 + 45, -1, 1);
            await new Promise(requestAnimationFrame);
            send('pointerup', y0 + 45, 0, 0);
            await new Promise((resolve) => {
              setTimeout(resolve, wait);
            });
          }
        },
        { mouse: MOUSE, x: X, y0: Y0, cycles: CYCLES, wait: ANIMATION_WAIT },
      );

      const after = await metrics();
      const ended = await page.evaluate(() => lab.log.length);

      if (ended !== CYCLES) {
        throw new Error(
          `${ended} of ${CYCLES} cycles ended: ${JSON.stringify(await page.evaluate(() => lab.log.slice(0, 6)))}`,
        );
      }

      return delta(before, after, CYCLES);
    },
  },
  inPageMovesScenario(20, false),
];

/** The middle value, or the mean of the two middle values. */
const median = (values: readonly number[]): number => {
  const sorted = values.toSorted((x, y) => x - y);
  const middle = Math.floor(sorted.length / 2);

  return sorted.length % 2 === 1
    ? sorted[middle]!
    : (sorted[middle - 1]! + sorted[middle]!) / 2;
};

/** A bytes key in a kernel module: one under `kernel/`, or `draggable.ts`. */
const isKernelKey = (key: string): boolean =>
  key.startsWith('kernel/') || key.startsWith('draggable.ts:');

/** Whether a bytes key names its module, as `samplingProfile` keys a lab frame. */
const hasModule = (key: string): boolean => /^[^:]+\.[cm]?[jt]sx?:/u.test(key);

type ArmReadings = Readonly<Record<string, readonly Reading[]>>;
export type Verdict = Readonly<{
  against: string;
  measure: string;
  result: string;
  /** Per round, production minus the before arm. */
  differences?: readonly number[];
  /** Per round, the A/A difference the bound comes from. */
  aa?: readonly number[];
  higher?: number;
  lower?: number;
  median?: number;
  bound?: number;
}>;

/** Rounds in which a timing difference must have one sign: 6 of 7. */
const timingSigns = (rounds: number): number => Math.ceil((rounds * 6) / 7);

/**
 * One paired comparison. `differences` and `aa` are per round. A verdict needs the
 * sign in `required` rounds **and** a median beyond the largest absolute A/A
 * difference. Anything else is no difference shown, which is not equality.
 */
function pairedVerdict(
  against: string,
  measure: string,
  differences: readonly number[],
  aa: readonly number[],
  required: number,
  words: readonly [more: string, less: string],
  unit: string,
): Verdict {
  const higher = differences.filter((value) => value > 0).length;
  const lower = differences.filter((value) => value < 0).length;
  const middle = median(differences);
  const bound = Math.max(...aa.map((value) => Math.abs(value)));
  const label =
    higher >= required && middle > bound
      ? `FLAG ${words[0]}`
      : lower >= required && -middle > bound
        ? words[1]
        : 'no difference shown';

  return {
    against,
    measure,
    result: `${label}: higher in ${higher} of ${differences.length}, median ${Math.round(middle)} ${unit}, A/A bound ${Math.round(bound)} ${unit}`,
    differences: differences.map((value) => Math.round(value)),
    aa: aa.map((value) => Math.round(value)),
    higher,
    lower,
    median: Math.round(middle),
    bound: Math.round(bound),
  };
}

/**
 * The rules, fixed before running (remediation handoff, step 6):
 *
 * - **Layouts, exact:** production's median at or below each before arm's.
 * - **Script and task, paired:** per round, production minus the before arm, and
 *   production minus control. Slower when higher in at least 6 of 7 rounds and the
 *   median difference exceeds the largest absolute A/A difference. Faster is the
 *   mirror.
 * - **Retained objects, over 3 rounds:** an arm's growth is its 200-operation sum
 *   minus its 0-operation sum in the same round. Per round, production's growth
 *   minus the before arm's, and control's minus production's. Retains more when
 *   positive in every round and the median exceeds the largest absolute A/A
 *   difference, which may be 0 B. Retains less is the mirror.
 * - **Bytes, production only:** a function in a kernel module, under `kernel/` or
 *   `draggable.ts`, flags at 16 B per move or more. No other module is judged.
 *
 * Readings are paired by index, which is the round.
 */
export function judge(
  rule: Scenario['rule'],
  arms: ArmReadings,
  after = 'production',
  control = 'control',
  against: readonly string[] = ['before'],
): readonly Verdict[] {
  const verdicts: Verdict[] = [];
  const of = (arm: string, key: string): number[] =>
    (arms[arm] ?? []).map((reading) => reading[key] ?? 0);

  if (rule === 'bytes') {
    for (const reading of arms[after] ?? []) {
      for (const [name, bytes] of Object.entries(reading)) {
        if (isKernelKey(name) && bytes >= 16) {
          verdicts.push({
            against: 'rule',
            measure: name,
            result: `FLAG ${bytes} B per move`,
          });
        }
      }
    }

    return verdicts;
  }

  const minus = (a: readonly number[], b: readonly number[]): number[] =>
    a.map((value, round) => value - b[round]!);

  for (const before of against) {
    if (!arms[before]) {
      continue;
    }

    if (rule === 'retained') {
      const growth = of(after, 'growth');

      verdicts.push(
        pairedVerdict(
          before,
          'retained objects',
          minus(growth, of(before, 'growth')),
          minus(of(control, 'growth'), growth),
          growth.length,
          ['retains more', 'retains less'],
          'B',
        ),
      );
      continue;
    }

    if (rule === 'exact-and-floor') {
      const layouts = median(of(after, 'layouts'));
      const beforeLayouts = median(of(before, 'layouts'));

      verdicts.push({
        against: before,
        measure: 'layouts',
        result: `${layouts > beforeLayouts ? 'FLAG more' : 'at or below'}: ${layouts} against ${beforeLayouts}`,
      });
    }

    for (const key of ['scriptUs', 'taskUs']) {
      const timed = of(after, key);

      verdicts.push(
        pairedVerdict(
          before,
          key,
          minus(timed, of(before, key)),
          minus(timed, of(control, key)),
          timingSigns(timed.length),
          ['slower', 'faster'],
          'µs',
        ),
      );
    }
  }

  return verdicts;
}

function applicableArms(
  scenario: Scenario,
  all: Readonly<Record<string, Arm>>,
  noLift: Arm,
): Record<string, Arm> {
  if (scenario.arms === 'no-lift') {
    return { production: noLift, control: noLift };
  }

  return { ...all };
}

/** Rounds for a rule: the retained rule is fixed at 3, everything else at `rounds`. */
const roundsFor = (scenario: Scenario, rounds: number): number =>
  scenario.rule === 'retained' ? Math.min(rounds, 3) : rounds;

async function runScenarios(
  browser: Browser,
  scenarios: readonly Scenario[],
  arms: Readonly<Record<string, Arm>>,
  noLift: Arm,
  rounds: number,
): Promise<Record<string, Record<string, Reading[]>>> {
  const raw: Record<string, Record<string, Reading[]>> = {};

  for (let round = 0; round < rounds; round += 1) {
    for (const scenario of scenarios) {
      if (round >= roundsFor(scenario, rounds)) {
        continue;
      }

      const armsHere = applicableArms(scenario, arms, noLift);
      const names = Object.keys(armsHere);
      // A different arm goes first each round, so no arm always runs on a cold cache.
      const order = names.map((_, i) => names[(i + round) % names.length]!);

      for (const arm of order) {
        const context = await openPage(browser, armsHere[arm]!);

        try {
          const reading = await scenario.run(context);

          ((raw[scenario.id] ??= {})[arm] ??= []).push(reading);
        } finally {
          await context.page.close();
        }
      }

      console.log(`round ${round + 1}/${rounds}: ${scenario.id}`);
    }
  }

  return raw;
}

function summarize(
  raw: Readonly<Record<string, ArmReadings>>,
  rules: Readonly<Record<string, Scenario['rule']>>,
  against: readonly string[],
) {
  return Object.keys(rules)
    .filter((id) => raw[id])
    .map((id) => {
      const arms = raw[id]!;
      const rule = rules[id]!;
      const medians = Object.fromEntries(
        Object.entries(arms).map(([arm, readings]) => [
          arm,
          Object.fromEntries(
            [...new Set(readings.flatMap((reading) => Object.keys(reading)))]
              .map((key) => {
                const values = readings.map((reading) => reading[key] ?? 0);

                return [
                  key,
                  {
                    median: Math.round(median(values)),
                    min: Math.round(Math.min(...values)),
                    max: Math.round(Math.max(...values)),
                  },
                ];
              })
              .filter(
                ([, value]) =>
                  rule !== 'bytes' || (value as { median: number }).median > 0,
              ),
          ),
        ]),
      );

      return {
        scenario: id,
        rule,
        medians,
        verdicts: judge(rule, arms, 'production', 'control', against),
      };
    });
}

/** The rows the remediation's validation reads, and only those. */
const VALIDATION_ROWS: readonly string[] = [
  '50 activate-and-drop cycles, 20 items, no landing',
  '50 activate-and-drop cycles, 20 items, with landing',
  '50 activate-and-drop cycles, 2000 items, no landing',
  '50 activate-and-drop cycles, 2000 items, with landing',
  '50 keyboard reorders, 20 items, with focus restoration',
  '300 moves, one frame each, 20 items',
  '300 moves, one frame each, 2000 items',
  'press and release below the threshold, 20 items, cached array',
  'press and release below the threshold, 20 items, [...root.children]',
  'press and release below the threshold, 2000 items, cached array',
  'press and release below the threshold, 2000 items, [...root.children]',
  `${OPERATIONS} operations, then destroy: retained JavaScript objects`,
  'in the page: 300 moves, one frame each, 20 items',
  'in the page: 300 moves, one frame each, 2000 items',
  'in the page: 50 activate-and-drop cycles, 20 items, no landing',
  'in the page: driver alone, 300 moves, 20 items, no behavior',
];

/**
 * A text patch on a scratch copy of production's `src`. `file` is the module's path
 * under `src`, and `find` must occur in it exactly once. `declaration` is appended
 * to the module, for a module-level variable the patch stores into.
 */
type Injection = Readonly<{
  name: string;
  file: string;
  find: string;
  replace: string;
  declaration?: string;
}>;

/**
 * Loop iterations per µs of script for the floors' fixed work, from one
 * calibration in this machine's Chrome (performance-instrument-report.md). Fixed
 * work, because a page that isn't cross-origin isolated can coarsen
 * `performance.now()` to 100 µs.
 */
const ITERATIONS_PER_US = 60;
const FLOOR_WORK_DECLARATION = 'let floorWork = 0;\n';
const DROP_SITE = 'const request = buildReorderRequest(';
/** In `move()`: `drop()` makes the same call at a deeper indentation. */
const MOVE_SITE =
  'this.#lift.translate(\n      this.#drag.x - this.#drag.originX,';

/** `us` µs of script, nominal, before `site`. */
const work = (us: number, site: string): string =>
  `for (let i = 0; i < ${us * ITERATIONS_PER_US}; i += 1) { floorWork = Math.imul(floorWork ^ i, 0x5bd1e995); }\n    ${site}`;

/**
 * Each entry: an injection, its row, and the verdict that row must give: one that
 * matches `expect`, or with `'quiet'`, no verdict that flags.
 */
const INJECTIONS: ReadonlyArray<
  Injection & Readonly<{ scenario: string; expect: RegExp | 'quiet' }>
> = [
  {
    name: 'about 1 ms of script per cycle, at the drop',
    file: 'sortable/operation.ts',
    find: 'const request = buildReorderRequest(',
    replace:
      'const until = performance.now() + 1;\n    while (performance.now() < until) {}\n    const request = buildReorderRequest(',
    scenario: '50 activate-and-drop cycles, 20 items, no landing',
    expect: /FLAG slower/u,
  },
  {
    name: 'one object of about 1 KB retained per operation past destruction',
    file: 'sortable/operation.ts',
    find: 'start(): void {\n    this.#behavior.config.onStart?.(',
    replace:
      "start(): void {\n    ((globalThis as Record<string, unknown[]>)['__retained'] ??= []).push(new Array(126).fill(0.5));\n    this.#behavior.config.onStart?.(",
    scenario: `${OPERATIONS} operations, then destroy: retained JavaScript objects`,
    expect: /FLAG retains more/u,
  },
  {
    // The list's height changes with every move, so the read lays it out again.
    name: 'one forced layout per move',
    file: 'sortable/operation.ts',
    find: MOVE_SITE,
    replace: `this.#drag.item.parentElement!.style.minHeight = \`\${this.#drag.y}px\`;\n    void this.#drag.item.parentElement!.offsetHeight;\n    ${MOVE_SITE}`,
    scenario: '300 moves, one frame each, 20 items',
    expect: /FLAG more/u,
  },
  {
    name: 'one O(n) walk per move',
    file: 'sortable/operation.ts',
    find: MOVE_SITE,
    replace: `for (let i = 0; i < 3; i += 1) { void [...this.#query.snapshot.items].map((row) => row.id).join(); }\n    ${MOVE_SITE}`,
    scenario: '300 moves, one frame each, 2000 items',
    expect: /FLAG slower/u,
  },
  {
    // `#up` writes the same three lines, so the comment that follows them here is
    // part of the text.
    name: '1 KB allocated per move',
    file: 'kernel/session.ts',
    find: 'this.#drag.x = event.clientX;\n    this.#drag.y = event.clientY;\n    this.#drag.timeStamp = event.timeStamp;\n\n    // Motion is open',
    replace:
      "(globalThis as Record<string, unknown>)['__kept'] = new Array(256).fill(this);\n    this.#drag.x = event.clientX;\n    this.#drag.y = event.clientY;\n    this.#drag.timeStamp = event.timeStamp;\n\n    // Motion is open",
    scenario: 'bytes per move by function, 20 items',
    expect: /FLAG/u,
  },
  {
    // The quiet witness: a pass with no step and no request allocates nothing, and
    // kernel calls that allocate nothing must not flag the bytes rule.
    name: 'one empty pass per frame',
    file: 'kernel/gesture.ts',
    find: 'this.enter(step, this.#session ? this.#session.stepTarget() : null);',
    replace:
      'this.enter(step, this.#session ? this.#session.stepTarget() : null);\n      this.enter();',
    scenario: 'bytes per move by function, 20 items',
    expect: 'quiet',
  },
  {
    // Every sample and every frame enters a pass, and the module is the kernel's
    // whatever the function's name.
    name: 'an array of four numbers per sample, in Gesture.enter',
    file: 'kernel/gesture.ts',
    find: 'this.#running = true;',
    replace:
      'enterCount += 1;\n    enterWitness = [enterCount, enterCount, enterCount, enterCount];\n    this.#running = true;',
    declaration: 'let enterCount = 0;\nlet enterWitness: number[] = [];\n',
    scenario: 'bytes per move by function, 20 items',
    expect: /FLAG/u,
  },
  {
    name: '30 µs of script per move, in the page',
    file: 'sortable/operation.ts',
    find: MOVE_SITE,
    replace: work(30, MOVE_SITE),
    declaration: FLOOR_WORK_DECLARATION,
    scenario: 'in the page: 300 moves, one frame each, 20 items',
    expect: /FLAG slower/u,
  },
  {
    name: '300 µs of script per cycle, in the page',
    file: 'sortable/operation.ts',
    find: DROP_SITE,
    replace: work(300, DROP_SITE),
    declaration: FLOOR_WORK_DECLARATION,
    scenario: 'in the page: 50 activate-and-drop cycles, 20 items, no landing',
    expect: /FLAG slower/u,
  },
];

/** The detection floors: each at the site of the gate injection on its row. */
const FLOORS: ReadonlyArray<Injection & Readonly<{ scenario: string }>> = [
  ...[300, 100].map((us) => ({
    name: `${us} µs of script per cycle, at the drop`,
    file: 'sortable/operation.ts',
    find: DROP_SITE,
    replace: work(us, DROP_SITE),
    declaration: FLOOR_WORK_DECLARATION,
    scenario: '50 activate-and-drop cycles, 20 items, no landing',
  })),
  ...[100, 30, 10].map((us) => ({
    name: `${us} µs of script per move`,
    file: 'sortable/operation.ts',
    find: MOVE_SITE,
    replace: work(us, MOVE_SITE),
    declaration: FLOOR_WORK_DECLARATION,
    scenario: '300 moves, one frame each, 20 items',
  })),
  {
    name: "one object with two number properties per sample, in Session's #move",
    file: 'kernel/session.ts',
    find: 'this.#drag.x = event.clientX;\n    this.#drag.y = event.clientY;\n    this.#drag.timeStamp = event.timeStamp;\n\n    // Motion is open',
    replace:
      'floorObject = { x: event.clientX, y: event.clientY };\n    this.#drag.x = event.clientX;\n    this.#drag.y = event.clientY;\n    this.#drag.timeStamp = event.timeStamp;\n\n    // Motion is open',
    declaration: 'let floorObject: object | null = null;\n',
    scenario: 'bytes per move by function, 20 items',
  },
  {
    name: 'one object with two number properties retained per operation',
    file: 'sortable/operation.ts',
    find: 'start(): void {\n    this.#behavior.config.onStart?.(',
    replace:
      "start(): void {\n    ((globalThis as Record<string, unknown[]>)['__retained'] ??= []).push({ x: this.#query.pointerX, y: this.#query.pointerY });\n    this.#behavior.config.onStart?.(",
    scenario: `${OPERATIONS} operations, then destroy: retained JavaScript objects`,
  },
  ...[30, 10, 5, 2].map((us) => ({
    name: `${us} µs of script per move, in the page`,
    file: 'sortable/operation.ts',
    find: MOVE_SITE,
    replace: work(us, MOVE_SITE),
    declaration: FLOOR_WORK_DECLARATION,
    scenario: 'in the page: 300 moves, one frame each, 20 items',
  })),
  ...[300, 100, 30].map((us) => ({
    name: `${us} µs of script per cycle, in the page`,
    file: 'sortable/operation.ts',
    find: DROP_SITE,
    replace: work(us, DROP_SITE),
    declaration: FLOOR_WORK_DECLARATION,
    scenario: 'in the page: 50 activate-and-drop cycles, 20 items, no landing',
  })),
];

/** The selected entries: those whose name contains one of `only`'s `|`-separated texts. */
const select = <Entry extends Readonly<{ name: string }>>(
  entries: readonly Entry[],
  only: string | undefined,
): Entry[] =>
  entries.filter(
    (each) => !only || only.split('|').some((part) => each.name.includes(part)),
  );

/**
 * Production's lab bundle from a copy of `src` with `injection` applied. Throws
 * unless `find` occurs exactly once and the patch changes the bundle. The
 * comparison is with the copy's own bundle before the patch, because a bundle of
 * another directory differs by its module paths.
 */
async function applyInjection(injection: Injection): Promise<Arm> {
  const { name, file, find, replace, declaration = '' } = injection;
  const directory = await mkdtemp(join(tmpdir(), 'drag-inject-'));

  try {
    const source = join(directory, 'src');

    await cp(join(ROOT, 'src'), source, { recursive: true });

    const path = join(source, file);
    const text = await readFile(path, 'utf8');

    if (text.split(find).length !== 2) {
      throw new Error(`injection does not apply in ${file}: ${find}`);
    }

    const lab = join(ROOT, 'bench/lab.ts');
    const unpatched = (await bundle(lab, source)).code;

    await writeFile(path, text.replace(find, () => replace) + declaration);

    const patched = await bundle(lab, source);

    if (patched.code === unpatched) {
      throw new Error(
        `injection does not apply: ${name} leaves the bundle unchanged`,
      );
    }

    return { ...patched, restoresFocus: true };
  } finally {
    await rm(directory, { force: true, recursive: true });
  }
}

/** Every entry applied, in order, before any browser starts. The first failure throws. */
async function applyAll<Entry extends Injection>(
  entries: readonly Entry[],
): Promise<Array<Readonly<{ entry: Entry; arm: Arm }>>> {
  const applied: Array<Readonly<{ entry: Entry; arm: Arm }>> = [];

  for (const entry of entries) {
    applied.push({ entry, arm: await applyInjection(entry) });
    console.log(
      `applies: ${entry.name}${'expect' in entry && entry.expect === 'quiet' ? ', expected to stay quiet' : ''}`,
    );
  }

  return applied;
}

/**
 * Each injection runs as `production` against unpatched production, with a second
 * copy of the injected bundle as its control, and must give the verdict it
 * expects. A quiet injection's result is counted only when an injection expected
 * to flag on its row ran in the same run. Then the control runs
 * against itself on every validation row: three copies of one bundle, none of which
 * may flag.
 */
async function prove(
  browser: Browser,
  injections: ReadonlyArray<
    Readonly<{ entry: (typeof INJECTIONS)[number]; arm: Arm }>
  >,
  production: Arm,
  noLift: Arm,
  rounds: number,
  out?: string,
): Promise<boolean> {
  const results: unknown[] = [];
  let proven = true;

  for (const { entry: injection, arm: injected } of injections) {
    const scenario = SCENARIOS.find((each) => each.id === injection.scenario)!;
    const scenarioRounds = scenario.rule === 'bytes' ? 3 : rounds;
    const raw = await runScenarios(
      browser,
      [scenario],
      { production: injected, base: production, control: injected },
      noLift,
      scenarioRounds,
    );
    const arms = raw[scenario.id]!;
    const verdicts = judge(scenario.rule, arms, 'production', 'control', [
      'base',
    ]);
    const { expect } = injection;
    const quiet = expect === 'quiet';
    const flagged = verdicts.some((verdict) =>
      quiet ? verdict.result.startsWith('FLAG') : expect.test(verdict.result),
    );
    const met = quiet ? !flagged : flagged;
    const counted =
      !quiet ||
      injections.some(
        ({ entry }) =>
          entry.scenario === injection.scenario && entry.expect !== 'quiet',
      );
    let line: string;

    if (quiet) {
      line = met
        ? `quiet as expected${counted ? '' : ', not counted: no injection expected to flag ran on its row'}`
        : 'FLAGGED, expected quiet';
    } else {
      line = met ? 'flagged' : 'NOT FLAGGED, expected to flag';
    }

    proven &&= met;
    results.push({
      injection: injection.name,
      scenario: scenario.id,
      expect: quiet ? 'quiet' : 'flag',
      flagged,
      met,
      counted,
      verdicts,
      raw: arms,
    });
    console.log(
      `${line}: ${injection.name} ${JSON.stringify(verdicts.map((verdict) => verdict.result))}`,
    );
  }

  const scenarios = SCENARIOS.filter((each) =>
    VALIDATION_ROWS.includes(each.id),
  );
  const raw = await runScenarios(
    browser,
    scenarios,
    { production, base: production, control: production },
    noLift,
    rounds,
  );

  for (const scenario of scenarios) {
    const verdicts = judge(
      scenario.rule,
      raw[scenario.id]!,
      'production',
      'control',
      ['base'],
    );
    const flagged = verdicts.filter((verdict) =>
      verdict.result.startsWith('FLAG'),
    );

    proven &&= flagged.length === 0;
    results.push({
      aa: scenario.id,
      flagged: flagged.length > 0,
      verdicts,
      raw: raw[scenario.id],
    });
    console.log(
      `${flagged.length === 0 ? 'quiet' : 'A/A FLAGGED'}: ${scenario.id} ${JSON.stringify(verdicts.map((verdict) => verdict.result))}`,
    );
  }

  if (out) {
    await writeFile(out, `${JSON.stringify(results, null, 1)}\n`);
  }

  return proven;
}

type ProfileNode = Readonly<{
  id: number;
  callFrame: Readonly<{
    functionName: string;
    url: string;
    lineNumber: number;
  }>;
}>;

/**
 * One run of `scenario` under the CPU profiler, as self time in µs per function.
 * The whole run is profiled, including the page's setup.
 */
async function profileOnce(
  browser: Browser,
  scenario: Scenario,
  arm: Arm,
): Promise<Record<string, number>> {
  const context = await openPage(browser, arm);

  try {
    const { cdp } = context;

    await cdp.send('Profiler.enable');
    await cdp.send('Profiler.setSamplingInterval', { interval: 50 });
    await cdp.send('Profiler.start');
    await scenario.run(context);

    const { profile } = (await cdp.send('Profiler.stop')) as unknown as {
      profile: {
        nodes: readonly ProfileNode[];
        samples: readonly number[];
        timeDeltas: readonly number[];
      };
    };
    const selfTimeById = new Map<number, number>();

    profile.samples.forEach((id, i) => {
      selfTimeById.set(
        id,
        (selfTimeById.get(id) ?? 0) + (profile.timeDeltas[i] ?? 0),
      );
    });

    const byName: Record<string, number> = {};

    for (const node of profile.nodes) {
      const time = selfTimeById.get(node.id);

      if (time) {
        const { functionName, lineNumber } = node.callFrame;
        const name = functionName || `(anonymous, line ${lineNumber})`;

        byName[name] = (byName[name] ?? 0) + time;
      }
    }

    return byName;
  } finally {
    await context.page.close();
  }
}

/** Growth in retained self bytes per constructor, 200 operations against 0. */
async function attributeRetained(
  browser: Browser,
  arm: Arm,
): Promise<Record<string, number>> {
  const run = async (operations: number) => {
    const context = await openPage(browser, arm);

    try {
      return (await operateAndDestroy(context, operations)).byName;
    } finally {
      await context.page.close();
    }
  };
  const zero = await run(0);
  const operated = await run(OPERATIONS);
  const growth: Record<string, number> = {};

  for (const name of new Set([
    ...Object.keys(zero),
    ...Object.keys(operated),
  ])) {
    const change = (operated[name] ?? 0) - (zero[name] ?? 0);

    if (change !== 0) {
      growth[name] = change;
    }
  }

  return growth;
}

const { values } = parseArgs({
  options: {
    rounds: { type: 'string', default: '7' },
    out: { type: 'string' },
    prove: { type: 'boolean', default: false },
    only: { type: 'string' },
    rows: { type: 'string' },
    before: { type: 'string' },
    rejudge: { type: 'string' },
    profile: { type: 'boolean', default: false },
    attribute: { type: 'boolean', default: false },
    dry: { type: 'boolean', default: false },
    floors: { type: 'boolean', default: false },
    trace: { type: 'string' },
  },
});

function print(summary: ReturnType<typeof summarize>): void {
  for (const row of summary) {
    console.log(`\n${row.scenario}`);

    for (const verdict of row.verdicts) {
      console.log(`  ${verdict.against} ${verdict.measure}: ${verdict.result}`);
    }
  }
}

/** The comparison itself, printed and written to `--out`. */
async function compareArms(
  browser: Browser,
  arms: Readonly<Record<string, Arm>>,
  noLift: Arm,
): Promise<void> {
  const scenarios = SCENARIOS.filter(
    (each) =>
      (values.rows !== 'validation' || VALIDATION_ROWS.includes(each.id)) &&
      (!values.only || each.id.includes(values.only)),
  );
  const raw = await runScenarios(
    browser,
    scenarios,
    arms,
    noLift,
    Number(values.rounds),
  );
  const against = Object.keys(arms).filter(
    (arm) => arm !== 'production' && arm !== 'control',
  );
  const summary = summarize(
    raw,
    Object.fromEntries(scenarios.map((each) => [each.id, each.rule])),
    against,
  );

  if (values.out) {
    await writeFile(
      values.out,
      `${JSON.stringify({ chrome: browser.version(), rounds: Number(values.rounds), moves: MOVES, arms: Object.keys(arms), before: values.before ?? null, summary, raw }, null, 1)}\n`,
    );
  }

  print(summary);
}

/** Production's `src` at `revision`, extracted under `scratch`. */
async function archivedSource(
  scratch: string,
  revision: string,
  path: string,
): Promise<string> {
  const archive = join(scratch, `${revision}.tar`);
  const target = join(scratch, revision);

  await execFile('git', ['archive', revision, '--output', archive, path], {
    cwd: join(ROOT, '../..'),
  });
  await execFile('mkdir', ['-p', target]);
  await execFile('tar', ['-xf', archive, '-C', target]);
  return join(target, path);
}

/** `--profile` or `--attribute`: one diagnostic reading per arm, printed and written. */
async function diagnose(
  browser: Browser,
  arms: Readonly<Record<string, Arm>>,
): Promise<void> {
  const scenario = SCENARIOS.find((each) =>
    each.id.includes(values.only ?? '\u0000'),
  );
  const result: Record<string, Record<string, number>> = {};

  for (const [name, arm] of Object.entries(arms)) {
    result[name] = values.attribute
      ? await attributeRetained(browser, arm)
      : await profileOnce(browser, scenario!, arm);
    console.log(
      `${name}: ${JSON.stringify(
        Object.entries(result[name])
          .toSorted((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
          .slice(0, 25),
      )}`,
    );
  }

  if (values.out) {
    await writeFile(values.out, `${JSON.stringify(result, null, 1)}\n`);
  }
}

/**
 * Each floor runs as a `--prove` injection does, and its verdicts and readings are
 * recorded whatever they are. For the bytes row, the difference per round is the
 * injected arm's kernel bytes per move minus base's.
 */
async function floors(
  browser: Browser,
  entries: ReadonlyArray<
    Readonly<{ entry: (typeof FLOORS)[number]; arm: Arm }>
  >,
  production: Arm,
  noLift: Arm,
  rounds: number,
  out?: string,
): Promise<void> {
  const results: unknown[] = [];

  for (const { entry, arm: injected } of entries) {
    const scenario = SCENARIOS.find((each) => each.id === entry.scenario)!;
    const raw = await runScenarios(
      browser,
      [scenario],
      { production: injected, base: production, control: injected },
      noLift,
      scenario.rule === 'bytes' ? 3 : rounds,
    );
    const arms = raw[scenario.id]!;
    const verdicts = judge(scenario.rule, arms, 'production', 'control', [
      'base',
    ]);
    const kernel = (reading: Reading): number =>
      Object.entries(reading)
        .filter(([key]) => isKernelKey(key))
        .reduce((sum, [, bytes]) => sum + bytes, 0);
    const kernelDifferences =
      scenario.rule === 'bytes'
        ? (arms['production'] ?? []).map(
            (reading, round) => kernel(reading) - kernel(arms['base']![round]!),
          )
        : undefined;

    results.push({
      floor: entry.name,
      scenario: scenario.id,
      flagged: verdicts.some((verdict) => verdict.result.startsWith('FLAG')),
      verdicts,
      ...(kernelDifferences && {
        kernelBytes: {
          differences: kernelDifferences,
          higher: kernelDifferences.filter((value) => value > 0).length,
          median: median(kernelDifferences),
        },
      }),
      raw: arms,
    });
    console.log(
      `floor: ${entry.name} ${JSON.stringify(verdicts.map((verdict) => verdict.result))}${kernelDifferences ? ` kernel bytes per move, injected minus base: ${JSON.stringify(kernelDifferences)}` : ''}`,
    );
  }

  if (out) {
    await writeFile(out, `${JSON.stringify(results, null, 1)}\n`);
  }
}

/** The moves a trace's move scenario makes: `movePhase(0)` to `movePhase(60)`. */
const TRACE_MOVES = 61;
const TRACE_PRESSES = 10;
const TRACE_WARM = 3;

/**
 * The trace categories: those of DevTools' Performance panel that `--trace` needs,
 * with the CPU profiler at its high-resolution interval, and the script rundown so
 * that DevTools can show the inline bundle's source.
 */
const TRACE_CATEGORIES = [
  '-*',
  'devtools.timeline',
  'disabled-by-default-devtools.timeline',
  'disabled-by-default-devtools.timeline.frame',
  'disabled-by-default-devtools.timeline.stack',
  'disabled-by-default-devtools.target-rundown',
  'disabled-by-default-devtools.v8-source-rundown',
  'disabled-by-default-devtools.v8-source-rundown-sources',
  'disabled-by-default-v8.cpu_profiler',
  'disabled-by-default-v8.cpu_profiler.hires',
  'v8.execute',
  'v8',
  'cppgc',
  'blink.user_timing',
  'blink.console',
  'latencyInfo',
  'toplevel',
];

/**
 * A short form of the row named by `row`, with its mount options, positions and
 * waits. `setUp` runs before tracing, and `interact` is the traced interaction,
 * with a user-timing mark before each phase.
 */
type TraceScenario = Readonly<{
  id: string;
  file: string;
  row: string;
  kind: 'moves' | 'presses';
  setUp(page: Page): Promise<void>;
  interact(page: Page, mark: (name: string) => Promise<void>): Promise<void>;
}>;

/**
 * Resolves at least two animation frames after every running animation, landing
 * and row animation alike, has ended. The first two frames let an animation that
 * the last input starts be created first.
 */
const idle = (page: Page): Promise<void> =>
  page.evaluate(async () => {
    const frame = (): Promise<number> => new Promise(requestAnimationFrame);

    await frame();
    await frame();

    while (
      document
        .getAnimations()
        .some(
          (animation) => animation.pending || animation.playState === 'running',
        )
    ) {
      await frame();
    }

    await frame();
    await frame();
  });

const TRACE_SCENARIOS: readonly TraceScenario[] = [
  ...[20, 2000].map((count): TraceScenario => ({
    id: `reordering moves, ${count} items`,
    file: `moves-${count}`,
    row: `300 moves, one frame each, ${count} items`,
    kind: 'moves',
    async setUp(page) {
      await mount(page, { count, cached: true, landed: true, refocus: false });
    },
    async interact(page, mark) {
      await mark('press');
      await grab(page);
      await mark('crossing');
      await cross(page);
      await mark('moves');

      for (let i = 0; i < TRACE_MOVES; i += 1) {
        await page.mouse.move(X, movePhase(i));
        await page.evaluate(() => new Promise(requestAnimationFrame));
      }

      await mark('release');
      await page.mouse.up();
      await idle(page);
      await mark('end');
    },
  })),
  ...(
    [
      [2000, false],
      [2000, true],
      [20, true],
    ] as const
  ).map(([count, cached]): TraceScenario => ({
    id: `press and release, ${count} items, ${cached ? 'cached array' : '[...root.children]'}`,
    file: `presses-${count}-${cached ? 'cached' : 'children'}`,
    row: `press and release below the threshold, ${count} items, ${cached ? 'cached array' : '[...root.children]'}`,
    kind: 'presses',
    async setUp(page) {
      await mount(page, { count, cached, landed: false, refocus: false });
      await page.mouse.move(X, Y0);
      await page.waitForTimeout(30);
    },
    async interact(page, mark) {
      for (let i = 0; i < TRACE_PRESSES; i += 1) {
        await mark(`press ${i}`);
        await page.mouse.down();
        await mark(`release ${i}`);
        await page.mouse.up();
      }

      await mark('idle');
      await idle(page);
      await mark('end');
    },
  })),
];

/**
 * The fields of a trace's machine record that Node reads: the Node version, the CPU
 * count, model and core sets, and the one-, five- and fifteen-minute load.
 */
async function machineRecord(): Promise<Record<string, unknown>> {
  const read = (path: string): Promise<string | null> =>
    readFile(path, 'utf8').then(
      (text) => text.trim(),
      () => null,
    );

  return {
    node: process.version,
    cpus: cpus().length,
    model: cpus()[0]?.model ?? null,
    // Keyed by the sysfs device names, in this order.
    coreSets: Object.fromEntries(
      await Promise.all(
        ['cpu_core', 'cpu_atom'].map(
          async (device) =>
            [device, await read(`/sys/devices/${device}/cpus`)] as const,
        ),
      ),
    ),
    load: loadavg(),
    at: new Date().toISOString(),
  };
}

/** The ids of the list's rows, in order. */
const order = (page: Page): Promise<string> =>
  page.evaluate(() =>
    [...document.querySelector('#i0')!.parentElement!.children]
      .map((row) => row.id)
      .join(),
  );

/**
 * `--trace <revision>`: three warm traces and one cold trace of each selected
 * scenario, each in its own page from `openPage`, with production's `src` at
 * `revision`. Each is a gzip-compressed trace beside the arm's bundle and a
 * `record.json` that holds each trace's machine record and checks. A check that
 * fails is printed, and the run exits non-zero.
 */
async function trace(
  browser: Browser,
  arm: Arm,
  scenarios: readonly TraceScenario[],
  directory: string,
  record: Readonly<Record<string, unknown>>,
): Promise<boolean> {
  const traces: unknown[] = [];
  let passed = true;

  for (const scenario of scenarios) {
    for (let take = 0; take <= TRACE_WARM; take += 1) {
      const warm = take > 0;
      const name = `${scenario.file}-${warm ? `warm${take}` : 'cold'}`;
      const context = await openPage(browser, arm);
      const { page, cdp } = context;
      const errors: string[] = [];
      let recording = false;

      page.on('pageerror', (error) => {
        if (recording) {
          errors.push(error.message);
        }
      });

      try {
        const mark = async (label: string): Promise<void> => {
          await page.evaluate((text) => {
            performance.mark(text);
          }, label);
        };

        await scenario.setUp(page);

        if (warm) {
          await scenario.interact(page, mark);
        }

        await idle(page);

        const logBefore = await page.evaluate(() => lab.log.length);
        const orderBefore = await order(page);
        const labScript = await labScriptId(cdp);
        const before = await machineRecord();

        recording = true;
        await browser.startTracing(page, { categories: TRACE_CATEGORIES });
        await scenario.interact(page, mark);

        const buffer = await browser.stopTracing();

        recording = false;

        const after = await machineRecord();
        const logAdded =
          (await page.evaluate(() => lab.log.length)) - logBefore;
        const orderChanged = (await order(page)) !== orderBefore;
        const failures = [
          ...errors.map((message) => `page error: ${message}`),
          ...(scenario.kind === 'moves' && logAdded !== 1
            ? [`lab.log gained ${logAdded} entries, not 1`]
            : []),
          ...(scenario.kind === 'presses' && orderChanged
            ? ['the presses changed the items’ order']
            : []),
        ];
        const compressed = await gzip(buffer);

        await writeFile(join(directory, `${name}.json.gz`), compressed);
        passed &&= failures.length === 0;
        traces.push({
          file: `${name}.json.gz`,
          scenario: scenario.id,
          row: scenario.row,
          warm,
          labScript,
          logAdded,
          orderChanged,
          failures,
          before,
          after,
        });
        console.log(
          `${failures.length === 0 ? 'traced' : 'RETURN'}: ${name}, ${compressed.length} B${failures.length === 0 ? '' : `: ${failures.join('; ')}`}`,
        );
      } finally {
        await page.close();
      }
    }
  }

  await writeFile(
    join(directory, 'record.json'),
    `${JSON.stringify({ ...record, chrome: browser.version(), categories: TRACE_CATEGORIES, traces }, null, 1)}\n`,
  );
  return passed;
}

/**
 * The trace mode's own run: the arm is production's `src` at `revision` with this
 * branch's lab, as `--before` builds its before arm. `--dry` builds the arm and
 * lists the selected scenarios, with no browser.
 */
async function runTrace(revision: string): Promise<void> {
  const scenarios = TRACE_SCENARIOS.filter(
    (each) => !values.only || each.id.includes(values.only),
  );
  const scratch = await mkdtemp(join(tmpdir(), 'drag-trace-'));

  try {
    const arm: Arm = {
      ...(await bundle(
        join(ROOT, 'bench/lab.ts'),
        await archivedSource(scratch, revision, 'packages/drag/src'),
      )),
      restoresFocus: true,
    };

    for (const scenario of scenarios) {
      console.log(`scenario: ${scenario.id}, mirrors "${scenario.row}"`);
    }

    if (values.dry) {
      console.log(
        `${scenarios.length} scenarios, bundle of ${arm.code.split('\n').length} lines, no browser launched`,
      );
      return;
    }

    const directory = values.out!;
    const { stdout } = await execFile('git', ['rev-parse', 'HEAD', revision], {
      cwd: ROOT,
    });
    const [head, traced] = stdout.trim().split('\n');

    await writeFile(join(directory, 'bundle.js.txt'), arm.code);

    const browser = await chromium.launch({
      executablePath:
        process.env['CHROME_EXECUTABLE'] ?? '/usr/local/bin/chrome',
    });

    try {
      process.exitCode = (await trace(browser, arm, scenarios, directory, {
        head,
        traced,
        modules: moduleStarts(arm.lines),
      }))
        ? 0
        : 1;
    } finally {
      await browser.close();
    }
  } finally {
    await rm(scratch, { force: true, recursive: true });
  }
}

/** Every mode that launches a browser. */
async function run(
  injections: ReadonlyArray<
    Readonly<{ entry: (typeof INJECTIONS)[number]; arm: Arm }>
  >,
  floorEntries: ReadonlyArray<
    Readonly<{ entry: (typeof FLOORS)[number]; arm: Arm }>
  >,
): Promise<void> {
  const scratch = await mkdtemp(join(tmpdir(), 'drag-compare-'));

  try {
    const lab = join(ROOT, 'bench/lab.ts');
    const production: Arm = {
      ...(await bundle(lab, join(ROOT, 'src'))),
      restoresFocus: true,
    };
    const noLift: Arm = {
      ...(await bundle(join(ROOT, 'bench/lab-no-lift.ts'), join(ROOT, 'src'))),
      restoresFocus: true,
    };
    const browser = await chromium.launch({
      executablePath:
        process.env['CHROME_EXECUTABLE'] ?? '/usr/local/bin/chrome',
    });

    try {
      if (values.prove) {
        process.exitCode = (await prove(
          browser,
          injections,
          production,
          noLift,
          Number(values.rounds),
          values.out,
        ))
          ? 0
          : 1;
      } else if (values.floors) {
        await floors(
          browser,
          floorEntries,
          production,
          noLift,
          Number(values.rounds),
          values.out,
        );
      } else {
        const before: Arm = {
          ...(await bundle(
            lab,
            await archivedSource(scratch, values.before!, 'packages/drag/src'),
          )),
          restoresFocus: true,
        };

        await (values.profile || values.attribute
          ? diagnose(browser, { before, production })
          : compareArms(
              browser,
              { before, production, control: production },
              noLift,
            ));
      }
    } finally {
      await browser.close();
    }
  } finally {
    await rm(scratch, { force: true, recursive: true });
  }
}

if (values.rejudge) {
  // A recorded run: its own rules and arms, judged by the current `judge`.
  const recorded = JSON.parse(await readFile(values.rejudge, 'utf8')) as {
    summary: ReadonlyArray<{ scenario: string; rule: Scenario['rule'] }>;
    raw: Record<string, ArmReadings>;
  };
  // The retained rule reads per-round growth, which a recorded absolute heap does
  // not carry. The bytes rule selects by module, which a recording keyed by
  // function name alone does not carry. Such rows keep their recorded verdicts.
  const rules = Object.fromEntries(
    recorded.summary
      .filter((row) => {
        const kept =
          row.rule === 'bytes'
            ? Object.values(recorded.raw[row.scenario] ?? {}).some((readings) =>
                readings.some((reading) =>
                  Object.keys(reading).some(hasModule),
                ),
              )
            : row.rule !== 'retained';

        if (!kept) {
          console.log(
            `not judged, the recording cannot carry its rule: ${row.scenario}`,
          );
        }

        return kept;
      })
      .map((row) => [row.scenario, row.rule]),
  );
  // Judged against the before arms the recording holds, so a recording with an arm
  // this script no longer builds is judged as it was.
  const before = [
    ...new Set(
      Object.values(recorded.raw).flatMap((arms) => Object.keys(arms)),
    ),
  ].filter((arm) => arm !== 'production' && arm !== 'control');
  const summary = summarize(recorded.raw, rules, before);

  if (values.out) {
    await writeFile(values.out, `${JSON.stringify(summary, null, 1)}\n`);
  }

  print(summary);
} else if (values.trace) {
  await runTrace(values.trace);
} else {
  const injections = values.prove
    ? await applyAll(select(INJECTIONS, values.only))
    : [];
  const floorEntries = values.floors
    ? await applyAll(select(FLOORS, values.only))
    : [];

  if (!values.prove && !values.floors && values.before === undefined) {
    throw new Error(
      'compare: a comparison, --profile and --attribute need a before arm: pass --before <revision>',
    );
  }

  if (values.dry) {
    console.log(
      `${injections.length + floorEntries.length} applied, no browser launched`,
    );
  } else {
    await run(injections, floorEntries);
  }
}
