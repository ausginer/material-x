# PR #1241, the tabs' indicator and the bar's first position (#1233, #1234): recheck

**Files were read at:** `f431a1c98`, the head of `material-x/tabs-first-position-1` and of #1241. The repair is `8d888edb6`, and the rows are at `3184ed68e`. The base is `f22b69630`. Mutations and probes ran in the slot, and each was reverted.

**Governing records:** [#1233](https://github.com/ausginer/material-x/issues/1233) revision 1 and [#1234](https://github.com/ausginer/material-x/issues/1234) revision 2, with [`repo:RD-160`](../../decisions/RD-160.md) property 8 and [`repo:RD-270`](../../decisions/RD-270.md) properties 2 to 4, and their rulings up to 2026-12-29. The scope is the end of the [ruling](../../tabs-first-position-1/feature-proof-ruling.md#what-the-implementer-owes) on the [feature proof](feature-proof-claude.md). The [report](../../tabs-first-position-1/tabs-first-position-report.md) was read as a claim.

**Verdict: #1233 revision 1 and #1234 revision 2 are proved at `f431a1c98`,** for `mx-tabs` and `mx-link-tabs`, in Chromium, Firefox and WebKit. `proof-1` to `proof-4` are repaired, and I agree with the ruling on `proof-5`. I found no wrong behavior. Two findings are left, on the rows (recheck-1) and on a comment (recheck-2). The architect rules on whether recheck-1's rows are owed in this unit.

**`verify` passes on this head,** with the tests in Chromium ([run 52589660044](https://github.com/ausginer/material-x/actions/runs/52589660044)). Its Firefox and WebKit jobs are skipped, so I ran those engines locally. The unit has no baselines proposal, and its description names no changed image.

## Findings

### Three lines of the first position are needed, and no row fails without them

**recheck-1, tier B, on the rows, as `proof-4` was. The code is right. It is routed to the architect.**

- **What I read:** each of these mutations passes all rows of the tabs' three files, in the three engines ([mutations](checks/recheck-mutations.txt)). A [probe](probes/recheck-survivors.browser.test.ts.txt) shows what each line does, the same in the three engines and for both elements ([readings](checks/recheck-readings.txt), part 5):

  | Without | The page | The bar, at the head | With the mutation |
  | --- | --- | --- | --- |
  | `kept = 0` in `useBarScroll.ts` | Upgrades a bar without a selected tab, which the visitor had scrolled to 300px. The visitor scrolls it to 100px, and the page appends a selected tab | Stays at 100px | Goes back to 300px |
  | `start()` after a selection, in `TabsCore.ts` | Selects a hidden tab, and shows it frames later | Stays at its start | Goes to the tab |
  | `start()` after a read of the items, in `TabsCore.ts` | Appends a hidden, selected tab, and shows it frames later | Stays at its start | Goes to the tab |

- **What requires the lines:** `RD-270` property 3 for the first, and property 4 for the other two: an item that isn't rendered moves nothing, also when it is shown later.
- **This unit causes it for the two calls of `start()`.** At `f22b69630`, each of these two mutations fails a row for each element. The indicator's frame now also gives the bar its position, so those rows pass without the calls. The first line had no row at `f22b69630` either.
- **Why it is a problem:** the two calls now look redundant, and a later unit could remove them with every row passing.
- **Required property:** a row fails without each of the three lines, or the architect rules that none is owed.

### A comment says that any selection before the first frame moves the bar

**recheck-2, tier C, on the JSDoc of `useTabsBehavior` in `TabsCore.ts`.** It says that the bar starts where the visitor scrolled it, _"unless the page selects an item before the first frame"_. By `RD-270`'s ruling, and in each of my readings, a tab that the page selected and left, or removed, doesn't move the bar. The JSDoc of `useBarScroll` says it right. **Required property:** the comment names the item that is selected in that frame.

## The findings of the feature proof

| Finding | State | Evidence, in the three engines and for both elements |
| --- | --- | --- |
| `proof-1`, a visitor's place is left | Repaired | My cases "visitor" and "scrolled by the visitor" stay at 300px, and a tab out of view that the page selects is shown. The rows fail on `6262be76c` |
| `proof-2`, the content gets shorter | Repaired | My cases "shorter" show the first tab. The row fails on `6262be76c` and on `f22b69630` |
| `proof-3`, a row that fails at random | Repaired | In WebKit, 119 of 320 first frames had no sheet. The former reading fails in each of them, and the present one passes in all 320 |
| `proof-4`, no row needs the line on `latest` | Repaired | The new row fails without the line |
| `proof-5`, a selection in the page's own resize observer | Settled by the ruling | Below |

The ruling's probe is right in each of its cases too, also in right-to-left text ([readings](checks/recheck-readings.txt), part 1).

**On `proof-5`, I agree with the narrower property:**

- **The code meets it.** The motion starts at the former tab in this case, as `RD-160` now says, and the indicator ends in its right place.
- **The reason holds.** Nothing tells the container that a frame was painted, and each way to wait for that loses a motion from a tab that the visitor saw. I reason this from the order of a frame's steps, and tried neither way.
- **The case is named narrowly enough.** I know no other callback of a page that runs between the container's observer and the paint. An intersection observer's callback runs in a later task.

## What the implementer didn't run on the present code

| What | Result |
| --- | --- |
| The report's 15 files, with the shared files and the visual contracts ([totals](checks/recheck-suites.txt)) | No failure. Chromium 1394 passed; Firefox 1203 passed, 191 skipped; WebKit 1198 passed, 196 skipped |
| The site's rows of #1173 and #1174 | 7 of 7 in each engine |
| #1228's probes, a page for each reading ([readings](checks/recheck-pages.txt)) | Each is as the rulings say, in 372 pages of WebKit, 62 of Chromium and 62 of Firefox |

**In WebKit,** 45 of the 96 pages that read a first position drew the tab without its sheet, and none stays cut off. Each of the 14 rows that the remediation adds or repairs passes alone in its page, three times.

## A page that asks for no frame, in WebKit

**The bar never waited without the step that `RD-270` names.** The [probe](probes/recheck-idle.browser.test.ts.txt) asks for no frame for 400ms ([readings](checks/recheck-readings.txt), part 4):

| The page | Readings | The bar waits at its start |
| --- | --: | --: |
| Selects a tab, leaves it and appends a selected one | 96 | 17 |
| Selects a tab, removes it and appends a selected one | 96 | 14 |
| Eight other changes, without a tab that it selects and leaves | 768 | 0 |

- **The tab is shown** in each of the 31 readings once the probe asks for frames.
- **Two of the 17 are in a frame's callback.** #1234 says that the case was read only outside one. The ruling doesn't depend on it.
- **The 768 say little about the wait itself,** because WebKit drew no tab without its sheet in them. In the architect's readings, 14 of the 20 pages of #1234's main case did have such a frame, and the bar showed the tab in each.

## Mutations

The counts are of failing rows, of 187 ([rows](checks/recheck-mutations.txt), [script](probes/recheck.mjs)). **Repeated in the three engines:**

| Mutation | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| The source of `f22b69630` | 26 | 26 | 28 |
| The source of `6262be76c` | 8 | 8 | 8 |
| A read keeps a `latest` that has left the bar | 2 | 2 | 2 |
| A tab without its sheet has a box for the bar | 6 | 6 | 10 |
| The indicator's frame gives the bar no position | 6 | 6 | 8 |
| An indicator without a box counts | 4 | 4 | 4 |
| The bar also moves before its first frame | 8 | 8 | 8 |
| The page's selection doesn't come before the visitor's place | 2 | 2 | 2 |
| No place is the visitor's | 8 | 8 | 8 |
| The bar doesn't take over the declarative root's position | 2 | 2 | 2 |
| The first position is animated | 4 | 4 | 4 |
| Every later selection scrolls at once | 2 | 2 | 2 |
| Mine: only a tab that the page selected is shown | 26 | 26 | 26 |
| Mine: a tab that the page selected and left counts | 4 | 4 | 4 |
| Mine: the three of recheck-1, each | 0 | 0 | 0 |

- **Chromium's counts are the report's.** WebKit's 28 has the row of the smooth scroll, which fails there alone. Its 10 and 8 have rows in which WebKit itself left the sheet out, and the 10 has one row that the next section names.
- **Read from the implementer's Chromium record:** the eight mutations of the indicator. Its code didn't change since the feature proof, which ran them in the three engines.

## An older row that failed once

_should move the indicator from the former tab's place and width in expressive.fast-spatial's duration_ failed in one WebKit run, whose mutation can't reach it. **It isn't this unit's, and I count it as no finding of it.**

- **The likely cause is the row's own wait.** It reads the motion one frame after the selection. When the page is busy for 500ms, the motion is over in WebKit's next frame, in 30 of 30 readings, and the row then fails with the same error. The load average was between 25 and 60 during this recheck.
- **The component is right:** a motion started in all 1200 readings without that load, and the frame came within 300ms.
- **The row reads the same way at `f22b69630`.** The merge queue could meet it on a slow runner.

## #1255, which isn't merged yet

**The two pull requests conflict in `TabsCore.ts` and in `tabs-reduced-motion.browser.test.ts`, and a merge of the text alone isn't enough.** #1255, read at `25ffc3106`, adds a check on `shown`, which this unit replaced with `drawn`. Its case is right at this head. With its change of `useChildren.ts` on this head, the motion starts at the tab in the other bar, for both elements ([readings](checks/recheck-readings.txt), part 7). So the one that merges second needs the check on `drawn`, and #1255's row shows it.

## Not read

- Safari itself, and the painted pixels. The readings are boxes.
- The package's and the site's other files in Firefox and WebKit, which the merge queue runs.
- The size, which the report gives.
