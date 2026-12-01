// Changes each value that a package gives by hand, and that a row now compares
// with an expectation of its own, to another that draws differently, one
// mutation at a time in the working tree. Runs the spec files whose rows read
// it, in Chromium, and restores the file.
//
//     node .plan/by-hand-rows-2/probes/witness.ts > <reading>
//
// Run from the repository root, on a tree whose production source is clean.
import { execFileSync, spawnSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';

type Mutation = Readonly<{
  name: string;
  file: string;
  edits: ReadonlyArray<readonly [from: string, to: string]>;
  specs: readonly string[];
}>;

const SRC = 'packages/material-x/src';
const FOCUS = `${SRC}/core/styles/focus/tokens.ts`;
const ELEVATION = `${SRC}/core/styles/elevation/tokens.ts`;
const SLIDER = 'tests/slider/slider.spec.browser.test.ts';
const LIST_ITEM = 'tests/list/list-item.spec.browser.test.ts';

function motion(from: string, to: string): Mutation['edits'] {
  return [
    [`motionEffects['${from}.duration']`, `motionEffects['${to}.duration']`],
    [`motionEffects['${from}']`, `motionEffects['${to}']`],
  ];
}

const MUTATIONS: readonly Mutation[] = [
  {
    name: 'slider focus indicator colour',
    file: FOCUS,
    edits: [
      [
        "'focus.indicator.color': 'md.sys.color.secondary'",
        "'focus.indicator.color': 'md.sys.color.tertiary'",
      ],
    ],
    specs: [SLIDER, LIST_ITEM],
  },
  {
    name: 'slider focus indicator thickness',
    file: FOCUS,
    edits: [
      [
        "'focus.indicator.thickness': 'md.sys.state.focus-indicator.thickness'",
        "'focus.indicator.thickness': 'md.sys.state.focus-indicator.outer-offset'",
      ],
    ],
    specs: [SLIDER, LIST_ITEM],
  },
  {
    name: 'slider focus indicator offset',
    file: FOCUS,
    edits: [
      [
        "'focus.indicator.outline.offset':\n        'md.sys.state.focus-indicator.outer-offset'",
        "'focus.indicator.outline.offset':\n        'md.sys.state.focus-indicator.inner-offset'",
      ],
    ],
    specs: [SLIDER, LIST_ITEM],
  },
  {
    name: 'list item handle focus indicator offset',
    file: `${SRC}/list/styles/item/tokens.ts`,
    edits: [
      [
        "'handle.focus.indicator.outline.offset':\n    'md.sys.state.focus-indicator.outer-offset'",
        "'handle.focus.indicator.outline.offset':\n    'md.sys.state.focus-indicator.inner-offset'",
      ],
    ],
    specs: [LIST_ITEM],
  },
  {
    name: 'list item handle outline width',
    file: `${SRC}/list/styles/item/main.styles.css`,
    edits: [
      [
        'outline: var(--_focus-indicator-thickness) solid var(--_focus-indicator-color);',
        'outline: 1px solid var(--_focus-indicator-color);',
      ],
    ],
    specs: [LIST_ITEM],
  },
  {
    name: 'list item handle outline colour',
    file: `${SRC}/list/styles/item/main.styles.css`,
    edits: [
      [
        'outline: var(--_focus-indicator-thickness) solid var(--_focus-indicator-color);',
        'outline: var(--_focus-indicator-thickness) solid red;',
      ],
    ],
    specs: [LIST_ITEM],
  },
  {
    name: 'list item press motion',
    file: `${SRC}/list/styles/item/tokens.ts`,
    edits: motion('expressive.fast-spatial', 'expressive.default-spatial'),
    specs: [LIST_ITEM],
  },
  {
    name: 'slider value indicator motion',
    file: `${SRC}/slider/styles/default/tokens.ts`,
    edits: motion('expressive.fast-effects', 'expressive.default-effects'),
    specs: [SLIDER],
  },
  {
    name: 'top app bar scroll motion',
    file: `${SRC}/top-app-bar/styles/default/tokens.ts`,
    edits: motion('expressive.default-effects', 'expressive.fast-effects'),
    specs: ['tests/top-app-bar/top-app-bar.spec.browser.test.ts'],
  },
  {
    name: 'elevation umbra offset',
    file: ELEVATION,
    edits: [
      ['createShadowColor(0.5, 0.7, 20)', 'createShadowColor(0.6, 0.7, 20)'],
    ],
    specs: ['tests/core/elevation.spec.browser.test.ts'],
  },
  {
    name: 'elevation penumbra blur',
    file: ELEVATION,
    edits: [
      ['createShadowColor(0.75, 0.75, 14)', 'createShadowColor(0.75, 0.9, 14)'],
    ],
    specs: ['tests/core/elevation.spec.browser.test.ts'],
  },
  {
    name: 'elevation ambient colour',
    file: ELEVATION,
    edits: [['createShadowColor(1.5, 2, 12)', 'createShadowColor(1.5, 2, 16)']],
    specs: ['tests/core/elevation.spec.browser.test.ts'],
  },
  {
    name: 'outlined button outline width',
    file: `${SRC}/button/styles/outlined/tokens.ts`,
    edits: [["'outline.width': '1px'", "'outline.width': '2px'"]],
    specs: ['tests/button/button.color.spec.browser.test.ts'],
  },
  {
    name: 'outlined button container colour',
    file: `${SRC}/button/styles/outlined/tokens.ts`,
    edits: [["'container.color': 'transparent'", "'container.color': 'red'"]],
    specs: ['tests/button/button.color.spec.browser.test.ts'],
  },
  {
    name: 'text button container colour',
    file: `${SRC}/button/styles/text/tokens.ts`,
    edits: [["'container.color': 'transparent'", "'container.color': 'red'"]],
    specs: ['tests/button/button.color.spec.browser.test.ts'],
  },
];

const ANSI = /\x1b\[[0-9;]*m/gu;
const BRIDGE_THROW =
  /Unknown Material token|Missing token|Missing state|Unknown token contract/u;

function oneLine(text: string): string {
  return text.replace(/\s+/gu, ' ');
}

for (const { name, file, edits, specs } of MUTATIONS) {
  let source = await readFile(file, 'utf8');

  for (const [from] of edits) {
    if (source.split(from).length !== 2) {
      throw new Error(`${name}: the text to replace isn't in ${file} once`);
    }
  }

  for (const [from, to] of edits) {
    source = source.replace(from, to);
  }

  await writeFile(file, source);

  try {
    const run = spawnSync(
      'aube',
      ['exec', '--', 'just', 'test-spec', '--reporter=verbose', ...specs],
      {
        cwd: 'packages/material-x',
        encoding: 'utf8',
        env: { ...process.env, MX_TEST_ENGINES: 'chromium' },
        maxBuffer: 1 << 28,
      },
    );
    const lines = `${run.stdout}${run.stderr}`.replace(ANSI, '').split('\n');

    console.log(`\n== ${name}`);

    for (const [from, to] of edits) {
      console.log(`${file}: ${oneLine(from)} -> ${oneLine(to)}`);
    }

    console.log(
      `exit ${run.status}; bridge throw: ${lines.some((line) => BRIDGE_THROW.test(line)) ? 'yes' : 'no'}`,
    );

    for (const line of lines) {
      if (/^ FAIL |^AssertionError|^ +Tests {2}/u.test(line)) {
        console.log(line.replace(/ \d+ms$/u, ''));
      }
    }
  } finally {
    execFileSync('git', ['checkout', '--', file]);
  }
}
