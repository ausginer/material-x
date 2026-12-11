# #699, `@ydinjs/macros` iteration 2: recheck of the feature proof's findings

**Files read at `07c3bd26e`**, the head of `macros/call-macros-1` and of #699, from `origin`, in slot d with a detached head. Since the [feature proof](feature-proof-claude.md) at `313fcbe19`, recorded in `7aaf09eb2`, there are three commits:

- `0113e0b9b`, the repair of `reviewer-2`, and the implementer's half of `reviewer-3`;
- `169d1acc9`, the architect's amendment of `RD-157` property 4 with B7, on `reviewer-1`, and `RD-137`'s paragraph on `RD-157`;
- `07c3bd26e`, the implementation of the amended property 4.

Written by the reviewer on 2026-12-11, on the coordinator's task.

**Governing records:** [`repo:RD-157`](../../decisions/RD-157.md) property 4 as amended on 2026-12-11, with B7; [`repo:RD-137`](../../decisions/RD-137.md); the [plan](../../call-macros-1/call-macros-plan.md)'s section on the replacement's places; the [report](../../call-macros-1/call-macros-report.md)'s sections on the repairs.

**Verdict: accepted at `07c3bd26e`.** `reviewer-1`, `reviewer-2` and `reviewer-3` are resolved, no finding remains, and `verify` passed on the head. The owner merges #699, which changes `.agents/docs/trait-flattener-plugin.md`.

## `reviewer-1`

**Resolved, on the amendment.** Property 4 now requires that the replacement give the call's value wherever the call stands. Three items state where the plugin writes the general rule's text otherwise. `atCall` in `src/expand.ts` writes each of them:

- **A name or a number that the next character would join** goes in parentheses: the next code point after the call continues a name, or the text is a decimal integer and the next character is `.`.
- **A string literal that is the whole of an expression statement** goes in parentheses.
- **A text with `(` first that starts an expression statement** gets `;` before it. It doesn't when the statement is the first of its list, the statement before it ends with `;`, or the statement isn't in a list.

The evidence, in [readings](checks/recheck.txt):

- **The feature proof's probe** ([probe](probes/replacement.ts)) gives the call's value in both of its `reviewer-1` cases. `answer().toFixed(1)` gives `(42).toFixed(1)`, which is `'42.0'`. `check('x')` after `let result = f` gives `;('x' || 'failed')`, and `result` stays the function. The probe's runner now reads an import that `addImport` adds under another name. Its cases are unchanged.
- **The review's probe of places that the rows don't name** ([probe](probes/recheck-places.ts)) gives the hand-written value in each of nine places:
  - after a directive with no semicolon;
  - after a line that ends with a comment;
  - as an `if`'s body, with no `;`;
  - as a `case`'s statement;
  - as a labelled statement, with no `;`;
  - a string statement in a function with a default parameter;
  - a name right before `in` with no space, and one with a space before `instanceof`;
  - a number before `.` after a space and before `?.`;
  - a number before a template, which throws as the hand-written text does.
- **The rows:** `call.node.test.ts`'s _the replacement's places_, 13 rows. The architect's [probe](../../call-macros-1/probes/replacement-places.ts) is recorded in [`checks/replacement-places.txt`](../../call-macros-1/checks/replacement-places.txt). It reproduced the feature proof's two cases, and three more.
- **The five mutations of the places** each fail their rows: no `;`, `;` always, no parentheses for a join, no parentheses for a directive, and parentheses for every string at a statement's start. The general rule's two mutations still fail theirs.
- **The README and `CallContext.replace`'s JSDoc** state the rule and its three places.

## `reviewer-2`

**Resolved.** `addImport` now takes the use's place, the decorator or the call. It gives an existing import's local name only where `isShadowed` finds no scope between the module and that place that binds the name. Otherwise it adds the import again, under a name that no identifier of the module has.

- The feature proof's probe now expands to `import { helper as helper_1 } from "./h.ts";` and `return (helper_1());`, and `g(() => 'parameter')` gives the import's value.
- The rows in `call.node.test.ts` and `expand.node.test.ts` fail under the mutation `add-import-ignores-scope`, 3 rows.
- **The stated limit** is in the report alone: text that a decorator macro's wrap puts inside a method body is read at the decorator. A decorator macro's edits, the wrap's field and `insertAtBodyStart`, are written in the class body, which the decorator's steps already cover. No macro of the package writes the name inside a method body, and the README's _"free in the module"_ holds at every place that a macro writes.

## `reviewer-3`

**Resolved.**

- `RD-137`'s paragraph on `RD-157` now says that the flattener expands a module that it reads for its code, a trait among them, and reads as written one that it reads only for what it declares, as `RD-157` property 9 does. Its status names #699.
- `RD-157`'s amendment of 2026-12-10 says **Implemented** by #699, and so does the new amendment of 2026-12-11.

## Runs

In slot d at `07c3bd26e`, after both packages' builds ([readings](checks/recheck.txt)):

- `packages/macros`'s `just test`: 220 passed in 5 files.
- **`packages/vite-traits-plugin`'s `just test`:** 314 passed in 5 of 7 runs. One run failed `tests/declarations.node.test.ts`'s _"should typecheck a component that composes both traits and declares its own #x"_ on Vitest's 5000 ms timeout, at 5499 ms. The first failure, right after the build, wasn't read for its row.
  - The row's file is outside the delta, and outside the unit's changes to the flattener's tests.
  - Alone, the row takes 2939 to 4214 ms at `07c3bd26e` and 2435 to 4204 ms at `c52e80822`, the branch's merge of `main`.
  - So the row was close to the timeout before this unit. It is named here and isn't this unit's finding.
- **All 23 of the implementer's mutations** fail their rows, the 17 of the feature proof and the six new ones.

## `verify`

**Passed on `07c3bd26e`:** run [48778988697](https://github.com/ausginer/material-x/actions/runs/48778988697). Every job passed, except `records` and `deploy`, which were skipped.

- `chromium`: 343 files passed.
- `firefox`: 240 passed and 1 skipped.
- `webkit`: 239 passed and 2 skipped.

## Not in this recheck

Row 12 isn't run again. The delta's source changes how a call macro's replacement is written and which name `addImport` gives. No source of the repository uses a call macro, and its one macro, `bind.macro.ts`, doesn't call `addImport`, so no other package's build reads either change. The feature proof's Rows, Mutations and Scope stand for the rest.
