# `drag:DRD-68` property 3 names `drag:DRD-76`, which amends it (#640): review

**Files read at `4a81df351`**, the head of `drag/drd-68-amendment-mark` and of #640, from `origin`, detached in slot f. Diff reviewed: `origin/main...4a81df351`, one commit that changes only `packages/drag/.plan/decisions/DRD-68.md`. #640 merges cleanly with `main`.

Written by the reviewer on 2026-12-08.

**Lens:** the edit against `reviewer-1` of #637's [review](../../../../../.plan/reviews/size-rebase-1/review-claude.md), against [`DRD-76`](../../decisions/DRD-76.md), and against the record's form. The pull request changes records only.

**Verdict: accepted at `4a81df351`.** There is no finding.

- **`verify` run [48139490598](https://github.com/ausginer/material-x/actions/runs/48139490598) passed on the head,** in its records-only form. `scope` passed, and so did `records`, whose `just fmt-check` reports every file formatted. The other jobs were skipped.

## `reviewer-1`, answered

`reviewer-1` required that _"a reader of `DRD-68` property 3 learns there that `DRD-76` amends it"_.

- **Property 3** now ends with _"(Amended 2026-12-07 by `DRD-76`: until release, a change that grows no row also moves each ceiling above its reading down to it, whoever decided the change.)"_. That is `DRD-76` property 1's rule, of a unit _"whose change makes no row grow, whoever decided the change"_. The date is `DRD-76`'s, as `DRD-68`'s status already gives it, and the mark's link to `DRD-76.md` resolves in the decisions directory.
- **The status line** has the full stop after _"(§Disposition of the size acceptance cleanup report)"_ that the review noted.
- **Nothing else changes.** The diff is those two lines.

## The record's form

- **The mark follows the existing inline form,** an italic, dated parenthesis at the end of the amended text, as in `repo:RD-125`'s _"(Amended 2026-12-05.)"_.
- **The edit is non-substantive.** It adds a pointer and a statement of `DRD-76`'s amendment, which `DRD-76` and `DRD-68`'s status already carry, and removes no text from property 3. So it mints no decision, and no earlier text needs quoting at the end.

## Scope

- **Read:** the diff, `DRD-68`'s status and properties, `DRD-76`'s properties 1 to 5 on `main`, the review that `reviewer-1` is in, and `verify`'s jobs on the head.
- **Not read:** drag's code. The edit changes no requirement, and `DRD-76`'s implementation was reviewed in #637 and #642.
