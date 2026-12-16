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
        "  document.addEventListener('scroll', update, { passive: true });",
        '  void update;',
      ],
    ],
  },
  {
    name: "CC4: a selection that only a section entering the window's top changes",
    rows: 'CC4:',
    edits: [
      [
        'src/components/section-bar.ts',
        "  document.addEventListener('scroll', update, { passive: true });",
        `  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (isIntersecting) {
          select(target);
        }
      }
    },
    { rootMargin: '-64px 0px -70%' },
  );
  for (const section of sections) {
    observer.observe(section);
  }`,
      ],
    ],
  },
  {
    name: 'CC4: the press left out of the selection',
    rows: 'CC4:',
    edits: [
      [
        'src/components/section-bar.ts',
        '        chosen = sections[index]!;\n        select(chosen);\n',
        '        void index;\n',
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
        'startTags[index]!.textContent = writeStartTag(',
        'void writeStartTag(',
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
    name: 'CC7: the variants of Dialogs drawn again',
    rows: 'CC7:',
    edits: [
      [
        'src/components/pages.ts',
        'choices && !isOpenedByScript',
        "choices && subject.tag !== 'mx-snackbar'",
      ],
    ],
  },
  {
    name: 'CC8: every value written as wrong',
    rows: 'CC8:',
    edits: [
      [
        'src/components/tokens.ts',
        'value: store.isTokenDeprecated(token) ? `deprecated, ${value}` : value,',
        "value: value && 'wrong',",
      ],
    ],
  },
  {
    name: 'CC8: every role written as md.sys.color.error',
    rows: 'CC8:',
    edits: [
      [
        'src/components/tokens.ts',
        "    return {\n      role,\n      property: `--${role.replaceAll('.', '-')}`,",
        "    return {\n      role: 'md.sys.color.error',\n      property: '--md-sys-color-error',",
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
    name: 'CC12: tiles narrower than 200px',
    rows: 'CC12:',
    edits: [
      [
        'src/styles/components.styles.css',
        'repeat(auto-fill, minmax(200px, 1fr))',
        'repeat(auto-fill, minmax(150px, 1fr))',
      ],
    ],
  },
  {
    name: 'CC12: a row of choices that clips and does not scroll',
    rows: 'CC12:',
    edits: [
      [
        'src/styles/components.styles.css',
        '  padding: 8px;\n  overflow-x: auto;\n  box-sizing: border-box;\n\n  /*',
        '  padding: 8px;\n  overflow-x: clip;\n  box-sizing: border-box;\n\n  /*',
      ],
    ],
  },
  {
    name: 'CC12: a row of choices that only a script scrolls',
    rows: 'CC12:',
    edits: [
      [
        'src/styles/components.styles.css',
        '  padding: 8px;\n  overflow-x: auto;\n  box-sizing: border-box;\n\n  /*',
        '  padding: 8px;\n  overflow-x: hidden;\n  box-sizing: border-box;\n\n  /*',
      ],
    ],
  },
  {
    name: "CC12: the playground's rows of choices as at 94b52b6ef",
    rows: 'CC12:',
    edits: [
      [
        'src/styles/components.styles.css',
        '/* An instance that is wider than the area scrolls inside it. */\n.playground-instance {',
        '.playground-controls .choices {\n  max-inline-size: none;\n  overflow-x: visible;\n}\n\n.playground-instance {',
      ],
      [
        'src/styles/components.styles.css',
        '  grid-template-columns: minmax(0, 1fr);\n  max-inline-size: 100%;\n  justify-items: start;',
        '  justify-items: start;',
      ],
    ],
  },
  {
    name: 'CC12: the labels of choices allowed to wrap',
    rows: 'CC12:',
    edits: [
      [
        'src/styles/components.styles.css',
        '    inline-size: max-content;\n',
        '',
      ],
    ],
  },
  {
    name: 'CC12: a group no wider than its row, with its labels on one line',
    rows: 'CC12:',
    edits: [
      [
        'src/styles/components.styles.css',
        '    inline-size: max-content;\n',
        '    white-space: nowrap;\n',
      ],
    ],
  },
  {
    name: 'CC12: a variant instance as wide as its content',
    rows: 'CC12:',
    edits: [
      [
        'src/styles/components.styles.css',
        '  padding: 8px;\n  overflow-x: auto;\n  box-sizing: border-box;\n}\n\n.variant-label',
        '  padding: 8px;\n  box-sizing: border-box;\n}\n\n.variant-label',
      ],
    ],
  },
  {
    name: 'CC13: the closing left out',
    rows: 'CC13:',
    edits: [['src/components/playground.ts', '        opened.close();\n', '']],
  },
  ...(
    [
      ['checkbox', "      case 'mx-checkbox':\n", ''],
      ['switch', "      case 'mx-switch':\n", ''],
      ['radio button', "case 'mx-radio':", "case 'none':"],
      ['select', "case 'mx-option':", "case 'none':"],
      ['tab', "'mx-tab, mx-navigation-item'", "'mx-navigation-item'"],
      ['navigation item', "'mx-tab, mx-navigation-item'", "'mx-tab'"],
    ] as const
  ).map(([element, old, next]) => ({
    name: `CC14: the ${element}'s answer left out`,
    rows: 'CC14:',
    edits: [['src/components/instance-state.ts', old, next] as const],
  })),
  {
    name: 'CC14: the code left unchanged',
    rows: 'CC14:',
    edits: [
      [
        'src/components/playground.ts',
        'startTags[index]!.textContent = writeStartTag(',
        'void writeStartTag(',
      ],
    ],
  },
  {
    name: 'CC14: the control left unchanged',
    rows: 'CC14:',
    edits: [
      [
        'src/components/playground.ts',
        '        control.checked = value !== null;\n',
        '',
      ],
    ],
  },
  {
    name: "CC14: the Checked control sets the subject's attribute alone",
    rows: 'CC14:',
    edits: [
      [
        'src/components/playground.ts',
        'selectRadio(subject, instance, write);',
        "write(subject, attribute, '');",
      ],
    ],
  },
  {
    name: 'CC14: the variants without an answer',
    rows: 'CC14:',
    edits: [
      [
        'src/components/playground.ts',
        '    keepState(variant, writeAttribute);\n',
        '    void variant;\n',
      ],
    ],
  },
  {
    name: 'CC15: aria-describedby="" in the entry again',
    rows: 'CC15:',
    edits: [
      [
        'src/components/content/tooltips.ts',
        '<mx-tooltip>\n  <mx-icon-button aria-label="Settings">',
        '<mx-tooltip>\n  <mx-icon-button aria-label="Settings" aria-describedby="">',
      ],
    ],
  },
  {
    name: "CC16: the width's rule removed",
    rows: 'CC16:',
    edits: [
      [
        'src/styles/components.styles.css',
        '  inline-size: 240px;\n  max-inline-size: 100%;\n',
        '',
      ],
    ],
  },
  {
    name: 'CP6: a tag that widens its tile',
    rows: 'CP6:',
    edits: [
      ['src/styles/components.styles.css', '  contain: inline-size;\n', ''],
    ],
  },
  {
    name: "CP6: the navigation rail's preview as it was",
    rows: 'CP6:',
    edits: [['src/styles/components.styles.css', '  zoom: 0.65;\n', '']],
  },
  {
    name: "CP6: the rule for the tabs' width removed",
    rows: 'CP6:',
    edits: [
      [
        'src/styles/components.styles.css',
        ':is(mx-linear-progress-indicator, mx-slider, mx-tabs)',
        ':is(mx-linear-progress-indicator, mx-slider)',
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
        'data-subject={subject.tag} data-pagefind-ignore>',
        'data-subject={subject.tag}>',
      ],
    ],
  },
  {
    name: "CG4: the icons of the entries' markup alone",
    rows: 'CG4:',
    edits: [
      [
        'src/layouts/Page.astro',
        `    'check_indeterminate_small',
    'check_small',
    'keyboard_arrow_down',
    'radio_button_checked',
    'radio_button_unchecked',
`,
        '',
      ],
    ],
  },
  {
    name: 'PL-7: the exemption of an element reference removed',
    rows: 'sets an element reference',
    edits: [
      [
        'src/snapshot/page.ts',
        "if (value !== '' || !isReference(live, name)) {",
        'if (isReference !== undefined) {',
      ],
    ],
  },
  {
    name: 'PL-7: the exemption removed, with the attribute in the entry',
    rows: 'sets an element reference',
    edits: [
      [
        'src/snapshot/page.ts',
        "if (value !== '' || !isReference(live, name)) {",
        'if (isReference !== undefined) {',
      ],
      [
        'src/components/content/tooltips.ts',
        '<mx-tooltip>\n  <mx-icon-button aria-label="Settings">',
        '<mx-tooltip>\n  <mx-icon-button aria-label="Settings" aria-describedby="">',
      ],
    ],
  },
  {
    name: 'PL-7: every empty ARIA attribute exempted',
    rows: 'should name empty-aria',
    edits: [
      [
        'src/snapshot/page.ts',
        '!isReference(live, name)',
        "(isReference(live, name), !name.startsWith('aria-'))",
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
      : /Error: |Timeout|still runs|: added /u;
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
