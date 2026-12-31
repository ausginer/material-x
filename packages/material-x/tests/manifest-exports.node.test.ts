import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parseAst } from 'rolldown/parseAst';
import { describe, expect, it } from 'vitest';
import files from '../files.json' with { type: 'json' };

const ROOT = resolve(import.meta.dirname, '..');

type ManifestExport = Readonly<{ kind: string; name: string }>;
type ManifestAttribute = Readonly<{
  name?: string;
  type?: Readonly<{ text: string }>;
  description?: string;
}>;
type ManifestDeclaration = Readonly<{
  name: string;
  attributes?: readonly ManifestAttribute[];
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

  it.each(['mx-text-field', 'mx-multiline-text-field'])(
    'should list the inputmode attribute of %s by name, with its type and description (#747)',
    (tag) => {
      expect(
        (elements.get(tag)?.attributes ?? [])
          .filter(({ name }) => name === 'inputmode')
          .map(({ type, description }) => ({ type: type?.text, description })),
      ).toEqual([
        {
          type: '"text"|"numeric"|"tel"|"search"|"url"|"decimal"|"email"|"none"',
          description: 'Virtual keyboard hint.',
        },
      ]);
    },
  );

  it.each([
    [
      'mx-text-field',
      "What the Enter key of an on-screen keyboard shows. It doesn't change what Enter does, so `next` doesn't move the focus.",
    ],
    [
      'mx-scroll-field',
      "What the Enter key of an on-screen keyboard shows. It doesn't change what Enter does, so `next` doesn't move the focus.",
    ],
    [
      'mx-multiline-text-field',
      "What the Enter key of an on-screen keyboard shows. It doesn't change what Enter does, so `send` still adds a line.",
    ],
  ])(
    'should list the enterkeyhint attribute of %s by name, with its keywords and description (#1148)',
    (tag, expected) => {
      expect(
        (elements.get(tag)?.attributes ?? [])
          .filter(({ name }) => name === 'enterkeyhint')
          .map(({ type, description }) => ({ type: type?.text, description })),
      ).toEqual([
        {
          type: '"enter"|"done"|"go"|"next"|"previous"|"search"|"send"',
          description: expected,
        },
      ]);
    },
  );

  it('should name every attribute of every declaration (#747)', () => {
    expect(
      manifest.modules
        .flatMap(({ declarations = [] }) => declarations)
        .flatMap(({ name: declaration, attributes = [] }) =>
          attributes
            .filter(({ name }) => !name)
            .map(({ description }) => ({ declaration, description })),
        ),
    ).toEqual([]);
  });

  it('should list no aria-* attribute and no hidden, which every element has (repo:RD-207)', () => {
    expect(
      manifest.modules
        .flatMap(({ declarations = [] }) => declarations)
        .flatMap(({ name: declaration, attributes = [] }) =>
          attributes
            .filter(
              ({ name }) => name === 'hidden' || name?.startsWith('aria-'),
            )
            .map(({ name }) => ({ declaration, name })),
        ),
    ).toEqual([]);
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
