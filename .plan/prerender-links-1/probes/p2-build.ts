// P2-a, P2-b, P2-d and PL-7's last row, over two builds of the site: one with
// the snapshot (`astro build`) and one without (`MX_SNAPSHOT=off astro build`).
//
// - P2-a: over every sheet that the pages' roots adopt, the declarations of the
//   given text that Chromium's CSSOM doesn't have, by sheet.
// - P2-b: each serialized element's marker, by element and page, and the rules
//   of the site's own sheets that read a `:state()`.
// - P2-d: the bytes that the snapshot adds to each page, raw, gzip and brotli.
// - PL-7: each serialized page, without its roots, markers and `@property`
//   rules, is the page that the build wrote, byte for byte.
//
// From the repository root, material-x and the site built:
//
//   node .plan/prerender-links-1/probes/p2-build.ts <dist with> <dist without>
//
// It runs the snapshot's report mode over a copy of the second build, which
// writes no page.
import { cp, mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { brotliCompressSync, gzipSync } from 'node:zlib';
import { transform } from 'lightningcss';
import postcss, { type ChildNode, type Container } from 'postcss';
import { MARKER } from '../../../packages/site/src/snapshot/page.ts';
import { snapshot } from '../../../packages/site/src/snapshot/snapshot.ts';

const [withDir, withoutDir] = process.argv.slice(2) as [string, string];

const pages = (await readdir(withDir, { recursive: true }))
  .filter((entry) => entry.endsWith('.html'))
  .sort();

function sizes(text: string): readonly [number, number, number] {
  const bytes = Buffer.from(text);
  return [
    bytes.length,
    gzipSync(bytes, { level: 9 }).length,
    brotliCompressSync(bytes).length,
  ];
}

/** `html` without the snapshot's roots, markers and `@property` rules. */
function strip(html: string): string {
  let result = html
    .replaceAll(new RegExp(` ${MARKER}="[^"]*"`, 'gu'), '')
    .replaceAll(/<style>@property[^]*?<\/style>/gu, '');
  const open = '<template shadowrootmode';

  for (
    let start = result.indexOf(open);
    start >= 0;
    start = result.indexOf(open)
  ) {
    // Templates nest: find the matching end tag.
    let depth = 0;
    let index = start;

    for (;;) {
      const nextOpen = result.indexOf('<template', index + 1);
      const nextClose = result.indexOf('</template>', index + 1);

      if (nextOpen >= 0 && nextOpen < nextClose) {
        depth += 1;
        index = nextOpen;
      } else if (depth > 0) {
        depth -= 1;
        index = nextClose;
      } else {
        result = result.slice(0, start) + result.slice(nextClose + 11);
        break;
      }
    }
  }

  return result;
}

console.log('## P2-d: the weight, bytes raw, gzip and brotli');
console.log('page | without | with | added');
for (const page of pages) {
  const html = await readFile(join(withDir, page), 'utf8');
  const plain = await readFile(join(withoutDir, page), 'utf8');
  const [a, b] = [sizes(plain), sizes(html)];
  const roots = (html.match(/shadowrootmode/gu) ?? []).length;
  console.log(
    `${page} (${roots} roots) | ${a.join(' / ')} | ${b.join(' / ')} | ${b.map((size, i) => size - a[i]!).join(' / ')}`,
  );
}

console.log(
  '\n## PL-7: each page without the snapshot is the page that the build wrote',
);
for (const page of pages) {
  const html = await readFile(join(withDir, page), 'utf8');
  const plain = await readFile(join(withoutDir, page), 'utf8');
  console.log(`${page}: ${strip(html) === plain ? 'same bytes' : 'DIFFERS'}`);
}

console.log('\n## P2-b: markers, by element, over the pages');
const markers = new Map<string, Set<string>>();
for (const page of pages) {
  const html = await readFile(join(withDir, page), 'utf8');
  for (const [, tag, states] of html.matchAll(
    new RegExp(`<([a-z][a-z0-9-]*)[^>]* ${MARKER}="([^"]*)"`, 'gu'),
  )) {
    const set = markers.get(tag!) ?? new Set<string>();
    set.add(states!);
    markers.set(tag!, set);
  }
}
for (const [tag, set] of [...markers].sort()) {
  console.log(`${tag}: ${[...set].map((states) => `"${states}"`).join(', ')}`);
}

const copy = await mkdtemp(join(tmpdir(), 'p2-build-'));
await cp(withoutDir, copy, { recursive: true });
const reports = await snapshot(copy, '/material-x/', { isReport: true });
await rm(copy, { recursive: true });

console.log("\n## P2-b: rules of the site's own sheets that read a :state()");
for (const page of pages) {
  const html = await readFile(join(withoutDir, page), 'utf8');
  const links = [
    ...html.matchAll(/<link rel="stylesheet" href="\/material-x\/([^"]+)"/gu),
  ];
  const inline = [...html.matchAll(/<style[^>]*>([^<]*)<\/style>/gu)].map(
    (m) => m[1]!,
  );
  const texts = [
    ...inline,
    ...(await Promise.all(
      links.map(
        async ([, path]) =>
          await readFile(join(withoutDir, path!), 'utf8').catch(() => ''),
      ),
    )),
  ];
  const rules = texts.flatMap((text) =>
    [...text.matchAll(/[^{}]*:state\([^{}]*\{/gu)].map((m) => m[0].trim()),
  );
  console.log(`${page}: ${rules.length === 0 ? 'none' : rules.join(' | ')}`);
}

/**
 * Each declaration as `selector path | property`, with its value. Both texts
 * pass through lightningcss first, so that the selectors and the values that
 * Chromium serializes differently compare equal; lightningcss keeps a
 * declaration that it doesn't know.
 */
function declarations(text: string): Map<string, string[]> {
  const { code } = transform({
    code: Buffer.from(text),
    filename: 'sheet.css',
    minify: true,
    errorRecovery: true,
  });
  text = code.toString();
  const found = new Map<string, string[]>();
  const walk = (node: Container<ChildNode>, path: string) => {
    for (const child of node.nodes ?? []) {
      if (child.type === 'rule') {
        walk(child, `${path} ${child.selector.replaceAll(/\s+/gu, ' ')}`);
      } else if (child.type === 'atrule') {
        walk(child, `${path} @${child.name} ${child.params}`);
      } else if (child.type === 'decl') {
        const key = `${path.trim()} | ${child.prop}`;
        found.set(key, [...(found.get(key) ?? []), child.value]);
      }
    }
  };
  walk(postcss.parse(text), '');
  return found;
}

console.log(
  "\n## P2-a: declarations of the given text that Chromium's CSSOM lacks",
);
const seen = new Set<string>();
let sheetCount = 0;
for (const { serialization } of reports) {
  for (const { host, index, given, cssom } of serialization.sheets) {
    if (seen.has(given)) {
      continue;
    }
    seen.add(given);
    sheetCount += 1;

    const fromCssom = declarations(cssom);
    const cssomProps = [...fromCssom.keys()];
    const dropped = [...declarations(given)].flatMap(([key, values]) => {
      if (fromCssom.has(key)) {
        return [];
      }
      // A shorthand that the CSSOM writes as its longhands isn't dropped.
      const [path, property] = key.split(' | ') as [string, string];
      const isExpanded = cssomProps.some((other) =>
        other.startsWith(`${path} | ${property}-`),
      );
      return isExpanded ? [] : values.map((value) => `${key}: ${value}`);
    });

    if (dropped.length > 0) {
      console.log(`${host}, sheet ${index} (${given.length} chars):`);
      for (const line of dropped) {
        console.log(`  ${line}`);
      }
    }
  }
}
console.log(`${sheetCount} distinct sheets read`);
