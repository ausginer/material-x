# Unit 2: the witnesses of the three checks

Read 2026-12-30 by the implementer, with TypeScript 6.0.2's package, oxlint 1.93.0 and Node 26.13.1. The code of the checks is that of `7db3f2a52`, and `7b9959067` changes only a row and the mutations.

## The witnesses

| Witness of the plan | The row, in `.scripts/checks/` or `packages/oxlint-plugin/tests/` |
| --- | --- |
| A misspelled member, a misspelled name, an undeclared name and a `js` block with a misspelled member fail with the place | four rows of `jsdoc-examples.node.test.ts`, one for each |
| The same without the fault passes, and the `js` block uses a result of `getElementById` with no check for `null` | _should accept an example that uses the exports of its module_, _names whose types are on the fence's line_ and _a js block that uses the result of getElementById_ |
| An `html`, a `css` and a `text` block aren't read | _should not read a block of the language_, and a fence with no language |
| A changed export breaks an example in another file | _should report an example in a source that a changed export of another breaks_ |
| Each lint form has code that it reports and code that it accepts | six rows of `rules.node.test.ts`, and four of `configuration.node.test.ts` for where the rule is on |
| A declaration with each form of a number fails, and a color and `UTF-8` pass | `declaration-comments.node.test.ts` |

**On the sources:** before the repairs, the examples check failed at `spring.ts` (both examples), `select.ts`, `format.ts` and `declaration-doc.ts`. The lint rule reported eight places in `bind.ts`, `variable.ts`, `declaration-doc.ts` and the three constructors. The declarations check reported `focus-forwarding.d.ts:10` and `:12`, and `schema.d.ts:242`. All of them pass now. One mistake put into each of the examples of `Spring`, `startTogether`, `mx-menu`, `ref` and `MutationFile`, and two into `mx-select`'s, gave seven errors, each at its line.

**`main` had a new failure at the merge** of `62552e821`: the example of `mx-rich-tooltip` uses `action`, `tooltip` and `dialog`, which only its text names. The branch gives them their types. A branch that adds such an example and was made before this unit fails the same way when it merges, in the merge queue at the latest.

## The mutations

[`unit-2.mutations.ts`](../unit-2.mutations.ts) has 30, and each fails the rows that it predicts: 28 at `7db3f2a52`, and `strings` and `no example tag` at `7b9959067`. At `7db3f2a52` these two didn't match, because of a row that couldn't fail, now deleted, and of a wrong replacement.

**Two of `.oxlintrc.json` were first run by hand,** in the branch's worktree. With the rule off, the four rows of `jsdoc-form` in `configuration.node.test.ts` fail, and with the declarations not excluded, those four and `bind-overload`'s row on a declaration file. In the mutator's copy all 19 rows of that file failed without a mutation, those from before this unit too. [The repair](#the-repair-after-the-review) has the cause, and the two are in the file now.

## The time

| Recipe                   | The check          | The whole recipe |
| ------------------------ | ------------------ | ---------------- |
| `typecheck`              | 3.5, 3.9 and 4.8 s | 79 s             |
| `typecheck-declarations` | 0.2, 0.2 and 0.3 s | 71 s             |

The times are from this shared machine, and not from CI.

## What the plan didn't say

- **An `@example` in the middle of a line is a tag too,** and so is one after a space inside inline code: TypeScript's parser cuts the text at both. The rule reports them.
- **`mx-select`'s example has a better type than `any`.** The fence gives `select` a `change` listener whose event has a `target` with a `value`, so a misspelled member of the select or of the target fails.
- **An example can import or declare a name that its module exports,** as `MutationFile`'s does. The check then leaves that export out of its scope.
- **`just jsdoc-examples` builds the packages first,** because without the builds a wrong example can pass. It doesn't build material-x, which only an example of the site would read. The root `typecheck` has that build.

## The repair after the review

It answers the [feature proof](../../reviews/comment-checks-1/feature-proof-unit-2-claude.md)'s four findings and [#1334](https://github.com/ausginer/material-x/issues/1334). The code is that of `cda1379da`, and `6b4cacbd9` changes only rows and mutations.

| Finding | The repair | The row that fails without it |
| --- | --- | --- |
| `reviewer-1` | The names of a `js` example are one `const` statement, with each type on its own declaration. | _should give each name on a js block's fence its type_, and the rows on a wrong and on a missing type at the second place |
| `reviewer-2` | The rows of `jsdoc-examples.node.test.ts` have 60 s and not 5 s, because each one runs TypeScript. | None: the limit can't be shown by a row. |
| `reviewer-3` | An issue has at most five digits, so `#121212` passes. A color of three or four digits alone, such as `#333`, still fails, and the script's comment says so. | _should accept #121212 in a comment_ |
| `reviewer-4` | A default export gets the name of the declaration that `export { … as default }` points to. A module that exports its default under its own name too gives it once. | three rows, _should accept an example of a module whose default export is …_ |
| #1334 | `support/lint.ts` gives oxlint the path of the checkout's own `tsgolint`. | None is owed. The witness is below. |

**The examples in the sources needed no change.** All of them pass with every name typed. In `mx-rich-tooltip`'s, one mistake on each of `action`, `tooltip` and `dialog` gives three errors, each at its line.

**A default export that a module imports under one name and exports as another, `import { A as B }` with `export { B as default }`, is in scope as `A`.** No source has it, and an example that uses `B` fails with a missing name.

**The witness of #1334:** `node node_modules/vitest/vitest.mjs run packages/oxlint-plugin/tests`, with no `tsgolint` or `tsrs` on `PATH`, and with a `tsgolint` first on it that exits with 7. Before the repair 19 of the 42 rows fail in each run, and after it all 42 pass in both.

**The mutations:** the file has 36, with four new ones for the repairs and the two of `.oxlintrc.json`. At `8d6851371` 34 come out as predicted, in a run without `tsgolint` on `PATH`. The other two didn't: `reads code` found that the rows on `#111111` in the code couldn't fail any more, so they have `#111` now, and `specifier` had a selector that covered one row too many. At `6b4cacbd9` both are as predicted, and so are `strings` and `both names`, whose rows are beside theirs.
