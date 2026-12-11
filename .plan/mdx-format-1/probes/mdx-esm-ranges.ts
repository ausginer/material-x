// The architect's probe for the ruling on #683's ESM blocks, at 8ae9c6fe9.
// It reads each case with Storybook's own MDX compiler, through the public
// `@storybook/addon-docs/mdx-loader` with a remark plugin in
// `mdxCompileOptions.remarkPlugins`, the extension point that Storybook's
// `mdxPluginOptions` documents. For each case it prints whether the loader
// compiles it, each `mdxjsEsm` node's offsets, whether the source's text
// between them is the node's `value`, and each top-level statement of the
// node's `data.estree` with its offsets and whether the source's text between
// them is a statement. Then it times the loader over every `.mdx` file of the
// tree.
// node .plan/mdx-format-1/probes/mdx-esm-ranges.ts, in the repository.
import { glob, readFile } from 'node:fs/promises';
import loader from '@storybook/addon-docs/mdx-loader';

type Esm = {
  start: number;
  end: number;
  value: string;
  statements: Array<{ type: string; start: number; end: number }>;
};

async function read(
  source: string,
): Promise<{ esm: Esm[]; error: string | null }> {
  const esm: Esm[] = [];
  const capture = () => (tree: { children: any[] }) => {
    for (const node of tree.children) {
      if (node.type === 'mdxjsEsm') {
        esm.push({
          start: node.position.start.offset,
          end: node.position.end.offset,
          value: node.value,
          statements: node.data.estree.body.map((s: any) => ({
            type: s.type,
            start: s.start,
            end: s.end,
          })),
        });
      }
    }
  };
  const error = await new Promise<string | null>((resolve) => {
    loader.call(
      {
        async: () => (err: Error | null) =>
          resolve(err ? String(err.message).split('\n')[0]! : null),
        getOptions: () => ({
          mdxCompileOptions: { remarkPlugins: [capture] },
        }),
        resourcePath: 'case.mdx',
      },
      source,
    );
  });
  return { esm, error };
}

const page = '\n<Meta of={Stories} />\n\n# Page\n\nText.\n';
const snippet = 'export const cssSnippet = `a {\n  color: red;\n}`;\n';
const cases: Record<string, string> = {
  'reviewer-2: an export whose value is JSX': `export const icon = <span>add</span>;\n${snippet}${page}`,
  'JSX whose children span a blank line': `export const icon = (\n  <span>\n\n    add\n  </span>\n);\n${snippet}${page}`,
  'reviewer-3: a block comment that spans a blank line, as committed': `export const a = 1;\n/* One.\n\nTwo. \\*/\n\n${snippet}${page}`,
  'reviewer-4: a paragraph line after a hard break starts with "export "': `${snippet}${page}\nComponents that\\\nexport a slot are listed below.\n`,
  'a soft-wrapped paragraph line starts with "import "': `${snippet}${page}\nThe styles need an\nimport of the tokens first.\n`,
  'a fenced code block that holds an export, then a snippet': `${page}\n\`\`\`js\nexport const x = 1;\n\`\`\`\n\n${snippet}`,
  'an export in a block quote and in a list item': `${snippet}${page}\n> export const q = 1;\n\n- export const l = 1;\n`,
  '#678: a blank line in the literal, then a comment and a rule': `export const cssSnippet = \`a {\n  color: red;\n}\n\n/* A comment. */\nb {\n  color: blue;\n}\`;\nexport const next = 1;\n${page}`,
  "reviewer-1: as the formatter commits #678's case with no ;, then an export": `export const cssSnippet = \`a {\n  color: red;\n}\n\n/_ A comment. _/ b { color: blue; }\` export const next = 1;\n${page}`,
  'two statements in one block, the second a String.raw snippet': `export const a = 1;\nexport const raw = String.raw\`a\\b\`;\n${page}`,
};

for (const [name, source] of Object.entries(cases)) {
  const { esm, error } = await read(source);
  console.log(`# ${name}`);
  console.log(`  compiles: ${error === null ? 'yes' : `no: ${error}`}`);
  for (const node of esm) {
    console.log(
      `  mdxjsEsm ${node.start}-${node.end}, source slice equals value: ${source.slice(node.start, node.end) === node.value}`,
    );
    for (const s of node.statements) {
      const text = source.slice(s.start, s.end);
      console.log(
        `    ${s.type} ${s.start}-${s.end}: ${JSON.stringify(text.length > 60 ? `${text.slice(0, 57)}...` : text)}`,
      );
    }
  }
}

const files = await Array.fromAsync(
  glob('**/*.mdx', { exclude: ['**/node_modules/**', '.scripts/fixtures/**'] }),
);
const sources = await Promise.all(files.map((f) => readFile(f, 'utf8')));
for (let round = 1; round <= 3; round += 1) {
  const t0 = performance.now();
  let blocks = 0;
  let exact = 0;
  let refused = 0;
  for (const source of sources) {
    const { esm, error } = await read(source);
    if (error !== null) refused += 1;
    for (const node of esm) {
      blocks += 1;
      if (source.slice(node.start, node.end) === node.value) exact += 1;
    }
  }
  console.log(
    `# the tree, round ${round}: ${files.length} files, ${refused} refused, ${blocks} ESM blocks, ${exact} with exact offsets, ${(performance.now() - t0).toFixed(0)} ms`,
  );
}
