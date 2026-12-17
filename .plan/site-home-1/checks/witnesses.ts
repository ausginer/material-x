/*
 * The witnesses of the rows of Home and Get started (site-home-plan.md §Rows):
 * each mutation removes a row's mechanism, the site is built with it, and the
 * row runs in Chromium. Each file is restored after its run. Run from the
 * repository's root, on a clean tree:
 * node .plan/site-home-1/checks/witnesses.ts > .plan/site-home-1/checks/witnesses.txt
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

const MUTATIONS: readonly Mutation[] = [
  {
    name: "CC1: the code card's first tab not selected in the HTML",
    rows: 'CC1:',
    edits: [
      [
        'src/code/CodeCard.astro',
        "selected={index === 0 ? '' : undefined}",
        "selected={index === -1 ? '' : undefined}",
      ],
    ],
  },
  {
    name: 'CC1: a press selects its tab without deselecting the other',
    rows: 'CC1:',
    edits: [
      [
        'src/code/code-card.ts',
        'other.selected = other === tab;',
        'other.selected ||= other === tab;',
      ],
    ],
  },
  {
    name: "CC2: the copy button copies the first panel's text whatever is shown",
    rows: 'CC2:',
    edits: [
      [
        'src/code/code-card.ts',
        'writeText(snippets[shown]!.textContent)',
        'writeText(snippets[0]!.textContent)',
      ],
    ],
  },
  {
    name: "CC3: the well's markup with one attribute that the snippet lacks",
    rows: 'CC3:',
    edits: [
      [
        'src/code/CodeCard.astro',
        'set:html={rendered.markup}',
        "set:html={rendered.markup!.replace('<mx-button>', '<mx-button color=\"tonal\">')}",
      ],
    ],
  },
  {
    name: "CC4: a snippet's import changed to @ydinjs/material-x/button/buttons.js",
    rows: 'CC4:',
    edits: [
      [
        'src/code/snippets.ts',
        "import '@ydinjs/material-x/button/button.js';\nimport '@ydinjs/material-x/button/switch-button.js';",
        "import '@ydinjs/material-x/button/buttons.js';\nimport '@ydinjs/material-x/button/switch-button.js';",
      ],
    ],
  },
  {
    name: 'CC4: a token renamed to --md-sys-color-primaryy',
    rows: 'CC4:',
    edits: [
      [
        'src/code/snippets.ts',
        '--md-sys-color-primary:',
        '--md-sys-color-primaryy:',
      ],
    ],
  },
  {
    name: 'CC5: white-space: pre on the code',
    rows: 'CC5:',
    edits: [
      [
        'src/styles/code-card.styles.css',
        'white-space: pre-wrap;',
        'white-space: pre;',
      ],
    ],
  },
  {
    name: "CC5: white-space: pre on each snippet but a card's first",
    rows: 'CC5:',
    edits: [
      [
        'src/styles/code-card.styles.css',
        '  mx-tab-panel pre {\n',
        '  mx-tab-panel ~ mx-tab-panel pre {\n    white-space: pre;\n  }\n\n  mx-tab-panel pre {\n',
      ],
    ],
  },
  {
    name: "HM1: the shape row's room placed by its order, with no row kept for it",
    rows: 'HM1:',
    edits: [
      [
        'src/styles/home.styles.css',
        '    grid-template-rows: auto auto calc(112px + 24px);\n',
        '    > .home-eyebrow, > h1 { order: -2; }\n',
      ],
      ['src/styles/home.styles.css', '      grid-row: 4;\n', ''],
      ['src/styles/home.styles.css', '      grid-row: 5;\n', ''],
      ['src/styles/home.styles.css', '      grid-row: 6;\n', ''],
      [
        'src/styles/home.styles.css',
        '    grid-row: 3;\n    block-size: auto;',
        '    order: -1;\n    block-size: 112px;',
      ],
    ],
  },
  {
    name: 'HM2: the size numeral read from button/button',
    rows: 'HM2:',
    edits: [
      ['src/home/sizes.ts', "sizeOf('complete')", "sizeOf('button/button')"],
    ],
  },
  {
    name: "HM2: a third-party import added to the fixture of material-x's build",
    rows: 'HM2:',
    edits: [
      [
        'tests/fixture/packages/material-x/button/label.mjs',
        "import { text } from 'third-party/text.js';",
        "import { text } from 'third-party/text.js';\nimport 'added-party';",
      ],
    ],
  },
  {
    name: "HM2: the imports of core's built files not read",
    rows: 'HM2:',
    edits: [
      [
        'src/home/dependencies.ts',
        'files.add(await resolveModule(specifier));',
        'await resolveModule(specifier);',
      ],
    ],
  },
  {
    name: 'HM4: the release check removed',
    rows: 'HM4:',
    edits: [
      [
        'src/packages/pre-release.ts',
        "if (status !== 'pre-release') {",
        "if (status === 'private') {",
      ],
    ],
  },
  {
    name: "HM5: the changelog rule reads only the file's presence",
    rows: 'HM5:',
    edits: [
      [
        'src/packages/packages.ts',
        ': hasSection(changelog, version)',
        ": changelog !== '' || hasSection(changelog, version)",
      ],
    ],
  },
  {
    name: "HM6: the teaser's cut at three removed",
    rows: 'HM6:',
    edits: [['src/pages/index.astro', '.slice(0, TEASER_COUNT)', '.slice(0)']],
  },
  {
    name: 'HM7: the excerpt written in the page',
    rows: 'HM7:',
    edits: [
      [
        'src/pages/index.astro',
        '{excerpt.text}',
        "{'### Tokens & specs\\n\\n| Token | Value |\\n| --- | --- |'}",
      ],
    ],
  },
  {
    name: "HM8: the check of the eight tiles' availability removed",
    rows: 'HM8:',
    edits: [
      [
        'src/home/tiles.ts',
        "if (tile?.status !== 'available') {",
        'if (!tile) {',
      ],
    ],
  },
  {
    name: 'HM8: two of the eight in the other order',
    rows: 'HM8:',
    edits: [
      [
        'src/components/home-components.ts',
        "  'components/switch',\n  'components/sliders',\n",
        "  'components/sliders',\n  'components/switch',\n",
      ],
    ],
  },
  {
    name: 'HM8: the tiles in as many columns as the width holds, as /components/ has them',
    rows: 'HM8:',
    edits: [
      [
        'src/styles/home.styles.css',
        '  grid-template-columns: minmax(0, 1fr);\n  gap: 12px;',
        '  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));\n  gap: 12px;',
      ],
      [
        'src/styles/home.styles.css',
        '    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n\n  @container',
        '  }\n\n  @container',
      ],
      [
        'src/styles/home.styles.css',
        '    grid-template-columns: repeat(4, minmax(0, 1fr));\n  }\n}',
        '  }\n}',
      ],
    ],
  },
  {
    name: "HM8 and CP6: a preview's area lower than what it holds",
    rows: 'HM8:|CP6:',
    edits: [
      ['src/styles/tile.styles.css', 'block-size: 136px;', 'block-size: 40px;'],
    ],
  },
  {
    name: "HM9: the picker's module imported at the top of Home's entry",
    rows: 'HM9:',
    edits: [
      [
        'src/home/home-entry.ts',
        "import { loadPicker } from '../picker/load-picker.ts';",
        "import { loadPicker } from '../picker/load-picker.ts';\nimport '../picker/picker.ts';",
      ],
    ],
  },
  {
    name: 'PK12: the stored selection shown by the entry, not at the first frame',
    rows: 'PK12:',
    edits: [
      [
        'src/pages/index.astro',
        '  <script is:inline set:html={selectionScript} />\n',
        '',
      ],
    ],
  },
  {
    name: "PK12: the bar's controls displayed before the script after them has run",
    rows: 'PK12:',
    edits: [
      [
        'src/styles/home.styles.css',
        '.recolour:not(:has(+ script + *)) .controls {\n  display: none;',
        '.recolour:not(:has(+ script + *)) .controls {',
      ],
    ],
  },
  {
    name: "PK12: the bar's script without its write of the marker attribute",
    rows: 'PK12:',
    edits: [
      [
        'src/picker/show-page-selection.ts',
        "    control.setAttribute(marker, [...states].join(' '));\n",
        '',
      ],
    ],
  },
  {
    name: "PK12: the bar's switch not bound to the scheme choice",
    rows: 'PK12:',
    edits: [
      [
        'src/picker/controls.ts',
        "  bindSchemeControl(root.querySelector('mx-switch')!);",
        "  if (!root.matches('.recolour')) {\n    bindSchemeControl(root.querySelector('mx-switch')!);\n  }",
      ],
    ],
  },
  {
    name: "PK12: the module that binds the bar's controls showing the starting selection for two frames",
    rows: 'PK12:',
    edits: [
      [
        'src/picker/controls.ts',
        'export const selection: Signal<Selection> = signal(initialSelection);\n',
        'export const selection: Signal<Selection> = signal(STARTING_SELECTION);\n\nrequestAnimationFrame(() => {\n  requestAnimationFrame(() => {\n    selection.value = initialSelection;\n  });\n});\n',
      ],
    ],
  },
  {
    name: "PK12: the module that binds the bar's controls not reading the pressed seed",
    rows: 'PK12:',
    edits: [
      [
        'src/home/home-entry.ts',
        'if (seed !== initialSelection.seed) {',
        'if (!bar) {',
      ],
    ],
  },
  {
    name: 'PK12: the pressed seed shown, but the picker not loaded for it',
    rows: 'PK12:',
    edits: [
      [
        'src/home/home-entry.ts',
        'bindControls(bar);\n',
        'bindControls(bar);\n\nconst early = selection.value;\n',
      ],
      [
        'src/home/home-entry.ts',
        'if (selection.value !== initialSelection) {',
        'if (selection.value !== early) {',
      ],
    ],
  },
  {
    name: "PK12: the state that the browser restores to the bar's radios let through",
    rows: 'PK12:',
    edits: [
      ['src/picker/ThemeControls.astro', '          autocomplete="off"\n', ''],
    ],
  },
  {
    name: "PK12: the bar's inline script reading the stored theme",
    rows: 'PK12:',
    edits: [
      [
        'src/picker/show-page-selection.ts',
        'const { scheme, seed, variant } = document.documentElement.dataset;',
        "const { scheme } = document.documentElement.dataset;\n  const { seed, variant } = JSON.parse(localStorage.getItem('mx-site-theme') ?? '{}');",
      ],
    ],
  },
  {
    name: 'PK12: the modules reading the stored theme',
    rows: 'PK12:',
    edits: [
      [
        'src/picker/controls.ts',
        'const { seed: pageSeed, variant: pageVariant } =\n  document.documentElement.dataset;',
        "const { seed: pageSeed, variant: pageVariant } =\n  JSON.parse(localStorage.getItem('mx-site-theme') ?? '{}');",
      ],
    ],
  },
  {
    name: 'PK12: a checked seed taken for a pick when it differs from the stored one',
    rows: 'PK12:',
    edits: [
      [
        'src/home/home-entry.ts',
        'if (seed !== initialSelection.seed) {',
        "if (seed !== (JSON.parse(localStorage.getItem('mx-site-theme') ?? '{}').seed ?? 'green')) {",
      ],
    ],
  },
  {
    name: "PK12: the bar's inline script reading the stored light or dark choice",
    rows: 'PK12:',
    edits: [
      [
        'src/picker/show-page-selection.ts',
        'const { scheme, seed, variant } = document.documentElement.dataset;',
        "const { seed, variant } = document.documentElement.dataset;\n  const scheme = localStorage.getItem('mx-site-scheme');",
      ],
    ],
  },
  {
    name: "PK12: each change in the bar loading the picker, the Dark switch's included",
    rows: 'PK12:',
    edits: [
      [
        'src/home/home-entry.ts',
        'bindControls(bar);\n',
        "bindControls(bar);\nbar.addEventListener('change', () => void loadPicker());\n",
      ],
    ],
  },
  {
    name: "HM9: each change in the bar loading the picker, the Dark switch's included",
    rows: 'HM9:',
    edits: [
      [
        'src/home/home-entry.ts',
        'bindControls(bar);\n',
        "bindControls(bar);\nbar.addEventListener('change', () => void loadPicker());\n",
      ],
    ],
  },
  {
    name: 'HM9: the picker loaded by the pick of a seed alone',
    rows: 'HM9:',
    edits: [
      [
        'src/home/home-entry.ts',
        'if (selection.value !== initialSelection) {',
        'if (selection.value.seed !== initialSelection.seed) {',
      ],
    ],
  },
  {
    name: 'HM9: a stored seed that the inline script marks taken for a pick',
    rows: 'HM9:',
    edits: [
      [
        'src/home/home-entry.ts',
        'if (seed !== initialSelection.seed) {',
        "if (bar.querySelector('.seeds input:checked:not([checked])')) {",
      ],
    ],
  },
  {
    name: "HM10: the hero's paragraph on one line",
    rows: 'HM10:',
    edits: [
      [
        'src/styles/home.styles.css',
        '.home-lead {',
        '.home-lead {\n  white-space: nowrap;',
      ],
    ],
  },
  {
    name: "HM11: the Why band's surface set to the page's in the dark scheme",
    rows: 'HM11:',
    edits: [
      [
        'src/styles/home.styles.css',
        'var(--md-sys-color-surface-container-highest)\n  );\n  --why-text',
        'var(--md-sys-color-background)\n  );\n  --why-text',
      ],
    ],
  },
  {
    name: "SR1: the teaser's issue links drawn by a script",
    rows: 'SR1:',
    edits: [
      [
        'src/pages/index.astro',
        'href={`${REPOSITORY_URL}/issues/${issue}`}',
        'data-issue={issue}',
      ],
      // On the first move of the pointer, because the snapshot refuses a page
      // whose script changes it as it loads.
      [
        'src/home/home-entry.ts',
        'bindControls(bar);',
        "bindControls(bar);\naddEventListener('pointermove', () => {\n  for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-issue]')) {\n    link.href = `https://github.com/ausginer/material-x/issues/${link.dataset['issue']}`;\n  }\n}, { once: true });",
      ],
    ],
  },
  {
    name: "SR2: Get started's code card left out of the snapshot",
    rows: 'SR2:',
    edits: [
      [
        'src/snapshot/page.ts',
        'elements.push(element);\n      if (element.shadowRoot) {',
        "elements.push(element);\n      if (element.shadowRoot && !(location.pathname.endsWith('/get-started/') && element.closest('.code-card'))) {",
      ],
    ],
  },
  {
    name: "SR3: data-pagefind-body on Home's hero only",
    rows: 'SR3:',
    edits: [
      [
        'src/pages/index.astro',
        'section="home" mainClass="home"',
        'section="home" indexMain={false} mainClass="home"',
      ],
      [
        'src/pages/index.astro',
        '<div class="home-hero">',
        '<div class="home-hero" data-pagefind-body>',
      ],
    ],
  },
  {
    name: "G7: the scheme switch's module runs before the switch is defined",
    rows: 'G7:',
    edits: [
      [
        'src/theme/scheme-switch.ts',
        "import '@ydinjs/material-x/button/switch-icon-button.js';\n",
        '',
      ],
    ],
  },
];

async function test(rows: string): Promise<string> {
  try {
    const { stdout } = await run(
      'aube',
      ['exec', '--', 'vitest', 'run', '-c', 'vitest.config.ts', '-t', rows],
      {
        cwd: SITE,
        env: { ...process.env, NO_COLOR: '1', MX_STAR_COUNT: '' },
        maxBuffer: 64 * 1024 * 1024,
      },
    );
    return `exit 0\n${stdout}`;
  } catch (error) {
    // Vitest names the failed tests on stderr.
    const { code, stdout, stderr } = error as {
      code: number;
      stdout: string;
      stderr: string;
    };
    return `exit ${code}\n${stdout}\n${stderr}`;
  }
}

const [only] = process.argv.slice(2);

for (const { name, rows, edits } of MUTATIONS) {
  if (only && !new RegExp(only, 'u').test(name)) {
    continue;
  }

  const originals = new Map<string, string>();

  try {
    for (const [path, old, next] of edits) {
      const file = `${SITE}/${path}`;
      const text = await readFile(file, 'utf8');

      if (!originals.has(file)) {
        originals.set(file, text);
      }

      if (text.split(old).length !== 2) {
        throw new Error(`${name}: ${path} doesn't have the text once`);
      }

      await writeFile(
        file,
        text.replace(old, () => next),
      );
    }

    const output = await test(rows);
    const lines = output.split('\n');
    const failed = [
      ...new Set(lines.filter((line) => line.trimStart().startsWith('FAIL'))),
    ];

    process.stdout.write(
      `== ${name}\n${lines[0]}; ${lines.find((line) => /^\s+Tests\s/u.test(line))?.trim() ?? 'no test ran'}\n${failed.map((line) => `${line.trim()}\n`).join('')}`,
    );
  } finally {
    for (const [file, text] of originals) {
      await writeFile(file, text);
    }
  }
}
