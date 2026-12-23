/**
 * A module's declarations: the TypeScript source itself, or, for a `.js`
 * module, the file that TypeScript finds for the import that reaches it. The
 * flattener reads a static's declared type from them, and the type aliases
 * that a declared type names. Members pair by binding name, so a bundler's
 * `var X = class …` pairs with `declare class X`.
 */
import { dirname, join, relative } from 'node:path';
import type {
  Class,
  Program,
  PropertyDefinition,
  TSType,
} from '@oxc-project/types';
import {
  collectImports,
  collectTopClasses,
  extensionOf,
  parseModule,
  type LocalImport,
  type ModuleLoader,
} from '../syntax.ts';

/** The import that a module is reached by, in the file `importer`. */
export type ImportOrigin = Readonly<{ specifier: string; importer: string }>;

/** The declarations of one module, and where its imports resolve from. */
export type DeclarationScope = Readonly<{
  /** The id of the module the declarations describe. */
  moduleId: string;
  /** The file the declarations are in: the module itself, or its `.d.ts`. */
  file: string;
  /** The import that reaches the module, when another module imports it. */
  origin: ImportOrigin | undefined;
  program: Program;
  imports: ReadonlyMap<string, LocalImport>;
}>;

const TYPESCRIPT = new Set(['ts', 'mts', 'cts', 'tsx']);

/** What a manifest's `exports` gives: a path, or paths by condition. */
type ExportTarget =
  | string
  | null
  | readonly ExportTarget[]
  | Readonly<{ [condition: string]: ExportTarget }>;

type Manifest = Readonly<{ name: string; exports?: ExportTarget }>;

/** The nearest manifest above module `id` that names a package. */
async function manifestOf(
  loader: ModuleLoader,
  id: string,
): Promise<Readonly<{ dir: string; manifest: Manifest }> | null> {
  for (let dir = dirname(id); ; dir = dirname(dir)) {
    try {
      // oxlint-disable-next-line no-await-in-loop
      const text = await loader.loadDeclared(join(dir, 'package.json'));
      const manifest = JSON.parse(text) as Partial<Manifest>;
      if (manifest.name) {
        return { dir, manifest: manifest as Manifest };
      }
    } catch {
      // The directory has no manifest that can be read.
    }
    if (dirname(dir) === dir) {
      return null;
    }
  }
}

/** Every path that `target` gives, under any condition. */
function pathsOf(target: ExportTarget): readonly string[] {
  if (typeof target === 'string') {
    return [target];
  }

  return target ? Object.values(target).flatMap(pathsOf) : [];
}

/** The subpaths of a package that `exports` maps to the file `path`. */
function subpathsTo(exports: ExportTarget, path: string): readonly string[] {
  const entries: ReadonlyArray<readonly [string, ExportTarget]> =
    exports &&
    typeof exports === 'object' &&
    Object.keys(exports).every((key) => key.startsWith('.'))
      ? Object.entries(exports)
      : [['.', exports]];
  const exact = new Set(entries.map(([key]) => key));

  return entries.flatMap(([key, target]) =>
    pathsOf(target).flatMap((pattern) => {
      const start = pattern.indexOf('*');
      const stars = pattern.split('*').length - 1;
      // Each `*` of a target stands for one and the same text.
      const star = path.slice(
        start,
        start + (path.length - pattern.length + stars) / stars,
      );
      const subpath = key.replace('*', () => star);

      return pattern.replaceAll('*', () => star) === path &&
        (subpath === key || !exact.has(subpath))
        ? [subpath]
        : [];
    }),
  );
}

/**
 * The declarations of the JavaScript module `id`: the file that TypeScript
 * finds for `origin`; or for a subpath of the package that `exports` maps to
 * `id`, since a relative import of a built module names no subpath; or else the
 * file beside it.
 */
async function declarationFile(
  loader: ModuleLoader,
  id: string,
  origin: ImportOrigin | undefined,
): Promise<string> {
  const imported =
    origin && (await loader.resolveTypes(origin.specifier, origin.importer));
  if (imported) {
    return imported;
  }
  const found = await manifestOf(loader, id);
  if (found) {
    const { dir, manifest } = found;
    const path = `./${relative(dir, id).replaceAll('\\', '/')}`;
    for (const subpath of subpathsTo(manifest.exports ?? null, path)) {
      // oxlint-disable-next-line no-await-in-loop
      const types = await loader.resolveTypes(
        manifest.name + subpath.slice(1),
        join(dir, 'package.json'),
      );
      if (types) {
        return types;
      }
    }
  }

  return id.replace(/\.(m|c)?js$/u, '.d.$1ts');
}

/**
 * The declarations of module `id`, or `null` when a JavaScript module has no
 * readable `.d.ts`. `code` is a text that the analysis already read for its
 * code; otherwise the module is read as written.
 *
 * @param origin - The import that reaches the module, when one does.
 */
export async function declarationsOf(
  loader: ModuleLoader,
  id: string,
  code: string | undefined,
  origin: ImportOrigin | undefined,
): Promise<DeclarationScope | null> {
  if (TYPESCRIPT.has(extensionOf(id))) {
    const program = parseModule(id, code ?? (await loader.loadDeclared(id)));
    return {
      moduleId: id,
      file: id,
      origin,
      program,
      imports: collectImports(program),
    };
  }
  const file = await declarationFile(loader, id, origin);
  let text: string;
  try {
    text = await loader.loadDeclared(file);
  } catch {
    return null;
  }
  const program = parseModule(file, text);

  return {
    moduleId: id,
    file,
    origin,
    program,
    imports: collectImports(program),
  };
}

/** A class's declaration in `scope`, by binding name. */
export function declaredClass(
  scope: DeclarationScope,
  name: string,
): Class | null {
  return collectTopClasses(scope.program).get(name)?.node ?? null;
}

/** Static field `key` of class `cls`, if the class has it. */
export function staticField(
  cls: Class | null,
  key: string,
): PropertyDefinition | undefined {
  return cls?.body.body.find(
    (element): element is PropertyDefinition =>
      element.type === 'PropertyDefinition' &&
      element.static &&
      !element.computed &&
      element.key.type === 'Identifier' &&
      element.key.name === key,
  );
}

/**
 * The type alias `name` names in `scope`: declared there, or imported, followed
 * to the declarations of the module it is imported from.
 */
export async function resolveAlias(
  loader: ModuleLoader,
  scope: DeclarationScope,
  name: string,
): Promise<Readonly<{ type: TSType; scope: DeclarationScope }> | null> {
  for (const node of scope.program.body) {
    const declaration =
      node.type === 'ExportNamedDeclaration' ? node.declaration : node;
    if (
      declaration?.type === 'TSTypeAliasDeclaration' &&
      declaration.id.name === name &&
      !declaration.typeParameters
    ) {
      return { type: declaration.typeAnnotation, scope };
    }
  }
  const imported = scope.imports.get(name);
  if (!imported) {
    return null;
  }
  const id = await loader.resolve(imported.specifier, scope.moduleId);
  const target = id
    ? await declarationsOf(loader, id, undefined, {
        specifier: imported.specifier,
        importer: scope.file,
      })
    : null;

  return target ? await resolveAlias(loader, target, imported.imported) : null;
}
