# PR #1241, the tabs' indicator and the bar's first position (#1233, #1234): feature proof

**Files were read at:** `57e475cfd`, the head of `material-x/tabs-first-position-1` and of #1241. The base is `f22b69630`. Mutations and probes ran in the slot, and each was reverted.

**Governing records:** [#1233](https://github.com/ausginer/material-x/issues/1233) and [#1234](https://github.com/ausginer/material-x/issues/1234) at revision 0, [`repo:RD-160`](../../decisions/RD-160.md) property 8 with its second ruling of 2026-12-28, and [`repo:RD-270`](../../decisions/RD-270.md) properties 2 to 4 with its ruling of that day. The [report](../../tabs-first-position-1/tabs-first-position-report.md) was read as a claim.

**Verdict: not accepted yet, for one regression.** The witnesses of #1233 and #1234 hold at `57e475cfd`, for both elements in Chromium, Firefox and WebKit. But the unit breaks `RD-270` property 3 in one sequence that is right on `f22b69630` (proof-1). Two findings are on rows (proof-3, proof-4). Two are the architect's, and `f22b69630` has them too (proof-2, proof-5).

**`verify` passes on this head,** with the tests in Chromium ([run 52399681402](https://github.com/ausginer/material-x/actions/runs/52399681402)). It isn't reduced, although the last commit has `[noci]`, because the branch changes source. Its Firefox and WebKit jobs are skipped, so I ran those engines locally. The unit has no baselines proposal, and its description expects no changed image.

## Findings

### The bar takes a visitor's position for its own, and leaves it

**proof-1, tier A. This unit causes it.**

- **Current behavior,** for both elements in the three engines. The visitor has scrolled the bar to 300px, before the upgrade or before the bar has a selected tab. In one task, the page selects a tab that is in view there, then replaces it with a selected one, or leaves it and appends a selected one. The bar goes to the new tab, at 946px to 1093px. On `f22b69630` it stays at 300px.
- **Evidence:** the cases "visitor" and "scrolled by the visitor" of the [readings](checks/readings.txt), by two probes ([one](probes/first-position.browser.test.ts.txt), [two](probes/upgrade.browser.test.ts.txt)). When the page selects nothing itself, the bar stays at 300px on both commits.
- **Cause:** `revealSelected` in `useBarScroll.ts` records `bar.scrollLeft` as the bar's own also when the bar didn't move.
- **What it contradicts:** `RD-270` property 3, and #1174's promise. The ruling's _"A position that the bar took before that frame isn't the visitor's"_ doesn't cover it, because the bar took no position.
- **Required property:** a place where the visitor scrolled the bar stays the visitor's when a selection of the page doesn't move the bar. No row has the case.

### A bar whose content gets shorter before its first position cuts off the selected tab

**proof-2, tier A. On `f22b69630` too, and not worse here. It is routed to the architect.**

- **Current behavior,** for both elements in the three engines. In a drawn bar without a selected tab, the page selects the last of 20 tabs, and in the same task replaces them with eight new ones, the first selected. The browser moves the bar to its new end, at 174px. The bar takes that for the visitor's place, and the first tab stays cut off by 174px.
- **Evidence:** the cases "shorter" of the [readings](checks/readings.txt). Without the first selection, the tab is shown.
- **What it contradicts:** `RD-270` property 2 with its ruling. The report's case 2 repairs the same sequence only where the content doesn't get shorter.
- **Required property:** the ruling's sentence also holds when the browser has moved the bar from the place that it took.

### A new row fails at random in WebKit, because it reads a frame that can lack the tab's sheet

**proof-3, tier B, on the row. The component is right there.**

- **What I read:** _should show a selected tab that the page appends in the task in which it selected another and left it_ failed once in WebKit for `mx-link-tabs`, with 721px cut off ([run](checks/suites.txt)). The same file passed in eight more runs.
- **Cause:** WebKit drew the tab without its sheet in that frame. A [probe](probes/first-frame-sheet.browser.test.ts.txt) of the row's steps reads this in 8 of 160 frames for `mx-link-tabs`, with the same 721px, and in 4 of 160 for `mx-tabs`. The tab is wholly in view later in each of them. The bar waits for the sheet, as `RD-270` rules, and the row reads the first frame alone.
- **Why it is a problem:** the merge queue runs this row in WebKit, and can fail for no defect.
- **For the architect:** this tab was created after the container and joined in a task of its own. #1234 read no such frame for a tab that was created after the container.
- **Required property:** the row passes whether or not WebKit's first frame has the tab's sheet, and still fails on `f22b69630`.

### No row fails when a read keeps a `latest` that has left the bar

**proof-4, tier B, on the rows and the report.**

- **What the report says:** two rows fail with this mutation. That reading is of `2c4676569`.
- **What I read:** at the head no row fails with it, in the three engines ([mutations](checks/mutations.txt)). The observer no longer sets `latest`, so those two rows don't reach the line.
- **The line is needed.** With the mutation, in Chromium, a page selects a tab, removes it while it is selected, and appends a selected one. The appended tab then stays cut off by 1026px, and the next motion from it is lost. At the head both are right ([readings](checks/readings.txt), [probe](probes/latest-left.browser.test.ts.txt)).
- **Required property:** a row fails without that line, and the report's table has the head's reading.

### A tab counts as drawn before the frame is drawn, when the page corrects it in a resize observer

**proof-5, tier A, narrow. On `f22b69630` too. It is routed to the architect.**

- **Current behavior,** for both elements in the three engines: a page adds a container with the first tab selected, and selects the third in its own `ResizeObserver`, which it created after the container. The motion starts at the first tab, which no frame drew (the case "observer" of the [readings](checks/readings.txt)).
- **What it contradicts:** `RD-160`'s second ruling, read literally.
- **Required property:** the ruling and the code agree on this case.

## The required properties

| Property | State | Evidence, in the three engines and for both elements |
| --- | --- | --- |
| #1233, the first set: a new container, a replaced tab, and none selected | Holds | The three rows pass, and fail on the source of `f22b69630` |
| #1233, the second set: a drawn container, and an upgrade | Holds | The rows pass, and the upgrade's fail when the markup's tab doesn't count |
| #1234's witness, a tab without its sheet for a frame | Holds | The row passes, and fails on the source of `f22b69630` |
| `RD-270` property 3, a visitor's position | **Broken in proof-1** | It holds when the page selects nothing itself |

## The two older motion rows and the fixture

**They still prove what they proved.** Each waits for a frame between its selections, because the visitor must have seen the tab that the motion starts at.

| Mutation of `TabCore.ts` | Older row | At `f22b69630` | At the head |
| --- | --- | --- | --- |
| A tab's own motion counts in its place | From the former tab, during its own motion | Fails | Fails |
| The same | In place, when the former tab is removed | Fails | Fails |
| Without a place to start from, its own motion goes on | In place, when the former tab is removed | Fails | Fails |

**The fixture's extra frame is what #1233 requires.** With the head's source, 13 of the 143 rows of `f22b69630` fail in Chromium ([readings](checks/older-rows.txt)). Each selects a tab before a frame has drawn the one that its motion has to start from, which the ruling now excludes. #1233 names this change of the fixture.

## The report's five cases

| Case | By the decisions | Its row |
| --- | --- | --- |
| 1. An upgrade with a tab other than the first selected | Right, `RD-160`'s ruling. Also when the tabs' module runs frames after the container's, or before it | Yes. Fails on `f22b69630` |
| 2. A tab selected and left, and a selected one appended | Right, `RD-270`'s ruling, but proof-1 and proof-2 are its other sides | Yes, with proof-3 |
| 3. WebKit's smooth scroll at the first selection | Right, `RD-270` property 2 | Yes. Fails in WebKit alone, as the report says |
| 4. A hidden drawn tab, and two selections in one task | Right, `RD-160`'s first ruling: the drawn tab has no place to start from | Yes, for `mx-tabs` |
| 5. A removed drawn tab, and a tab in its own motion | Right, `RD-160`'s second ruling | Yes, for `mx-tabs` |

## #1220 and #1174, which #1228 and #1214 brought

- **#1220 holds.** Its rows pass in the three engines, and its probes start at the tab that a frame drew last in each WebKit page.
- **#1174 holds but for proof-1.** After an upgrade the bar stays at 300px, and a tab out of view that the page selects is shown. The site's six rows of #1173 pass in the three engines.

## WebKit, each case the first in its page

| What | Pages | Result |
| --- | --: | --- |
| Each new row alone, and two older ones | 68 | All pass |
| The probes of #1228's reviews | 234 | Each is as the rulings say |
| My probes of the first position and of an upgrade | 220 | As above |
| Two tabs that join together, created before the container | 32 | 13 pages drew them without their sheets, and none stays cut off. On `f22b69630` each of 9 such pages does |

WebKit drew no tab without its sheet in my run of #1228's probes, so the evidence for that case is the last line and proof-3's probe ([readings](checks/webkit-first-in-page.txt)).

## Runs

**The report's 15 files, unmutated,** one engine at a time ([totals](checks/suites.txt)):

| Engine   | Passed | Skipped | Failed       |
| -------- | -----: | ------: | ------------ |
| Chromium |   1382 |       0 | 0            |
| Firefox  |   1191 |     191 | 0            |
| WebKit   |   1185 |     196 | 1, `proof-3` |

**The mutations repeated in the three engines** are all of the report's and five of mine, and none was read from the record alone. The counts are of failing rows ([rows](checks/mutations.txt)).

| Mutation | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| The source of `f22b69630` | 18 | 18 | 20 |
| The markup's item isn't counted | 4 | 4 | 4 |
| An item that joins at the end is only looked at | 2 | 2 | 2 |
| Mine: the markup's item counts also when it isn't selected any more | 0 | 0 | 0 |
| The observer isn't disconnected before it observes | 5 | 5 | 5 |
| No call without a drawn item | 1 | 1 | 1 |
| A selection counts as drawn when one was drawn | 3 | 3 | 3 |
| A selection always counts as drawn | 5 | 5 | 5 |
| The drawn item moves from itself | 2 | 2 | 2 |
| A read keeps a drawn item that left | 2 | 2 | 2 |
| A read keeps a latest item that left | 0 | 0 | 0 |
| An item without its sheet has a box for the bar | 4 | 4 | 4 |
| The indicator's frame gives the bar no position | 4 | 4 | 4 |
| An indicator without a box counts | 4 | 4 | 4 |
| Mine: the selected item is the first one, without `latest` | 2 | 2 | 2 |
| Mine: no search for the selected item | 61 | 61 | 61 |
| The bar doesn't keep where it went itself | 2 | 2 | 2 |
| Every place is the bar's own | 2 | 2 | 2 |
| The first position is animated | 0 | 0 | 2 |
| Every selection scrolls at once | 2 | 2 | 2 |
| Mine: a tab's own motion counts in its place | 39 | 39 | 39 |
| Mine: without a place to start from, its own motion goes on | 2 | 2 | 2 |

- **The animated first position** fails in WebKit alone, and the report says why.
- **The first of mine survives.** I found no page that shows a difference, and I didn't look further. The other survivor is proof-4.

## Not read

- Safari itself, and the painted pixels. The readings are boxes.
- Whether WebKit by itself draws a tab without its sheet beside a selected tab that has one. When a probe takes the sheet away, the selected tab ends cut off by 26px to 41px, on `f22b69630` too. In 24 WebKit pages it didn't occur, but the control drew no sheet in only 1 of 24 there.
- The other files of the package and of the site in Firefox and WebKit, which the merge queue runs.
