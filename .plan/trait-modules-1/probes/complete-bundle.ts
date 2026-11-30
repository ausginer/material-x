/**
 * Proof 5: why the `complete` row moves. Bundles every runtime entry from the
 * base's and the branch's built output as `size-limit-preset-rolldown` does,
 * minified and not, so the unminified bundles can be diffed.
 *
 * With the built output in `packages/material-x/.proof-rd79/before/` and
 * `after/`, copy this file there and run `node .proof-rd79/complete-bundle.ts`
 * from `packages/material-x`.
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { brotliCompressSync } from 'node:zlib';
import { rolldown } from 'rolldown';
import files from '../files.json' with { type: 'json' };

for (const side of ['before', 'after']) {
  const entry = new URL(`complete-${side}.js`, import.meta.url);
  await writeFile(
    entry,
    files.runtime.map((name) => `import "./${side}/${name}.js";\n`).join(''),
  );
  for (const minify of [false, true]) {
    const dir = new URL(
      `out-${side}-${minify ? 'min' : 'raw'}/`,
      import.meta.url,
    );
    const bundle = await rolldown({
      input: [entry.pathname],
      platform: 'neutral',
    });
    await bundle.write({ dir: dir.pathname, format: 'es', minify });
    await bundle.close();
    const [chunk] = (await readdir(dir)).filter((name) => name.endsWith('.js'));
    const code = await readFile(new URL(chunk!, dir));
    console.log(
      side,
      minify ? 'minified' : 'unminified',
      code.length,
      brotliCompressSync(code).length,
    );
  }
}
