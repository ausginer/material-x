import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

const REPOSITORY = resolve(import.meta.dirname, '../../../..');
const { resolve: resolvePackage } = createRequire(import.meta.url);
const OXLINT_PACKAGE = resolvePackage('oxlint/package.json');
const TSGOLINT = resolvePackage('oxlint-tsgolint/bin/tsgolint.js');

/** The configuration of a run, as an `.oxlintrc.json` states it. */
export type Configuration = Readonly<{
  extends?: readonly string[];
  categories?: Readonly<Record<string, string>>;
  jsPlugins?: readonly string[];
  rules?: Readonly<Record<string, string>>;
}>;

type Output = Readonly<{
  diagnostics: ReadonlyArray<
    Readonly<{
      code?: string;
      message: string;
      labels: ReadonlyArray<Readonly<{ span: Readonly<{ line: number }> }>>;
    }>
  >;
}>;

/** A configuration that runs one rule of the plugin and nothing else. */
export function only(rule: string): Configuration {
  return {
    categories: { correctness: 'off' },
    jsPlugins: [resolve(REPOSITORY, 'packages/oxlint-plugin/src/index.ts')],
    rules: { [`ydin/${rule}`]: 'error' },
  };
}

/**
 * The configuration in `directory` of the repository. oxlint matches its
 * overrides from the directory of the file that extends it, so `src/a.ts` of
 * the run is `src/a.ts` of that directory.
 */
export function configurationOf(directory: string): Configuration {
  return { extends: [resolve(REPOSITORY, directory, '.oxlintrc.json')] };
}

/**
 * Runs the installed oxlint on `code` as the module at `path`, and returns the
 * plugin's reports as `rule@line`, in the order of the lines. A parse error or
 * a configuration that oxlint refuses rejects.
 */
export async function lint(
  configuration: Configuration,
  code: string,
  path = 'src/fixture.ts',
): Promise<readonly string[]> {
  const root = await mkdtemp(join(tmpdir(), 'oxlint-plugin-'));

  try {
    const file = join(root, path);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, code);
    await writeFile(
      join(root, '.oxlintrc.json'),
      JSON.stringify(configuration),
    );

    const manifest = JSON.parse(await readFile(OXLINT_PACKAGE, 'utf8')) as {
      bin: { oxlint: string };
    };
    const stdout = await new Promise<string>((done) => {
      // oxlint exits with 1 when it reports, so the exit code isn't read. A
      // failed run prints no JSON.
      execFile(
        process.execPath,
        [
          join(dirname(OXLINT_PACKAGE), manifest.bin.oxlint),
          '--format=json',
          path,
        ],
        {
          cwd: root,
          // oxlint looks for its type-aware program in `node_modules` of the
          // run's directory, which has none, and then on `PATH`.
          env: { ...process.env, OXLINT_TSGOLINT_PATH: TSGOLINT },
          maxBuffer: 64 * 1024 * 1024,
        },
        (_, output) => {
          done(output);
        },
      );
    });

    let output: Output;

    try {
      output = JSON.parse(stdout) as Output;
    } catch (cause) {
      throw new Error(`oxlint didn't run: ${stdout}`, { cause });
    }

    const reports: Array<Readonly<{ line: number; rule: string }>> = [];

    for (const { code: rule, labels, message } of output.diagnostics) {
      if (!rule) {
        throw new Error(message);
      }

      const name = /^ydin\((.+)\)$/u.exec(rule)?.[1];

      if (name) {
        reports.push({ line: labels[0]!.span.line, rule: name });
      }
    }

    return reports
      .toSorted((a, b) => a.line - b.line)
      .map(({ line, rule }) => `${rule}@${line}`);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}
