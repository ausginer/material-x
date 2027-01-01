/**
 * Reads tarballs with no code of release-check.ts: every quoted relative path
 * after `from`, `import`, `import(`, `require(`, `new URL(` or `reference path=`
 * in each packed module, comments included, and whether the pack holds its file.
 *
 * node packed-imports.mjs <tarball>...
 */
import { execFileSync } from 'node:child_process';
import { posix } from 'node:path';

const FORMS = {
  from: /\bfrom\s*(["'])(\.\.?(?:\/[^"'\n]*)?)\1/gu,
  bare: /\bimport\s*(["'])(\.\.?(?:\/[^"'\n]*)?)\1/gu,
  call: /\bimport\s*\(\s*(["'`])(\.\.?(?:\/[^"'`\n]*)?)\1/gu,
  require: /\brequire\s*\(\s*(["'`])(\.\.?(?:\/[^"'`\n]*)?)\1/gu,
  url: /\bnew URL\(\s*(["'`])(\.\.?(?:\/[^"'`\n]*)?)\1/gu,
  reference: /reference\s+path=(["'])([^"']*)\1/gu,
  module: /\bdeclare module\s*(["'])(\.\.?(?:\/[^"'\n]*)?)\1/gu,
};
let failed = false;
for (const tarball of process.argv.slice(2)) {
  const files = execFileSync('tar', ['-tzf', tarball], { encoding: 'utf8' })
    .split('\n')
    .filter((l) => l && !l.endsWith('/'))
    .map((l) => l.replace(/^package\//u, ''));
  const held = new Set(files);
  const forms = {};
  const missing = [];
  const importers = new Set();
  const modules = files.filter((f) =>
    /\.(?:[cm]?js|d\.[cm]?ts|[cm]?ts|tsx|jsx)$/u.test(f),
  );
  for (const file of modules) {
    const code = execFileSync('tar', ['-xzOf', tarball, 'package/' + file], {
      encoding: 'utf8',
      maxBuffer: 1 << 28,
    });
    for (const [form, re] of Object.entries(FORMS))
      for (const [, , spec] of code.matchAll(re)) {
        forms[form] = (forms[form] ?? 0) + 1;
        let target = posix.join(posix.dirname(file), spec);
        if (/\.d\.[cm]?ts$/u.test(file))
          target = target.replace(/\.([cm]?)js$/u, '.d.$1ts');
        if (!held.has(target)) {
          missing.push([form, file, spec, target]);
          importers.add(file);
        }
      }
  }
  failed ||= missing.length > 0;
  const kinds = {};
  for (const f of files) {
    const k = /(\.d)?\.[^./]+(\.map)?$/u.exec(f)?.[0] ?? f;
    kinds[k] = (kinds[k] ?? 0) + 1;
  }
  console.log(
    JSON.stringify({
      tarball: posix.basename(tarball),
      files: files.length,
      kinds,
      modules: modules.length,
      forms,
      missing: missing.length,
      importers: importers.size,
      importersJs: [...importers].filter((f) => f.endsWith('.js')).length,
      missingModules: new Set(missing.map((m) => m[3])).size,
      sample: missing.slice(0, 4),
    }),
  );
}
process.exitCode = failed ? 1 : 0;
