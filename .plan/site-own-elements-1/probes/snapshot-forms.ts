/*
 * The architect's probe for #1265: what the build's snapshot (`repo:RD-143`)
 * does with the group of seeds as a custom element made with `@ydinjs/core`,
 * without a shadow root and with one. The markup is the picker's own, from the
 * built page `components/`, and the root's styles are the whole of
 * `controls.styles.css`, so the root's size is an upper limit.
 *
 * Run from the repository's root, after a build of the site:
 *   node .plan/site-own-elements-1/probes/snapshot-forms.ts
 */
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { brotliCompressSync, gzipSync } from 'node:zlib';
import { serializePages } from '../../../packages/site/src/snapshot/snapshot.ts';

const ROOT = join(import.meta.dirname, '../../..');
const built = await readFile(
  join(ROOT, 'packages/site/dist/components/index.html'),
  'utf8',
);
const start = built.indexOf('<div class="seeds"');
// The icons aren't defined here, so that the size is the group's alone.
const seeds = built
  .slice(start, built.indexOf('</div>', start) + '</div>'.length)
  .replaceAll('mx-icon', 'span');
const css = await readFile(
  join(ROOT, 'packages/site/src/picker/controls.styles.css'),
  'utf8',
);
const dir = await mkdtemp(join(tmpdir(), 'snapshot-forms-'));
const page = (tag: string, content: string) =>
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>probe</title></head><body><${tag}>${content}</${tag}><script type="module" src="/probe.js"></script></body></html>`;
const pages = {
  'light.html': page('x-light', seeds),
  'shadow.html': page('x-shadow', ''),
};

await cp(join(ROOT, 'packages/core/element.js'), join(dir, 'element.js'));
await cp(join(ROOT, 'packages/core/controllers'), join(dir, 'controllers'), {
  recursive: true,
});
await cp(join(ROOT, 'packages/core/utils'), join(dir, 'utils'), {
  recursive: true,
});
await writeFile(
  join(dir, 'probe.js'),
  `import { ControlledElement } from '/element.js';
import { useShadowDOM } from '/controllers/useShadowDOM.js';
const template = document.createElement('template');
template.innerHTML = ${JSON.stringify(seeds)};
const sheet = new CSSStyleSheet();
sheet.replaceSync(${JSON.stringify(css.replaceAll(/\/\*[\s\S]*?\*\//gu, '').replaceAll(/\s+/gu, ' '))});
customElements.define('x-light', class extends ControlledElement {});
customElements.define('x-shadow', class extends ControlledElement {
  constructor() { super(); useShadowDOM(this, [template], [sheet]); }
});`,
);

try {
  await Promise.all(
    Object.entries(pages).map(([name, html]) =>
      writeFile(join(dir, name), html),
    ),
  );

  const serialized = await serializePages(dir, '/');

  process.stdout.write(`the group's markup: ${seeds.length} characters\n`);

  for (const [name, html] of Object.entries(pages)) {
    const after = serialized.get(name)!;
    const sizes = [html, after].map((text) =>
      [
        text.length,
        gzipSync(text).length,
        brotliCompressSync(text).length,
      ].join(' / '),
    );

    process.stdout.write(
      `${name}: as written ${sizes[0]}, serialized ${sizes[1]} (characters / gzip / brotli); roots: ${after.split('shadowrootmode').length - 1}\n`,
    );
  }

  process.stdout.write(
    `light.html without what the snapshot adds to the head is the page as written: ${
      serialized
        .get('light.html')!
        .replace(
          /<style>:not\(:defined\)[\s\S]*?<\/style>(?=<\/head>)/u,
          '',
        ) === pages['light.html']
    }\n`,
  );
} finally {
  await rm(dir, { recursive: true });
}
