/* eslint-disable import-x/no-relative-packages */
import type { Plugin } from '@custom-elements-manifest/analyzer';
import files from './packages/material-x/files.json' with { type: 'json' };

export type CEMConfig = Readonly<{
  globs: readonly string[];
  outdir: string;
  plugins: readonly Plugin[];
}>;

/**
 * Removes the exports that the analyzer lists for a type-only `export`, which
 * it lists as JavaScript exports, though the module doesn't export them when it
 * runs. It runs on each node after the analyzer's own exports feature has listed
 * that node's exports. A module exports each name once, so removing the names of
 * the type-only specifiers removes only what this node listed, and the value
 * specifiers of the same `export { … }` stay.
 */
const TYPE_ONLY_EXPORTS: Plugin = {
  name: 'material-x: no type-only exports',
  analyzePhase({ ts, node, moduleDoc }) {
    if (!ts.isExportDeclaration(node) || !moduleDoc.exports) {
      return;
    }

    const { exportClause, isTypeOnly } = node;

    if (!exportClause || !ts.isNamedExports(exportClause)) {
      // `export type * from` and `export type * as name from` list one export,
      // which is the last one.
      if (isTypeOnly) {
        moduleDoc.exports.pop();
      }

      return;
    }

    const typeNames = new Set(
      exportClause.elements
        .filter((element) => isTypeOnly || element.isTypeOnly)
        .map((element) => element.name.getText()),
    );

    if (typeNames.size > 0) {
      moduleDoc.exports = moduleDoc.exports.filter(
        ({ name }) => !typeNames.has(name),
      );
    }
  },
};

/**
 * Removes the `aria-*` attributes and `hidden`, which the analyzer lists for a
 * class whose own `observedAttributes` names them. Every element has them, so
 * they aren't the component's own. An undocumented attribute of any other name
 * stays.
 */
const NO_GLOBAL_ATTRIBUTES: Plugin = {
  name: 'material-x: no global attributes',
  moduleLinkPhase({ moduleDoc }) {
    for (const declaration of moduleDoc.declarations ?? []) {
      if ('attributes' in declaration && declaration.attributes) {
        declaration.attributes = declaration.attributes.filter(
          ({ name }) => name !== 'hidden' && !name.startsWith('aria-'),
        );
      }
    }
  },
};

export function createMaterialXCEMConfig(
  packageRoot: string = 'packages/material-x',
): CEMConfig {
  return {
    globs: files.runtime.map((entry) =>
      packageRoot === '.'
        ? `src/${entry}.ts`
        : `${packageRoot}/src/${entry}.ts`,
    ),
    outdir: packageRoot,
    plugins: [TYPE_ONLY_EXPORTS, NO_GLOBAL_ATTRIBUTES],
  } as const;
}

const config: CEMConfig = createMaterialXCEMConfig();

export default config;
