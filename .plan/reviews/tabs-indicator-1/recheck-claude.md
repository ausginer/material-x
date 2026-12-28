# PR #1228, the tabs' indicator moves from the tab that a frame drew last (#1220): recheck

**Files were read at:** `4bd0af7a1`, the head of `material-x/tabs-indicator-1` and of PR #1228. The repair is `65a539144`, and `main` was merged at `5a39d5f61`, which changes nothing of the tabs. Mutations and probes ran in the worktree, and each was reverted.

**Governing records:** [#1220](https://github.com/ausginer/material-x/issues/1220) revision 3, with [`repo:RD-160`](../../decisions/RD-160.md) property 8 and its ruling of 2026-12-28 at `d59ac1a90`, and the [ruling](../../tabs-indicator-1/feature-proof-ruling.md) on the [feature proof](feature-proof-claude.md). At the head, `RD-160` differs from that commit by one status sentence. The [report](../../tabs-indicator-1/tabs-indicator-report.md) was read as a claim.

**Verdict: #1220 revision 3 is proved at `4bd0af7a1`,** for `mx-tabs` and `mx-link-tabs`, in Chromium, Firefox and WebKit. `proof-1` and `proof-2` are repaired. No finding below is a behavior that this unit makes worse than `main`. Two are the architect's to rule on: `repo:RD-160`'s ruling is wider than the unit (recheck-1), and the bar's search has no row, although WebKit needs it (recheck-2).

**`verify` passes on this head,** in Chromium ([run 52370075757](https://github.com/ausginer/material-x/actions/runs/52370075757)). The unit has no baselines proposal, and its description expects no changed image.

## Findings

### The motion still starts at a tab that no frame drew, when no drawn tab is left in the bar

**recheck-1, tier A, on the contract. On `main` too. It is routed to the architect.**

- **Current behavior,** the same at the head and on `main`, in the three engines and for both elements:

  | The page | Then, before a frame is drawn | The motion |
  | --- | --- | --- |
  | Adds a new container whose first tab is selected | Selects the third, in a microtask or in the next frame's callback | Starts at the first tab |
  | Removes the selected tab and appends a selected one | Selects a third, in a microtask or in the next frame's callback | Starts at the appended tab |
  | The same | Selects a third in the same task | None |

- **Evidence:** the cases "new container" and "removed first" of the [readings](checks/recheck-first-in-page.txt), by a [probe](probes/recheck-first-in-page.browser.test.ts.txt).
- **What it contradicts:** the ruling in `repo:RD-160` says that an item which the page selects, or adds selected, and leaves before a frame has drawn it doesn't count. Here it counts. A read takes the selected item as `shown` at once when the bar has no former one.
- **Why it is a problem:** a page that mounts its tabs with a default selection, and corrects it before the first frame, shows the line moving from a tab where the visitor never saw it. The decision also says _"Implemented by #1228"_ for the whole ruling.
- **Why it isn't against #1220 r3:** none of its rows has the case, and its property 1 speaks of an item whose indicator a frame drew.
- **Required property:** the ruling's sentence and the code agree on a former tab that no frame drew when there is no drawn one before it.

### Without the scroll's search, WebKit leaves the added tab out of view, and no row fails

**recheck-2, tier B, on the rows and on the report.**

- **What the report says:** the mutation survives because the container's observer is made before the scroll's, and so it has set `shown` before the scroll reads it.
- **What I read:** in one task, the page deselects the first tab, appends a selected one and makes the bar scrollable ([readings](checks/recheck-first-position.txt), [probe](probes/recheck-first-position.browser.test.ts.txt)). The table says whether the first position shows the added tab.

  | `TabsCore.ts` | Chromium | Firefox | WebKit, in 48 pages |
  | --- | --- | --- | --- |
  | Without the search | Yes | Yes | **Never** |
  | Without the search, and the container's observer made after the scroll's | **No** | Yes | **Never** |
  | With the search, and the observer made after | Yes | Yes | Yes, but for recheck-3 |

- **So the reason holds in Chromium alone.** In WebKit the search is what shows the tab, whichever observer is made first. I didn't read why the engines differ.
- **Why it is a problem:** the ruling requires that the scroll shows an added tab before `shown` is that tab, and [`repo:RD-270`](../../decisions/RD-270.md) property 2 requires the item that is selected in that frame. The code does both. But all 141 rows pass without the search in the three engines, and the report calls it a matter of order alone. A later unit could remove it, as the first repair did.
- **Required property:** a row fails in WebKit without the search, or the architect rules that none is owed. The report's reason names the engine where it holds.

### In WebKit, the bar's first position is sometimes taken from a tab without its style sheet

**recheck-3, tier A. On `main` too, and not this unit's. I propose it as an issue of its own.**

- **Current behavior:** in the case of recheck-2, when the tab joins in a frame's callback and is the first that its page adds, WebKit sometimes lays it out without its sheet in that frame. The bar scrolls to that box and doesn't scroll again. Once the tab has its sheet, the bar cuts it off, and it stays so.
- **Evidence:** 13 of 24 pages at the head and 10 of 24 on `main`, for both elements, and none of 24 when the tab joins in a task of its own. The difference between 13 and 10 isn't a reading of a change ([readings](checks/recheck-first-position.txt)).
- **What it contradicts:** `repo:RD-270` property 2, by which the selected item is in view.
- **Required property:** the bar's first position shows the selected tab as it is drawn with its sheet.

### The ruling says that its case "frame" is read before the frame is drawn

**recheck-4, tier C, on the ruling.** The implementer is right. The fixture is ready in a frame's callback and the tab joins there, so that same frame draws it, and the next callback comes after it. In my run of the same probe, "frame" starts at the added tab in 89 of 96 WebKit pages. Two sentences of the ruling are wrong by this: that the case _"runs before the frame is drawn"_, and that one `nextFrame()` ends before the added tab is drawn. **Required property:** the ruling says what the probe reads.

**It doesn't change the verdict.** The rule doesn't rest on that reading. The fourth row of r3 adds the tab in a task of its own, so its selection does come before the drawn frame. It fails with the first repair in the three engines.

## The feature proof's findings

- **`proof-1` is repaired.** A tab that is added and left before a frame doesn't change where the motion starts, and WebKit loses no motion.
- **`proof-2` is repaired.** The description no longer has the sentence, and the report says that the lost motion came with the first repair.

## The required properties

| Property | State | How, in the three engines and for both elements |
| --- | --- | --- |
| A frame has drawn the added tab: a third tab, the first deselected a frame later, the first again | Holds | The three rows pass, and fail on `main` |
| No frame has drawn it: the four orders | Holds | The four rows pass, also on `main`, and fail with the first repair |
| #1220 property 1, no item is selected | Holds | The guard fails when a read drops an unselected item. In the probe, an added tab that was drawn and then deselected for two frames is the start |
| The author's row, a hidden added tab | Holds | Fails when an indicator without a box counts |
| The author's row, the append two frames after the deselection | Holds | Fails on `main` and when a read doesn't observe |

**The probe also read** an added tab that is hidden and shown later, and one in a container without `display` that is shown later. Once drawn, each is the start of the next motion, in the three engines.

## WebKit, each case the first in its page

| Probe | `TabsCore.ts` | Pages | Motions lost |
| --- | --- | --: | --: |
| The architect's, no frame between the join and the selection | The first repair, the control | 72 | 11 |
| The same | The head | 192 | 0 |
| The architect's, one or two frames between them | The head | 192 | 0 |
| Mine, r3's seven cases and the five others above | The head | 240 | 0 |

- **This supports the report's 0 of 960.** Its control lost 102 of 192, more than mine. The rate changes from run to run, and I didn't look for the reason.
- **With no frame between them,** each of the 192 motions starts at the first tab, also in the 8 pages where the added tab had no box.
- **With one frame,** 7 of 96 start at the first tab. That agrees with the report: WebKit then drew the tab without its indicator in that frame.
- **My own probe can't show the loss,** because its tab joins in a task of its own. With the first repair it lost none in 80 pages. So the evidence for the loss is the architect's probe, and mine is evidence for where the motion starts.

## Runs

**The affected files, unmutated,** one engine at a time, the 13 files of the feature proof. These are the report's totals.

|          | Passed | Failed | Skipped |
| -------- | -----: | -----: | ------: |
| Chromium |   1124 |      0 |       0 |
| Firefox  |   1111 |      0 |      13 |
| WebKit   |   1106 |      0 |      18 |

**The mutations repeated in the three engines** are all of the report's and two of mine. The counts are of failing rows ([rows](checks/recheck-mutations.txt)).

| `TabsCore.ts` | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| `TabsCore.ts` of `main`, `6e7add69e` | 10 | 10 | 10 |
| `TabsCore.ts` of `a38d66492`, the first repair | 10 | 10 | 10 |
| `shown` becomes the added tab at a read | 6 | 6 | 6 |
| `shown` becomes the added tab at a report | 2 | 2 | 2 |
| A read doesn't observe the selected item | 8 | 8 | 8 |
| A report doesn't observe the selected item | 2 | 2 | 2 |
| One frame callback in place of the observer | 4 | 4 | 4 |
| Two frame callbacks in place of the observer | 10 | 10 | 10 |
| An indicator without a box counts | 2 | 2 | 2 |
| A read keeps a `shown` that has left the bar | 2 | 2 | 2 |
| A read drops an unselected `shown` | 8 | 8 | 8 |
| The scroll reads a `shown` that isn't selected | 2 | 2 | 2 |
| The scroll reads `shown` alone, without the search | 0 | 0 | 0 |
| Mine: the container's observer is made after the scroll's | 0 | 0 | 0 |
| Mine: the same, and without the search | 0 | 0 | 0 |

- **They agree with the report,** and the same rows fail in each engine. No mutation was read from the record alone.
- **The last three survive.** recheck-2 has what the first and the third of them change. The second alone changed nothing that I read.

## Not read

- Safari itself, and the painted pixels. The readings are boxes.
- Why WebKit lays out an added tab without its sheet, and in which order each engine calls the observers.
- The files that the merge of `main` changes, which are of dialogs and sheets.
- The other files of the package in Firefox and WebKit, which the merge queue runs.
