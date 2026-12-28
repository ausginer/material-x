/**
 * `repo:RD-265` property 1, over the source: no custom property is registered
 * as a `<length>` or a `<length-percentage>`. Firefox applies a CSS `zoom`
 * twice to such a value (#1201), so a registered property that moves a length
 * holds a number, and the sheet computes the length from it.
 *
 * The syntax of each registration has to be a string literal in it, because
 * this row can read no other.
 */
import { glob, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const SOURCE = resolve(import.meta.dirname, '../src');

/**
 * Each use of `registerProperty`, called or not, and each `@property` rule,
 * with its syntax when that is a whole string literal. A comment names the
 * rule without a property.
 */
const REGISTRATION =
  /(?:\bregisterProperty\b|@property\s+(?=--|\$\{))(?:[^{}();]*\(?\s*\{[^{}]*?\bsyntax\s*:\s*(?<quote>['"`])(?<syntax>[^'"`$]*)\k<quote>\s*[,;}])?/gu;
/** `<length>` and `<length-percentage>`, alone, in a list or in a choice. */
const LENGTH = /<length(?:-percentage)?\b/u;

/** The syntax of each registration in `text`, `null` for an unreadable one. */
function syntaxesIn(text: string): ReadonlyArray<string | null> {
  return [...text.matchAll(REGISTRATION)].map(
    ({ groups }) => groups!['syntax'] ?? null,
  );
}

describe('repo:RD-265 property 1: the registered syntaxes', () => {
  it('should register no custom property as a length, nor by a syntax that this row cannot read', async () => {
    const registrations: string[] = [];

    for await (const file of glob('**/*.{ts,tsx,css,html}', { cwd: SOURCE })) {
      const text = await readFile(resolve(SOURCE, file), 'utf8');

      for (const syntax of syntaxesIn(text)) {
        registrations.push(`${file}: ${syntax ?? 'unreadable'}`);
      }
    }

    expect(registrations).toContain(
      'core/animations/press/press.runtime.ts: <number>',
    );
    expect(
      registrations.filter(
        (entry) => LENGTH.test(entry) || entry.endsWith(': unreadable'),
      ),
    ).toEqual([]);
  });

  it.each([
    [
      "CSS.registerProperty({ name: '--a', syntax: '<length>+' });",
      '<length>+',
    ],
    ["@property --a { syntax: '<length>'; inherits: true; }", '<length>'],
    ["@property --a { inherits: true; syntax: '<number>' }", '<number>'],
    ["CSS.registerProperty({ name: '--a', syntax: LENGTH });", null],
    ["CSS.registerProperty({ name: '--a', syntax });", null],
    ["CSS.registerProperty({ name: '--a', syntax: '<len' + 'gth>' });", null],
    [`CSS.registerProperty({ syntax: \`<\${type}>\` });`, null],
    ['CSS.registerProperty(definition);', null],
    ['CSS.registerProperty({ ...definition });', null],
    ['definitions.forEach(CSS.registerProperty);', null],
    [`@property --a { syntax: \${SYNTAX}; inherits: true; }`, null],
    [`@property \${name} { syntax: \${SYNTAX}; }`, null],
  ])('should read the syntax of %s as %s', (source, syntax) => {
    expect(syntaxesIn(source)).toEqual([syntax]);
  });
});
