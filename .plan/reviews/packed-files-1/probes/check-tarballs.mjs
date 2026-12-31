/** node check-tarballs.mjs <worktree> <tarball>...: the pack-imports problems that the release check reports. */
import { pathToFileURL } from 'node:url';
import { join, basename } from 'node:path';
const { readPack, checkPack } = await import(
  pathToFileURL(join(process.argv[2], '.scripts/checks/release-check.ts')).href
);
for (const t of process.argv.slice(3)) {
  const pack = await readPack(t);
  const problems = await checkPack(pack, {
    directory: '',
    version: pack.manifest.version,
    registry: async () => null,
  });
  const imports = problems.filter((p) => p.check === 'pack-imports');
  const importers = new Set(
    imports.map((p) => p.message.split(' imports ')[0]),
  );
  console.log(
    basename(t),
    'pack-imports:',
    imports.length,
    'importers:',
    importers.size,
    'js:',
    [...importers].filter((f) => f.endsWith('.js')).length,
    'd.ts:',
    [...importers].filter((f) => f.endsWith('.d.ts')).length,
    'modules:',
    new Set(imports.map((p) => p.message.split('holds no ')[1])).size,
    '| other:',
    problems
      .filter((p) => p.check !== 'pack-imports')
      .map((p) => p.check + ':' + p.message)
      .slice(0, 6)
      .join('; '),
  );
  if (imports[0]) console.log('  ', imports[0].message);
}
