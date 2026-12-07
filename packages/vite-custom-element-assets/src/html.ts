import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  GenMapping,
  addMapping,
  setSourceContent,
  toEncodedMap,
} from '@jridgewell/gen-mapping';
import minifier from '@minify-html/node';
import type { PartSource } from '@ydinjs/vite-traits-plugin/parts.js';
import { type SourceMapInput, RolldownMagicString } from 'rolldown';
// eslint-disable-next-line import-x/no-unresolved
import * as sorcery from 'sorcery';
import { createSourcePath } from './utils.ts';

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

/** A marker, `<!--#name-->`, and the name it captures. */
const MARKER = /<!--#([a-z][a-z\d-]*)-->/gu;

/**
 * `source` with each marker of `parts` replaced by the part's markup, whose own
 * markers its sub-parts fill first. One pass over each text replaces only the
 * markers of the parts that text lists, so a marker in a part's markup that
 * isn't one of its sub-parts stays, as does any marker of no listed part. The
 * minifier removes every marker left.
 *
 * @param file - The composed template, whose directory the parts' paths are
 *   relative to.
 * @param read - Reads a file, which the host then watches.
 */
export async function composeParts(
  source: string,
  file: string,
  parts: readonly PartSource[],
  read: (file: string) => Promise<string>,
): Promise<string> {
  const dir = dirname(file);
  const fill = async (
    text: string,
    listed: readonly PartSource[],
  ): Promise<string> => {
    const markup = new Map(
      await Promise.all(
        listed.map(
          async (part) =>
            [
              part.name,
              await fill(await read(resolve(dir, part.path)), part.parts),
            ] as const,
        ),
      ),
    );

    return text.replace(
      MARKER,
      (marker, name: string) => markup.get(name) ?? marker,
    );
  };

  return await fill(source, parts);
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
