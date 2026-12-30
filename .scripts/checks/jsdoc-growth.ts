/**
 * The growth of each JSDoc that a branch changes (`repo:RD-286`): its words before
 * and after, and how many times in a row it has already grown on `main`, which a
 * unit's own diff doesn't show. It reads the exported declarations and their
 * members in the changed sources of `packages/`.
 *
 * `node .scripts/checks/jsdoc-growth.ts [<base>] [<head>]` compares the head with
 * its merge base with `<base>`, and prints the JSDoc that grew most often in a row
 * first. The base is `origin/main` by default, and a stack's upper unit gives its
 * lower branch. The head is `HEAD` by default, so the report reads commits and not
 * the working tree. It judges nothing: a growth doesn't make it fail.
 */
import { execFile } from 'node:child_process';
import ts from 'typescript';

export type JSDocGrowth = Readonly<{
  /** The source's path at the head. */
  path: string;
  /** The declaration, or its member after a dot, as `Dialog.showModal`. */
  name: string;
  /** The words at the merge base, without the code of examples. */
  before: number;
  /** The words at the head, without the code of examples. */
  after: number;
  /** How many times in a row the JSDoc had grown on `main` before the branch. */
  growths: number;
  /** The words before the first growth of the row, or `before` without one. */
  start: number;
}>;

/** The text of each JSDoc in one version of a source, by its declaration. */
type Docs = ReadonlyMap<string, string>;

const MAIN = 'origin/main';

/** A change of this many words or fewer is neither a growth nor a cut. */
const SMALL_CHANGE = 5;

const SOURCE = /^packages\/[^/]+\/src\/.*(?<!\.d|\.stories)\.tsx?$/u;

async function git(root: string, ...args: readonly string[]): Promise<string> {
  return await new Promise((done, reject) => {
    execFile(
      'git',
      ['-c', 'core.quotePath=false', ...args],
      { cwd: root, maxBuffer: Infinity },
      (error: Error | null, stdout) => {
        if (error) {
          reject(error);
        } else {
          done(stdout.trim());
        }
      },
    );
  });
}

/** The words of a JSDoc, without the code of its examples. */
function countWords(doc: string): number {
  return doc
    .replaceAll(/```.*?```/gsu, ' ')
    .split(/\s+/u)
    .filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
}

function isMember(node: ts.Node): node is ts.NamedDeclaration {
  return (
    ts.isClassElement(node) ||
    ts.isTypeElement(node) ||
    ts.isObjectLiteralElementLike(node) ||
    ts.isEnumMember(node)
  );
}

function getMemberName(member: ts.NamedDeclaration): string | undefined {
  return ts.isConstructorDeclaration(member)
    ? 'constructor'
    : member.name?.getText();
}

/** The names that the source exports in a list, as `export { name }`. */
function readExportList(source: ts.SourceFile): ReadonlySet<string> {
  return new Set(
    source.statements
      .filter(ts.isExportDeclaration)
      .flatMap(({ exportClause }) =>
        exportClause && ts.isNamedExports(exportClause)
          ? exportClause.elements.map(({ name, propertyName }) =>
              (propertyName ?? name).getText(),
            )
          : [],
      ),
  );
}

function readDocs(path: string, code: string): Docs {
  const source = ts.createSourceFile(path, code, ts.ScriptTarget.Latest, true);
  const exportList = readExportList(source);
  const docs = new Map<string, string>();

  const read = (name: string, node: ts.Node): void => {
    // Only the last of several blocks before a declaration is its JSDoc.
    const doc = ts
      .getJSDocCommentsAndTags(node)
      .findLast((part) => ts.isJSDoc(part) && part.parent === node);

    if (doc) {
      // The overloads of a function, and a getter with its setter, are one
      // declaration with several JSDocs. A line's asterisk and its indentation
      // aren't text, so a JSDoc that only moved or wraps elsewhere is the same.
      docs.set(
        name,
        [docs.get(name) ?? '', ...doc.getText().split(/[\s*]+/u)].join(' '),
      );
    }
  };

  const readMembers = (owner: string, node: ts.Node): void => {
    ts.forEachChild(node, (child) => {
      // What a function declares inside its body is no member of its owner.
      if (ts.isFunctionLike(node) && 'body' in node && node.body === child) {
        return;
      }

      if (!isMember(child)) {
        readMembers(owner, child);
        return;
      }

      const name = getMemberName(child);

      if (name && !name.startsWith('#')) {
        read(`${owner}.${name}`, child);
        readMembers(`${owner}.${name}`, child);
      }
    });
  };

  for (const statement of source.statements) {
    const declarations = ts.isVariableStatement(statement)
      ? statement.declarationList.declarations
      : [statement as ts.DeclarationStatement];
    const isExported =
      ts.canHaveModifiers(statement) &&
      ts
        .getModifiers(statement)
        ?.some(({ kind }) => kind === ts.SyntaxKind.ExportKeyword);

    for (const declaration of declarations) {
      const name = declaration.name?.getText() ?? 'default';

      if (isExported || exportList.has(name)) {
        read(name, statement);
        readMembers(name, declaration);
      }
    }
  }

  return docs;
}

