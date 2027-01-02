import type { Context, Rule } from '../rule.ts';

type Comment = ReturnType<Context['sourceCode']['getAllComments']>[number];

// An editor reads an `@` at a line's start or after a space as a tag, also in
// inline code. After any other character it is text, as in `a@b` or right after
// a backtick.
const AT_SIGN = /(?:^|\s)@/u;
const EXAMPLE = /(?:^|\s)@example\b/u;

const EXAMPLE_TAG =
  'An `@example` tag takes in everything up to the next tag. Write the example as a fenced code block in the text (repo:RD-286 property 4).';

const AT_IN_CODE =
  "An editor reads an `@` at a line's start or after a space as a tag, and cuts the example there. Write the example without it, or move it to a README (repo:RD-286 property 4).";

const CONSTRUCTOR =
  "An editor shows a constructor's own JSDoc in place of the class's. Start it with a sentence of its own, and link to the class (repo:RD-286 property 4).";

function isJSDoc({ type, value }: Comment): boolean {
  return type === 'Block' && value.startsWith('*');
}

/** The comment's lines, each without its asterisk and its indentation. */
function readLines({ value }: Comment): readonly string[] {
  return value.split('\n').map((line) => line.replace(/^\s*\*?\s*/u, ''));
}

/**
 * Reports three forms of a JSDoc that an editor or TypeDoc shows wrong
 * (`repo:RD-286` property 4): an `@example` tag, an `@` at a line's start or
 * after a space in an example's code, and a constructor's JSDoc that starts with
 * a tag.
 */
const jsdocForm: Rule = {
  meta: { type: 'problem' },
  create: ({ report, sourceCode }) => ({
    Program: () => {
      for (const comment of sourceCode.getAllComments().filter(isJSDoc)) {
        let isCode = false;

        for (const [index, line] of readLines(comment).entries()) {
          if (line.startsWith('```')) {
            isCode = !isCode;
          } else if ((isCode ? AT_SIGN : EXAMPLE).test(line)) {
            const position = {
              line: comment.loc.start.line + index,
              column: 0,
            };

            report({
              loc: { start: position, end: position },
              message: isCode ? AT_IN_CODE : EXAMPLE_TAG,
            });
          }
        }
      }
    },
    "MethodDefinition[kind='constructor']": (node) => {
      const doc = sourceCode.getCommentsBefore(node).findLast(isJSDoc);

      if (doc && readLines(doc).find(Boolean)?.startsWith('@')) {
        report({ node, message: CONSTRUCTOR });
      }
    },
  }),
};

export default jsdocForm;
