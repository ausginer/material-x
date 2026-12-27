/**
 * Checks that the workspace keeps its dependencies at exact versions (#648).
 * It reads the `dependencies`, `devDependencies` and `optionalDependencies` of
 * the root manifest and of each manifest that the root's `workspaces` patterns
 * match, and the values of the root's `aube.catalog` and `overrides`. A
 * specifier passes when it is an exact version, `catalog:` whose catalog entry
 * is an exact version, or `npm:<name>@<version>` at an exact version. Peer
 * ranges and `engines` are ranges by design, so it reads neither.
 *
 * `node .scripts/checks/exact-versions.ts [<root>]` prints each refused specifier
 * with its manifest, field and package, and exits non-zero when there is one.
 * The root `lint` recipe runs it.
 */
import { glob, readFile } from 'node:fs/promises';
import { join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseVersion } from './release-check.ts';

type Specifiers = Readonly<Record<string, string>>;

type Manifest = Readonly<{
  workspaces?: readonly string[];
  dependencies?: Specifiers;
  devDependencies?: Specifiers;
  optionalDependencies?: Specifiers;
  overrides?: Specifiers;
  aube?: Readonly<{ catalog?: Specifiers }>;
}>;

export type Refusal = Readonly<{
  /** The manifest's path, relative to the root. */
  path: string;
  field: string;
  name: string;
  specifier: string;
}>;

const DEPENDENCY_FIELDS = [
  'dependencies',
  'devDependencies',
  'optionalDependencies',
] as const;

const CATALOG_REFERENCE = 'catalog:';

const NPM_ALIAS = 'npm:';

/** An exact version, or `npm:<name>@<version>` at an exact version. */
function isExact(specifier: string): boolean {
  return (
    parseVersion(
      specifier.startsWith(NPM_ALIAS)
        ? specifier.slice(specifier.lastIndexOf('@') + 1)
        : specifier,
    ) !== null
  );
}

async function readManifest(root: string, path: string): Promise<Manifest> {
  return JSON.parse(await readFile(join(root, path), 'utf8')) as Manifest;
}

/** The refusals of the root's workspace manifests and its catalog and overrides. */
export async function checkExactVersions(
  root: string,
): Promise<readonly Refusal[]> {
  const rootManifest = await readManifest(root, 'package.json');
  const catalog = rootManifest.aube?.catalog ?? {};

  const refuse = (
    path: string,
    field: string,
    specifiers: Specifiers | undefined,
  ): Refusal[] =>
    Object.entries(specifiers ?? {})
      .filter(([name, specifier]) =>
        specifier === CATALOG_REFERENCE
          ? !Object.hasOwn(catalog, name) || !isExact(catalog[name]!)
          : !isExact(specifier),
      )
      .map(([name, specifier]) => ({ path, field, name, specifier }));

  const paths = await Array.fromAsync(
    glob(
      (rootManifest.workspaces ?? []).map((pattern) =>
        posix.join(pattern, 'package.json'),
      ),
      { cwd: root },
    ),
  );
  const workspaceManifests = await Promise.all(
    paths
      .toSorted()
      .map(async (path) => [path, await readManifest(root, path)] as const),
  );

  return [
    ...[['package.json', rootManifest] as const, ...workspaceManifests].flatMap(
      ([path, manifest]) =>
        DEPENDENCY_FIELDS.flatMap((field) =>
          refuse(path, field, manifest[field]),
        ),
    ),
    ...refuse('package.json', 'aube.catalog', catalog),
    ...refuse('package.json', 'overrides', rootManifest.overrides),
  ];
}

if (import.meta.main) {
  const root =
    process.argv[2] ?? fileURLToPath(new URL('../../', import.meta.url));
  const refusals = await checkExactVersions(root);

  for (const { path, field, name, specifier } of refusals) {
    console.error(
      `${path}: ${field}.${name} is ${specifier}, not an exact version`,
    );
  }

  if (refusals.length > 0) {
    process.exitCode = 1;
  }
}
