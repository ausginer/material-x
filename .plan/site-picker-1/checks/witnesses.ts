/*
 * The witnesses of the seed picker's rows (site-picker-plan.md §Rows): each
 * mutation removes a row's mechanism, the site is built with it, and the row
 * runs in Chromium. Each file is restored after its run. Run from the
 * repository's root, on a clean tree:
 * node .plan/site-picker-1/checks/witnesses.ts > .plan/site-picker-1/checks/witnesses.txt
 */
import { execFile } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { promisify } from 'node:util';

const run = promisify(execFile);
const SITE = 'packages/site';

type Edit = readonly [file: string, old: string, next: string];
type Mutation = Readonly<{
  name: string;
  rows: string;
  edits: readonly Edit[];
}>;

const APPLY_THEME =
  '`(${applyStoredTheme.toString()})(${[THEME_KEY, SCHEMES_DATA.version, SCHEMES_DATA.roles.join()].map((value) => JSON.stringify(value)).join()})`';

const MUTATIONS: readonly Mutation[] = [
  {
    name: 'PK1: a fourth variant, Content, generated as the starting one',
    rows: 'PK1:',
    edits: [
      [
        'src/theme/schemes.ts',
        '  SchemeExpressive,\n',
        '  SchemeContent,\n  SchemeExpressive,\n',
      ],
      [
        'src/theme/schemes.ts',
        "'tonal-spot': SchemeTonalSpot,",
        "'tonal-spot': SchemeContent,",
      ],
    ],
  },
  {
    name: "PK2: the picker's module imported at the top of chrome.ts",
    rows: 'PK2:',
    edits: [
      [
        'src/chrome/chrome.ts',
        "import '../picker/palette.ts';",
        "import '../picker/palette.ts';\nimport '../picker/picker.ts';",
      ],
    ],
  },
  {
    name: "PK2: the library imported into the picker's script",
    rows: 'PK2:',
    edits: [
      [
        'src/picker/picker.ts',
        "import pickerCSS from './picker.styles.css?inline';",
        "import pickerCSS from './picker.styles.css?inline';\nexport { MaterialDynamicColors } from '@material/material-color-utilities';",
      ],
    ],
  },
  {
    name: 'PK3: the focus not moved on opening',
    rows: 'PK3:',
    edits: [
      [
        'src/picker/palette.ts',
        "      popover.querySelector<HTMLInputElement>('input:checked')!.focus();\n",
        '',
      ],
    ],
  },
  {
    name: 'PK5: the stored entry written but not applied to the root',
    rows: 'PK5:',
    edits: [
      [
        'src/picker/picker.ts',
        '        style.setProperty(property, `light-dark(${light}, ${dark})`);\n',
        '        void [light, dark];\n',
      ],
    ],
  },
  {
    name: 'PK6: the starting selection stored like any other',
    rows: 'PK6:',
    edits: [
      [
        'src/picker/picker.ts',
        'const starting = isStarting(current);',
        'const starting = false && isStarting(current);',
      ],
    ],
  },
  {
    name: "PK7: the entry applied by a script that runs after parsing, not the head's inline script",
    rows: 'PK7:',
    edits: [
      [
        'src/layouts/Page.astro',
        APPLY_THEME,
        APPLY_THEME.replace(
          '`(',
          "`addEventListener('DOMContentLoaded',()=>(",
        ).replace(/\)`$/u, '))`'),
      ],
    ],
  },
  {
    name: "PK7: the entry's style placed where theme.css overrides it",
    rows: 'PK7:',
    edits: [
      [
        'src/theme/apply-stored-theme.ts',
        `        names.forEach((name, index) => {
          document.documentElement.style.setProperty(
            \`--md-sys-color-\${name}\`,
            values[index]!,
          );
        });`,
        `        const sheet = document.createElement('style');
        sheet.textContent = \`:root{\${names.map((name, index) => \`--md-sys-color-\${name}:\${values[index]}\`).join(';')}}\`;
        document.head.append(sheet);`,
      ],
    ],
  },
  {
    name: 'PK8: the head script writes the stored values without checking them',
    rows: 'PK8:',
    edits: [
      [
        'src/theme/apply-stored-theme.ts',
        'if (entry.version !== version || names.join() !== roles) {',
        'if (false) {',
      ],
      [
        'src/theme/apply-stored-theme.ts',
        "throw new Error('not a colour');",
        'void pair;',
      ],
    ],
  },
  {
    name: "PK9: the popover's Dark switch with a state of its own",
    rows: 'PK9:',
    edits: [
      [
        'src/picker/picker.ts',
        "  bindSchemeControl(popover.querySelector('mx-switch')!);\n",
        '',
      ],
    ],
  },
  {
    name: 'PK10: the focus ring drawn on the clipped element',
    rows: 'PK10:',
    edits: [
      [
        'src/picker/picker.styles.css',
        '.swatch:has(:focus-visible) {',
        '.swatch:has(:focus-visible) .shape {',
      ],
    ],
  },
];

async function apply(edits: readonly Edit[]): Promise<Map<string, string>> {
  const originals = new Map<string, string>();

  for (const [file, old, next] of edits) {
    const path = `${SITE}/${file}`;
    // oxlint-disable-next-line no-await-in-loop -- edits in order
    const text = originals.get(path) ?? (await readFile(path, 'utf8'));
    originals.set(path, originals.get(path) ?? text);
    // oxlint-disable-next-line no-await-in-loop
    const current = await readFile(path, 'utf8');

    if (current.split(old).length !== 2) {
      throw new Error(
        `${file}: the mutation's anchor isn't there once: ${old}`,
      );
    }

    // oxlint-disable-next-line no-await-in-loop
    await writeFile(
      path,
      current.replace(old, () => next),
    );
  }

  return originals;
}

for (const { name, rows, edits } of MUTATIONS) {
  // oxlint-disable-next-line no-await-in-loop -- one build at a time
  const originals = await apply(edits);

  try {
    // oxlint-disable-next-line no-await-in-loop
    const result = await run(
      'aube',
      ['exec', 'just', 'test', 'tests/rows/picker.node.test.ts', '-t', rows],
      {
        cwd: SITE,
        env: { ...process.env, MX_TEST_ENGINES: 'chromium' },
        maxBuffer: 64 * 1024 * 1024,
      },
    ).then(
      ({ stdout }) => ({ code: 0, output: stdout }),
      (error: { code: number; stdout: string; stderr: string }) => ({
        code: error.code,
        output: error.stdout + error.stderr,
      }),
    );
    const failed = [...result.output.matchAll(/^ FAIL .*$/gmu)].map(([line]) =>
      line.trim(),
    );
    const summary = result.output.match(/^\s+Tests\s+.*$/mu)?.[0].trim();

    console.log(`== ${name}\nexit ${result.code}; ${summary ?? 'no summary'}`);
    console.log(
      failed.length > 0 ? failed.join('\n') : result.output.slice(-3000),
    );
  } finally {
    // oxlint-disable-next-line no-await-in-loop
    await Promise.all(
      [...originals].map(([path, text]) => writeFile(path, text)),
    );
  }
}
