// The review's copy of ../../probes/witness.ts: it takes the engine from
// MX_TEST_ENGINES and runs `just test <file>`, because `just test-spec`
// filters on the project `spec`, which exists only in Chromium.
// Changes each value that a package gives by hand, and that a row now compares
// with an expectation of its own, to another that draws differently, one
// mutation at a time in the working tree. Runs the spec files whose rows read
// it, in Chromium, and restores each file's content.
//
//     node .plan/by-hand-rows-2/probes/witness.ts [<name>…] > <reading>
//
// With names, it runs only the mutations that they name.
// Run from the repository root. The text field's expected-fail row runs as `it`
// in two sections, without and with its value's mutation, so that the reading
// shows its expected and drawn values in both.
import { spawnSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';

type Edits = ReadonlyArray<readonly [from: string, to: string]>;

type Mutation = Readonly<{
  name: string;
  changes: ReadonlyArray<Readonly<{ file: string; edits: Edits }>>;
  specs: readonly string[];
}>;

const SRC = 'packages/material-x/src';
const FOCUS = `${SRC}/core/styles/focus/tokens.ts`;
const ELEVATION = `${SRC}/core/styles/elevation/tokens.ts`;
const SELECT_MENU = `${SRC}/select/styles/utils.ts`;
const SLIDER = 'tests/slider/slider.spec.browser.test.ts';
const LIST_ITEM = 'tests/list/list-item.spec.browser.test.ts';
const SELECT = 'tests/select/select.spec.browser.test.ts';
const TEXT_FIELD = 'tests/text-field/text-field.spec.browser.test.ts';

/** The text field's expected-fail row, run as `it`. */
const POPULATED_LABEL_AS_IT = {
  file: `packages/material-x/${TEXT_FIELD}`,
  edits: [
    [
      "it.fails('should centre the populated label",
      "it('should centre the populated label",
    ],
  ],
} as const;

function motion(from: string, to: string): Edits {
  return [
    [`motionEffects['${from}.duration']`, `motionEffects['${to}.duration']`],
    [`motionEffects['${from}']`, `motionEffects['${to}']`],
  ];
}

function mutation(
  name: string,
  file: string,
  edits: Edits,
  specs: readonly string[],
): Mutation {
  return { name, changes: [{ file, edits }], specs };
}

const MUTATIONS: readonly Mutation[] = [
  mutation(
    'slider focus indicator colour',
    FOCUS,
    [
      [
        "'focus.indicator.color': 'md.sys.color.secondary'",
        "'focus.indicator.color': 'md.sys.color.tertiary'",
      ],
    ],
    [SLIDER, LIST_ITEM],
  ),
  mutation(
    'slider focus indicator thickness',
    FOCUS,
    [
      [
        "'focus.indicator.thickness': 'md.sys.state.focus-indicator.thickness'",
        "'focus.indicator.thickness': 'md.sys.state.focus-indicator.outer-offset'",
      ],
    ],
    [SLIDER, LIST_ITEM],
  ),
  mutation(
    'slider focus indicator offset',
    FOCUS,
    [
      [
        "'focus.indicator.outline.offset':\n        'md.sys.state.focus-indicator.outer-offset'",
        "'focus.indicator.outline.offset':\n        'md.sys.state.focus-indicator.inner-offset'",
      ],
    ],
    [SLIDER, LIST_ITEM],
  ),
  mutation(
    'list item handle focus indicator offset',
    `${SRC}/list/styles/item/tokens.ts`,
    [
      [
        "'handle.focus.indicator.outline.offset':\n    'md.sys.state.focus-indicator.outer-offset'",
        "'handle.focus.indicator.outline.offset':\n    'md.sys.state.focus-indicator.inner-offset'",
      ],
    ],
    [LIST_ITEM],
  ),
  mutation(
    'list item handle outline width',
    `${SRC}/list/styles/item/main.styles.css`,
    [
      [
        'outline: var(--_focus-indicator-thickness) solid var(--_focus-indicator-color);',
        'outline: 1px solid var(--_focus-indicator-color);',
      ],
    ],
    [LIST_ITEM],
  ),
  mutation(
    'list item handle outline colour',
    `${SRC}/list/styles/item/main.styles.css`,
    [
      [
        'outline: var(--_focus-indicator-thickness) solid var(--_focus-indicator-color);',
        'outline: var(--_focus-indicator-thickness) solid red;',
      ],
    ],
    [LIST_ITEM],
  ),
  mutation(
    'list item press motion',
    `${SRC}/list/styles/item/tokens.ts`,
    motion('expressive.fast-spatial', 'expressive.default-spatial'),
    [LIST_ITEM],
  ),
  mutation(
    'slider value indicator motion',
    `${SRC}/slider/styles/default/tokens.ts`,
    motion('expressive.fast-effects', 'expressive.default-effects'),
    [SLIDER],
  ),
  mutation(
    'top app bar scroll motion',
    `${SRC}/top-app-bar/styles/default/tokens.ts`,
    motion('expressive.default-effects', 'expressive.fast-effects'),
    ['tests/top-app-bar/top-app-bar.spec.browser.test.ts'],
  ),
  mutation(
    'elevation umbra offset',
    ELEVATION,
    [['createShadowColor(0.5, 0.7, 20)', 'createShadowColor(0.6, 0.7, 20)']],
    ['tests/core/elevation.spec.browser.test.ts'],
  ),
  mutation(
    'elevation penumbra blur',
    ELEVATION,
    [['createShadowColor(0.75, 0.75, 14)', 'createShadowColor(0.75, 0.9, 14)']],
    ['tests/core/elevation.spec.browser.test.ts'],
  ),
  mutation(
    'elevation ambient colour',
    ELEVATION,
    [['createShadowColor(1.5, 2, 12)', 'createShadowColor(1.5, 2, 16)']],
    ['tests/core/elevation.spec.browser.test.ts'],
  ),
  mutation(
    'outlined button container colour',
    `${SRC}/button/styles/outlined/tokens.ts`,
    [["'container.color': 'transparent'", "'container.color': 'red'"]],
    ['tests/button/button.color.spec.browser.test.ts'],
  ),
  mutation(
    'text button container colour',
    `${SRC}/button/styles/text/tokens.ts`,
    [["'container.color': 'transparent'", "'container.color': 'red'"]],
    ['tests/button/button.color.spec.browser.test.ts'],
  ),
  mutation(
    'select menu block padding',
    SELECT_MENU,
    [
      [
        "'menu.container.padding.block': '8px'",
        "'menu.container.padding.block': '4px'",
      ],
    ],
    [SELECT],
  ),
  mutation(
    'select menu item inline padding',
    SELECT_MENU,
    [
      [
        "'menu.list-item.padding.inline': '12px'",
        "'menu.list-item.padding.inline': '16px'",
      ],
    ],
    [SELECT],
  ),
  mutation(
    'select menu item gap',
    SELECT_MENU,
    [["'menu.list-item.gap': '12px'", "'menu.list-item.gap': '16px'"]],
    [SELECT],
  ),
  mutation(
    'select menu item disabled opacity',
    SELECT_MENU,
    [
      [
        "'menu.list-item.disabled.opacity': '0.38'",
        "'menu.list-item.disabled.opacity': '0.5'",
      ],
    ],
    [SELECT],
  ),
  mutation(
    'select container height',
    `${SRC}/select/styles/default/tokens.ts`,
    [["'container.height': '56px'", "'container.height': '48px'"]],
    [SELECT],
  ),
  mutation(
    'checkbox icon size',
    `${SRC}/checkbox/styles/default/tokens.ts`,
    [["'icon.size': '24px'", "'icon.size': '18px'"]],
    ['tests/core/elements/CheckableCore.spec.browser.test.ts'],
  ),
  {
    name: 'text field populated label row as it, unmutated',
    changes: [POPULATED_LABEL_AS_IT],
    specs: [TEXT_FIELD],
  },
  {
    name: 'text field focus block padding, with the populated label row as it',
    changes: [
      {
        file: `${SRC}/text-field/styles/default/tokens.ts`,
        edits: [
          [
            "'container.focus.padding.block': '8px'",
            "'container.focus.padding.block': '12px'",
          ],
        ],
      },
      POPULATED_LABEL_AS_IT,
    ],
    specs: [TEXT_FIELD],
  },
];

const ANSI = /\x1b\[[0-9;]*m/gu;
const BRIDGE_THROW =
  /Unknown Material token|Missing token|Missing state|Unknown token contract/u;

function oneLine(text: string): string {
  return text.replace(/\s+/gu, ' ');
}

const only = process.argv.slice(2);

for (const { name, changes, specs } of MUTATIONS.filter(
  (mutation) => only.length === 0 || only.includes(mutation.name),
)) {
  const originals = new Map<string, string>();

  try {
    for (const { file, edits } of changes) {
      const original = await readFile(file, 'utf8');
      let source = original;

      for (const [from, to] of edits) {
        if (source.split(from).length !== 2) {
          throw new Error(`${name}: the text to replace isn't in ${file} once`);
        }

        source = source.replace(from, to);
      }

      originals.set(file, original);
      await writeFile(file, source);
    }

    const run = spawnSync(
      'aube',
      ['exec', '--', 'just', 'test', '--reporter=verbose', ...specs],
      {
        cwd: 'packages/material-x',
        encoding: 'utf8',
        env: {
          ...process.env,
          MX_TEST_ENGINES: process.env.MX_TEST_ENGINES ?? 'chromium',
        },
        maxBuffer: 1 << 28,
      },
    );
    const lines = `${run.stdout}${run.stderr}`.replace(ANSI, '').split('\n');

    console.log(`\n== ${name}`);

    for (const { file, edits } of changes) {
      for (const [from, to] of edits) {
        console.log(`${file}: ${oneLine(from)} -> ${oneLine(to)}`);
      }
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
    for (const [file, original] of originals) {
      await writeFile(file, original);
    }
  }
}
