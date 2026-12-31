/**
 * Each custom property of the theme that a style of the site reads has a value
 * in the built theme (#847). The theme's properties are those whose names start
 * with `--md-sys-`, and the styles are the style sheets and the pages of
 * `src`. A page whose `var()` composes the name at build time, such as a
 * token table's color sample, names no property here.
 */
import { glob, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DIST } from './support/site.ts';

const SOURCES = resolve(import.meta.dirname, '../src');

/** Each `--md-sys-` property that `pattern` captures in `text`. */
function collect(text: string, pattern: RegExp): Set<string> {
  return new Set(Array.from(text.matchAll(pattern), ([, name]) => name!));
}

async function readStyles(): Promise<Map<string, Set<string>>> {
  const readers = new Map<string, Set<string>>();

  for await (const path of glob('**/*.{css,astro}', { cwd: SOURCES })) {
    const text = await readFile(join(SOURCES, path), 'utf8');

    for (const name of collect(text, /var\(\s*(--md-sys-[\w-]+)/gu)) {
      readers.set(name, (readers.get(name) ?? new Set()).add(path));
    }
  }

  return readers;
}

describe('#847: the theme sets every property that the styles read', () => {
  it('should set each --md-sys- property that a style sheet or a page reads', async () => {
    const [readers, theme] = await Promise.all([
      readStyles(),
      readFile(join(DIST, 'theme.css'), 'utf8'),
    ]);
    const set = collect(theme, /(--md-sys-[\w-]+)\s*:/gu);
    const missing = Object.fromEntries(
      Array.from(readers)
        .filter(([name]) => !set.has(name))
        .map(([name, paths]) => [name, Array.from(paths).sort()]),
    );

    expect(readers.size).toBeGreaterThan(0);
    expect(missing).toEqual({});
  });
});