async function readDocsAt(
  root: string,
  commit: string,
  path: string,
): Promise<Docs> {
  return readDocs(path, await git(root, 'show', `${commit}:${path}`));
}

/** Each path that `to` has and `from` has too, with its path in `from`. */
async function readChangedPaths(
  root: string,
  from: string,
  to: string,
): Promise<ReadonlyMap<string, string>> {
  const output = await git(
    root,
    'diff',
    '-M',
    '--diff-filter=MR',
    '--name-status',
    from,
    to,
    '--',
    'packages',
  );

  return new Map(
    output
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        const [, oldPath, newPath = oldPath] = line.split('\t');

        return [newPath!, oldPath!];
      }),
  );
}

/**
 * A source's JSDoc at each commit of `main` that changed it, newest first. It
 * follows a renamed file.
 */
async function readHistory(
  root: string,
  commit: string,
  path: string,
): Promise<readonly Docs[]> {
  const output = await git(
    root,
    'log',
    '--first-parent',
    '--follow',
    '-M',
    '--name-status',
    '--format=%x00%H',
    commit,
    '--',
    path,
  );

  return await Promise.all(
    output
      .split('\0')
      .slice(1)
      .map(async (entry) => {
        const [hash, status] = entry.trim().split(/\n+/u);

        return status!.startsWith('D')
          ? new Map<string, string>()
          : await readDocsAt(root, hash!, status!.split('\t').at(-1)!);
      }),
  );
}

/** The growths in a row that end the history, and the words before the first. */
function readRow(
  history: readonly Docs[],
  name: string,
): Readonly<{ growths: number; start: number | undefined }> {
  let growths = 0;
  let start: number | undefined;

  for (const [index, docs] of history.entries()) {
    const doc = docs.get(name);
    const older = history[index + 1]?.get(name);

    if (doc === undefined || older === undefined) {
      break;
    }

    const words = countWords(older);
    const change = countWords(doc) - words;

    if (change < -SMALL_CHANGE) {
      break;
    }

    if (change > SMALL_CHANGE) {
      growths += 1;
      start = words;
    }
  }

  return { growths, start };
}

/** One source at the merge base, on `main` and at the head. */
type Versions = Readonly<{
  root: string;
  head: string;
  path: string;
  mergeBase: string;
  oldPath: string;
  mainCommit: string;
  mainPath: string;
}>;

async function readSourceGrowth({
  root,
  head,
  path,
  mergeBase,
  oldPath,
  mainCommit,
  mainPath,
}: Versions): Promise<readonly JSDocGrowth[]> {
  const [oldDocs, docs] = await Promise.all([
    readDocsAt(root, mergeBase, oldPath),
    readDocsAt(root, head, path),
  ]);
  const changed = [...docs].filter(
    ([name, doc]) => oldDocs.has(name) && oldDocs.get(name) !== doc,
  );

  // The history is the slow part, and most changed sources don't need it.
  if (changed.length === 0) {
    return [];
  }

  const history = await readHistory(root, mainCommit, mainPath);

  return changed.map(([name, doc]) => {
    const before = countWords(oldDocs.get(name)!);
    const { growths, start = before } = readRow(history, name);

    return { path, name, before, after: countWords(doc), growths, start };
  });
}

/**
 * The JSDoc of each exported declaration and member that both the merge base
 * and the head have, and that differs between them, the longest row first.
 */
export async function readJSDocGrowth(
  root: string,
  base: string = MAIN,
  head = 'HEAD',
): Promise<readonly JSDocGrowth[]> {
  const mergeBase = await git(root, 'merge-base', base, head);
  // The merge base of a stack's upper unit is on its lower branch, whose own
  // commits aren't in the row either.
  const mainCommit = await git(root, 'merge-base', MAIN, mergeBase);
  const [changed, changedBelow] = await Promise.all([
    readChangedPaths(root, mergeBase, head),
    readChangedPaths(root, mainCommit, mergeBase),
  ]);
  const growths = await Promise.all(
    [...changed]
      .filter(([path]) => SOURCE.test(path))
      .map(
        async ([path, oldPath]) =>
          await readSourceGrowth({
            root,
            head,
            path,
            mergeBase,
            oldPath,
            mainCommit,
            mainPath: changedBelow.get(oldPath) ?? oldPath,
          }),
      ),
  );

  return growths
    .flat()
    .toSorted(
      (a, b) =>
        b.growths - a.growths || b.after - b.before - (a.after - a.before),
    );
}

function formatGrowth({
  path,
  name,
  before,
  after,
  growths,
  start,
}: JSDocGrowth): string {
  const change = after < before ? after - before : `+${after - before}`;
  const row =
    growths === 0
      ? 'no growth on main before it'
      : `growths in a row on main before it: ${growths}, from ${start} words`;

  return `${path} | ${name} | ${before} -> ${after} words (${change}) | ${row}`;
}

if (import.meta.main) {
  const [base, head] = process.argv.slice(2);
  const report = await readJSDocGrowth(process.cwd(), base, head);

  process.stdout.write(
    report.length === 0
      ? 'No JSDoc of an exported declaration or its member changed.\n'
      : report.map((growth) => `${formatGrowth(growth)}\n`).join(''),
  );
}
