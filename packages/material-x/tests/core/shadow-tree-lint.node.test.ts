import { glob, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { type Linter as LinterTypes, Linter } from 'eslint';
import tseslint from 'typescript-eslint';
import { describe, expect, it } from 'vitest';
import config from '../../eslint.config.ts';

/**
 * The lint that keeps material-x's sources from adding a node by hand, as
 * material-x's ESLint configuration states it, run alone over source text.
 */
const ROOT = resolve(import.meta.dirname, '../..');

const block = config.findLast(
  (entry) => entry.rules?.['no-restricted-syntax'] !== undefined,
)!;

const linter = new Linter({ cwd: ROOT });
const lintConfig: LinterTypes.Config[] = [
  { files: ['**/*.{ts,tsx}'], languageOptions: { parser: tseslint.parser } },
  block,
];

/**
 * The rule's messages and the parse errors for `code` as the module at `file`
 * of the package. A disable comment that names another rule makes a message of
 * that rule, which isn't counted.
 */
function lint(code: string, file: string): readonly string[] {
  return linter
    .verify(code, lintConfig, { filename: resolve(ROOT, file) })
    .filter(
      ({ ruleId }) => ruleId === null || ruleId === 'no-restricted-syntax',
    )
    .map(({ ruleId, line }) => `${ruleId}@${line}`);
}

const ADDING = `declare const node: Element;
declare const root: ShadowRoot;
document.createElement('div');
node.append('a');
node.appendChild(node);
node.prepend('a');
node.insertBefore(node, null);
node.insertAdjacentElement('afterend', node);
node.insertAdjacentHTML('afterend', '<i></i>');
node.insertAdjacentText('afterend', 'a');
node.replaceChildren();
node.replaceWith('a');
node.before('a');
node.after('a');
node.cloneNode(true);
document.importNode(node, true);
root.innerHTML = '<i></i>';
node.outerHTML = '<i></i>';
`;

describe('the shadow tree lint', () => {
  it('should refuse each adding call and assignment in a source module', () => {
    expect(lint(ADDING, 'src/button/fixture.ts')).toEqual(
      Array.from(
        { length: 16 },
        (_, index) => `no-restricted-syntax@${index + 3}`,
      ),
    );
  });

  it('should not refuse them in a story', () => {
    expect(lint(ADDING, 'src/button/button.stories.tsx')).toEqual([]);
  });

  it('should not refuse them in a token module under styles', () => {
    expect(lint(ADDING, 'src/button/styles/default/tokens.ts')).toEqual([]);
  });

  it("should pass over material-x's sources", async () => {
    const messages: string[] = [];
    for await (const file of glob('src/**/*.{ts,tsx}', { cwd: ROOT })) {
      const code = await readFile(resolve(ROOT, file), 'utf8');
      messages.push(...lint(code, file).map((message) => `${file} ${message}`));
    }

    expect(messages).toEqual([]);
  });
});
