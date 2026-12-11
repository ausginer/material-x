import { glob, readFile } from 'node:fs/promises';
import { basename, dirname, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Every class whose template marks a part lists the part, and no template
 * holds a part's markup inline: a hook's markup has one source, its part.
 */
const SRC = resolve(import.meta.dirname, '../../src');

type Declared = Readonly<{
  descriptor: string;
  module: string;
  template: string;
}>;

/** Each part that `src` declares, by its name. */
async function declaredParts(): Promise<ReadonlyMap<string, Declared>> {
  const parts = new Map<string, Declared>();
  for await (const file of glob('**/*.ts', { cwd: SRC })) {
    const module = resolve(SRC, file);
    const source = await readFile(module, 'utf8');
    for (const [, descriptor, name, local] of source.matchAll(
      /export const (\$\w+)(?::[^=]+)? = definePart\(\s*'([a-z][a-z\d-]*)',\s*(\w+)/gu,
    )) {
      const from = new RegExp(`import ${local} from '([^']+)'`, 'u').exec(
        source,
      )![1]!;
      parts.set(name!, {
        descriptor: descriptor!,
        module,
        template: resolve(dirname(module), from),
      });
    }
  }

  return parts;
}

/** The modules of `src` that import `template`, with their source. */
async function importers(
  template: string,
): Promise<ReadonlyArray<readonly [string, string]>> {
  const found: Array<readonly [string, string]> = [];
  for await (const file of glob('**/*.{ts,tsx}', { cwd: SRC })) {
    const module = resolve(SRC, file);
    const source = await readFile(module, 'utf8');
    for (const [, specifier] of source.matchAll(
      /from '(\.[^']+\.tpl\.html)'/gu,
    )) {
      if (resolve(dirname(module), specifier!) === template) {
        found.push([module, source]);
      }
    }
  }

  return found;
}

const parts = await declaredParts();
const templates = await Array.fromAsync(glob('**/*.tpl.html', { cwd: SRC }));
const own = new Set([...parts.values()].map(({ template }) => template));

/** Each template that marks a part, with the parts it marks. */
const marked = await Promise.all(
  templates.map(async (file) => {
    const markup = await readFile(resolve(SRC, file), 'utf8');

    return [
      file,
      [...markup.matchAll(/<!--#([a-z][a-z\d-]*)-->/gu)]
        .map(([, name]) => name!)
        .filter((name) => parts.has(name)),
    ] as const;
  }),
);

describe('parts of material-x', () => {
  it('should declare the three hooks’ parts', () => {
    expect(
      [...parts]
        .map(
          ([name, { descriptor, module }]) =>
            [name, descriptor, relative(SRC, module)] as const,
        )
        .toSorted(([a], [b]) => a.localeCompare(b)),
    ).toEqual([
      [
        'aria-notify',
        '$ariaNotify',
        'core/polyfills/aria-notify/aria-notify.ts',
      ],
      [
        'notched-outline',
        '$notchedOutline',
        'core/animations/notched-outline/notched-outline.ts',
      ],
      ['ripple', '$ripple', 'core/animations/ripple/ripple.ts'],
    ]);
  });

  it.each(marked.filter(([, names]) => names.length > 0))(
    'should list the parts that %s marks on the class of the module that imports it',
    async (file, names) => {
      const modules = await importers(resolve(SRC, file));
      const listed = modules.map(([module, source]) => [
        basename(module),
        names.filter((name) => {
          const { descriptor, module: declaring } = parts.get(name)!;
          const from = relative(dirname(module), declaring);

          return (
            new RegExp(`@withParts\\([^)]*\\${descriptor}\\b`, 'u').test(
              source,
            ) &&
            new RegExp(
              `import \\{[^}]*\\${descriptor}\\b[^}]*\\} from '${(from.startsWith('.') ? from : `./${from}`).replaceAll('.', '\\.')}'`,
              'u',
            ).test(source)
          );
        }),
      ]);

      expect(listed).toEqual(
        modules.map(([module]) => [basename(module), names]),
      );
    },
  );

  it("should mark the parts in the 21 templates that #560 gave their markup, in the chips' 3 (#681) and in the two tabs' (#531)", () => {
    expect(marked.filter(([, names]) => names.length > 0)).toHaveLength(26);
  });

  it.each(templates.filter((file) => !own.has(resolve(SRC, file))))(
    'should hold no part markup inline in %s',
    async (file) => {
      const markup = await readFile(resolve(SRC, file), 'utf8');

      expect(
        markup.match(/class="(?:ripple|notched-outline|aria-notify)"/gu),
      ).toBeNull();
    },
  );
});
