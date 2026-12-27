/**
 * The `load` stage that keeps a decorated class's JSDoc in the published
 * declarations. oxc's declaration emitter, which tsdown runs, drops a JSDoc in
 * front of a class's decorators, and tsdown's declaration plugin records each
 * module before any transform of the flattener runs. So for each `export
 * class` and `export default class` declaration whose decorators come before
 * `export`, and which is documented, the stage moves `export`, or `export
 * default`, to the first decorator's start:
 *
 * ```ts
 * /** doc *\/            /** doc *\/
 * @trait          →     export @trait
 * export class X        class X
 * ```
 *
 * A declaration is documented when a JSDoc lies between the previous
 * statement and the first decorator. Other comments may follow the JSDoc.
 *
 * JavaScript and TypeScript read both the same way, and the emitter keeps the
 * doc of the second. The rest of the build reads the second, which the
 * flattener accepts as written.
 */
import type { Class, Statement } from '@oxc-project/types';
import { parseSync } from 'oxc-parser';
import { RolldownMagicString } from 'rolldown';

/** The class that a statement exports in its declaration. */
function exportedClass(statement: Statement): Class | null {
  return (statement.type === 'ExportNamedDeclaration' ||
    statement.type === 'ExportDefaultDeclaration') &&
    statement.declaration?.type === 'ClassDeclaration'
    ? statement.declaration
    : null;
}

/** Moves `export` before a documented exported class's decorators. */
export function moveExportBeforeDecorators(
  id: string,
  code: string,
): RolldownMagicString | null {
  if (!/^\s*@/mu.test(code)) {
    return null;
  }
  // The stage's own parse: the parse cache holds the text the transforms
  // read under this id.
  const { program, comments, errors } = parseSync(id, code);
  // A module that doesn't parse is left as written, for the host to report.
  if (errors.length > 0) {
    return null;
  }
  let magic: RolldownMagicString | null = null;
  // The end of the previous statement, and the first comment not yet read:
  // both move forward only, so each comment is read once.
  let previousEnd = 0;
  let next = 0;
  for (const statement of program.body) {
    const start = previousEnd;
    previousEnd = statement.end;
    const exported = exportedClass(statement);
    const first = exported?.decorators[0];
    if (!exported || !first || first.start > statement.start) {
      continue;
    }
    let documented = false;
    while (next < comments.length && comments[next]!.end <= first.start) {
      const comment = comments[next]!;
      documented ||=
        comment.start >= start &&
        comment.type === 'Block' &&
        comment.value.startsWith('*');
      next += 1;
    }
    if (!documented) {
      continue;
    }
    // With the decorators before `export`, the class starts at `class` or
    // `abstract`. So the statement's own span up to the class holds `export`,
    // or `export default`, with every space and comment after each keyword.
    if (exported.start <= statement.start) {
      continue;
    }
    magic ??= new RolldownMagicString(code);
    magic.move(statement.start, exported.start, first.start);
  }

  return magic;
}
