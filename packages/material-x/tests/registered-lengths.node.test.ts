/**
 * `repo:RD-265` property 1, over the source: no custom property is registered
 * as a `<length>` or a `<length-percentage>`. Firefox applies a CSS `zoom`
 * twice to such a value (#1201), so a registered property that moves a length
 * holds a number, and the sheet computes the length from it.
 */
import { glob, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const SOURCE = resolve(import.meta.dirname, '../src');

/** The syntax of a `CSS.registerProperty()` call or an `@property` rule. */
const SYNTAX = /\bsyntax\s*:\s*(['"`])(.*?)\1/gu;
/** `<length>` and `<length-percentage>`, alone, in a list or in a choice. */
const LENGTH = /<length(?:-percentage)?\b/u;

describe('repo:RD-265 property 1: the registered syntaxes', () => {
  it('should register no custom property as a length', async () => {
    const registrations: string[] = [];

    for await (const file of glob('**/*.{ts,tsx,css,html}', { cwd: SOURCE })) {
      const text = await readFile(resolve(SOURCE, file), 'utf8');

      for (const [, , syntax] of text.matchAll(SYNTAX)) {
        registrations.push(`${file}: ${syntax}`);
      }
    }

    expect(registrations).toContain(
      'core/animations/press/press.runtime.ts: <number>',
    );
    expect(registrations.filter((entry) => LENGTH.test(entry))).toEqual([]);
  });
});
