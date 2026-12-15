/*
 * The witnesses of RD-172's rows (site-components-plan.md §Rows), with CR1's
 * and CR4's: each mutation removes a row's mechanism, the site and material-x
 * are built with it, and the row runs in Chromium. Each file is restored after
 * its run. Run from the repository's root, on a clean tree, with the start of
 * the names to run, or every one without arguments:
 * node .plan/site-components-1/checks/witnesses.ts CP CC1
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
  /** A commit whose change of material-x's source the mutation reverts. */
  revert?: string;
  edits: readonly Edit[];
}>;

const MUTATIONS: readonly Mutation[] = [
  {
    name: "CP1: Carousel's tile left out",
    rows: 'CP1:',
    edits: [
      [
        'src/pages/components/index.astro',
        '{members.map((tile) => (',
        "{members.filter(({ address }) => address !== 'components/carousel').map((tile) => (",
      ],
    ],
  },
  {
    name: "CP1: a group's count from all its components",
    rows: 'CP1:',
    edits: [
      [
        'src/pages/components/index.astro',
        "{members.filter(({ status }) => status === 'available').length} of{' '}",
        "{members.length} of{' '}",
      ],
    ],
  },
  {
    name: 'CP2: Segmented buttons leads to its Material page',
    rows: 'CP2:',
    edits: [
      [
        'src/components/pages.ts',
        'href: url(tilePath(state, states)),',
        'href: state.held ? url(tilePath(state, states)) : `https://m3.material.io/${state.address}`,',
      ],
    ],
  },
  {
    name: 'CP3: a preview without inert',
    rows: 'CP3:',
    edits: [['src/components/ComponentTile.astro', '      inert=""\n', '']],
  },
  {
    name: 'CP4: the filter hides tiles and not their empty groups',
    rows: 'CP4:',
    edits: [
      [
        'src/components/status-filter.ts',
        'section.hidden = shown === 0;',
        'section.hidden = false;',
      ],
    ],
  },
  {
    name: 'CP4: the choice is stored',
    rows: 'CP4:',
    edits: [
      [
        'src/components/status-filter.ts',
        "signal('all')",
        "signal(sessionStorage.getItem('status') ?? 'all')",
      ],
      [
        'src/components/status-filter.ts',
        '    chosen.value = (target as Choice).value!;',
        "    chosen.value = (target as Choice).value!;\n    sessionStorage.setItem('status', chosen.value);",
      ],
    ],
  },
  {
    name: "CP5: the real reading's date written in the page",
    rows: 'CP5:',
    edits: [
      [
        'src/pages/components/index.astro',
        'const { date } = await readRoadmap();',
        "const date = '2026-12-13';",
      ],
    ],
  },
  {
    name: 'CC1: a page for Carousel, which has no elements',
    rows: 'CC1:',
    edits: [
      [
        'src/pages/components/[name].astro',
        '  (await readComponentPages()).pages.map((page) => ({',
        "  (await readComponentPages()).pages.flatMap((page) => page.name === 'cards' ? [page, { ...page, name: 'carousel' }] : [page]).map((page) => ({",
      ],
    ],
  },
  {
    name: 'CC2: the import line without .js',
    rows: 'CC2:',
    edits: [
      [
        'src/components/pages.ts',
        'module: `@ydinjs/material-x/${module}.js`,',
        'module: `@ydinjs/material-x/${module}`,',
      ],
    ],
  },
  {
    name: 'CC3: gzip in place of Brotli',
    rows: 'CC3:',
    edits: [
      [
        '../material-x/.size-limit.ts',
        'path: `${entry}.js` })),',
        "path: `${entry}.js`, ...(process.env['WITNESS_GZIP'] ? { gzip: true } : {}) })),",
      ],
      [
        'src/components/sizes.ts',
        "{ cwd: dir, encoding: 'utf8' },",
        "{ cwd: dir, encoding: 'utf8', env: { ...process.env, WITNESS_GZIP: '1' } },",
      ],
    ],
  },
  {
    name: "CC4: the scroll's selection removed",
    rows: 'CC4:',
    edits: [
      [
        'src/components/section-bar.ts',
        '    observer.observe(section);',
        '    void section;',
      ],
    ],
  },
  {
    name: "CC5: color's values listed in the site, not read from the manifest",
    rows: 'CC5:',
    edits: [
      [
        'src/components/declarations.ts',
        "...type.split('|').map(",
        '...(name === \'color\' ? \'"outlined"|"elevated"|"text"|"tonal"\' : type).split(\'|\').map(',
      ],
    ],
  },
  {
    name: 'CC6: the code not updated on a change',
    rows: 'CC6:',
    edits: [
      [
        'src/components/playground.ts',
        '    startTag.textContent = writeStartTag(tag, attributes);\n',
        '',
      ],
    ],
  },
  {
    name: 'CC7: the absence left out of a variant row',
    rows: 'CC7:',
    edits: [
      [
        'src/components/pages.ts',
        'instances: choices.map(',
        'instances: choices.filter(({ value }) => value !== null).map(',
      ],
    ],
  },
  {
    name: "CC8: a swatch drawn from the store's light value",
    rows: 'CC8:',
    edits: [
      [
        'src/components/tokens.ts',
        "property: `--${role.replaceAll('.', '-')}`,",
        'property: formatValue(toCSSValue(entry.resolvedValue as StoredValue)),',
      ],
      [
        'src/pages/components/[name].astro',
        '`--swatch: var(${resolved.property})`',
        '`--swatch: ${resolved.property}`',
      ],
    ],
  },
  {
    name: 'CC9: previous and next reversed',
    rows: 'CC9:',
    edits: [
      [
        'src/components/pages.ts',
        'previous: neighbour(withPage[index - 1]),',
        'previous: neighbour(withPage[index + 1]),',
      ],
      [
        'src/components/pages.ts',
        'next: neighbour(withPage[index + 1]),',
        'next: neighbour(withPage[index - 1]),',
      ],
    ],
  },
  {
    name: 'CC10: aria-current left out',
    rows: 'CC10:',
    edits: [
      [
        'src/components/ComponentTree.astro',
        "                aria-current={address === current ? 'page' : undefined}\n",
        '',
      ],
    ],
  },
  {
    name: 'CC11: the check of a component with a page and no entry is a no-op',
    rows: 'CC11:',
    edits: [
      [
        'src/components/content.ts',
        'if (!entries.has(nameOf(address))) {',
        'if (false && (!entries.has(nameOf(address)))) {',
      ],
    ],
  },
  {
    name: 'CC11: the check of an entry of a component without a page is a no-op',
    rows: 'CC11:',
    edits: [
      [
        'src/components/content.ts',
        '    if (!page) {\n      throw new Error(',
        '    if (!page) {\n      continue;\n      throw new Error(',
      ],
    ],
  },
  {
    name: "CC11: the check of the playground's subject is a no-op",
    rows: 'CC11:',
    edits: [
      [
        'src/components/content.ts',
        'if (!page.elements.includes(subject)) {',
        'if (false && (!page.elements.includes(subject))) {',
      ],
    ],
  },
  {
    name: "CC11: the check of an attribute that the subject doesn't declare is a no-op",
    rows: 'CC11:',
    edits: [
      [
        'src/components/content.ts',
        'if (!declared.includes(attribute)) {',
        'if (false && (!declared.includes(attribute))) {',
      ],
    ],
  },
  {
    name: "CC11: the check of a token set that the store doesn't hold is a no-op",
    rows: 'CC11:',
    edits: [
      [
        'src/components/content.ts',
        'if (!hasTokenSet(set)) {',
        'if (false && (!hasTokenSet(set))) {',
      ],
    ],
  },
  {
    name: 'CC11: the check of a component without an icon is a no-op',
    rows: 'CC11:',
    edits: [
      [
        'src/components/content.ts',
        'if (!icons[address]) {',
        'if (false && (!icons[address])) {',
      ],
    ],
  },
  {
    name: 'CC12: the 840px query removed',
    rows: 'CC12:',
    edits: [
      [
        'src/styles/components.styles.css',
        '@media (width >= 840px) {\n  .component-page {',
        '@media (width >= 99999px) {\n  .component-page {',
      ],
    ],
  },
  {
    name: "CS1: the fact's link on every component",
    rows: 'CS1:',
    edits: [
      [
        'src/pages/spec/[...address].astro',
        '{hasPage(component) ? (',
        '{component ? (',
      ],
    ],
  },
  {
    name: "CG1: the previews' elements left out of the serialization",
    rows: 'CG1:',
    edits: [
      [
        'src/snapshot/page.ts',
        'elements.push(element);\n      if (element.shadowRoot) {',
        "elements.push(element);\n      if (element.shadowRoot && !element.closest('.tile-preview')) {",
      ],
    ],
  },
  {
    name: "CG2: the page's code outside data-pagefind-ignore",
    rows: 'CG2:',
    edits: [
      [
        'src/pages/components/[name].astro',
        '        data-attributes={JSON.stringify(subject.attributes)}\n        data-pagefind-ignore\n',
        '        data-attributes={JSON.stringify(subject.attributes)}\n',
      ],
    ],
  },
  {
    name: "CG3: #741's repair reverted in material-x's source",
    rows: 'CG3:',
    revert: 'd42af94d2',
    edits: [],
  },
  {
    name: "PK2: the picker's module imported at the top of the chrome's entry",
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
    name: "CR1: the rest check's exemption removed",
    rows: 'CR1:',
    edits: [
      [
        'src/snapshot/page.ts',
        "(animation.playState === 'running' || animation.pending) &&\n    !(\n      animation instanceof CSSAnimation &&\n      animation.effect?.getComputedTiming().iterations === Infinity\n    );",
        "animation.playState === 'running' || animation.pending;",
      ],
    ],
  },
  {
    name: "CR4: #744's repair reverted in material-x's source",
    rows: 'CR4:',
    revert: '6459073c5',
    edits: [],
  },
];

