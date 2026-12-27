import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { checkExactVersions } from './exact-versions.ts';

let root: string;

/** Writes each manifest, keyed by its path relative to the root. */
async function writeManifests(
  manifests: Readonly<Record<string, object>>,
): Promise<void> {
  await Promise.all(
    Object.entries(manifests).map(async ([path, manifest]) => {
      await mkdir(dirname(join(root, path)), { recursive: true });
      await writeFile(join(root, path), JSON.stringify(manifest));
    }),
  );
}

/** A root whose `packages/*` workspace `a` has the manifest's fields. */
async function writeWorkspace(
  rootFields: object,
  workspaceFields: object,
): Promise<void> {
  await writeManifests({
    'package.json': { workspaces: ['packages/*'], ...rootFields },
    'packages/a/package.json': { name: 'a', ...workspaceFields },
  });
}

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'exact-versions-'));
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('checkExactVersions', () => {
  it('should refuse a caret range in dependencies', async () => {
    await writeWorkspace({}, { dependencies: { 'magic-string': '^1.4.5' } });

    expect(await checkExactVersions(root)).toEqual([
      {
        path: 'packages/a/package.json',
        field: 'dependencies',
        name: 'magic-string',
        specifier: '^1.4.5',
      },
    ]);
  });

  it('should refuse a tilde range in devDependencies', async () => {
    await writeWorkspace({}, { devDependencies: { 'magic-string': '~1.4.5' } });

    expect(await checkExactVersions(root)).toEqual([
      {
        path: 'packages/a/package.json',
        field: 'devDependencies',
        name: 'magic-string',
        specifier: '~1.4.5',
      },
    ]);
  });

  it('should refuse a dist-tag in optionalDependencies', async () => {
    await writeWorkspace({ optionalDependencies: { fsevents: 'latest' } }, {});

    expect(await checkExactVersions(root)).toEqual([
      {
        path: 'package.json',
        field: 'optionalDependencies',
        name: 'fsevents',
        specifier: 'latest',
      },
    ]);
  });

  it('should refuse a catalog reference and its catalog entry that is a range', async () => {
    await writeWorkspace(
      { aube: { catalog: { react: '^19' } } },
      { devDependencies: { react: 'catalog:' } },
    );

    expect(await checkExactVersions(root)).toEqual([
      {
        path: 'packages/a/package.json',
        field: 'devDependencies',
        name: 'react',
        specifier: 'catalog:',
      },
      {
        path: 'package.json',
        field: 'aube.catalog',
        name: 'react',
        specifier: '^19',
      },
    ]);
  });

  it('should refuse a catalog reference that the catalog has no entry for', async () => {
    await writeWorkspace({}, { devDependencies: { react: 'catalog:' } });

    expect(await checkExactVersions(root)).toEqual([
      {
        path: 'packages/a/package.json',
        field: 'devDependencies',
        name: 'react',
        specifier: 'catalog:',
      },
    ]);
  });

  it('should refuse a range as an overrides value', async () => {
    await writeWorkspace({ overrides: { rolldown: '^1' } }, {});

    expect(await checkExactVersions(root)).toEqual([
      {
        path: 'package.json',
        field: 'overrides',
        name: 'rolldown',
        specifier: '^1',
      },
    ]);
  });

  it('should refuse an npm alias at a range', async () => {
    await writeWorkspace(
      {},
      { devDependencies: { '@typescript/native': 'npm:typescript@^7' } },
    );

    expect(await checkExactVersions(root)).toEqual([
      {
        path: 'packages/a/package.json',
        field: 'devDependencies',
        name: '@typescript/native',
        specifier: 'npm:typescript@^7',
      },
    ]);
  });

  it('should pass exact versions, catalog references and npm aliases, with peer and engine ranges', async () => {
    await writeWorkspace(
      {
        devDependencies: {
          eslint: 'catalog:',
          typescript: 'npm:@typescript/typescript6@6.0.2',
        },
        overrides: { eslint: 'catalog:', rolldown: '1.3.2' },
        engines: { node: '>=24' },
        aube: { catalog: { eslint: '10.14.0', vite: '8.4.0-beta.1' } },
      },
      {
        dependencies: { 'magic-string': '1.4.5' },
        devDependencies: { vite: 'catalog:' },
        optionalDependencies: { fsevents: '2.3.3' },
        peerDependencies: { vite: '^8' },
        engines: { node: '>=24' },
      },
    );

    expect(await checkExactVersions(root)).toEqual([]);
  });

  it('should not read a manifest that the workspaces patterns do not match', async () => {
    await writeWorkspace({}, {});
    await writeManifests({
      'packages/a/tests/fixture/package.json': {
        dependencies: { 'magic-string': '^1.4.5' },
      },
    });

    expect(await checkExactVersions(root)).toEqual([]);
  });
});
