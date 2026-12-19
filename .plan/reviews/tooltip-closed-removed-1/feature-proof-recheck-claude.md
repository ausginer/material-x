# Feature proof, recheck: the tooltips' sentences after `RD-155`'s ninth amendment

- **Reviewed:** `e9f2efc656e9c8a13a01039b1cd4d3aed26c8b71`, on `material-x/tooltip-closed-removed-1` (#844). The diff read is `22f66383d..e9f2efc65`, one commit.
- **Contract:** #840 r2, #812 r4 and #845 r0, with `repo:RD-155` properties 6 and 12 and `repo:RD-152` properties 4 and 10 read at `22f66383d`. #845 was accepted for closure there, and this recheck doesn't read it again.
- **The earlier review:** [feature-proof-claude.md](feature-proof-claude.md), at `6c276289a`. Its `reviewer-1` and its first observation led to the ruling.
- **Verdict: the head is accepted.** Each sentence that #840 r2 and #812 r4 ask for is in its place and agrees with the readings, and the code doesn't change. There is one finding, `reviewer-2`, tier C: a sentence of the report about `RD-152`.

## What was read

| Required property | Reading |
| --- | --- |
| #840, 1, the `@event close` of `tooltip.ts` and `rich-tooltip.ts` | Met. Both name the two exceptions, and the second is _"one that shows again before the `close` has fired, in the same task or in a later one"_. |
| #840, 2, the pages, _Showing and hiding_ and _Transient and persistent_ | Met. The same exceptions, in the same words, in the sections that the finding names. |
| #840, 3, the comment on the `toggle` listener in `useTooltipBehavior.ts` | Met. It says that the platform merges the `toggle` events of a popover that shows again before the first has fired, in the same task or in a later one. |
| `RD-155` property 6, at `22f66383d` | The sentences agree with it: _"Shown again before the event of its closing has fired, in the same task or in a later one"_. |
| #812, 1 and 2, the JSDoc of `show()` and the pages | Met at `6c276289a`, and not changed since. |
| #812, 3, a press held outside | Met. Both tooltips' pages, in the sections above, say that a tooltip that shows while a press outside it is held closes at the release, and give the `toggle` of a menu that a press on a page button closes as the example. `snackbar.mdx` doesn't say it. |
| #812, 4, no change of code | Met. Every line that the diff changes in a `.ts` file is a comment: `git diff -U0 22f66383d e9f2efc65 -- '*.ts'`, without the lines that open with `*` or `//`, is empty. |
| `RD-155`'s status | The ninth amendment's paragraph ends _"**Implemented** by #844."_, after its unimplemented sentence, as the eighth's does and as `documentation.md` §6 asks. |

- **What the pages add beyond the finding** is true by the architect's [readings of a held press](../../tooltip-closed-removed-1/checks/held-press.txt): the plain, the rich and the persistent rich tooltip close at the release in the three engines. The exception for the long press on the anchor is `RD-155` property 4's. A persistent rich tooltip shows on a click, after the release, so the exception doesn't apply to it, and the sentence doesn't say that it does.
- **No sentence narrower than the ruling is left.** A search of `src/tooltip` and `src/snackbar` for _same task_, _one task_ and _shows again_ finds only the five new sentences.
- **The unmutated pass.** Chromium ran locally on this head: 170 passed and 2 skipped in the five test files of `tests/tooltip` other than the visual ones. Another session's `node` test, in another worktree, was running at the same time. Firefox and WebKit are from `verify`'s run [50471109772](https://github.com/ausginer/material-x/actions/runs/50471109772) on `e9f2efc65`, which passed, with its `chromium`, `firefox`, `webkit`, `docs` and `measurements` jobs.
- **Mutations:** none is owed. The remediation changes only comments and pages, so it has no mechanism to remove. The earlier review's five mutations stand.
- **Sizes:** no code changes, so the report's four figures stand.
- **The description of #844** names the two exceptions as the ruling words them, and the held press with the menu's example. It closes #840, #812 and #845.
- **Baselines:** the unit changes nothing that a visual row draws, and has no proposal. Nothing was inspected.
- **Not covered:** Safari, as before.

## Findings

### `reviewer-2` (tier C): the report says that `RD-152` property 4 doesn't change

- **Finding:** the report's first paragraph reads the decisions at `22f66383d`, and says that #845's decision is _"`repo:RD-152` properties 4 and 10, which don't change"_. At `22f66383d`, property 4 has a fourth amendment: in Firefox, an open snackbar that `moveBefore()` moves closes and fires no `close`.
- **Current behavior / contract:** the amendment owes no code and no documentation, and #845's repair doesn't touch it. The sentence was true when it was written, at `4f2ab9624`, and the remediation changed the commit that the paragraph names without changing that clause.
- **Why it is a problem:** a reader of the record takes property 4 as it was at `4f2ab9624`. No consumer and no instrument depends on it.
- **Evidence:** `git show 22f66383d -- .plan/decisions/RD-152.md`, and the report at `e9f2efc65`, line 3.
- **Required property:** the report's account of `RD-152` agrees with the decision at the commit that it names.
- **Route:** the implementer, as a sentence of the record. It doesn't hold back the acceptance.
