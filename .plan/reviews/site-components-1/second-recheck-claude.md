# #743, the Components page and the component pages (S3): recheck of recheck-1 to recheck-3

**Files read at `cc2391a0c`**, the head of `repo/site-components-1` and of #743, in slot g. Written by the reviewer on 2026-12-16, on the coordinator's task. **Change reviewed:** `1f8168dd9..cc2391a0c` under `packages/site`, with the record's changes.

**Governing records:** [`repo:RD-172`](../../decisions/RD-172.md) property 14 with its third amendment of 2026-12-16, the plan's [_Ruling on the recheck_](../../site-components-1/site-components-plan.md#ruling-on-the-recheck) with CC12 and CP6, the [last recheck](recheck-claude.md) at `1f8168dd9`, and the implementer's [report](../../site-components-1/site-components-report.md#the-rechecks-three-findings).

**Verdict: accepted at `cc2391a0c`, within the three findings.** The three are repaired, in Chromium, Firefox and WebKit. `verify` passes on the head. No new finding.

## The three findings

| Finding | State | What was read, in the three engines |
| --- | --- | --- |
| recheck-1 | repaired | CC12 fails with the playground's rows of choices as at `94b52b6ef`, and with `overflow-x: hidden` on the rows of choices. Both survived the last recheck. On the unmutated build, at 360px, a mouse wheel over each row of choices of _/components/_ and of five component pages brings its last choice whole into the row, and a press there selects it |
| recheck-2 | repaired | CP6 fails at its four widths without the rule for the width of `mx-tabs`, which survived the last recheck. The row's own walk now reads inside the 30 `display: contents` hosts, and finds nothing cut on the unmutated build |
| recheck-3 | repaired | On the 28 pages, at ten widths from 360px to 1280px, each of the 98 labels of choices is whole on one line, with the fonts and without them, and with scripts disabled. No page scrolls sideways. Scrolled to either end, each row leaves at least 7.6px beside its first and last choice, and the focus indicator takes 5px |

- **How far CP6 reads.** I made the box inside each of the 30 hosts 4px wide, one at a time. The row's walk reports 29. The other is the FAB that holds an icon and no label. Its icon's box shrinks with it, so nothing is cut as the row defines it ([reading](checks/second-recheck-fab-chromium.txt)). It isn't a gap.
- **`white-space: nowrap` left out is sound.** Property 14 asks for the result, and `inline-size: max-content` alone gives it in each reading above. `white-space: nowrap` in its place fails the focus indicator's sentence in the three engines.
- **The third amendment's status sentence** is in `RD-172`, and names #743.

## The five rows that failed in the implementer's run

They pass in CI. The `chromium` job of the run on this head ran the site's 503 tests, and all pass: PL-7's, CP6's at 1280px, CC7's and SP16's are among them. CP6's and CC7's also pass in my unmutated run. No assertion on a page's content failed in the implementer's record. I didn't reproduce the failures, so their cause stays unproven.

## Mutations

**Repeated in the three engines,** each with its row failing in each: the implementer's eight of CC12 and three of CP6.

| Mutation | What fails, in each engine |
| --- | --- |
| `overflow-x: hidden` on the rows of choices | the reach of a choice, at 360px and 412px |
| the playground's rows of choices as at `94b52b6ef` | the same, at `/components/button-groups/` |
| `overflow-x: clip` on the rows of choices | the same, and the focus indicator |
| the labels allowed to wrap | the labels at 360px and 412px, on `/components/` and `/components/sliders/`, and the focus indicator |
| `white-space: nowrap` in place of `inline-size: max-content` | the focus indicator alone |
| a variant instance as wide as its content | the page's width, at 360px, 412px and 599px |
| the 840px query removed | the columns at 840px and 1280px |
| tiles narrower than 200px | the tiles' column at 360px |
| the rule for the width of `mx-tabs` removed | CP6 at its four widths |
| the navigation rail's preview as it was | CP6 at its four widths |
| a tag that widens its tile | CP6 at 840px and 1280px |

**The review's own:** the rows of choices without their padding at the two ends, `padding: 8px 0`. The focus indicator's rows fail in the three engines.

**Read from the implementer's record:** none. The other rows' mutations aren't in this recheck.

Four of the seven builds held two or three mutations, so a failure there is attributed by its row and its message ([groups](probes/second-recheck-mutation-groups.json.txt), [transcript](checks/second-recheck-mutations.txt)). In the build with the narrower tiles, CP6 fails too, because the previews are then narrower than their content.

## Scope

- **From CI:** `verify` run [49841539894](https://github.com/ausginer/material-x/actions/runs/49841539894), whose head is the reviewed head. `components.node.test.ts` passes in `firefox`, `webkit` and `chromium`, 109 tests in each ([readings](checks/second-recheck-ci-verify.txt)).
- **Ran in slot g, on fresh builds:** `components.node.test.ts` unmutated in Chromium, 109 of 109 ([transcript](checks/second-recheck-unmutated-chromium.txt)); the mutations; and the [probe](probes/second-recheck-choices.ts.txt), one engine at a time ([Chromium](checks/second-recheck-probe-chromium.txt), [Firefox](checks/second-recheck-probe-firefox.txt), [WebKit](checks/second-recheck-probe-webkit.txt)). The mutations ran with the script of the last recheck, `probes/recheck-run-mutations.ts.txt`. The slot's site was built again without mutations at the end.
- **Read:** the whole diff of `packages/site` since `1f8168dd9`, which is one rule of CSS and the rows, and the amendment. The merge of `main` has no conflict resolved by hand.
- **Viewed, in the three engines with the fonts, at 360px:** the filter and the Sliders page's _Size_, scrolled to the end with the last choice focused. The labels and the indicator are whole.
- **Baselines:** the branch changes no visual test and no baseline. None is owed, and the `baselines` pass wasn't launched.
- **Not covered:**
  - everything outside the three findings, which the last recheck read at `1f8168dd9`;
  - what `main`'s merge brought from material-x, beyond the rows that pass on it;
  - labels with the fonts and scripts disabled together;
  - scrolling a row by touch, and real devices;
  - the arrow keys' focus on a choice that is partly outside its row, which the ruling leaves out;
  - widths under 360px, and zoomed or enlarged text;
  - Home's eight tiles with HM8, which aren't in this unit.
