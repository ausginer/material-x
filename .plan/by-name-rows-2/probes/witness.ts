// Replaces each Material token that a package names by hand with another one
// that draws a different value, one at a time in the working tree, runs the
// spec file whose rows read it, in Chromium, and restores the file.
//
//     node .plan/by-name-rows-2/probes/witness.ts > <reading>
//
// Run from the repository root, on a clean tree.
import { execFileSync, spawnSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';

type Mutation = Readonly<{
  token: string;
  file: string;
  from: string;
  to: string;
  spec: string;
}>;

const SRC = 'packages/material-x/src';

const MUTATIONS: readonly Mutation[] = [
  {
    token: 'md.comp.button-group.connected.<size>.container.shape',
    file: `${SRC}/button-group/styles/connected/tokens.ts`,
    from: "'outer-corner.corner-size': `${setName}.container.shape`",
    to: "'outer-corner.corner-size': `${setName}.inner-corner.corner-size`",
    spec: 'tests/button-group/button-group.spec.browser.test.ts',
  },
  {
    token: 'md.comp.checkbox.unselected.outline.width',
    file: `${SRC}/checkbox/styles/default/tokens.ts`,
    from: "'outline.width': `${SET_NAME}.unselected.outline.width`",
    to: "'outline.width': `${SET_NAME}.selected.outline.width`",
    spec: 'tests/checkbox/checkbox.spec.browser.test.ts',
  },
  {
    token: 'md.comp.checkbox.unselected.outline.color',
    file: `${SRC}/checkbox/styles/default/tokens.ts`,
    from: "'outline.color': `${SET_NAME}.unselected.outline.color`",
    to: "'outline.color': `${SET_NAME}.unselected.hover.outline.color`",
    spec: 'tests/checkbox/checkbox.spec.browser.test.ts',
  },
  {
    token: 'md.comp.checkbox.selected.icon.color',
    file: `${SRC}/checkbox/styles/default/tokens.ts`,
    from: "'icon.color': `${SET_NAME}.selected.pressed.icon.color`",
    to: "'icon.color': `${SET_NAME}.selected.container.color`",
    spec: 'tests/checkbox/checkbox.spec.browser.test.ts',
  },
  {
    token: 'md.comp.fab.tertiary.container.elevation',
    file: `${SRC}/fab/styles/color/tokens.ts`,
    from: "'elevation.default': `${setName}.container.elevation`",
    to: "'elevation.default': `${setName}.hovered.container.elevation`",
    spec: 'tests/core/elevation.spec.browser.test.ts',
  },
  {
    token: 'md.comp.list.reorder.list-item.shadow-color',
    file: `${SRC}/list/styles/item/tokens.ts`,
    from: "'shadow.color': 'md.comp.list.reorder.list-item.shadow-color'",
    to: "'shadow.color': 'md.sys.color.primary'",
    spec: 'tests/core/elevation.spec.browser.test.ts',
  },
  {
    token: 'md.comp.list.list-item.disabled.label-text.opacity',
    file: `${SRC}/list/styles/item/tokens.ts`,
    from: 'opacity: `${SET_NAME}.list-item.disabled.label-text.opacity`',
    to: "opacity: 'md.sys.state.hover.state-layer-opacity'",
    spec: 'tests/list/list-item.spec.browser.test.ts',
  },
  {
    token: 'md.comp.<variant>-select.menu.list-item.label-text.color',
    file: `${SRC}/select/styles/utils.ts`,
    from: "'menu.list-item.state-layer.color': `${set}.menu.list-item.label-text.color`",
    to: "'menu.list-item.state-layer.color': 'md.sys.color.primary'",
    spec: 'tests/select/select.spec.browser.test.ts',
  },
  ...(
    [
      ['hover', 'pressed'],
      ['focus', 'hover'],
      ['pressed', 'hover'],
    ] as const
  ).map(([state, other]) => ({
    token: `md.sys.state.${state}.state-layer-opacity`,
    file: `${SRC}/select/styles/utils.ts`,
    from: `'menu.list-item.${state}.state-layer.opacity':\n      'md.sys.state.${state}.state-layer-opacity'`,
    to: `'menu.list-item.${state}.state-layer.opacity':\n      'md.sys.state.${other}.state-layer-opacity'`,
    spec: 'tests/select/select.spec.browser.test.ts',
  })),
  {
    token: 'md.comp.slider.disabled.inactive.stop-indicator.container.color',
    file: `${SRC}/slider/styles/default/tokens.ts`,
    from: "'stop-indicator.color': `${SET_NAME}.disabled.inactive.stop-indicator.container.color`",
    to: "'stop-indicator.color': `${SET_NAME}.active.stop-indicator.container.color`",
    spec: 'tests/slider/slider.spec.browser.test.ts',
  },
  {
    token: 'md.comp.slider.disabled.handle.opacity',
    file: `${SRC}/slider/styles/default/tokens.ts`,
    from: "'stop-indicator.opacity': `${SET_NAME}.disabled.handle.opacity`",
    to: "'stop-indicator.opacity': `${SET_NAME}.disabled.inactive.track.opacity`",
    spec: 'tests/slider/slider.spec.browser.test.ts',
  },
  {
    token: 'md.comp.filled-text-field.active-indicator.height',
    file: `${SRC}/text-field/styles/default/tokens.ts`,
    from: "'md.comp.filled-text-field.active-indicator.height'",
    to: "'md.comp.filled-text-field.focus.active-indicator.height'",
    spec: 'tests/text-field/text-field.spec.browser.test.ts',
  },
  {
    token: 'md.comp.app-bar.small.container.height',
    file: `${SRC}/top-app-bar/styles/default/tokens.ts`,
    from: "'container.height': 'md.comp.app-bar.small.container.height'",
    to: "'container.height': 'md.comp.app-bar.medium.container.height'",
    spec: 'tests/top-app-bar/top-app-bar.spec.browser.test.ts',
  },
  {
    token: 'md.comp.app-bar.small.title.font',
    file: `${SRC}/top-app-bar/styles/default/tokens.ts`,
    from: "'title.font': 'md.comp.app-bar.small.title.font'",
    to: "'title.font': 'md.sys.typescale.label-large'",
    spec: 'tests/top-app-bar/top-app-bar.spec.browser.test.ts',
  },
  // The variable title-large typescale differs from the title font only in
  // font-name: "Roboto Flex" for "Roboto".
  {
    token: 'md.comp.app-bar.small.title.font (font-name)',
    file: `${SRC}/top-app-bar/styles/default/tokens.ts`,
    from: "'title.font': 'md.comp.app-bar.small.title.font'",
    to: "'title.font': 'md.sys.typescale.variable.title-large'",
    spec: 'tests/top-app-bar/top-app-bar.spec.browser.test.ts',
  },
];

const ANSI = /\x1b\[[0-9;]*m/gu;
const BRIDGE_THROW =
  /Unknown Material token|Missing token|Missing state|Unknown token contract/u;

for (const { token, file, from, to, spec } of MUTATIONS) {
  const source = await readFile(file, 'utf8');

  if (source.split(from).length !== 2) {
    throw new Error(`${token}: the text to replace isn't in ${file} once`);
  }

  await writeFile(file, source.replace(from, to));

  try {
    const run = spawnSync(
      'aube',
      ['exec', '--', 'just', 'test-spec', '--reporter=verbose', spec],
      {
        cwd: 'packages/material-x',
        encoding: 'utf8',
        env: { ...process.env, MX_TEST_ENGINES: 'chromium' },
        maxBuffer: 1 << 28,
      },
    );
    const lines = `${run.stdout}${run.stderr}`.replace(ANSI, '').split('\n');

    console.log(`\n== ${token}`);
    console.log(
      `${file}: ${from.replace(/\s+/gu, ' ')} -> ${to.replace(/\s+/gu, ' ')}`,
    );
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
