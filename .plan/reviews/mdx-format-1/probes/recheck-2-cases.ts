// #683's second recheck, at 503a3f96f: the cases probe of the remedy
// (.plan/mdx-format-1/probes/cases.ts), with the cases of this recheck. For
// each case, an MDX source as an author writes it, formatted with the
// repository's options until the formatter leaves it alone; whether that
// file's exported template literals differ from the source's; whether
// Storybook's MDX loader compiles it; and what `checkMdxSnippets` says of the
// source and of the committed file.
// node .plan/reviews/mdx-format-1/probes/recheck-2-cases.ts, in the repository.
import loader from '@storybook/addon-docs/mdx-loader';
import { format } from 'oxfmt';
import {
  checkMdxSnippets,
  readFormatConfig,
} from '../../../../.scripts/mdx-snippets.ts';

const config = await readFormatConfig(process.cwd());
const page = '\n<Meta of={Stories} />\n\n# Page\n\nText.\n';
const snippet = 'export const cssSnippet = `a {\n  color: red;\n}`;\n';
const cases: Record<string, string> = {
  'JSX whose children span a blank line': `export const icon = (\n  <span>\n\n    add\n  </span>\n);\n${snippet}${page}`,
  'a block comment that spans a blank line, between two exports': `export const a = 1;\n/* One.\n\n   Two. */\n${snippet}${page}`,
  'a paragraph whose second line starts with "export "': `${snippet}${page}\nComponents that\nexport a slot are listed below.\n`,
  'a paragraph whose second line starts with "import "': `${snippet}${page}\nThe styles need an\nimport of the tokens first.\n`,
  'a paragraph whose line starts with "export " in a file with no snippet': `import { Meta } from '@storybook/addon-docs/blocks';\n${page}\nComponents that\nexport a slot are listed below.\n`,
  'a block comment that spans a blank line, as the formatter commits it': `export const a = 1;\n/* One.\n\nTwo. \\*/\n\n${snippet}${page}`,
  'a block comment that spans a blank line, in a block with no template literal, the file formatted': `export const a = 1;\n/* One.\n\nTwo. */\n\n${snippet}${page}`,
  'a paragraph whose line after a hard break starts with "export "': `${snippet}${page}\nComponents that\\\nexport a slot are listed below.\n`,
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
  if (passes > 0) console.log(`  committed file: ${JSON.stringify(committed)}`);
  console.log(`committed file compiles: ${await compiles(committed)}`);
  console.log(
    `check on the source: [${(await checkMdxSnippets('page.mdx', source, config)).map(shown).join(', ')}]; on the committed file: [${(await checkMdxSnippets('page.mdx', committed, config)).map(shown).join(', ')}]`,
  );
}
