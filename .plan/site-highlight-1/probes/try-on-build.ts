/**
 * Highlights the examples of the built pages in a copy of the build, to read
 * the page weight, what Pagefind indexes, and how it looks. Not a model for the
 * site's code. Run from the repository's root, after the site's build:
 * node .plan/site-highlight-1/probes/try-on-build.ts <empty directory>
 */
import { execFileSync } from 'node:child_process';
import { cp, readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { codeToTokensBase } from 'shiki';

const out = resolve(process.argv[2]!);
await cp('packages/site/dist', out, { recursive: true });

const KINDS: ReadonlyArray<readonly [string, RegExp]> = [
  ['comment', /^(?:comment|punctuation\.definition\.comment)/u],
  [
    'string',
    /^(?:string|punctuation\.definition\.string|markup\.inline\.raw)/u,
  ],
  ['keyword', /^(?:keyword\.control|keyword\.other|storage)/u],
  [
    'name',
    /^(?:entity\.name|support\.class|markup\.heading|punctuation\.definition\.heading)/u,
  ],
  [
    'attribute',
    /^(?:entity\.other\.attribute-name|variable\.css|support\.type\.property-name|meta\.object-literal\.key)/u,
  ],
  ['constant', /^(?:constant|punctuation\.definition\.constant)/u],
];
const escape = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const decode = (text: string) =>
  text
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&#34;', '"')
    .replaceAll('&amp;', '&');

async function highlight(text: string, lang: string): Promise<string> {
  const lines = await codeToTokensBase(text, {
    lang: lang as 'html',
    theme: 'github-light',
    includeExplanation: 'scopeName',
  });
  return lines
    .map((line) => {
      const runs: [string | undefined, string][] = [];
      for (const { content, scopes } of line.flatMap(
        ({ explanation }) => explanation ?? [],
      )) {
        let kind: string | undefined;
        for (const { scopeName } of scopes.toReversed()) {
          kind = KINDS.find(([, pattern]) => pattern.test(scopeName))?.[0];
          if (
            kind ||
            /^(?:punctuation\.(?:section\.embedded|definition\.template)|meta\.embedded)/u.test(
              scopeName,
            )
          )
            break;
        }
        const last = runs.at(-1);
        if (last && (last[0] === kind || !content.trim())) last[1] += content;
        else runs.push([kind, content]);
      }
      return runs
        .map(([kind, content]) =>
          kind
            ? `<span class="code-${kind}">${escape(content)}</span>`
            : escape(content),
        )
        .join('');
    })
    .join('\n');
}

const langOf = (text: string) =>
  text.includes('@Component')
    ? 'angular-ts'
    : /^(?:npm|pnpm|yarn|git) /u.test(text)
      ? 'shellscript'
      : text.startsWith(':root')
        ? 'css'
        : /^import|^\/\//u.test(text)
          ? 'tsx'
          : text.includes('<template>')
            ? 'vue'
            : /^#|^>/u.test(text)
              ? 'markdown'
              : 'html';

const CSS = `<style>:root{--k:light-dark(#724a9b,#d3b4f9);--n:light-dark(#2460a8,#9dc7fe);--a:light-dark(#8e4e00,#f4b581);--s:light-dark(#24732c,#9bd69c);--c:light-dark(#9b3a4f,#fda9b5)}.code-keyword{color:var(--k)}.code-name{color:var(--n)}.code-attribute{color:var(--a)}.code-string{color:var(--s)}.code-constant{color:var(--c)}.code-comment{color:var(--md-sys-color-on-surface-variant)}</style>`;
const pages = (await readdir(out, { recursive: true })).filter(
  (name) => name.endsWith('.html') && !name.startsWith('pagefind'),
);
let time = 0;
const grown: [string, number, number, number][] = [];
for (const name of pages) {
  const html = await readFile(resolve(out, name), 'utf8');
  let count = 0;
  let next = '';
  let end = 0;
  for (const match of html.matchAll(
    /(<pre\b[^>]*><code[^>]*>)([\s\S]*?)(<\/code>)/gu,
  )) {
    const text = decode(match[2]!.replaceAll(/<\/?span[^>]*>/gu, ''));
    if (!text) continue;
    const start = performance.now();
    // The Vue example with two files.
    const cut = text.indexOf('\n\n<!-- Notifications.vue');
    const body =
      cut === -1
        ? await highlight(text, langOf(text))
        : `${await highlight(text.slice(0, cut), 'tsx')}\n\n${await highlight(text.slice(cut + 2), 'vue')}`;
    time += performance.now() - start;
    next += html.slice(end, match.index) + match[1] + body + match[3];
    end = match.index! + match[0].length;
    count++;
  }
  if (!count) continue;
  next = (next + html.slice(end)).replace('</head>', () => CSS + '</head>');
  await writeFile(resolve(out, name), next);
  grown.push([
    name,
    count,
    next.length - html.length,
    gzipSync(next).length - gzipSync(html).length,
  ]);
}
console.log(
  `${grown.length} pages with examples; highlighting took ${Math.round(time)} ms`,
);
grown.sort((a, b) => b[3] - a[3]);
for (const row of grown.slice(0, 5)) console.log(row.join('\t'));
console.log(
  'median gzip growth',
  grown[Math.floor(grown.length / 2)]![3],
  'bytes',
);

const markdown = (
  await readdir(resolve(out, 'spec'), { recursive: true })
).filter((name) => name.endsWith('.md'));
let raw = 0,
  plain = 0,
  colored = 0,
  most = [0, 0, ''] as [number, number, string];
const start = performance.now();
for (const name of markdown) {
  const text = await readFile(resolve(out, 'spec', name), 'utf8');
  const html = await highlight(text, 'markdown');
  const [a, b] = [gzipSync(text).length, gzipSync(html).length];
  raw += html.length;
  plain += a;
  colored += b;
  if (b > most[1]) most = [a, b, name];
}
console.log(
  `Markdown view: ${markdown.length} files, gzip ${plain} plain, ${colored} highlighted, ${raw} bytes highlighted without gzip, in ${Math.round(performance.now() - start)} ms; largest ${most.join(' ')}`,
);
execFileSync('aube', ['exec', 'pagefind', '--site', out], {
  cwd: 'packages/site',
  stdio: 'inherit',
});
