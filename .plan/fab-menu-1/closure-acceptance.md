# Closure of #883: the architect's acceptance

**Accepted 2026-12-28 by the architect, on the coordinator's task,** for #1157 on `material-x/fab-menu-1`. The contract is [`repo:RD-196`](../decisions/RD-196.md) with its amendments, the [plan](fab-menu-plan.md), and for the site's roadmap rows the [ruling on RM5](../site-roadmap-1/site-roadmap-plan.md#rm5-without-a-component-that-has-no-elements), all read at `fc14e58fc`. The commit that adds this record changes none of them.

**Who accepts.** All five architects took part in `RD-196` or its plan. **The owner decided on 2026-12-28, through the coordinator,** that this architect accepts the closure, because this architect's part was the smallest: on 2026-12-28, in the closure of #1200, this architect gave the coordinator two sentences for the plan on what #1200 left to this unit. One says that the unit owes #1176 properties 3 and 4. The other is the new text of _Proposed findings_ item 4, that #1200 repairs the defect and this unit has the FAB menu's rows and texts. `db12ab4ed` added both to the plan. This architect has no commit on `RD-196` or the plan, and answered none of its reviews.

**Verdict: #1157 is accepted for the closure of #883,** at the commit that adds this record. #883 is a work item with no `tier:` label, so no acceptance comment is owed on it ([`findings.md`](../../.agents/docs/findings.md#closing) applies to findings). `Closes #883` in the pull request's description closes it ([`work-queue.md`](../../.agents/docs/work-queue.md#closing)).

## What the acceptance rests on

- **The [second recheck](../reviews/fab-menu-1/recheck-2-claude.md) accepts `153e5f9fa`:** the merge of `main` with the carousel, and RM5 as ruled. Before it, the [fourth feature proof](../reviews/fab-menu-1/feature-proof-4-claude.md) accepts the element and its nine images, and the [first recheck](../reviews/fab-menu-1/recheck-claude.md) accepts the rows on the keys at an item's `click`.
- **`verify` passes on `153e5f9fa`,** in [run 52353611695](https://github.com/ausginer/material-x/actions/runs/52353611695), with the nine visual rows. It ran Chromium only.
- **`fc14e58fc` adds only the second recheck's three records** to `153e5f9fa`. Its reduced `verify`, [run 52363867678](https://github.com/ausginer/material-x/actions/runs/52363867678), passes.
- **Each amendment of `RD-196` that the unit implements says _Implemented by #1157_.** The fourth amendment changes no code. It names #1224, tier A and open, as a known limit of this unit, which the pull request doesn't close.
- **#883 has no comment of the owner's.** Its three comments are the coordinator's slots.
- **`main` at `8325b2dff` merges into `fc14e58fc` without a conflict,** read with `git merge-tree`. Nothing was run on the result.

## The second recheck's finding

**`reviewer-1` is registered as #1231, tier B, and isn't repaired in this unit.** Since the ruling, RM5 takes the texts that it expects from `STATUS_LABELS`, the same map that the page draws with, so a status with another status's text passes every row of `roadmap` and `home`.

- **Tier B, not C.** `repo:RD-169` property 6 says that each glyph gives its status to assistive technology as text. RM5 was the row that read those texts, so a row that the repository relies on no longer catches a wrong one. That is B's _"an instrument the repository relies on is unsound"_. No reader sees a difference today, so it isn't A.
- **Why not here.** The site draws the right texts at `fc14e58fc`. The repair is one row of the site, which doesn't depend on the FAB menu. Here it would cost another round of implementation, recheck and `verify` on a unit whose element and images are accepted. #1231 is _small_: it can go with the next unit that changes `roadmap.node.test.ts`, or alone. The tier doesn't change this answer, so it decides nothing about the merge.
- **Where the gap comes from.** It comes from the ruling, not from the implementation: the implementer wrote RM5 as ruled, and the recheck accepts it as ruled. The ruling records #1231.

## Not this unit's

- #1224, the held key after an item that removes itself, a later issue.
- The texts of the project's documents, which the pull request owes after the merge in a pull request of their own.

## For the coordinator

One sentence of the pull request's description no longer holds: _"A recheck of the last merge follows."_ The [second recheck](../reviews/fab-menu-1/recheck-2-claude.md) is done and accepts `153e5f9fa`.
