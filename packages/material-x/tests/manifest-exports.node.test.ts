import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parseAst } from 'rolldown/parseAst';
import { describe, expect, it } from 'vitest';
import files from '../files.json' with { type: 'json' };

const ROOT = resolve(import.meta.dirname, '..');

type ManifestExport = Readonly<{ kind: string; name: string }>;
type ManifestDeclaration = Readonly<{
  tagName?: string;
  summary?: string;
  description?: string;
}>;
type Manifest = Readonly<{
  modules: ReadonlyArray<
    Readonly<{
      path: string;
      exports?: readonly ManifestExport[];
      declarations?: readonly ManifestDeclaration[];
    }>
  >;
}>;

const manifest = JSON.parse(
  await readFile(resolve(ROOT, 'custom-elements.json'), 'utf8'),
) as Manifest;

/** The names that a built module's `export` statements give. */
async function exportedNames(file: string): Promise<ReadonlySet<string>> {
  const program = parseAst(
    await readFile(file, 'utf8'),
    { sourceType: 'module' },
    file,
  );
  const names = new Set<string>();

  for (const node of program.body) {
    if (node.type === 'ExportNamedDeclaration') {
      for (const { exported } of node.specifiers) {
        names.add(
          exported.type === 'Identifier' ? exported.name : exported.value,
        );
      }
    } else if (node.type === 'ExportDefaultDeclaration') {
      names.add('default');
    }
  }

  return names;
}

/** The declarations of custom elements, by tag. */
const elements = new Map(
  manifest.modules
    .flatMap(({ declarations = [] }) => declarations)
    .filter(({ tagName }) => tagName != null)
    .map((declaration) => [declaration.tagName!, declaration]),
);

describe('custom-elements.json', () => {
  it('should give each element a summary of one paragraph (#676)', () => {
    expect(
      [...elements]
        .filter(([, { summary = '' }]) => /\n\s*\n/u.test(summary))
        .map(([tag]) => tag),
    ).toEqual([]);
  });

  it('should give the class JSDoc’s text beyond the summary as the description (#676)', () => {
    expect(elements.get('mx-link-card')?.description).toMatch(
      /^The card's native `<a>` is its box/u,
    );
  });

  it.each(files.runtime)(
    'should list as JavaScript exports of %s only the names its built module exports (#379)',
    async (entry) => {
      const module = manifest.modules.find(
        ({ path }) => path === `src/${entry}.ts`,
      );

      expect(module).toBeDefined();

      const names = await exportedNames(resolve(ROOT, `${entry}.js`));

      expect(
        (module!.exports ?? [])
          .filter(({ kind, name }) => kind === 'js' && !names.has(name))
          .map(({ name }) => name),
      ).toEqual([]);
    },
  );
});
