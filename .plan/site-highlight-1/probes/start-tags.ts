/**
 * Whether the playground's script can color a start tag by its parts alone, as
 * the build's grammar does: the element's name, an attribute's name, and a
 * value with its quotes. It compares the scope of each character of each start
 * tag of the built playgrounds. Needs the site's build. Run from the
 * repository's root: node .plan/site-highlight-1/probes/start-tags.ts
 */
import { readdir, readFile } from 'node:fs/promises';
import { codeToTokensBase } from 'shiki';

const decode = (text: string) =>
  text
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&#34;', '"')
    .replaceAll('&amp;', '&');
const kindOf = (scope: string) =>
  /^entity\.name\.tag/u.test(scope)
    ? 'n'
    : /^entity\.other\.attribute-name/u.test(scope)
      ? 'a'
      : /^(?:string|punctuation\.definition\.string)/u.test(scope)
        ? 's'
        : '.';
const PART = /^<([\w-]+)|([^\s=>"]+)(?==|\s|\/?>)|"[^"]*"/gu;

let tags = 0;
const different: string[] = [];
for (const name of await readdir('packages/site/dist/components', {
  withFileTypes: true,
})) {
  if (!name.isDirectory()) continue;
  const html = await readFile(
    `packages/site/dist/components/${name.name}/index.html`,
    'utf8',
  );
  for (const [, inner] of html.matchAll(
    /<span class="playground-tag"[^>]*>([\s\S]*?)<\/span>/gu,
  )) {
    const text = decode(inner!);
    const [byGrammar, byParts] = [
      Array.from(text, () => '.'),
      Array.from(text, () => '.'),
    ];
    let at = 0;
    for (const line of await codeToTokensBase(text, {
      lang: 'html',
      theme: 'github-light',
      includeExplanation: 'scopeName',
    })) {
      for (const { content, scopes } of line.flatMap(
        ({ explanation }) => explanation ?? [],
      )) {
        for (const _ of content)
          byGrammar[at++] = kindOf(scopes.at(-1)!.scopeName);
      }
      at++;
    }
    for (const match of text.matchAll(PART)) {
      const [whole, tag, attribute] = match;
      const start = match.index + (tag ? 1 : 0);
      for (let i = start; i < match.index + whole.length; i++)
        byParts[i] = tag ? 'n' : attribute ? 'a' : 's';
    }
    tags++;
    const visible = (kinds: string[]) =>
      kinds.filter((_, i) => text[i]!.trim()).join('');
    if (visible(byGrammar) !== visible(byParts))
      different.push(
        `${name.name}: ${text}\n  ${visible(byGrammar)}\n  ${visible(byParts)}`,
      );
  }
}
console.log(`${tags} start tags, ${different.length} that differ`);
console.log(different.slice(0, 8).join('\n'));
