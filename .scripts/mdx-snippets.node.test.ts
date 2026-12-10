import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import type { FormatConfig } from 'oxfmt';
import { beforeAll, describe, expect, it } from 'vitest';
import { checkMdxSnippets, readFormatConfig } from './mdx-snippets.ts';

const root = fileURLToPath(new URL('../', import.meta.url));

let config: FormatConfig;

beforeAll(async () => {
  config = await readFormatConfig(root);
});

describe('checkMdxSnippets', () => {
  it('should refuse a snippet whose blank line a CSS comment and rule follow', async () => {
    const path = fileURLToPath(
      new URL('fixtures/mdx-snippets/blank-line.mdx', import.meta.url),
    );

    expect(
      await checkMdxSnippets(path, await readFile(path, 'utf8'), config),
    ).toEqual(['cssSnippet']);
  });

  it('should refuse a snippet that the formatter has already joined to the next export', async () => {
    const source =
      'export const morphSnippet = `.a {\n  color: red;\n}\n\n.b { color: blue; }`; export const overrideSnippet = `:root { --x: 0; }`;\n';

    expect(await checkMdxSnippets('page.mdx', source, config)).toEqual([
      'morphSnippet',
      'overrideSnippet',
    ]);
  });

  it('should read a snippet past an escaped backtick', async () => {
    const source =
      'export const scriptSnippet = `el.textContent = \\`results\\`;\n\nel.hidden = false;`;\nexport const nextExport = 0;\n';

    expect(await checkMdxSnippets('page.mdx', source, config)).toEqual([
      'scriptSnippet',
    ]);
  });

  it('should pass multi-line snippets without a blank line', async () => {
    const source =
      'export const morphSnippet = `.a {\n  color: red;\n}\n.b {\n  color: blue;\n}`;\nexport const scriptSnippet = `el.textContent = \\`results\\`;`;\n\n# Page\n';

    expect(await checkMdxSnippets('page.mdx', source, config)).toEqual([]);
  });
});
