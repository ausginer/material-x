/**
 * The one build of the site per Vitest run, as the site projects' global
 * setup, so no row reads a stale build (`repo:RD-139` property 11). It waits
 * for material-x's build of the run, which the site imports, then runs what
 * `just build` runs: Astro's build, then Pagefind's index.
 *
 * Each engine's project evaluates this module in its own module runner, so the
 * first one starts the build and keeps it on the process's global object, and
 * the others wait for it. A failure is provided rather than thrown, because a
 * throw here ends the run for every project. `require-build.ts` raises it.
 */
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';
import type { TestProject } from 'vitest/node';
// eslint-disable-next-line import-x/no-relative-packages
import { buildOnce as buildMaterialX } from '../../../material-x/tests/support/build-package.node.ts';

declare module 'vitest' {
  export interface ProvidedContext {
    /** What the site's build reported if it failed, including its output. */
    siteBuildFailure: string | null;
  }
}

const ROOT = resolve(import.meta.dirname, '../..');
const BUILD = Symbol.for('@ydinjs/site: the build of this run');

/** Runs `command` in the site, and resolves with its failure, or `null`. */
function run(command: readonly string[]): Promise<string | null> {
  return new Promise((done) => {
    const child = spawn(command[0]!, command.slice(1), {
      cwd: ROOT,
      env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1' },
    });
    let output = '';

    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (chunk: string) => {
      output += chunk;
    });
    child.stderr.on('data', (chunk: string) => {
      output += chunk;
    });
    child.on('error', ({ message }) => {
      done(`${command[0]!} did not start: ${message}`);
    });
    child.on('close', (code) => {
      done(
        code === 0
          ? null
          : `${command.join(' ')} exited with ${code}\n${output}`,
      );
    });
  });
}

async function build(): Promise<string | null> {
  const materialXFailure = await buildMaterialX();

  if (materialXFailure) {
    return `material-x's build failed\n${materialXFailure}`;
  }

  return (
    (await run(['aube', 'exec', '--', 'astro', 'build'])) ??
    (await run(['aube', 'exec', '--', 'pagefind', '--site', 'dist']))
  );
}

export async function setup(project: TestProject): Promise<void> {
  const shared = globalThis as typeof globalThis &
    Partial<Record<typeof BUILD, Promise<string | null>>>;

  shared[BUILD] ??= build();
  project.provide('siteBuildFailure', await shared[BUILD]);
}
