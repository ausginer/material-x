/**
 * node consumer.mjs <worktree> <tarballs dir> <empty dir>: installs material-x's and the plugin's tarballs, with core,
 * drag and box-quad beside them, then imports the plugin in Node and bundles each of material-x's exports.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const [, , root, tars, dir] = process.argv;
mkdirSync(dir, { recursive: true });
const tar = (n) =>
  'file:' +
  join(
    tars,
    readdirSync(tars).find((f) => f.startsWith('ydinjs-' + n + '-')),
  );
const versions = JSON.parse(
  readFileSync(join(root, 'node_modules/rolldown/package.json')),
).version;
const vite = JSON.parse(
  readFileSync(join(root, 'node_modules/vite/package.json')),
).version;
const own = {
  '@ydinjs/core': tar('core'),
  '@ydinjs/drag': tar('drag'),
  '@ydinjs/box-quad': tar('box-quad'),
};
writeFileSync(
  join(dir, 'package.json'),
  JSON.stringify({
    name: 'c',
    private: true,
    type: 'module',
    dependencies: {
      ...own,
      '@ydinjs/material-x': tar('material-x'),
      '@ydinjs/vite-custom-element-assets': tar('vite-custom-element-assets'),
      rolldown: versions,
      vite,
    },
    overrides: own,
  }),
);
try {
  execFileSync(
    'npm',
    [
      'install',
      '--ignore-scripts',
      '--no-audit',
      '--no-fund',
      '--legacy-peer-deps',
    ],
    { cwd: dir, encoding: 'utf8', stdio: 'pipe' },
  );
} catch (e) {
  console.log('install failed', e.stdout, e.stderr);
  process.exit(2);
}
for (const s of [
  '',
  '/css/format.js',
  '/css/styles-import.js',
  '/css/transform.js',
])
  try {
    console.log(
      'node import plugin' + s,
      execFileSync(
        'node',
        [
          '--input-type=module',
          '-e',
          "console.log(Object.keys(await import('@ydinjs/vite-custom-element-assets" +
            s +
            "')).join())",
        ],
        { cwd: dir, encoding: 'utf8', stdio: 'pipe' },
      ).trim(),
    );
  } catch (e) {
    console.log(
      'node import plugin' + s + ' FAILS',
      /(?:Error|ERR)[^\n]*/u.exec(e.stderr)?.[0],
    );
  }
const { rolldown } = await import(
  pathToFileURL(createRequire(join(dir, 'package.json')).resolve('rolldown'))
    .href
);
const { exports } = JSON.parse(
  readFileSync(join(dir, 'node_modules/@ydinjs/material-x/package.json')),
);
let ok = 0;
const bad = [];
for (const key of Object.keys(exports).filter((k) => k.endsWith('.js'))) {
  writeFileSync(
    join(dir, 'entry.js'),
    'export * from ' +
      JSON.stringify('@ydinjs/material-x' + key.slice(1)) +
      ';',
  );
  const logs = [];
  try {
    const b = await rolldown({
      input: join(dir, 'entry.js'),
      cwd: dir,
      platform: 'neutral',
      onLog: (_, l) => logs.push(l.code),
      plugins: [
        {
          name: 'css',
          load: (id) =>
            id.endsWith('.css')
              ? { code: 'export default 0', moduleType: 'js' }
              : null,
        },
      ],
    });
    await b.generate({ format: 'es' });
    await b.close();
    if (logs.includes('UNRESOLVED_IMPORT')) bad.push([key, 'unresolved']);
    else ok++;
  } catch (e) {
    bad.push([key, String(e.message).split('\n').slice(0, 3).join(' ')]);
  }
}
console.log(
  'material-x entries bundled:',
  ok,
  'failed:',
  bad.length,
  JSON.stringify(bad.slice(0, 3)),
);