/** Applies `commit`'s change of material-x's source, or reverts it. */
async function applySource(commit: string, reverse: boolean): Promise<void> {
  await run('bash', [
    '-euo',
    'pipefail',
    '-c',
    'git diff "$1^" "$1" -- packages/material-x/src | git apply $2 -',
    'bash',
    commit,
    reverse ? '-R' : '',
  ]);
}

async function test(rows: string): Promise<string> {
  try {
    const { stdout } = await run(
      'aube',
      ['exec', '--', 'vitest', 'run', '-c', 'vitest.config.ts', '-t', rows],
      {
        cwd: SITE,
        env: {
          ...process.env,
          NO_COLOR: '1',
          MX_TEST_ENGINES: 'chromium',
          MX_STAR_COUNT: '',
        },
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

const chosen = process.argv.slice(2);

for (const { name, rows, revert, edits } of MUTATIONS) {
  if (chosen.length > 0 && !chosen.some((start) => name.startsWith(start))) {
    continue;
  }

  const originals = new Map<string, string>();
  let reverted = false;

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

    if (revert) {
      await applySource(revert, true);
      reverted = true;
    }

    const output = await test(rows);
    const lines = output.split('\n');
    // A site that doesn't build fails every file, and no row reads anything.
    const built = !/^\s+Tests\s+no tests/mu.test(output);
    const pattern = built
      ? /^\s*(?:FAIL |(?:AssertionError|Error): |[+-]\s+"\/)/u
      : /Error: |Timeout|still runs/u;
    const failed = [...new Set(lines.filter((line) => pattern.test(line)))];

    process.stdout.write(
      `== ${name}\n${lines[0]}; ${lines.find((line) => /^\s+Tests\s/u.test(line))?.trim() ?? 'no test ran'}${built ? '' : '; the build failed'}\n${failed.map((line) => `${line.trim().slice(0, 400)}\n`).join('')}`,
    );
  } finally {
    for (const [file, text] of originals) {
      await writeFile(file, text);
    }

    if (reverted) {
      await applySource(revert!, false);
    }
  }
}
