/*
 * Feature proof of #524 (unit S1), at 27dc05b9a: the plan's runtime-class
 * mutations, and the reviewer's own, in Chromium, Firefox and WebKit, one
 * engine at a time. Each mutation edits `packages/core/src/utils/spring.ts`,
 * runs `packages/core/tests/utils/spring.browser.test.ts` in one engine,
 * records the failed rows, and restores the file.
 *
 *     node .plan/reviews/spring-motion-1/probes/engine-mutations.ts
 *
 * Its output is `../checks/engine-mutations.txt`. The table's mutation (T1)
 * runs in Node and is not repeated here.
 */
import { execFile } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../../../', import.meta.url));
const SPRING = `${ROOT}packages/core/src/utils/spring.ts`;

type Mutation = Readonly<{
  name: string;
  edits: ReadonlyArray<readonly [from: string, to: string]>;
}>;

const mutations: readonly Mutation[] = [
  { name: 'none (unmutated)', edits: [] },
  {
    name: 'ω = k·π/180',
    edits: [
      [
        'const omega = Math.sqrt(stiffness);',
        'const omega = (stiffness * Math.PI) / 180;',
      ],
    ],
  },
  {
    name: 'no (ζω/ω_d)·sin term',
    edits: [
      ['const b = (v0 + decay * x0) / frequency;', 'const b = v0 / frequency;'],
    ],
  },
  {
    name: 'e^(−ωt) for ζ = 1',
    edits: [['const x = x0 + b * t;', 'const x = x0;']],
  },
  {
    name: 'a fixed duration of 150 ms',
    edits: [
      [
        'return { at, duration: Math.ceil(to * 1000), amplitude };',
        'return { at, duration: 150, amplitude };',
      ],
    ],
  },
  {
    name: 'the settle time at the first crossing',
    edits: [
      [
        '  let from = 0;\n',
        '  let first = 0;\n  while (exceeds(first / 1000)) {\n    first += 1;\n  }\n  return { at, duration: first, amplitude };\n  let from = 0;\n',
      ],
    ],
  },
  {
    name: 'a release by reversed playback',
    edits: [['velocity ?? current,', 'velocity ?? -current,']],
  },
  {
    name: 'a retarget that starts at rest',
    edits: [['velocity ?? current,', 'velocity ?? 0,']],
  },
  {
    name: 'the elapsed time from performance.now()',
    edits: [
      ['  #target = 0;\n', '  #target = 0;\n  #start = 0;\n'],
      [
        'const time = this.#animation.currentTime as number;',
        'const time = performance.now() - this.#start;',
      ],
      [
        '    this.#target = target;\n',
        '    this.#target = target;\n    this.#start = performance.now();\n',
      ],
    ],
  },
  {
    name: 'parameters read in the constructor',
    edits: [
      [
        '  #target = 0;\n',
        '  #target = 0;\n  readonly #k: string;\n  readonly #z: string;\n',
      ],
      [
        '    this.#damping = damping;\n',
        '    this.#damping = damping;\n    this.#k = getComputedStyle(element).getPropertyValue(stiffness);\n    this.#z = getComputedStyle(element).getPropertyValue(damping);\n',
      ],
      [
        'stiffness: parseFloat(style.getPropertyValue(this.#stiffness)),',
        'stiffness: parseFloat(this.#k || style.getPropertyValue("--none")),',
      ],
      [
        'damping: parseFloat(style.getPropertyValue(this.#damping)),',
        'damping: parseFloat(this.#z || style.getPropertyValue("--none")),',
      ],
    ],
  },
  {
    name: 'reduced motion ignored',
    edits: [
      [
        'if (matchMedia(REDUCED_MOTION).matches) {',
        'if (matchMedia(REDUCED_MOTION).matches && REDUCED_MOTION === "") {',
      ],
    ],
  },
  {
    name: 'the old animation not cancelled',
    edits: [['    this.#animation?.cancel();\n', '']],
  },
  // The reviewer's own.
  {
    name: 'reviewer: another media query than prefers-reduced-motion',
    edits: [
      [
        "const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';",
        "const REDUCED_MOTION = '(prefers-color-scheme: dark)';",
      ],
    ],
  },
  {
    name: "reviewer: fill 'none' instead of 'forwards'",
    edits: [["fill: 'forwards',", "fill: 'none',"]],
  },
  {
    name: 'reviewer: the last keyframe on the spring, not the target',
    edits: [
      [
        '[property]: offset === 1 ? target : target + displacement(offset),',
        '[property]: target + displacement(offset),',
      ],
    ],
  },
];

const ENGINES = ['chromium', 'firefox', 'webkit'] as const;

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

for (const engine of ENGINES) {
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
