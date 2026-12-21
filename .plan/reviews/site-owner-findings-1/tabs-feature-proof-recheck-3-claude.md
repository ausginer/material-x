# #884 (Closes #852), a component page's tabs: third recheck of the feature proof

**Files read at `be24ab90a`**, the head of `repo/site-tabs-1` and of #884, in slot e. Written by the reviewer on 2026-12-21, on the coordinator's task. It is limited to what the plan's [_Unit 3's fourth ruling_](../../site-owner-findings-1/site-owner-findings-plan.md#unit-3s-fourth-ruling) lists: the merge of `main`, `recheck-3` and `recheck-4` of the [second recheck](tabs-feature-proof-recheck-2-claude.md) at `da408b93a`, the rows in parts with M1, MC and MF, and `verify`.

**Governing records:** [#852](https://github.com/ausginer/material-x/issues/852) r4, with decisions at `ef2dda63d`: [`RD-190`](../../decisions/RD-190.md), [`RD-200`](../../decisions/RD-200.md), [`RD-201`](../../decisions/RD-201.md) and [`RD-202`](../../decisions/RD-202.md). The implementer's [report](../../site-owner-findings-1/tabs-report.md#the-second-rechecks-recheck-3-and-recheck-4-and-main-merged-again), with [its readings](../../site-owner-findings-1/checks/tabs-rd202-served-row.txt).

**Verdict: accepted at `be24ab90a`. No finding.** `recheck-3` and `recheck-4` are repaired, the merge keeps both sides, the rows in parts still catch what they caught, and `verify` passes.

## Scope

- **Read:** the merge `1fab311df` against its parents `ef2dda63d` and `2174350cd`, the commit `be24ab90a`, and `main`'s change to `tests/support/serve.ts`, whose option the rows use.
- **From CI:** `verify` run [50865851112](https://github.com/ausginer/material-x/actions/runs/50865851112) on `be24ab90a` passed. `components.node.test.ts` passes with 200 rows in the `chromium` job, and with 198 (2 skipped) in the `firefox` and `webkit` jobs. `home.node.test.ts`, which has HM1's row, passes with 64 in each.
- **Ran locally,** one engine at a time ([transcript](checks/tabs-recheck3-mutations.txt)). Another slot ran the site's rows when these began.
  - **Chromium:** `components.node.test.ts` with the site's own config and global setup, 200 of 200.
  - **The three engines:** CC4 unmutated, 62 of 62 in each, and seven mutations.
- **Baselines:** no proposal is owed. The site has no baselines, and the branch changes no file of `material-x` against the `main` that it merged. Nothing was inspected.
- **Not covered:** the source of the tabs, which doesn't change, and the properties that the second recheck read. `main` is now at `7183c64d7`, with #897 and #905, and this recheck and the `verify` run read the head with `main` at `2174350cd`. GitHub reports no conflict.

## What had to hold

| What | Reading |
| --- | --- |
| The merge keeps both sides | **Holds.** Both sides changed two files, the plan and `components.styles.css`. Every other file that one side changed is that side's version. The plan was the only conflict. Its status names units 3 and 5 and all seven decisions, and the sections of units 3 and 5 follow one another whole. `components.styles.css` merged without a conflict, and takes `main`'s comment on the choices' group. |
| The tabs' source doesn't change | **Holds.** From `da408b93a` to the head, `packages/site/src` changes only by `main`'s #894 and #890, and `section-bar.ts` and `[name].astro` not at all. |
| `recheck-3`: a row reads the tabs after Back, Forward and an address change | **Repaired.** One row reads the last drawn frame after each of four steps Back and two Forward between the tabs' addresses. The other reads it after the address changes to `#accessibility-title`. Each asks for the bar drawn, and for one section shown, whose tab alone is drawn as selected and has `aria-current`, as #852 r4 words it, with the script served. MI fails these two rows, and no other, in each engine. |
| `recheck-4`: the comment says that ME is caught in WebKit alone, and why | **Repaired.** The comment above the drawn-tab rows says so, gives the reason as what the readings suggest, and names the three pauses that `serveInParts` makes. ME fails 7 rows in WebKit and none in Chromium or Firefox. |
| The rows in parts serve the page without the expect link, and their comments say why | **Holds.** `serveInParts`, `serveInScript` and _should draw no other section while the page of … arrives in parts_ use `isWithoutExpect`. The rows of whole loads keep the link. With the link put back (LK), the 6 stall rows and the print row fail in Chromium and WebKit, because no frame is drawn inside the script, and none fails in Firefox. That is the reason that the comments give. |
| M1, MC and MF are caught by the rows in parts | **Holds** in each engine, as the table below says. |
| `verify` | **Passes** on the head. |

## Mutations

**Repeated in the three engines:**

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| M1: `cf0c8e0a3`'s rule alone | the 6 stall rows | the same | the same |
| MC: the tabs as built while the element isn't parsed | 3: `#accessibility-title` in parts | the same | 6: the same, and its 3 whole loads |
| MF: no observer | 6: `#playground-title` and `#accessibility-title` in parts | the same | the same |
| MI: Back, Forward and an address change enable the hold again | the 2 new rows | the same | the same |
| ME: the section shown before its tab while the element arrives | none | none | 7: `#accessibility-title` in parts, held, refused and served, and whole, refused and served; `#playground-title` whole, held and served |
| LK (mine): the rows in parts keep the expect link | 7: the 6 stall rows, and print | none | 7: the same |
| LKMF (mine): LK and MF | 13: LK's and MF's | 6: MF's | 13: LK's and MF's |

**Read from the implementer's record:** MA and M8, in the three engines, and M2, in Chromium. The second recheck repeated all three in the three engines.

- **ME's rows in WebKit differ between runs:** 5 in the implementer's run and 7 here. A whole load catches it only when WebKit happens to draw between the element and the callback, as the comment says of whole loads. No finding.
- **MC's 3 whole loads in WebKit** are the same effect. The loads in parts catch MC in each engine, so no engine depends on them.
- **LKMF:** MF's 6 rows fail with the link too, in each engine. So the link takes nothing from MF's reading, and it is the stall rows and the print row that need the page without it.

## Next

The unit is accepted, and #884 may be proposed for merging. The plan's status sentence still says that unit 3's remediation is the implementer's, which is the architect's to change.
