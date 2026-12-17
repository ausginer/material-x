/**
 * The benchmark's injections apply to the current source. `compare.ts` ends at
 * the first one whose text a source file no longer holds, and its error names the
 * file and the text.
 */
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const COMPARE = fileURLToPath(new URL('../bench/compare.ts', import.meta.url));

// The command takes about 2 s alone. It bundles the package twice per injection,
// so it takes several times that on a machine with other work.
const TIMEOUT = 120_000;

type Run = Readonly<{ exitCode: number | null; output: string }>;

/** Runs `compare.ts` to its end. `output` is what it printed, errors included. */
async function runCompare(
  args: readonly string[],
  signal: AbortSignal,
): Promise<Run> {
  const child = spawn(process.execPath, [COMPARE, ...args], {
    signal,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';

  const append = (text: string): void => {
    output += text;
  };

  child.stdout.setEncoding('utf8').on('data', append);
  child.stderr.setEncoding('utf8').on('data', append);

  const [exitCode] = (await once(child, 'close')) as [number | null];

  return { exitCode, output };
}

describe("the benchmark's injections (#827)", () => {
  it.for(['--prove', '--floors'])(
    'should all apply to the current source with %s --dry',
    { timeout: TIMEOUT },
    async (list, { signal }) => {
      // `signal` stops the command when the test reaches its time limit.
      const { exitCode, output } = await runCompare([list, '--dry'], signal);

      expect(exitCode, output).toBe(0);
    },
  );
});
