// #677's feature proof: for each source file that the unit changes, the class
// JSDoc that holds `@tag`, at the base and at the head. It checks that the
// head's `@summary` is the base's first summary paragraph, that the head's
// text before the first tag is the base's other summary paragraphs and its
// `@description` text, in that order, and that every other tag is unchanged.
// Paragraphs are compared with their whitespace collapsed.
// node jsdoc-moved.ts <base> <head>, in the repository.
import { execFileSync } from 'node:child_process';

const [BASE, HEAD] = process.argv.slice(2) as [string, string];
const git = (...args: string[]) =>
  execFileSync('git', args, { encoding: 'utf8' });
const files = git(
  'diff',
  '--name-only',
  BASE,
  HEAD,
  '--',
  'packages/material-x/src',
)
  .trim()
  .split('\n')
  .filter((f) => f.endsWith('.ts'));

type Doc = { pre: string[]; tags: Array<[string, string[]]> };

function paragraphs(lines: string[]): string[] {
  return lines
    .join('\n')
    .split(/\n\s*\n/u)
    .map((p) => p.replace(/\s+/gu, ' ').trim())
    .filter(Boolean);
}

function parse(source: string): Doc {
  const block = [...source.matchAll(/\/\*\*([\s\S]*?)\*\//gu)].find((m) =>
    /@tag\s/u.test(m[1]!),
  );
  if (!block) throw new Error('no @tag block');
  const lines = block[1]!.split('\n').map((l) => l.replace(/^\s*\* ?/u, ''));
  const doc: Doc = { pre: [], tags: [] };
  let current: string[] = doc.pre;
  let inFence = false;
  for (const line of lines) {
    if (/^\s*```/u.test(line)) inFence = !inFence;
    const tag = !inFence && /^@(\w+)\s?(.*)$/u.exec(line);
    if (tag) {
      current = [tag[2]!];
      doc.tags.push([tag[1]!, current]);
    } else {
      current.push(line);
    }
  }
  return doc;
}

let bad = 0;
for (const file of files) {
  const base = parse(git('show', `${BASE}:${file}`));
  const head = parse(git('show', `${HEAD}:${file}`));
  const text = (d: Doc, t: string) =>
    d.tags.filter(([n]) => n === t).flatMap(([, l]) => paragraphs(l));
  const baseSummary = text(base, 'summary');
  const expectedPre = [
    ...paragraphs(base.pre),
    ...baseSummary.slice(1),
    ...text(base, 'description'),
  ];
  const others = (d: Doc) =>
    d.tags
      .filter(([n]) => !['summary', 'description'].includes(n))
      .map(([n, l]) => `@${n} ${paragraphs(l).join(' ¶ ')}`);
  const problems: string[] = [];
  if (
    JSON.stringify(text(head, 'summary')) !==
    JSON.stringify(baseSummary.slice(0, 1))
  )
    problems.push('summary differs');
  if (JSON.stringify(paragraphs(head.pre)) !== JSON.stringify(expectedPre))
    problems.push('description differs');
  if (text(head, 'description').length) problems.push('@description remains');
  if (JSON.stringify(others(head)) !== JSON.stringify(others(base)))
    problems.push('other tags differ');
  const tag = head.tags.find(([n]) => n === 'tag')?.[1][0];
  console.log(
    `${problems.length ? 'DIFF' : 'same'}  ${tag?.padEnd(32)} summary ${baseSummary.length}→${text(head, 'summary').length} ¶, description ${expectedPre.length} ¶${problems.length ? '  ' + problems.join('; ') : ''}`,
  );
  if (problems.length) {
    bad++;
    console.log('  expected pre:', JSON.stringify(expectedPre));
    console.log('  head pre:    ', JSON.stringify(paragraphs(head.pre)));
    console.log('  head summary:', JSON.stringify(text(head, 'summary')));
  }
}
console.log(`${files.length} files, ${bad} differ`);
