# #794, the site's Home and Get started (S4): recheck of what changed since `3aed48553`

**Files read at `95aaec64e`**, the head of `repo/site-home-1` and of #794, in slot b. Written by the reviewer on 2026-12-17, on the coordinator's task. The [last recheck](recheck-claude.md) read `3aed48553`.

**Governing records:** [`repo:RD-173`](../../decisions/RD-173.md), [`repo:RD-186`](../../decisions/RD-186.md), [`repo:RD-187`](../../decisions/RD-187.md), [`repo:RD-170`](../../decisions/RD-170.md), the [plan](../../site-home-1/site-home-plan.md) with its last two rulings and _The eight tiles, after #743's merge_, PK12 in the [picker's plan](../../site-picker-1/site-picker-plan.md#rows), and the implementer's [report](../../site-home-1/site-home-report.md).

**Verdict: the site's pages are accepted at `95aaec64e`.** Each changed part does what its record asks, in the three engines. One new finding is about a row and not about the page: in WebKit, HM9 can run out of time on a busy machine. Whether #794 waits for it is the architect's to say.

| Finding | Tier | State, and whose it is |
| --- | --- | --- |
| `reviewer-5`: the bar marks a theme that another tab stores while Home loads | A | repaired, as `RD-186` decides |
| `reviewer-6`: no row fails when Home takes the stored seed for a pick | B | repaired |
| `reviewer-7`: in WebKit, HM9 waits for a state that Playwright may never report | B | new. The repair is the implementer's, and its time the architect's |

## What changed, and what was read

- **`RD-186`, another tab's theme: right.** The bar, the text and the page keep the theme that the head's script applied, before the upgrade and after it. One press on the other tab's seed picks it.
- **`RD-187`, the _Dark_ switch: right.** A press changes the scheme alone and asks for no file, also from the keyboard, with a dark system, after a reset in the other tab, and whether the other tab picked during the load or after it. The palette icon then gives the stored theme, and so does a reload. A pick of a variant keeps the page's seed.
- **The eight tiles: right.** At 201 widths from 320px to 1920px, every row of tiles is full, no tile is under 201px wide, each preview is whole, and nothing overflows. There are two columns from a window of 448px and four from 984px. The eight links are named by their component and status, and no control of a preview is exposed or takes Tab.
- **The tiles' styles: unchanged by their move** to `tile.styles.css`. `/components/` draws with the same rules.
- **The merges: sound.** `a516c5f56` had no conflict. Each of the ten resolutions in `500d7d1c3` keeps both units' changes. Against `main`, S3's source changes only as the report says: one size check, the unit of a size written by the page, and the moved styles.
- **PL-7's limit of 240 s: sound.** The two rows take 58 s and 59 s in CI. The limit isn't part of what they assert.

## Finding

### In WebKit, HM9 waits for a state that Playwright may never report: `reviewer-7`, tier B

- **Current behavior.** Each of HM9's three rows waits for Playwright's `networkidle` on Home. On a busy machine, Playwright often doesn't report it in WebKit, and the row ends at its limit of 30 s. Unmutated, all three failed so beside three other WebKit loops. With nothing of this review's beside them, they passed in 3 runs of 3, and then one of them ran out of time under a mutation that doesn't touch it.
- **The page is right.** In such a load every element is defined, every request that Playwright saw has ended, and the presses on _Dark_ and on Blue do what they should, in 77 loads of 77.
- **How often.** With four loops side by side, 116 of 250 loads of Home didn't get there in 10 s, 13 of 250 of `/components/`, and none of 250 of `/roadmap/`. Without Playwright's routing of the site's own requests it was 117 of 250.
- **Where it comes from.** HM9 has had this wait since S4's first rows, and the earlier reviews missed it. #743's row on `/components/` has the same wait, on `main`. Whether the tiles made it more frequent on Home wasn't read. Why Playwright doesn't report the state wasn't found.
- **Why it is a problem.** `verify` has to pass on the head before anything merges, and this row can fail there with nothing wrong. It passed in `verify`'s run on `226df8810`. It also hides what a mutation does: in this review's first run, HM9 failed in WebKit twice in cases that the mutation doesn't touch.
- **Evidence.** The [WebKit readings](checks/recheck-2-webkit.txt), sections 1 to 3.
- **Required property.** In each engine, HM9 fails when Home asks for the picker's script or the schemes too early, and for no other reason, however busy the machine is.

## Read, and no finding

- **A press on the variant that is already selected is a pick.** It loads the picker and replaces the theme that another tab stored, though nothing changes on the page. A press on the selected seed does nothing, because it is a radio. `RD-186` property 3 and `RD-187` property 2 allow this.
- **A WebKit page that stopped answering.** In 6 runs of this review, all in its first quarter of an hour, a press on _Dark_ after another tab's pick got no answer. In two of them the page was asked in another way, and it didn't answer either. It happened on Home only. It didn't happen again in more than 70 runs of the same steps on Home, also under load. The feature proof saw a stall like it on a page without the bar. The cause wasn't found, so a fault of the page isn't excluded ([readings](checks/recheck-2-webkit.txt), section 4).

## `verify`

**Passed in full on `226df8810`:** run [49880963522](https://github.com/ausginer/material-x/actions/runs/49880963522). Firefox's and WebKit's unmutated pass is read from it: `picker` with 58 rows, `home` with 60 and `components` with 109, the same counts in each engine. The head adds records only, and its reduced run [49894845032](https://github.com/ausginer/material-x/actions/runs/49894845032) passed.

## Mutations

- **Repeated in the three engines:** the implementer's 13 witnesses of PK12, four of HM8, four of HM9, and those of SR1 and SR2. Each fails its row in each engine ([output](checks/recheck-2-mutations.txt)). HM9's results in WebKit are from a second run, for `reviewer-7`'s reason.
- **The review's own** ([script](probes/recheck-2-mutations.ts.txt)):
  - R10, an early seed taken with the starting variant, and R11, the stored theme taken over the first pick, fail PK12. R11 fails HM9 too;
  - R13, Home's entry without the slider that a preview draws, fails the site's build;
  - **R12 survives in the three engines,** and isn't a finding. It gives four columns from a list of 700px, where a tile is 166px wide. At HM8's 840px the list is 696px wide, so none of the plan's four widths shows it. The page is right at each width that the probe read.
- **Read from the implementer's Chromium record:** HM2's three. The other witnesses are of files that the changes don't touch.

## Scope

- **Read:** the branch's own commits since `3aed48553`, the resolutions of both merges, and the difference from `main` in the files that #743 and S4 share.
- **Ran in slot b:** Chromium's whole suite, 596 rows in 17 files ([output](checks/recheck-2-unmutated.txt)); the mutations above; and the [probes](probes/recheck-2-probes.ts.txt) in the three engines, with the same [readings](checks/recheck-2-probes.txt) in each. Other sessions used the machine at the same time.
- **Looked at:** the report's four screenshots of Home with the tiles.
- **Not covered:**
  - #814, and the tile that is 8px taller than its card, which are registered or being registered;
  - #743's own pages, beyond what the merge changed in them;
  - the measurement, which is read and not repeated;
  - real Safari.
- **The baselines.** The unit changes no package with visual rows, so it owes no proposal. The `baselines` pass wasn't launched.

## Next

The architect says whether #794 waits for `reviewer-7`'s repair. If it doesn't, the finding needs an issue.
