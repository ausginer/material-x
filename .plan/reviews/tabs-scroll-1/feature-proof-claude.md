# Scrollable tabs keep the visitor's position and start with their selected tab in view: feature proof

**Files read at `508dbd585`,** the head of `material-x/tabs-scroll-1` (#1214), against `a3782fd28`. Written by the reviewer on 2026-12-28, on the coordinator's task.

**Contract:** [#1173](https://github.com/ausginer/material-x/issues/1173) r1 and [#1174](https://github.com/ausginer/material-x/issues/1174) r1, with [`repo:RD-270`](../../decisions/RD-270.md). The implementer's [report](../../tabs-scroll-1/tabs-scroll-report.md) was read as a claim.

**Verdict: `508dbd585` isn't accepted.** Properties 1, 3, 5 and 6 hold in Chromium, Firefox and WebKit, and so does #1173's requirement on the rail. Property 2 fails when the page deselects the first selected tab and adds a selected one before the bar's first frame, and property 4 can then fail too. An existing row passes only because of that defect. `verify` also fails on this head, for the format of one file.

| Finding | Tier | Whose |
| --- | --- | --- |
| `reviewer-1`: a selected tab that the page adds before the first frame stays out of view, and the bar can jump to it later | A | the implementer |
| `reviewer-2`: the row for an appended tab runs before the first frame and requires the opposite of property 2 | B | the architect, then the implementer |
| `reviewer-3`: `verify` fails, because the fixture `scroll.astro` isn't formatted | C | the implementer |
| `reviewer-4`: the rail's guard also fails in WebKit, which #1173 doesn't say | C, on the contract | the architect |

## Findings

### A tab added before the first frame stays out of view: `reviewer-1`, tier A

- **Current behavior.** The bar has a selected tab when the container first reads its tabs. Before the first frame that draws the bar as scrollable, the page deselects that tab, leaves it in the bar, and appends another with `selected` already set. The bar then stays at its start, with the selected tab 1093px out of view (1092px in Firefox).
- **Where it was read:** `mx-tabs` and `mx-link-tabs`, in the three engines, whichever of the two steps comes first ([readings](checks/first-position.txt), cases `a`, `b` and `k`):
  - a bar in a `hidden` element that is then shown;
  - a bar with the fixed layout that was already drawn, and whose `layout` becomes `scrollable` later. An application that changes the layout with the window's width does this after a user opens a new tab;
  - a bar that changes in the task before its first frame.
- **The bar can jump later.** In the second case, the page removes the deselected first tab 30 frames after the bar became scrollable, and the bar moves from 0 to 1026 (case `m`). The page selected nothing then. A bar that had its first frame with a selected tab doesn't move for the same removal (case `n`).
- **Why.** `shown` in `TabsCore.ts` stays the former tab while that tab is in the bar, also when it is no longer selected. `useBarScroll` then gets no box for a selected item, and the bar's start stays pending. With the former tab removed instead of deselected, the bar starts right. With `shown` read again when it isn't selected, cases `a`, `b` and `k` start right, and case `c`, a tab appended after the first frame, still leaves the bar where it is. That was an experiment to find the cause.
- **What it violates.** `RD-270` property 2: _"In the first frame that draws a bar with a selected item, that item is in view"_, also for a bar that is displayed later and for one whose `layout` becomes `scrollable` later. The jump violates property 4: _"After that frame, only property 1 scrolls the bar."_
- **Required property.** Property 2 holds for the item that is selected in that frame, whichever item was selected before it. No row reads this case, so it owes one.

### The row for an appended tab requires the opposite of property 2: `reviewer-2`, tier B

- **Current behavior.** _should stay where it is when the page appends a selected hidden tab and shows it in the same task_, in `tabs.browser.test.ts`, is older than the unit. #1174 names its group as a witness of property 4, and requires it to pass unchanged.
- **It runs before the first frame.** `createTabs` returns in the callback of the first frame that has the bar, before that frame is drawn, as the unit's own comment on `createBar` says. The row then deselects the first tab, appends the selected one, shows it, and requires that the bar stays at 0. By property 2, that tab is in view in this frame.
- **It passes because of `reviewer-1`.** With the experiment above, it is the only row of the tabs' two behavior files that fails, for both elements and in the three engines ([readings](checks/mutations-element.txt)).
- **Why it is a problem.** The row holds the defect in place: a right repair of `reviewer-1` fails it. It is also no witness for property 4, because it never reaches a time after the first frame. The behavior that it is meant to read does hold: after the first frame, an appended selected tab leaves the bar at 0 in the three engines (case `c`).
- **Required property.** The witness of property 4 for an appended tab reads a bar that a frame has already drawn with a selected tab. #1174 says that the rows pass unchanged, so the architect rules on that sentence. If the row's present expectation is the wanted one, property 2 is too wide.

### `verify` fails on the format of the fixture: `reviewer-3`, tier C

`static` fails in [run 52287360298](https://github.com/ausginer/material-x/actions/runs/52287360298) at `fmt-check`, for `packages/site/tests/fixture/pass/pages/scroll.astro` alone. It reproduces locally: oxfmt writes the array `LABELS` on several lines. The job stops there, so `verify` read neither lint nor types on this head. I ran them: `lint` on the changed files of both packages has no error, and `typecheck` passes in material-x and the site.

### The rail's guard also fails in WebKit: `reviewer-4`, tier C, on the contract

#1173 says that before #1138 the rail stayed at 80 in Firefox and WebKit, and property 1 gives Chromium as the engine of the witness, _"which has the scroll anchoring"_. With the slots marked as before #1138, the two rows of the rail fail in WebKit 27.2 too: on the fixture, the rail goes from 20 to 120 and from 80 to 180, as in Chromium. On the site it stays in WebKit, as the issue says ([readings](checks/rail.txt)). In Firefox nothing moves. So the guard covers more than the issue says, and nobody is misled about the unit's code. The reason given for reading Chromium alone is too narrow.

## What holds

- **Property 1.** The rows pass. A later selection of a tab wider than the bar shows its start in both directions, in the three engines (case `i`).
- **Property 2,** apart from `reviewer-1`: each row passes, and fails without the part of the repair that it covers. With the page's `scroll-behavior: smooth`, a first selected tab that the page selects later is in view in its first frame too (case `e`).
- **Property 3 without a row.** In the source, the observer's callback moves the bar only from a `scrollLeft` of 0, whatever scrolled it. I also read it: a bar scrolled by 100 before it had a selected tab stays there when one is appended, in both directions and in the three engines (case `g`).
- **Property 4,** apart from `reviewer-1`: the bar stays after a change of its width, and a hidden tab moves nothing.
- **Property 5.** The four rows of the tabs pass in the three engines. The position also stays when the container and its items are defined 30 frames apart, in both orders and at the end of the scroll. `readBarScroll` reads `scrollLeft` only where `shadowRoot` exists before the container's own, so an element without a declarative root reads no layout.
- **Property 6.** The page doesn't move in the rows of either issue, and `scrollIntoView` fails its row.
- **The rail.** No source of the rail changes. It stays at 20 and at 80 in the three engines, on the site and on the fixture, read on a build made again after the mutations. The mutation to the marking from before #1138 fails its two rows.
- **`tabs.mdx`** says what #1174 property 1 asks for. `RD-143` and `RD-160` have their dated sentences, and `RD-270` names #1214.

## What ran

- **Mutations repeated in the three engines:** all 12 of the report ([element](checks/mutations-element.txt), [site](checks/mutations-site.txt)). Each fails the rows that the report names, and the same ones in each engine, except the rail's, which fails none in Firefox (`reviewer-4`).
- **Mutations read from the implementer's record:** none.
- **Unmutated, one engine at a time** ([output](checks/unmutated.txt)):

| Files | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| material-x: `tests/tabs`, `forwarded-children`, `forwarded-slots`, `roving-children` | 489 pass | 476 pass, 13 skipped | 471 pass, 18 skipped |
| the site: `snapshot-fixture`, `components` | pass, 362 with `snapshot` | 290 pass, 4 skipped | 289 pass, 4 skipped, 1 fails |

- **The one failure in WebKit isn't this unit's.** _should open the mx-bottom-sheet by Show, close it by each of its buttons and open it again, by touch_ timed out while it waited for the sheet to close. It passed in three more runs. The row presses the sheet's buttons and none of the tabs, and the machine was under a load of about 30. I found no issue about it.
- **`verify` on this head:** `static` fails (`reviewer-3`). `chromium`, `site-chromium`, `docs`, `measurements` and `windows` pass.
- **Baselines.** The nine visual rows of the tabs pass in `verify`'s `chromium` against the present images. No proposal exists and none is owed, so no `baselines` pass ran.
- **Probes:** [the first position](probes/first-position.browser.test.ts.txt), a scratch copy in `tests/tabs/` that I removed, and [the mutations in each engine](probes/mutate-engines.mjs).

## Not covered

Safari itself and touch. A bar that is hidden and shown again after its first frame, one that gets narrower, and fonts that arrive late, which `RD-270` leaves out. Other sessions used the machine during the runs, so no time was read.

## Next

The architect rules on `reviewer-2` and `reviewer-4`. The implementer then repairs `reviewer-1` and `reviewer-3`. A recheck reads the new row and its mutation in the three engines, the affected files, and `verify` on the new head.
