import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  GenMapping,
  addMapping,
  setSourceContent,
  toEncodedMap,
} from '@jridgewell/gen-mapping';
import minifier from '@minify-html/node';
import { type SourceMapInput, RolldownMagicString } from 'rolldown';
// eslint-disable-next-line import-x/no-unresolved
import * as sorcery from 'sorcery';
import { asHost, createSourcePath } from './utils.ts';

export type HTMLCompilationResult = Readonly<{
  code: string;
  map: SourceMapInput;
}>;

const MINIFY_CONFIG = {
  minify_css: true,
  minify_js: true,
  keep_comments: false,
  allow_removing_spaces_between_attributes: true,
} as const;

/**
 * An include, `<!--#include "path"-->`, and the path that it captures, or any
 * other comment that starts with `<!--#`, with no path.
 */
const INCLUDE = /<!--#(?:include "([^"]+)"-->|[^>]*>?)/gu;

/**
 * `source` with each include replaced by the markup of the file at its path,
 * which is relative to `file`. That file's own includes are replaced first.
 *
 * It fails for a file that can't be read, for a file that includes itself,
 * directly or through others, and for a comment that starts with `<!--#` and
 * isn't an include, which the minifier would remove.
 *
 * @param read - Reads a file, which the host then watches.
 * @param parents - The files whose includes lead to `file`, outermost first.
 */
export async function includeHTML(
  source: string,
  file: string,
  read: (file: string) => Promise<string>,
  parents: readonly string[] = [],
): Promise<string> {
  const chain = [...parents, file];
  const texts = await Promise.all(
    source.matchAll(INCLUDE).map(async ([comment, path]) => {
      if (!path) {
        throw new Error(
          `${file}: ${comment} isn't an include, <!--#include "path"-->`,
        );
      }

      const target = asHost(resolve(dirname(file), path), file);

      if (chain.includes(target)) {
        throw new Error(`${file}: the include of "${path}" is a cycle`);
      }

      let markup: string;

      try {
        markup = await read(target);
      } catch (error) {
        throw new Error(`${file}: the include of "${path}" can't be read`, {
          cause: error,
        });
      }

      return await includeHTML(markup, target, read, chain);
    }),
  );

  return source.replace(INCLUDE, () => texts.shift()!);
}

function locAtEndOf(text: string): { line: number; column: number } {
  // sourcemap: line 1-based, column 0-based
  let line = 1;
  let lastLineStart = 0;

  for (let i = 0; i < text.length; i++) {
    if (text.charCodeAt(i) === 10) {
      // '\n'
      line += 1;
      lastLineStart = i + 1;
    }
  }

  return { line, column: text.length - lastLineStart };
}

export async function compileHTML(
  source: string,
  id: string,
): Promise<HTMLCompilationResult> {
  const url = pathToFileURL(id);

  const minified = JSON.stringify(
    minifier
      .minify(Buffer.from(source), MINIFY_CONFIG)
      .toString()
      .replace(/>\s+</gu, '><'),
  );

  const interPath = fileURLToPath(createSourcePath(url, '.min.html'));

  const map = new GenMapping({ file: interPath, sourceRoot: '' });
  setSourceContent(map, id, source);

  addMapping(map, {
    generated: { line: 1, column: 0 },
    source: id,
    original: { line: 1, column: 0 },
  });

  const srcEnd = locAtEndOf(source);
  addMapping(map, {
    generated: { line: 1, column: minified.length },
    source: id,
    original: srcEnd,
  });

  const m = new RolldownMagicString(minified);
  m.prepend(`const tpl = document.createElement('template');tpl.innerHTML = `);
  m.append(';export default tpl;');

  const compiled = m.toString();
  const compiledMap = m.generateMap({
    hires: true,
    source: interPath,
    includeContent: true,
  });

  const finalPath = fileURLToPath(createSourcePath(url, '.min.js'));

  const chain = await sorcery.load(finalPath, {
    content: {
      [finalPath]: compiled,
      [interPath]: minified,
      [id]: source,
    },
    sourcemaps: {
      [finalPath]: JSON.parse(compiledMap.toString()),
      [interPath]: toEncodedMap(map),
    },
  });

  return {
    code: compiled,
    map: chain.apply(),
  };
}
