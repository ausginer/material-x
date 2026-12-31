/**
 * Checks that no comment of a package's built declarations names a decision or
 * an issue (`repo:RD-286`): `drag:DRD-13`, a bare `DRD-13` or `#1298`. A reader
 * of the published package can't act on one. The scopes and the families of the
 * decisions are those that `entry.ts` knows.
 *
 * `node .scripts/checks/declaration-comments.ts [<root>]` prints each one with
 * its declaration file and its line there, and exits non-zero when there is one.
 * It reads the declarations as the last build wrote them. The root
 * `typecheck-declarations` recipe builds them and then runs it. The comment is
 * corrected in the declaration's source.
 */
import { glob, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCOPES } from '../records/entry.ts';

export type Pointer = Readonly<{
  /** The declaration file's path, relative to the root. */
  path: string;
  line: number;
  /** The decision or the issue, as the comment names it. */
  name: string;
}>;

/**
 * A comment, or a string or a template, whose text can look like a comment. A
 * declaration file has no regular expression, which could look like one too.
 */
const COMMENT_OR_TEXT =
  /(?<comment>\/\*.*?\*\/|\/\/[^\n]*)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/gsu;

const FAMILIES = new Set(
  [...SCOPES.values()].flatMap(
    ({ decisionFamilies = [], frozenFamilies = [], minted = [] }) => [
      ...decisionFamilies,
      ...frozenFamilies,
      ...minted,
    ],
  ),
);

/**
 * An address of any scope, a bare identifier of a family that the scopes list,
 * or an issue of this repository. An address's fragment, the issue of another
 * repository, such as `whatwg/html#1234`, and the character `&#39;` aren't one.
 * An issue has at most five digits, so the color `#121212` isn't one either. A
 * color of three or four digits alone, such as `#333`, is reported as an issue,
 * unless it starts with a zero, as `#000` does.
 */
const POINTER = new RegExp(
  [
    `\\b(?:${[...SCOPES.keys()].join('|')}):[A-Za-z][A-Za-z0-9]*-\\d+\\b`,
    `\\b(?:${[...FAMILIES].join('|')})-\\d+\\b`,
    '(?<![\\w&/])#[1-9]\\d{0,4}\\b',
  ].join('|'),
  'gu',
);

function readPointers(path: string, code: string): readonly Pointer[] {
  return [...code.matchAll(COMMENT_OR_TEXT)].flatMap(({ index, groups }) =>
    [...(groups?.['comment'] ?? '').matchAll(POINTER)].map((pointer) => ({
      path,
      line: code.slice(0, index + pointer.index).split('\n').length,
      name: pointer[0],
    })),
  );
}

/** What the comments of the built declarations under `root` name. */
export async function checkDeclarationComments(
  root: string,
): Promise<readonly Pointer[]> {
  // The same files as in `tsconfig.declarations.json`.
  const paths = await Array.fromAsync(
    glob('packages/*/**/*.d.ts', {
      cwd: root,
      exclude: [
        'packages/*/node_modules',
        'packages/*/src',
        'packages/*/tests',
      ],
    }),
  );
  const pointers = await Promise.all(
    paths
      .toSorted()
      .map(async (path) =>
        readPointers(path, await readFile(join(root, path), 'utf8')),
      ),
  );

  return pointers.flat();
}

if (import.meta.main) {
  const root =
    process.argv[2] ?? fileURLToPath(new URL('../../', import.meta.url));
  const pointers = await checkDeclarationComments(root);

  for (const { path, line, name } of pointers) {
    console.error(
      `${path}:${line}: a comment names ${name}, which a reader of the package can't act on`,
    );
  }

  if (pointers.length > 0) {
    process.exitCode = 1;
  }
}
