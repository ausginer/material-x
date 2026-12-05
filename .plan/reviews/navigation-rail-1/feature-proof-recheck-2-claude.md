# PR #525 — second recheck: the repair of recheck-1 and recheck-2 (`repo:RD-105`, #521)

**Files read at:** `2e5dcaf3a`, the head of PR #525 (`material-x/navigation-rail-1`), in slot e, on 2026-12-05. The [recheck](feature-proof-recheck-claude.md) read `11e4f90e3`. Since then, `abd1cca41` merges baselines proposal #526, which adds the rail's four references and nothing else, and `2e5dcaf3a` is the implementer's repair, with the [report's _Repair of the recheck, 2026-12-05_](../../navigation-rail-1/navigation-rail-report.md#repair-of-the-recheck-2026-12-05). The head didn't change during this recheck.

**Subject:** recheck-1 and recheck-2, against [`repo:RD-105`](../../decisions/RD-105.md) property 7 as amended on 2026-12-04, and [`documentation.md` §6](../../../.agents/docs/documentation.md#a-decisions-status). From `11e4f90e3` to `2e5dcaf3a`, `packages/` changes only `navigation-item.ts`'s JSDoc, `navigation-rail.mdx` and the four PNGs from #526.

**Verdict: both repaired. `verify` failed on the head, on one visual row outside the unit.** The rail's rows, its four new baselines among them, pass in each engine's job. Nothing is accepted until a run passes on this head.

## recheck-1 (B): repaired

- `navigation-rail.mdx` line 164 now reads: _"In the collapsed rail, a badge overlaps its icon's top trailing corner. In the expanded rail, it follows the label."_ That is property 7's _"In the collapsed rail it overlaps the icon's top trailing corner … In the expanded rail it follows the label"_.
- The delta _"In the expanded rail, the badge stays at the icon's corner …"_ is removed. The remaining deltas don't touch the badge.
- `navigation-item.ts`'s `@slot badge`: _"It overlaps the icon's top trailing corner, except in an expanded `mx-navigation-rail`, where it follows the label. It is read after the label."_ It agrees with property 7 and with `RD-99` property 8, which the amendment keeps for the bar. `aube exec just build-cem` in slot e regenerated `custom-elements.json` (untracked). The item's `badge` slot carries the new text there, so the API table does too.
- **Searched for others:** `git grep "icon's top trailing corner"` in `packages/material-x`. The one hit left in documentation is `navigation-bar.mdx` line 115, on the bar's page: _"which the item places at its icon's top trailing corner"_. It is true of the bar, whose badge doesn't move (`RD-105` property 7, last sentence). The rail's page gives its own placement and links to the bar's page only for the item. Not a finding. The other hits are comments on the offsets in the item's styles and the rows, which hold in both layouts.

## recheck-2 (C): repaired

The amendment's paragraph in `RD-105` now ends _"**Unimplemented:** … on this branch. **Implemented** by #525."_ It keeps the sentence it follows, as §6 asks.

## `verify`

Run [47534616097](https://github.com/ausginer/material-x/actions/runs/47534616097) on `2e5dcaf3a` (`pull_request`) **failed** ([extract](checks/verify-47534616097.txt)). It is the first run with the rail's baselines in place.

- **passed:** `scope`, `static`, `system-deps` (3), `docs`, `measurements`, `firefox` and `webkit`. **Skipped:** `records` and `deploy`;
- **`chromium` failed one row:** `tests/button/split-button.visual.browser.test.ts`, _"should match the sizes, closed and open"_. 4 pixels (ratio 0.01) differ. In the run's `screenshots` artifact, the [diff image](checks/verify-47534616097-split-button-diff.png) shows them as single anti-aliasing pixels at the edges of the rounded containers. Every other row of 8314 passed or was skipped, among them the rail's four visual rows against the references #526 merged, and every navigation file;
- **outside the unit:** the branch changes no split-button source, style, row or reference. The same row passed in the branch's `chromium` jobs on `11e4f90e3` (47444165536) and `7dfd4fb90` (47432223718). Between `11e4f90e3` and `2e5dcaf3a`, `packages/` changes only the JSDoc, the page and the rail's PNGs. No open issue names this row. The rule names a failure outside the affected files and doesn't count it against the unit's rows. It still blocks the gate, which needs a passing run on this head.

**Proposed for the architect:** the split button's sizes row failed once in CI on code that passes elsewhere, by 4 edge pixels. Whether that is a recurring instability, and whether it is a finding, is the architect's call.

## Scope

**Covered:** the four changed files against the two findings and property 7. A search of the package for the old placement text. The regenerated manifest's slot text. `verify`'s jobs, and the failing row, its diff image and its history on this branch.

**Not covered:**

- No rows or mutations ran locally. `2e5dcaf3a` changes no drawing and no behaviour.
- The rendered Storybook page.
- The rail's new baselines as images, which the recheck read in #526 at `9ff1dddb7`.
