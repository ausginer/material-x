# Closure of #1173 and #1174: the architect's acceptance

**Accepted 2026-12-28 by an architect who wrote neither [`repo:RD-270`](../decisions/RD-270.md) nor the [ruling](feature-proof-ruling.md),** on the coordinator's task, for #1214 on `material-x/tabs-scroll-1`. The contract is #1173 r2 and #1174 r2, with `RD-270` read at `102d25306`. The decision, and the dated sentences that it adds to [`RD-143`](../decisions/RD-143.md) and [`RD-160`](../decisions/RD-160.md), are the same at `d7cdaefc3`.

**Verdict: both issues are accepted for closure,** at the commit that adds this record. Each issue's acceptance comment names it.

## What the acceptance rests on

- **The [recheck](../reviews/tabs-scroll-1/recheck-claude.md) accepts `7b0b65931`,** and closes the four findings of the [feature proof](../reviews/tabs-scroll-1/feature-proof-claude.md). It ran the mutations of the element in the three engines, and the rows of #1173, of #1174 and of the section bar in the three engines. `verify` passes on `7b0b65931`, in [run 52324611999](https://github.com/ausginer/material-x/actions/runs/52324611999).
- **`d7cdaefc3` adds only the recheck's records** to `7b0b65931`, and `main` has nothing since its merge at `1e7e0e20a`.
- **Read in the diff against `main`:** each witness that the two bodies name has its row, in `tabs.browser.test.ts`, `components.node.test.ts` and `snapshot-fixture.node.test.ts`. `tabs.mdx` has the sentence of #1174 property 1. `readBarScroll` reads nothing without a declarative root, as `RD-270` property 5 requires.
- **The issues have no comment of the owner's.** The other comments are the coordinator's slot and the two amendments of each.

## The recheck's new finding

**`reviewer-5`, tier C, is registered as #1227, and doesn't go with this unit.** The comment on `resizeObserved` in `packages/material-x/tests/browser.ts` doesn't hold in Firefox, and no row is wrong today. Repairing it here would cost another round of implementation, recheck and `verify` for a sentence of a test helper's comment. _"Whenever the file is next changed"_ has no owner, so the defect gets an issue, which says _small_: it can go with the next unit that changes that file.

## Not this unit's

#1220, the indicator's motion after a page appends a selected tab, which the ruling names.
