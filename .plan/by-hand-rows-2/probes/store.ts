// The store's tokens for the parts that RD-86 property 5's literal reads draw,
// with their deprecation and selected value. Run from packages/tproc:
//     node ../../.plan/by-hand-rows-2/probes/store.ts
import { readFileSync } from 'node:fs';
import store from '@ydinjs/tproc/store/index.js';

const NAMES = [
  'md.comp.outlined-button.outline.width',
  'md.comp.button.xsmall.outlined.outline.width',
  'md.comp.button.small.outlined.outline.width',
  'md.comp.button.medium.outlined.outline.width',
  'md.comp.button.large.outlined.outline.width',
  'md.comp.button.xlarge.outlined.outline.width',
  'md.comp.button.outlined.selected.container.color',
  'md.comp.button.text.disabled.container.color',
  'md.comp.checkbox.icon.size',
  'md.comp.filled-select.text-field.container.height',
  'md.comp.outlined-select.text-field.container.height',
  'md.comp.filled-text-field.container.height',
  'md.comp.filled-select.menu.list-item.container.height',
  'md.comp.menu.list-item.disabled.label-text.opacity',
  'md.comp.list.list-item.disabled.label-text.opacity',
  'md.comp.list.list-item.between-space',
  'md.comp.list.list-item.leading-space',
  'md.comp.list.list-item.trailing-space',
  'md.comp.menus.menu-item.between-space',
  'md.comp.menus.menu-item.leading-space',
  'md.comp.menus.menu-item.height',
  'md.comp.menus.standard.menu-item.disabled.label-text.opacity',
  'md.comp.list.focus.indicator.outline.offset',
];

const ABSENT = [
  'md.comp.button.outlined.container.color',
  'md.comp.button.text.container.color',
];

const { source } = JSON.parse(readFileSync('tokens/manifest.json', 'utf8'));
console.log(
  `# store release ${source.release}, database ${source.databases[0].versionName}`,
);
for (const name of NAMES) {
  const token = store.getToken(name);
  if (token == null) {
    console.log(`${name}\tABSENT`);
    continue;
  }
  const selection = store.select(token);
  const deprecation = token.deprecationMessage?.message?.trim();
  console.log(
    [
      name,
      store.getTokenSet(token)?.tokenSetName,
      JSON.stringify(selection?.value),
      JSON.stringify(selection?.entry?.resolvedValue ?? null),
      deprecation ? `DEPRECATED: ${deprecation}` : 'current',
    ].join('\t'),
  );
}
for (const name of ABSENT) {
  console.log(`${name}\t${store.getToken(name) ? 'PRESENT' : 'ABSENT'}`);
}
