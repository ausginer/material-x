// The implementer's measurement for `repo:RD-157`: what the expansion's
// lookups cost in material-x's library build, at one revision's plugin.
//
// It copies `packages/macros/src` at `REV` into the macros package's ignored
// `tests/.fixtures/`, so the copy resolves the package's dependencies, and
// builds material-x with tsdown and material-x's own configuration, with that
// copy's `macros()` in place of the built one. The build writes into a
// directory of its own. It wraps the expansion's transform and counts, per
// build: the modules that it transforms; the modules that it parses, whose
// text passes the plugin's own text check; the resolutions that it asks of the
// host; and the sibling checks, which are its calls of `stat`. It times the
// transform's handler, summed over the build, and the build's wall time. It
// counts the resolutions and the sibling checks of the expansions that the
// flattener asks for through the `api` apart, and the calls of `stat` are told
// apart by an `AsyncLocalStorage`.
//
// The host runs transforms concurrently, so a handler's elapsed time includes
// waiting for others, and their sum is more than the wall time. So, at the
// build's end, it also runs the handler again on every module that it
// transformed, one after another, with the host's resolver, and sums that:
// the serial time, which the counts above are of the first run. The wall time
// leaves the replay out.
//
// Run from `packages/material-x` after `just build` of the workspace:
// node ../../.plan/call-macros-1/probes/lookup-cost.ts <rev | worktree> [builds]
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { AsyncLocalStorage } from 'node:async_hooks';
import { registerHooks } from 'node:module';
import { join, resolve } from 'node:path';
import { performance } from 'node:perf_hooks';
import { pathToFileURL } from 'node:url';

const rev = process.argv[2] ?? 'HEAD';
const builds = Number(process.argv[3] ?? 5);
const root = resolve('../..');
const copy = join(root, 'packages/macros/tests/.fixtures', `plugin-${rev}`);
const counter = join(copy, 'stat-counter.mjs');

await rm(copy, { recursive: true, force: true });
await mkdir(copy, { recursive: true });

for (const file of ['expand.ts', 'types.ts', 'vite.ts']) {
  await writeFile(
    join(copy, file),
    rev === 'worktree'
      ? await readFile(join(root, 'packages/macros/src', file))
      : execFileSync('git', ['show', `${rev}:packages/macros/src/${file}`], {
          cwd: root,
        }),
  );
}

await writeFile(
  counter,
  `import * as fs from 'node:fs/promises';
export * from 'node:fs/promises';
export const stat = (...args) => {
  const caller = globalThis.caller.getStore() ?? 'other';
  globalThis.siblingChecks[caller] = (globalThis.siblingChecks[caller] ?? 0) + 1;
  return fs.stat(...args);
};
`,
);

// The copy's `stat` is the counter's.
registerHooks({
  resolve(specifier, context, nextResolve) {
    return specifier === 'node:fs/promises' &&
      context.parentURL?.startsWith(pathToFileURL(copy).href) &&
      !context.parentURL.endsWith('stat-counter.mjs')
      ? { url: pathToFileURL(counter).href, shortCircuit: true }
      : nextResolve(specifier, context);
  },
});

type Caller = 'transform' | 'replay' | 'flattener';
type Handler = (this: unknown, code: string, id: string) => Promise<unknown>;
type Api = {
  expand(context: object, code: string, id: string): Promise<unknown>;
};
type Plugin = {
  name?: string;
  transform?: { handler: Handler };
  buildEnd?: (this: unknown) => Promise<void>;
  api?: Api;
};

const caller = new AsyncLocalStorage<Caller>();
const shared = globalThis as unknown as {
  caller: AsyncLocalStorage<Caller>;
  siblingChecks: Partial<Record<Caller | 'other', number>>;
};

shared.caller = caller;

const { macros } = (await import(
  pathToFileURL(join(copy, 'vite.ts')).href
)) as {
  macros: () => Plugin[];
};
const expand = (await import(pathToFileURL(join(copy, 'expand.ts')).href)) as {
  mayHaveUse?: (code: string) => boolean;
  mayHaveDecorator?: (code: string) => boolean;
};
const textCheck = expand.mayHaveUse ?? expand.mayHaveDecorator!;
const { build } = await import('tsdown');
const config = (
  (await import(pathToFileURL(resolve('tsdown.config.ts')).href)) as {
    default: Record<string, unknown> & { plugins: unknown[] };
  }
).default;

