# Recheck of the scroll field after #1268 (repo:RD-125, #956, #1205)

**Verdict at `d35ee386f`: the merge is right, and nothing holds the unit.** There is one finding, `reviewer-1`, tier C. It is on the text of `RD-125` and `RD-251`, it is older than this merge, and it changes no code. `verify` was still running when this was written, so the acceptance waits for it.

**Read at** `d35ee386ff73863de140d46a038cb785d6a3bc9b`, against its two parents, `5a0db52e0` and `main` at `62552e821`. **Contract:** [_After #1268_](../../scroll-field-1/closure-acceptance.md#after-1268), [`RD-125`](../../decisions/RD-125.md), [`RD-225`](../../decisions/RD-225.md) and [`RD-280`](../../decisions/RD-280.md).

**Scope:** the merge's resolution, `RD-125` against the code of both units, the texts that number an exception, and the snapshot. **Not covered:** the six units that `main` brought, which have their own reviews; and the scroll field's own files, which weren't run again, for the reason [below](#the-merge).

## The merge

- **Four files differ from Git's own merge,** by `git show --remerge-diff`: `RD-125`, which conflicted, `production.md`, `closure-acceptance.md` and one line of `traits-baseline.json`.
- **Both sides are there and nothing else is.** The changed lines of `5a0db52e0..d35ee386f` are those of `main` since the merge base `2c1e243f7`, but for these four files.
- **Three files were changed by both sides:** `RD-125`, the snapshot and `traits-baseline.browser.test.ts`. The last has both units' traits, and against `main` it has this unit's change alone.
- **The field itself is as accepted.** The merge changes neither `scroll-field.ts` nor any of the 41 modules that it imports, directly or through another, in material-x and in core. So the runs of the [third recheck](recheck-3-claude.md) in the three engines still hold.
- **The merge writes no comment and no JSDoc of its own,** so the `comments` agent wasn't launched. It changes no image, so no baselines proposal is owed.
- **`main` has one more commit since, `dad2b8c37` (#1317).** It merges into this head without a conflict, read with `git merge-tree`. Nothing was run on that result.

## RD-125

- **Property 2 has both texts.** `mx-menu`'s exception is word for word `main`'s, and the scroll field's is word for word the branch's, but for _ninth_ in place of _eighth_.
- **The eighth is true for the code.** `useFocusReturn.ts` reads `document.activeElement` and each open shadow root's when the menu opens, keeps the last element, and focuses it at the close when the focus is inside the menu. No other file of `src/menu/` reads outside the host.
- **The ninth is true for the code.** `useDecimalSeparator.ts` reads the closest `lang`, across shadow roots, when the field connects and when its own `lang` changes, and nothing else of an ancestor.
- **Each text that numbers an exception names the right one:** `production.md` the ninth, `RD-263` the eighth for the menu, and `RD-154` and `useRemovedFocus.ts` the seventh. The first [recheck](recheck-claude.md) says _eighth_, which was right at the commit that it read.

## The snapshot

- **The line is right.** `mx-scroll-field` doesn't have the trait `KeepOpen`, and only `mx-menu-item` and `mx-fab-menu-item` do.
- **Nothing else in the file is of the merge's own.** Against each parent, entry by entry, it has only the other side's change ([readings](checks/recheck-5-traits.txt)).

## Runs

- **The traits row passes in Chromium, Firefox and WebKit** ([output](checks/recheck-5-traits.txt)).
- **Mutation, in Chromium:** without the new line the row fails, on that line alone. It wasn't repeated in the other two, because the comparison of the file is the same in each engine. None was read from the record.
- **`verify`** ([run 52851017260](https://github.com/ausginer/material-x/actions/runs/52851017260)) has passed `static`, `docs` and `windows`. `chromium`, `site-chromium` and `measurements` were pending.

## Findings

### The sixth exception leaves out one read (reviewer-1, tier C)

- **Finding:** `RD-125`'s sixth exception and `RD-251` property 6 say what the hook of Enter reads around a field, and the code reads one thing more.
- **Contract:** `RD-125` property 2 says that at an Enter a text field reads the form's `elements` and the `type` of each. `RD-251` property 6 adds: _"It reads and keeps nothing else"_.
- **Current behavior:** in a form without a submit button, `useImplicitSubmission` also reads `hidden` on the control of each other host of the hook, which is in that host's shadow tree. This unit added the read. [`RD-264`](../../decisions/RD-264.md) property 2 decides it, but supersedes only _"its own hosts"_ in `RD-251` property 5 and says that the rest of `RD-251` stands.
- **Why it is a problem:** two decisions in force contradict each other on what the hook reads, and the list of exceptions is narrower than the code. No behavior is wrong, and nothing published says it.
- **Evidence:** `fields.get(control)?.hidden === false` in `packages/core/src/controllers/useImplicitSubmission.ts`, against the three texts.
- **Required property:** what the decisions in force say that the hook reads is what it reads.
- **Not of this merge:** the text and the code were the same at `3cb2c519a`, and the earlier rechecks didn't report it. It is the architect's to route, and doesn't hold the unit.
