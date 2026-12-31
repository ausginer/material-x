/** node minified-import.mjs <worktree> <dir>: how rolldown writes a dynamic import, with and without minify. */
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const { rolldown } = await import(
  pathToFileURL(
    createRequire(process.argv[2] + '/package.json').resolve('rolldown'),
  ).href
);
for (const minify of [false, true]) {
  const b = await rolldown({
    input: process.argv[3] + '/index.js',
    platform: 'neutral',
  });
  const { output } = await b.generate({ format: 'es', minify });
  console.log(minify, JSON.stringify(output[0].code));
  await b.close();
}
