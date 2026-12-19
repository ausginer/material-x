/**
 * The packages that Home's table lists, and each one's status, read from its
 * files (`repo:RD-173` property 9). The build reads no network
 * (`repo:RD-139` property 8).
 *
 * `SITE_PACKAGES` names the directory of the packages, relative to the site's
 * root, and is the repository's `packages/` by default. The site's rows build
 * fixture packages through it.
 */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

/** The directory of the packages, an absolute path. */
export const PACKAGES_DIR: string = resolve(
  process.cwd(),
  process.env['SITE_PACKAGES'] ?? '..',
);

export type PackageStatus = 'private' | 'on npm' | 'pre-release';

export type PackageState = Readonly<{
  /** Its directory under `packages/`. */
  directory: string;
  name: string;
  /** What the package is, for a visitor. */
  summary: string;
  version: string;
  status: PackageStatus;
}>;

type PackageFile = Readonly<{
  name: string;
  version: string;
  private?: boolean;
}>;

const SUMMARIES: ReadonlyArray<readonly [directory: string, summary: string]> =
  [
    ['material-x', 'Material 3 Expressive as custom elements.'],
    ['core', 'Controllers and traits for custom elements.'],
    ['box-quad', 'Border-box quads of transformed elements.'],
    ['drag', 'Drag, sort and custom drag behaviours.'],
  ];

/** Whether `changelog` has a section headed by `version`. */
function hasSection(changelog: string, version: string): boolean {
  const heading = `## ${version}`;

  return changelog
    .split('\n')
    .some((line) => line === heading || line.startsWith(`${heading} `));
}

async function readPackage(
  directory: string,
  summary: string,
): Promise<PackageState> {
  const root = resolve(PACKAGES_DIR, directory);
  const [text, changelog] = await Promise.all([
    readFile(resolve(root, 'package.json'), 'utf8'),
    // A package that was never released has no changelog.
    readFile(resolve(root, 'CHANGELOG.md'), 'utf8').catch(() => ''),
  ]);
  const { name, version, private: isPrivate } = JSON.parse(text) as PackageFile;

  return {
    directory,
    name,
    summary,
    version,
    status: isPrivate
      ? 'private'
      : hasSection(changelog, version)
        ? 'on npm'
        : 'pre-release',
  };
}

let packages: Promise<readonly PackageState[]> | undefined;

/** The four packages, in the table's order, read once per build. */
export function readPackages(): Promise<readonly PackageState[]> {
  packages ??= Promise.all(
    SUMMARIES.map(([directory, summary]) => readPackage(directory, summary)),
  );

  return packages;
}

/** material-x, whose release the pages' copy depends on. */
export async function readMaterialX(): Promise<PackageState> {
  return (await readPackages()).find(
    ({ directory }) => directory === 'material-x',
  )!;
}
