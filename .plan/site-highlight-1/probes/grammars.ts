/**
 * Which language each example needs, and what Shiki's grammar makes of it.
 * Run from the repository's root: node .plan/site-highlight-1/probes/grammars.ts
 * It prints, for each snippet and candidate language, the distinct scopes with
 * a sample of their text, and the share of the characters outside whitespace
 * that have no scope but the grammar's root.
 */
import { codeToTokensBase } from 'shiki';
import * as cards from '../../../packages/site/src/code/snippets.ts';

const CANDIDATES: Readonly<Record<string, readonly string[]>> = {
  HTML: ['html'],
  React: ['tsx', 'jsx'],
  Vue: ['vue'],
  npm: ['shellscript'],
  pnpm: ['shellscript'],
  yarn: ['shellscript'],
  JavaScript: ['js'],
  CSS: ['css'],
  Angular: ['ts', 'angular-ts'],
};

for (const [list, snippets] of Object.entries(cards)) {
  if (!Array.isArray(snippets)) continue;
  for (const snippet of snippets as cards.Snippet[]) {
    const text = cards.snippetText(snippet);
    for (const lang of CANDIDATES[snippet.label] ?? []) {
      const lines = await codeToTokensBase(text, {
        lang: lang as 'html',
        theme: 'github-light',
        includeExplanation: 'scopeName',
      });
      const seen = new Map<string, string>();
      let bare = 0;
      let all = 0;
      for (const token of lines.flat()) {
        for (const { content, scopes } of token.explanation ?? []) {
          const count = content.replaceAll(/\s/gu, '').length;
          all += count;
          if (scopes.length === 1) bare += count;
          const scope = scopes.at(-1)!.scopeName;
          if (!seen.has(scope) && content.trim())
            seen.set(scope, content.trim());
        }
      }
      console.log(
        `\n## ${list} / ${snippet.label} as ${lang}: ${bare} of ${all} characters without a scope`,
      );
      for (const [scope, sample] of seen)
        console.log(`  ${scope}: ${sample.slice(0, 50)}`);
    }
  }
}
