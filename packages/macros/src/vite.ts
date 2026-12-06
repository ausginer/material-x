import { readFile, realpath, stat } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, extname, isAbsolute, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Plugin as RolldownPlugin } from 'rolldown';
import type { Plugin } from 'vite';
import { expandModule, MacroError, mayHaveDecorator } from './expand.ts';
import type { Macro } from './types.ts';

/** Only JavaScript and TypeScript modules are candidates. */
const CANDIDATE = /\.[cm]?[jt]sx?$/u;

/** This package's name, whose macros need no listing. */
const OWN_PACKAGE = '@ydinjs/macros';

export type MacrosOptions = Readonly<{
  /**
   * The packages whose macros a module may use, by name. A module of the own
   * project, whose real path has no `node_modules` segment, needs no listing,
   * and neither does `@ydinjs/macros`.
   */
  allow?: readonly string[];
}>;

/** The name of the package that holds `file`: its nearest `package.json`. */
async function packageName(file: string): Promise<string | undefined> {
  for (let dir = dirname(file); ; dir = dirname(dir)) {
    try {
      // oxlint-disable-next-line no-await-in-loop
      const manifest = JSON.parse(
        await readFile(join(dir, 'package.json'), 'utf8'),
      ) as { name?: string };

      return manifest.name;
    } catch {
      if (dirname(dir) === dir) {
        return undefined;
      }
    }
  }
}

/** The `.macro` sibling of a resolved file: `bind.ts` and `bind.macro.ts`. */
function siblingOf(file: string): string {
  const extension = extname(file);

  return `${file.slice(0, -extension.length)}.macro${extension}`;
}

/**
 * The plugin that expands macros, for Vite 8 and tsdown. Its transform runs
 * before every other transform of the default order, the trait flattener's
 * included, whatever its place in the plugin array. tsdown's declarations
 * plugin, placed before it, reads the source.
 */
export function macros(options: MacrosOptions = {}): Plugin & RolldownPlugin {
  const allow = new Set(options.allow);

  return {
    name: 'ydinjs-macros',
    enforce: 'pre',
    transform: {
      order: 'pre',
      async handler(code, id) {
        const file = id.split('?', 1)[0]!;
        if (
          !CANDIDATE.test(file) ||
          file.includes('/node_modules/.vite/') ||
          !mayHaveDecorator(code)
        ) {
          return null;
        }

        const lookup = async ({
          specifier,
          imported,
        }: Readonly<{ specifier: string; imported: string }>): Promise<
          Macro | undefined
        > => {
          const resolved = await this.resolve(specifier, file, {
            skipSelf: true,
          });
          let target =
            resolved && !resolved.external
              ? resolved.id.split('?', 1)[0]!
              : undefined;
          if (!target || !isAbsolute(target)) {
            // An external package, as a library build's dependency, has no
            // file in the bundler's graph. Node finds it.
            try {
              target = createRequire(file).resolve(specifier);
            } catch {
              return undefined;
            }
          }
          const sibling = siblingOf(target);
          let modified: number;
          try {
            modified = (await stat(sibling)).mtimeMs;
          } catch {
            return undefined;
          }
          const real = await realpath(target);
          if (real.split('/').includes('node_modules')) {
            const name = await packageName(real);
            if (name !== OWN_PACKAGE && (!name || !allow.has(name))) {
              throw new MacroError(
                'macro-not-allowed',
                `macros of '${name ?? real}' aren't allowed: list the package in the plugin's \`allow\``,
              );
            }
          }
          this.addWatchFile(sibling);
          // Node caches a module by URL, so an edited macro module is
          // imported again under a new query.
          const module = (await import(
            `${pathToFileURL(await realpath(sibling)).href}?t=${modified}`
          )) as Record<string, Macro | undefined>;
          const macro = module[imported];
          if (!macro) {
            throw new MacroError(
              'macro-missing',
              `'${sibling}' has no export '${imported}'`,
            );
          }

          return macro;
        };

        const result = await expandModule(code, file, lookup);
        const [diagnostic] = result.diagnostics;
        if (diagnostic) {
          return this.error({
            message: `[${diagnostic.code}] ${diagnostic.message}`,
            id: file,
            pos: diagnostic.pos,
          });
        }

        return result.code === undefined
          ? null
          : { code: result.code, map: result.map!.toString() };
      },
    },
  } satisfies Plugin;
}
