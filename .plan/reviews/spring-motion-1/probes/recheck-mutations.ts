/*
 * Recheck of #524 (unit S1) at 532ad01c5: R13's and R8's mutations in
 * Chromium, Firefox and WebKit, one engine at a time. Each mutation edits
 * `packages/core/src/utils/spring.ts`, runs
 * `packages/core/tests/utils/spring.browser.test.ts` in one engine, records
 * the failed rows, and restores the file.
 *
 *     node .plan/reviews/spring-motion-1/probes/recheck-mutations.ts
 *
 * Output: ../checks/recheck-mutations.txt.
 */
import { execFile } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));
const SPRING = `${ROOT}packages/core/src/utils/spring.ts`;

const mutations: ReadonlyArray<
  Readonly<{ name: string; edits: ReadonlyArray<readonly [string, string]> }>
> = [
  { name: 'none (unmutated)', edits: [] },
  {
    name: 'R13: the CSS name given unchanged to the keyframes',
    edits: [
      [
        'const property = this.#keyframeProperty;',
        'const property = this.#property;',
      ],
    ],
  },
  {
    name: 'R8: another media query than prefers-reduced-motion',
    edits: [
      [
        "const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';",
        "const REDUCED_MOTION = '(prefers-color-scheme: dark)';",
      ],
    ],
  },
  {
    name: 'R8: reduced motion ignored',
    edits: [
      [
        'if (matchMedia(REDUCED_MOTION).matches) {',
        'if (matchMedia(REDUCED_MOTION).matches && REDUCED_MOTION === "") {',
      ],
    ],
  },
  {
    name: 'R8 (reviewer): the boolean form (prefers-reduced-motion)',
    edits: [
      [
        "const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';",
        "const REDUCED_MOTION = '(prefers-reduced-motion)';",
      ],
    ],
  },
];

async function run(engine: string): Promise<string> {
  return await new Promise((resolve) => {
    execFile(
      'aube',
      ['exec', 'just', 'test', 'tests/utils/spring.browser.test.ts'],
      {
        cwd: `${ROOT}packages/core`,
        maxBuffer: 64 * 1024 * 1024,
        env: { ...process.env, MX_TEST_ENGINES: engine },
      },
      (_, stdout, stderr) => resolve(`${stdout}${stderr}`),
    );
  });
}

const original = await readFile(SPRING, 'utf8');
const lines: string[] = [];

for (const engine of ['chromium', 'firefox', 'webkit']) {
  lines.push(`## ${engine}`);

  for (const { name, edits } of mutations) {
    let mutated = original;

    for (const [from, to] of edits) {
      if (!mutated.includes(from)) {
        throw new Error(`${name}: the source has no ${JSON.stringify(from)}`);
      }
      mutated = mutated.replace(from, to);
    }

    await writeFile(SPRING, mutated);

    try {
      const output = await run(engine);
      const failed = [...output.matchAll(/^\s+× (.+?)(?: \d+ms)?$/gmu)].map(
        ([, row]) => row!,
      );
      const summary =
        /Tests\s+(.+)$/mu.exec(output)?.[1]?.trim() ?? 'no summary (run error)';

      lines.push(
        `${name}: ${failed.length} rows fail (${summary})`,
        ...failed.map((row) => `  × ${row}`),
      );
    } finally {
      await writeFile(SPRING, original);
    }
  }
}

console.log(lines.join('\n'));
