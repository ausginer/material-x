// #683's feature proof: for each case, an MDX source as an author writes it.
// It formats the source with the repository's options until the formatter
// leaves it alone, which is the file that `just fmt` commits. It reports
// whether that file's exported template literals differ from the source's,
// whether Storybook's MDX loader compiles it, and what `checkMdxSnippets` says
// of the source and of the committed file.
// node .plan/mdx-format-1/probes/cases.ts, in the repository.
// The reviewer's probe of #683's recheck (.plan/reviews/mdx-format-1/probes/cases.ts at 8f791fb99), copied for
// reviewer-2's remedy with five more cases of an ESM block that holds JSX.
import { readFile } from 'node:fs/promises';
import loader from '@storybook/addon-docs/mdx-loader';
import { format } from 'oxfmt';
import {
  checkMdxSnippets,
  readFormatConfig,
} from '../../../.scripts/mdx-snippets.ts';

const config = await readFormatConfig(process.cwd());
const card = await readFile(
  'packages/material-x/src/card/interactive-card.mdx',
  'utf8',
);
const [cardHead, cardTail] = card.split('export const inertSnippet');

const page = '\n<Meta of={Stories} />\n\n# Page\n\nText.\n';
const css = 'a {\n  color: red;\n}\n\n/* A comment. */\nb {\n  color: blue;\n}';
const cases: Record<string, string> = {
  'fixture: blank line, comment and rule, next export': `export const cssSnippet = \`${css}\`;\nexport const nextExport = 0;\n${page}`,
  'the same, with no semicolon': `export const cssSnippet = \`${css}\`\nexport const nextExport = 0;\n${page}`,
  'the same, with no semicolon, the last export': `export const cssSnippet = \`${css}\`\n${page}`,
  'the same, the last export, then a blank line': `export const cssSnippet = \`${css}\`;\n${page}`,
  'universal selector after the blank line': `export const cssSnippet = \`a {\n  color: red;\n}\n\n* {\n  margin: 0;\n}\`;\n${page}`,
  'shell comment line after the blank line': `export const shSnippet = \`npm i x\n\n# then\nnpx y\`;\n${page}`,
  'tagged literal String.raw': `export const cssSnippet = String.raw\`${css}\`;\nexport const nextExport = 0;\n${page}`,
  'literal on the line after =': `export const cssSnippet =\n  \`${css}\`;\nexport const nextExport = 0;\n${page}`,
  'substitution holding a template literal': `export const jsSnippet = \`el.title = \${\`x\`};\n\n/* A comment. */\nel.hidden = false;\`;\nexport const nextExport = 0;\n${page}`,
  'HTML after the blank line, next export': `export const htmlSnippet = \`<p>One</p>\n\n<p>Two</p>\`;\nexport const nextExport = 0;\n${page}`,
  'recheck: a snippet in an arrow function': `export const make = (x) => \`${css}\`;\nexport const nextExport = 0;\n${page}`,
  'recheck: a snippet in an object': `export const snippets = { css: \`${css}\` };\nexport const nextExport = 0;\n${page}`,
  'recheck: a snippet after a fenced code block that holds an export': `# Page\n\n\`\`\`js\nexport const a = 1;\n\`\`\`\n\nexport const cssSnippet = \`${css}\`;\nexport const nextExport = 0;\n${page}`,
  'recheck: an export whose value is JSX, and a healthy snippet': `export const icon = <span>add</span>;\nexport const cssSnippet = \`a {\n  color: red;\n}\`;\n${page}`,
  'remedy: an export whose value is JSX, and a damaged snippet': `export const icon = <span>add</span>;\nexport const cssSnippet = \`${css}\`;\nexport const nextExport = 0;\n${page}`,
  'remedy: a JSX attribute that holds a healthy snippet': `export const card = <pre title={\`a {\n  color: red;\n}\`}>x</pre>;\nexport const nextExport = 0;\n${page}`,
  'remedy: a JSX attribute that holds a damaged snippet': `export const card = <pre title={\`${css}\`}>x</pre>;\nexport const nextExport = 0;\n${page}`,
  'remedy: a JSX fragment over two lines, and a healthy snippet': `export const both = (\n  <>\n    <span>a</span>\n    <span>b</span>\n  </>\n);\nexport const cssSnippet = \`a {\n  color: red;\n}\`;\n${page}`,
  'remedy: JSX that does not close': `export const icon = <span>add;\nexport const cssSnippet = \`a {\n  color: red;\n}\`;\n${page}`,
  'interactive-card.mdx as it is': card,
  'interactive-card.mdx without inertSnippet and layoutSnippet': `${cardHead!.trimEnd()}\n${cardTail!.slice(cardTail!.indexOf('\n<Meta'))}`,
};

/** The offset after the template literal that opens at `start`. */
function literalEnd(source: string, start: number): number {
  let index = start + 1;
  while (index < source.length && source[index] !== '`') {
    if (source[index] === '\\') {
      index += 2;
    } else if (source.startsWith('${', index)) {
      let depth = 1;
      index += 2;
      while (index < source.length && depth > 0) {
        if (source[index] === '`') {
          index = literalEnd(source, index);
          continue;
        }
        if (source[index] === '{') depth += 1;
        if (source[index] === '}') depth -= 1;
        index += 1;
      }
    } else {
      index += 1;
    }
  }
  return index + 1;
}

/** The text of each exported template literal of a source, by name. */
function literals(source: string): Map<string, string> {
  const found = new Map<string, string>();
  for (const match of source.matchAll(
    /export const (\w+) =\s*(?:String\.raw)?`/gu,
  )) {
    const start = match.index + match[0].length - 1;
    found.set(match[1]!, source.slice(start, literalEnd(source, start)));
  }
  return found;
}

/** A refusal as `name@line`, `null` naming a block that does not parse. */
function shown(refusal: unknown): string {
  return typeof refusal === 'string'
    ? refusal
    : `${(refusal as { name: string | null }).name}@${(refusal as { line: number }).line}`;
}

/** Whether Storybook's MDX loader compiles a source. */
function compiles(source: string): Promise<string> {
  return new Promise((resolve) => {
    (loader as Function).call(
      {
        async: () => (error: Error | null) =>
          resolve(error ? `no: ${error.message.split('\n')[0]}` : 'yes'),
        getOptions: () => ({}),
        resourcePath: '/probe/page.mdx',
      },
      source,
    );
  });
}

for (const [label, source] of Object.entries(cases)) {
  let committed = source;
  let passes = 0;
  for (;;) {
    const { code, errors } = await format('page.mdx', committed, config);
    if (errors.length > 0) throw new Error(`${label}: ${errors[0]!.message}`);
    if (code === committed || passes === 5) break;
    committed = code;
    passes += 1;
  }
  const before = literals(source);
  const after = literals(committed);
  const changed = [...before].filter(
    ([name, text]) => after.get(name) !== text,
  );
  console.log(`## ${label}`);
  console.log(
    `formatter passes until stable: ${passes}; literals changed: ${changed.map(([name]) => name).join(', ') || 'none'}`,
  );
  for (const [name] of changed) {
    console.log(
      `  ${name} committed: ${JSON.stringify(after.get(name) ?? '(not found)')}`,
    );
  }
  console.log(`committed file compiles: ${await compiles(committed)}`);
  console.log(
    `check on the source: [${(await checkMdxSnippets('page.mdx', source, config)).map(shown).join(', ')}]; on the committed file: [${(await checkMdxSnippets('page.mdx', committed, config)).map(shown).join(', ')}]`,
  );
}
