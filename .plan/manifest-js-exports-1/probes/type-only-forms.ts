// Lists the exports that the analyzer gives each form of `export`, without and
// with the plugins of `createMaterialXCEMConfig`, including the forms that no
// runtime entry uses today.
//
//     node .plan/manifest-js-exports-1/probes/type-only-forms.ts
import { create, ts } from '@custom-elements-manifest/analyzer';
import { createMaterialXCEMConfig } from '../../../cem.config.ts';

const SOURCE = `export type * from './a.ts';
export type * as typesNs from './a.ts';
export * as valuesNs from './a.ts';
export * from './b.ts';
export { v, type A as B } from './a.ts';
const local = 2;
type L = number;
export { local, type L };
export type { M } from './a.ts';`;

const modules = [
  ts.createSourceFile('entry.ts', SOURCE, ts.ScriptTarget.ES2015, true),
];

for (const [label, plugins] of [
  ['without the plugins', []],
  ['with the plugins', createMaterialXCEMConfig('.').plugins],
] as const) {
  const {
    modules: [module],
  } = create({ modules, plugins: [...plugins] });

  console.log(
    `${label}: ${JSON.stringify(module.exports.map(({ name, declaration }) => [name, declaration.name]))}`,
  );
}
