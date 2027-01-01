# PR #1368, a set of tabs that shows the tab that the page selects (#1328, #1327): feature proof

**Files were read at:** `c72faca1a`, the head of `material-x/tabs-shown-tab-1` and of #1368. The base is `55b8f56d5`, which was `origin/main` during the review. Mutations and probes ran in slot c, and each was reverted.

**Governing records:** [#1328](https://github.com/ausginer/material-x/issues/1328) revision 1 and [#1327](https://github.com/ausginer/material-x/issues/1327) revision 1, with `repo:RD-270` properties 1 and 4, `repo:RD-160` property 8 and its rulings as this branch has them, and `repo:RD-126` properties 2 and 4. The unit has no plan. The [report](../../tabs-shown-tab-1/tabs-shown-tab-report.md) was read as a claim.

**Verdict: every required property and witness holds in Chromium, Firefox and WebKit, and the source, the rows and the JSDoc need no change.** One finding, `proof-1`, tier C, is in the unit's report and its pull request's description.

**The tab that Firefox leaves cut off isn't caused by the unit.** It is the same with the sources of `main`, and a plain scrolling box without an element of ours does it too ([below](#the-tab-that-firefox-leaves-cut-off)).

**`verify` passes on this head,** with the tests in Chromium ([run 53093899652](https://github.com/ausginer/material-x/actions/runs/53093899652)). Its Firefox and WebKit jobs are skipped, so those engines ran locally. No baselines proposal exists and the pull request has no `record-baselines` label. The unit changes nothing that is drawn at rest, so there was no image to inspect.

## The contract

| What the findings ask | State |
| --- | --- |
| #1328: a new first tab in a bar scrolled by 200px, selected in the same task or a frame later | Holds. Fails in WebKit on `main`'s sources |
| #1327: the slot moves and the tab is selected, scrollable bars. The first stays, the second shows the tab | Holds, for a moved `<slot>` and for a changed `name` |
| #1327: the same in fixed bars. The motion starts at the second bar's drawn tab | Holds, for both |
| #1327: the selection, then the move. No motion, and the line in its own place | Holds, for both |
| `RD-270` property 1: a tab that is added selected isn't one that the page selects | Holds |

**Also right in the three engines,** for both elements ([probe](probes/probe-1.browser.test.ts.txt), [readings](checks/probe.txt), with `main`'s sources beside each):

- The moved slot goes before the second bar's own slot, so the tab becomes its first. The bar shows the tab, and the motion starts at the drawn tab.
- Two tabs in the moved slot, selected one after the other, and a selection that goes on to a tab of the second bar.
- The passing slot's own `slot` changes, in a wrapper inside a wrapper with a closed root. #1327 names this case, and no row has it.
- The slot goes out of every bar. The first bar stays, and there is no motion.
- The selection, then some frames, then the move in a later task. The motion ends. In Firefox, `main` lets it go on.
- The shown panel and the tab stops after a move.

**The same as on `main`:** a selected tab that is a slot's fallback content and isn't shown, a tab that is removed, selected and put back, a tab that joins a detached container, right-to-left text, a bar at a fraction of a pixel, and a smooth scroll that a selection of a tab in view interrupts.

## The rows

Unmutated ([readings](checks/rows.txt), [script](probes/run.mjs)). The changed files are `tabs`, `tabs-reduced-motion` and `useChildContext`, with `link-tabs`. The related files are the tabs' two visual contracts, both `parent-child` files, `forwarded-children`, `forwarded-slots`, `roving-children`, `first-paint` and `slotted-content`.

| Files   | Engine   | Passed | Skipped by an engine condition | Failed |
| ------- | -------- | -----: | -----------------------------: | -----: |
| Changed | Chromium |    298 |                              0 |      0 |
| Changed | Firefox  |    291 |                              7 |      0 |
| Changed | WebKit   |    252 |                             46 |      0 |
| Related | Chromium |    503 |                              0 |      0 |
| Related | Firefox  |    497 |                              6 |      0 |
| Related | WebKit   |    497 |                              6 |      0 |

The skipped rows in the changed files aren't the unit's.

**On a busy machine:** the changed files passed twice more in each engine, at a load of 31 to 41 on 12 cores. In the mutation runs, at loads up to 110, only the rows that a mutation should fail did.

- **Of the new rows, only the smooth one depends on time.** It waits up to 1 second, the default of `expect.poll`. At loads of 55 to 92, the tab was in view after at most 284ms in Chromium, 584ms in Firefox and 235ms in WebKit, in 15 runs each ([readings](checks/smooth.txt), [probe](probes/arrive.browser.test.ts.txt)). Firefox has the smallest margin. An older smooth row of the same file, with a longer scroll, has the same limit.
- **The motion rows read before a frame can pass.** They wait for a microtask at most between the selection and the hold of the motion.

## Mutations

Failing rows of the changed files ([readings](checks/mutations.txt)). **The first nine were repeated in the three engines,** and the last ran in Chromium. None is read from the implementer's record alone.

| Mutation | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| The sources of `main` | 13 | 15 | 19 |
| The tab doesn't announce itself before its selection | 16 | 16 | 16 |
| It announces itself before its first connection too | 8 | 8 | 8 |
| The motion goes on when the container releases the tab | 2 | 4 | 2 |
| The motion goes on when the tab's `slot` moves it | 2 | 2 | 0 |
| The bar reads the property and not the state | 16 | 16 | 16 |
| The bar scrolls by `scrollBy` | 0 | 0 | 6 |
| Mine: `onRelease` runs before the values are withdrawn | 1 | 1 | 1 |
| Mine: the tab announces itself after it has set its state | 16 | 16 | 16 |
| Mine: the third and the fifth together | 12 |  |  |

The zeros are no finding. `RD-160`'s ruling says that WebKit ends the motion by itself at a change of the attribute, and #1328 that only WebKit's `scrollBy` fails.

## What the unit costs

**No difference shows on a page with many tabs** ([readings](checks/cost.txt), probes [1](probes/cost-1.browser.test.ts.txt) and [2](probes/cost-2.browser.test.ts.txt)). The sources of `main` and of the head ran in turn.

- **Adding a bar with 100 tabs, in Chromium,** 400 times in each of 20 runs: the median of a run was 2.2 to 14.4ms with `main`'s sources and 3.7 to 13.1ms with the unit's. Both follow the machine's load. My first reading, with fewer additions, suggested a slower head, and this one doesn't repeat it.
- **Adding a bar with 1000 tabs, in Firefox and WebKit:** the head isn't slower in either.
- **One selection in a bar with 1000 tabs** takes 2 to 5ms in Chromium at the median. The announcement that the unit adds to it takes 1 to 5µs there at the median, and at most 8µs in Firefox and WebKit.
- **Each read of the slot with 1000 tabs** reads the state in place of the property, which takes at most 0.6ms more in Chromium.

The machine was never quiet, so a difference of a few per cent can't be excluded.

## The tab that Firefox leaves cut off

**The implementer is right that the unit doesn't cause it.** His probe ran again in Firefox, with the four changed sources taken from `origin/main` and with the head's. Each run has 128 pairs of quick selections in a bar that the page makes scroll smoothly:

| Sources  | Load | Pairs that end with the tab cut off | The largest cut |
| -------- | ---: | ----------------------------------: | --------------: |
| `main`   |   19 |                                  18 |            77px |
| The head |   17 |                                  14 |            62px |
| `main`   |   24 |                                  18 |           112px |
| The head |   88 |                                  23 |           429px |
| `main`   |  111 |                                  48 |           334px |

**For the architect, who registers it:**

- **A plain box does the same in Firefox.** It has `overflow-x: auto` and `scroll-behavior: smooth`. A script scrolls it to 700px and 20 to 80ms later back to 0, and it can stop at 11 to 469px, with `scrollTo` and with `scrollBy`. In Chromium and WebKit it always ends at 0. So the fault is the browser's.
- **The time after which it is safe isn't 80ms.** It depends on when the first scroll begins, which a busy machine delays.
- It breaks `RD-270` property 1, and only where the page sets `scroll-behavior: smooth` on the part `bar`.

## Findings

### The unit's report says three things that its readings don't show

**`proof-1`, tier C.** Nothing in the source or the rows depends on them.

- **Smooth scrolling.** The report says that _"in the three engines, in both directions, the bar reaches […] a tab that the page selects 120ms into the scroll to another one"_. Its own reading in Firefox, right to left, with `scrollTo`, has tab 4 cut off by 115px after those 120ms ([`smooth.txt`](../../tabs-shown-tab-1/checks/smooth.txt), line 123). The scroll had only reached 20px. The report and the pull request's description limit the older fault to a second selection _"within about 80ms"_, and the report to a cut of _"8px to 160px"_. Neither limit holds, as the table above shows.
- **The mutation _"The tab doesn't announce itself before its selection"_, with 24 failing rows.** Its edit turns `selected && hasConnected` into `selected && !hasConnected`, which also makes the tab announce itself before its first connection. Eight of the 24 rows are that second change's. Without the announcement alone, 16 rows fail.
- **The guard for a tab that is added selected.** The report says that its rows _"fail when the tab announces itself before its first connection"_. The two rows in which the markup has `slot` after `selected` don't: the callback of `slot` ends the motion that the announcement started. They fail only when that end is removed too. The rows are right, and the other four of the guard fail as the report says.

**Why it is a problem:** the architect registers the Firefox fault from this report, and a later reader takes the limits and the counts from it.

**Required property:** the report and the description state the Firefox fault without a limit that a reading contradicts, and the report names what each mutation changes and which rows it fails.

## The comments and the JSDoc

**No finding, and no condition for the caller is lost.** The `comments` agent had none either. My list from the base's text, and where the head has each:

| Condition or fact at the base | At the head |
| --- | --- |
| `CHILD_CONNECTED` isn't a public event | The same place |
| `useChildContext` dispatches it at each connection | The same place |
| A child whose new parent must act on a report before the `slotchange` dispatches it too | The same place, for any such report and no longer for a change of `slot` alone |
| Without it, the former parent gets the report | The same place |
| `append`: the child can have been connected before, and `update` runs at the queued read | The same place |
| `useChildren`: where to read which child announces itself at other times | The same place, reworded |
| `useChildContext`: values become `undefined` at the release, and the child alone writes its states | Unchanged. `onRelease` is added, with what the child does in it |

The agent read the six changed sources whole, lines 206 to 310 of `tabs.fixtures.ts`, and the diffs of the three changed test files. Its growth report:

```text
packages/material-x/src/core/utils/useChildren.ts | useChildren | 405 -> 403 words (-2) | growths in a row on main before it: 6, from 173 words
packages/material-x/src/core/utils/useChildContext.ts | useChildContext | 97 -> 127 words (+30) | growths in a row on main before it: 1, from 60 words
packages/material-x/src/core/utils/useConnectionAnnouncement.ts | CHILD_CONNECTED | 93 -> 103 words (+10) | growths in a row on main before it: 1, from 21 words
packages/material-x/src/core/utils/useChildren.ts | ChildrenCallbacks.append | 36 -> 31 words (-5) | growths in a row on main before it: 1, from 25 words
```

## Not read

The other components that act on a report of their child, Safari itself, painted pixels, the built files' size, and #1353, which comes after this unit.