const counts = {
  transformed: 0,
  parsed: 0,
  resolutions: 0,
  flattenerResolutions: 0,
  ms: 0,
  serial: 0,
  replayWall: 0,
};

/** `context`, with its resolutions counted under `key`. */
function counting(
  context: object,
  key: 'resolutions' | 'flattenerResolutions',
): object {
  return new Proxy(context, {
    get(target, name) {
      const value = Reflect.get(target, name) as unknown;

      if (name === 'resolve') {
        return (...args: unknown[]) => {
          counts[key] += 1;
          return (value as (...a: unknown[]) => unknown).apply(target, args);
        };
      }

      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
}

/** The copy's plugins, with the expansion's transform counted and timed. */
function measured(): Plugin[] {
  const [expansion, strip] = macros();
  const { handler } = expansion!.transform!;
  const seen: Array<[string, string]> = [];

  // f5b0ee879's plugin has no `api`, and its flattener expands nothing.
  const { api } = expansion!;

  if (api) {
    const viaApi = api.expand.bind(api);

    api.expand = (context, code, id) =>
      caller.run('flattener', () =>
        viaApi(counting(context, 'flattenerResolutions'), code, id),
      );
  }

  expansion!.buildEnd = async function () {
    const replayStart = performance.now();

    // The replay asks the host to resolve, and watches nothing.
    const context = new Proxy(this as object, {
      get(target, key) {
        const value = Reflect.get(target, key) as unknown;

        if (key === 'addWatchFile') {
          return () => undefined;
        }

        return typeof value === 'function' ? value.bind(target) : value;
      },
    });

    for (const [code, id] of seen) {
      const start = performance.now();

      // oxlint-disable-next-line no-await-in-loop -- one module at a time
      await caller.run('replay', () => handler.call(context, code, id));
      counts.serial += performance.now() - start;
    }

    counts.replayWall = performance.now() - replayStart;
  };

  expansion!.transform!.handler = async function (code, id) {
    seen.push([code, id]);
    const file = id.split('?', 1)[0]!;
    counts.transformed += 1;

    if (
      /\.[cm]?[jt]sx?$/u.test(file) &&
      !/\.d\.[cm]?tsx?$/u.test(file) &&
      textCheck(code)
    ) {
      counts.parsed += 1;
    }

    const context = counting(this as object, 'resolutions');
    const start = performance.now();

    try {
      return await caller.run('transform', () =>
        handler.call(context, code, id),
      );
    } finally {
      counts.ms += performance.now() - start;
    }
  };

  return [expansion!, strip!];
}

const plugins = config.plugins
  .flat()
  .filter(
    (plugin) => !(plugin as Plugin | null)?.name?.startsWith('ydinjs-macros'),
  );
const rows: string[] = [];

for (let index = 1; index <= builds; index += 1) {
  Object.assign(counts, {
    transformed: 0,
    parsed: 0,
    resolutions: 0,
    flattenerResolutions: 0,
    ms: 0,
    serial: 0,
    replayWall: 0,
  });
  shared.siblingChecks = {};
  const outDir = await mkdtemp(join(copy, 'out-'));
  const start = performance.now();

  // oxlint-disable-next-line no-await-in-loop -- one build at a time
  await build({
    ...config,
    config: false,
    logLevel: 'silent',
    outDir,
    publint: false,
    exports: false,
    plugins: [...measured(), ...plugins],
  });

  const wall = performance.now() - start - counts.replayWall;
  const checks = shared.siblingChecks;

  rows.push(
    `${rev} build ${index}: transformed ${counts.transformed}, parsed ${counts.parsed}, resolutions ${counts.resolutions}, sibling checks ${checks.transform ?? 0}; through the api: resolutions ${counts.flattenerResolutions}, sibling checks ${checks.flattener ?? 0}; other stats ${checks.other ?? 0}; transform ${counts.ms.toFixed(0)} ms concurrent, ${counts.serial.toFixed(1)} ms serial; wall ${wall.toFixed(0)} ms`,
  );
}

console.log(rows.join('\n'));
await rm(copy, { recursive: true, force: true });
