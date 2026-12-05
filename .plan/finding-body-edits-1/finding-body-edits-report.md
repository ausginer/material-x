# The finding tool checks every edit of a finding's body — report

**Implemented 2026-12-02 by the implementer, in slot e, on `repo/finding-body-edits-1`,** from `88beaabb1`, on the [plan](finding-body-edits-plan.md) and #447 r0, read with `node .scripts/finding.ts 447 r0`.

## What changed

- **`.scripts/finding.ts`:**
  - The query reads the body's `userContentEdits(first: 100)`, with `editedAt`, `editor` and `diff`.
  - After the check of the body's last edit, and before the pinned revision's, it refuses:
    - a body with more than 100 versions;
    - an edit by another or an absent account, for every edit, the earlier ones included;
    - each edit after the first version in the finding's form that doesn't save `Revision <k+1>`, where k counts the amendments posted before the edit's second, unless an amendment posted no earlier than the edit has the line `Edited: the body at <time>`.
  - One refusal names every such edit, oldest first.
  - The body check's test of an ending is now the function `revisionOf`, which the version check uses too.
- **`.scripts/finding.node.test.ts`:** `QUESTION` reads the body's versions. The finding at r2 that the rows share, `R2`, lists its body's saves.
- **`.agents/docs/findings.md`:** the plan's two sentences, in _The amendment_ and in _A fault_'s step 2.

## Verification

- **Rows:** the plan's 12 rows, as 13 cases, the ruling's row for _"without a revision"_ included, the feature proof's `fp-3` row, _should print a body edit that a record posted in the edit's second records_, and the four rows of the ruling on `fp-1` and `fp-2`. The rows that exist pass unchanged, #446's included, so 75 of 75 pass in the `repo` project.
- **Mutations,** with [`body-edits-mutations.py`](checks/body-edits-mutations.py) ([output](checks/body-edits-mutations.txt)):
  - each of the plan's six fails at least one row;
  - a seventh, which drops the _"without a revision"_ wording, fails only the ruling's row;
  - an eighth, for `fp-3`, which compares the body's record as `>` in place of `>=`, fails only `fp-3`'s row. That row prints at `f5a134932`;
  - the ruling's three:
    - the boundary's own edit exempt fails the three new refusal rows;
    - a `null` edit that doesn't place the boundary fails the two rows with a `null` save as `Revision 1`;
    - a `null` opening text that places the boundary fails the row of a queue text whose opening has no text;
  - at `f5a134932`, the ruling's three refusal rows fail and its print row passes;
  - at `f5a134932`, each new refusal row fails and each new print row passes, as the plan's table says;
  - _should ask GitHub once_ fails there for the query.
- **Live step 2,** [`checks/live-p6.md`](checks/live-p6.md):
  - the changed tool prints 11 of the 12 open findings and refuses #414 for its edits at `2026-12-02T17:58:31Z` and `2026-12-02T17:58:47Z`;
  - the plan's stopping checks on `diff` and `editedAt` hold for all 12.
- **Live step 3,** [`checks/live-step-3.md`](checks/live-step-3.md), after #414's Amendment 5:
  - the changed tool prints all 12 open findings, #414 at r5;
  - #446's tool, at `f5a134932`, prints all 12 as well;
  - `origin/main`'s tool, at `645d9f52a`, refuses #414 for Amendment 1's edit, which is #446's case. The plan says that `main`'s tool prints each finding, which holds only after #446 merges.
- **Static:** the `.ts` checks of `handoff.md`, with the repository-level commands, pass on both files, and so does `tsc` over `tsconfig.json`.

- **The ruling on `fp-1` and `fp-2`,** [`checks/live-ruling-fp1-fp2.md`](checks/live-ruling-fp1-fp2.md): with the boundary of item 2.2, the changed tool prints all 11 open findings, #447 at r1.

## The boundary, on the ruling on `fp-1` and `fp-2`

On the plan's [ruling](finding-body-edits-plan.md#ruling-of-2026-12-02-on-the-feature-proofs-fp-1-and-fp-2) and #447 r1. The boundary is the first version that is either a text in the finding's form, the opening text included, or an edit whose text GitHub no longer returns. The finding's edits run from the boundary on, the boundary's own edit included, and never include the opening text. No message changes.

## Cases that the plan didn't name

The [ruling](finding-body-edits-plan.md#ruling-of-2026-12-02-on-the-live-step-and-the-implementers-cases) accepts both:

- **_"without a revision"_:** a finding's edit whose saved text doesn't end in the finding's form is named that way, and its row is the twelfth.
- **A body with a `lastEditedAt` and no listed versions:** it needs no check of its own.

## Next

The feature proof of #451.
