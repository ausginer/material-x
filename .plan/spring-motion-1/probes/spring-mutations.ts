/*
 * The plan's mutation witnesses for unit S1. Each mutation edits a source file,
 * runs the rows that should fail it in Chromium, records which rows failed,
 * and restores the file.
 *
 *     node .plan/spring-motion-1/probes/spring-mutations.ts
 *
 * Its output is `../checks/spring-mutations.txt`. Run it on a clean tree with
 * the packages built: the table's mutation rebuilds tproc, and so does the
 * restore.
 */
import { execFile } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const SPRING = `${ROOT}packages/core/src/utils/spring.ts`;
const TABLE = `${ROOT}packages/tproc/src/default/motion-effects.ts`;

type Mutation = Readonly<{
  name: string;
  file: string;
  edits: ReadonlyArray<readonly [from: string, to: string]>;
  expected: string;
}>;

const mutations: readonly Mutation[] = [
  {
    name: 'ω = k·π/180',
    file: SPRING,
    edits: [
      [
        'const omega = Math.sqrt(stiffness);',
        'const omega = (stiffness * Math.PI) / 180;',
      ],
    ],
    expected: 'R2, R3',
  },
  {
    name: 'no (ζω/ω_d)·sin term',
    file: SPRING,
    edits: [
      ['const b = (v0 + decay * x0) / frequency;', 'const b = v0 / frequency;'],
    ],
    expected: 'R1, R2',
  },
  {
    name: 'e^(−ωt) for ζ = 1',
    file: SPRING,
    edits: [['const x = x0 + b * t;', 'const x = x0;']],
    expected: 'R1, E2',
  },
  {
    name: 'a fixed duration of 150 ms',
    file: SPRING,
    edits: [
      [
        'return { at, duration: Math.ceil(to * 1000), amplitude };',
        'return { at, duration: 150, amplitude };',
      ],
    ],
    expected: 'R3, E1',
  },
  {
    name: 'the settle time at the first crossing',
    file: SPRING,
    edits: [
      [
        '  let from = 0;\n',
        '  let first = 0;\n  while (exceeds(first / 1000)) {\n    first += 1;\n  }\n  return { at, duration: first, amplitude };\n  let from = 0;\n',
      ],
    ],
    expected: 'R3, E1',
  },
  {
    name: 'a release by reversed playback',
    file: SPRING,
    edits: [['velocity ?? current,', 'velocity ?? -current,']],
    expected: 'R4',
  },
  {
    name: 'a retarget that starts at rest',
    file: SPRING,
    edits: [['velocity ?? current,', 'velocity ?? 0,']],
    expected: 'R4',
  },
  {
    name: 'the elapsed time from performance.now()',
    file: SPRING,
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
    expected: 'R5',
  },
  {
    name: 'parameters read in the constructor',
    file: SPRING,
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
    expected: 'R7',
  },
  {
    name: 'reduced motion ignored',
    file: SPRING,
    edits: [
      [
        'if (matchMedia(REDUCED_MOTION).matches) {',
        'if (matchMedia(REDUCED_MOTION).matches && REDUCED_MOTION === "") {',
      ],
    ],
    expected: 'R8',
  },
  {
    name: 'the old animation not cancelled',
    file: SPRING,
    edits: [['    this.#animation?.cancel();\n', '']],
    expected: 'R9',
  },
  {
    name: 'the CSS name given unchanged to the keyframes',
    file: SPRING,
    edits: [
      [
        'const property = this.#keyframeProperty;',
        'const property = this.#property;',
      ],
    ],
    expected: 'R13',
  },
  {
    name: 'another media query than prefers-reduced-motion',
    file: SPRING,
    edits: [
      [
        "const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';",
        "const REDUCED_MOTION = '(prefers-color-scheme: dark)';",
      ],
    ],
    expected: 'R8',
  },
  {
    name: 'one hand-written row kept in the table',
    file: TABLE,
    edits: [
      [
        'export default motionEffects;',
        "export default {\n  ...motionEffects,\n  'expressive.fast-spatial': 'cubic-bezier(0.42, 1.67, 0.21, 0.9)',\n};",
      ],
    ],
    expected: 'T1',
  },
];

async function run(
  command: string,
  args: readonly string[],
  cwd: string,
): Promise<string> {
  return await new Promise((resolve) => {
    execFile(
      command,
      [...args],
      { cwd, maxBuffer: 64 * 1024 * 1024 },
      (_, stdout, stderr) => {
        resolve(`${stdout}${stderr}`);
      },
    );
  });
}

async function failedRows(file: string): Promise<readonly string[]> {
  if (file === TABLE) {
    await run('aube', ['exec', 'just', 'build'], `${ROOT}packages/tproc`);

    const output = await run(
      'aube',
      ['exec', 'just', 'test', 'tests/default/motion-effects.node.test.ts'],
      `${ROOT}packages/tproc`,
    );

    return [...output.matchAll(/^\s+× (.+?)(?: \d+ms)?$/gmu)].map(
      ([, row]) => row!,
    );
  }

  const output = await run(
    'aube',
    ['exec', 'just', 'test', 'tests/utils/spring.browser.test.ts'],
    `${ROOT}packages/core`,
  );

  return [...output.matchAll(/^\s+× (.+?)(?: \d+ms)?$/gmu)].map(
    ([, row]) => row!,
  );
}

const lines: string[] = [];

for (const { name, file, edits, expected } of mutations) {
  const original = await readFile(file, 'utf8');
  let mutated = original;

  for (const [from, to] of edits) {
    if (!mutated.includes(from)) {
      throw new Error(`${name}: the source has no ${JSON.stringify(from)}`);
    }

    mutated = mutated.replace(from, to);
  }

  await writeFile(file, mutated);

  try {
    const rows = await failedRows(file);

    lines.push(
      `${name} (plan: ${expected}): ${rows.length} rows fail`,
      ...rows.map((row) => `  × ${row}`),
    );
  } finally {
    await writeFile(file, original);
  }

  if (file === TABLE) {
    await run('aube', ['exec', 'just', 'build'], `${ROOT}packages/tproc`);
  }
}

console.log(lines.join('\n'));
