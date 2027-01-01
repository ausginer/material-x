# PR #1326, a tab that its `slot` moves (#1281): feature proof

**Files were read at:** `47747f650`, the head of `material-x/tabs-slot-move-1` and of #1326. The base is `eee5b7d84`. Mutations and probes ran in the slot, and each was reverted.

**Governing records:** [#1281](https://github.com/ausginer/material-x/issues/1281) revision 2, with `repo:RD-160` property 8 and its rulings, `repo:RD-270` properties 1 and 4, and `repo:RD-126` properties 2 and 4, at `eee5b7d84`. The unit has no plan. The [report](../../tabs-slot-move-1/tabs-slot-move-report.md) was read as a claim.

**Verdict: changes are needed.** Each property and witness of #1281 holds at `47747f650` in Chromium, Firefox and WebKit. One finding is a regression: `proof-1`, tier A, the line under a tab loses its motion when the tab's `slot` changes and the tab stays in its bar. `proof-2`, tier C, is a JSDoc.

**The case that the report names, a `<slot>` that passes the tab on and changes its own `name` or `slot`, isn't in the contract.** [Below](#the-case-that-no-row-covers) are the reasons and the readings. It and a defect of WebKit's bar are for the architect to register.

**`verify` passes on this head,** with the tests in Chromium ([run 52837772776](https://github.com/ausginer/material-x/actions/runs/52837772776)). Its Firefox and WebKit jobs are skipped, so I ran those engines locally. No baselines proposal exists, the pull request has no `record-baselines` label, and the unit changes nothing that is drawn at rest, so there was no image to inspect.

## The contract

| What #1281 asks | State |
| --- | --- |
| The `slot`, then the selection, into an empty bar: no motion | Holds |
| The same, into a bar with a drawn tab: the motion starts at that tab | Holds, for a tab that lands before or after the bar's own, for the second of two tabs that move, in an open and a closed shadow root, and in a wrapper inside a wrapper |
| The guard: passed-on tabs, and the third is selected | Holds, and fails without `flatten` |
| Two scrollable bars: the first stays, and the second shows the tab | Holds for the row's steps. For a tab that becomes the second bar's first, [WebKit differs](#for-the-architect), as with `append` and as at the base |
| Property 1: the selection, then the `slot` into another container | Holds, in the same task and two frames later |

**Also right in the three engines** ([probe 1](probes/probe-1.browser.test.ts.txt), [readings](checks/probe.txt)):

- A tab that leaves and comes back in one task, and the drawn tab that does so. The motion starts at the drawn tab.
- A tab that goes to no slot, is selected there and comes back.
- The tab stops, the `secondary` state and the shown panels after a move and after the way back.
- Markup in which the selected tab has a `slot`, in both orders of the two attributes.
- The selection and then the `slot`, with two scrollable bars. The bars are where `append` leaves them.

## The rows

Unmutated ([readings](checks/rows.txt), [script](probes/run.mjs)):

| Files | Engine | Passed | Skipped by an engine condition | Failed |
| --- | --- | --: | --: | --: |
| The tabs' three behavior files | Chromium | 211 | 0 | 0 |
| The same | Firefox | 204 | 7 | 0 |
| The same | WebKit | 199 | 12 | 0 |
| The tabs' two visual contracts, `parent-child`, `parent-child-sequences`, `forwarded-children`, `forwarded-slots`, `roving-children`, `traits-baseline`, `first-paint` and `core/utils` | Chromium | 952 | 0 | 0 |
| The same | Firefox | 939 | 13 | 0 |
| The same | WebKit | 935 | 17 | 0 |

The snapshot `traits-baseline.json` changed for `mx-tab` and `mx-link-tab` alone, by `slot` in `observedAttributes` and its reflection.

## Mutations

Failing rows of the tabs' three behavior files ([readings](checks/mutations.txt)). **All were repeated in the three engines:**

| Mutation | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| The tab doesn't announce that its `slot` moved it | 4 | 4 | 4 |
| The tab's motion goes on when its `slot` moves it | 2 | 2 | 0 |
| The bar reacts to a tab that its slot no longer has | 2 | 2 | 2 |
| The bar doesn't find the tabs that a forwarded slot passes on | 6 | 6 | 6 |
| Mine: the bar starts a motion at a drawn tab that its slot no longer has | 4 | 4 | 4 |

WebKit's 0 is no finding: #1281 says that WebKit ends that motion by itself. **Read from the implementer's record,** in its three engines: the source of `eee5b7d84`.

## Findings

### A tab that stays in its bar loses its motion when its `slot` changes

**`proof-1`, tier A.**

- **Current behavior:** `slot()` in `TabCore.ts` ends the motion of a selected tab at each change of the attribute, and doesn't ask whether the tab has left its bar. Its comment says _"The motion is the former container's"_, which isn't so here.
- **The contract:** #1281's property 1 ends the motion of a tab whose `slot` _"puts it in another container"_. In the same container, `RD-160` property 8 applies: the indicator moves from the former selected item's place.
- **Why it is a problem:** the page needs no wrapper and moves nothing. It selects a tab and, in the same task or while the line moves, writes `tab.slot = ''` on a tab without the attribute, or removes an empty one. The line then jumps. A page or a framework that writes `slot` from its state, such as `pinned ? 'pinned' : ''`, does this. No row covers it, and the report's limit names only a `slot` that moves a tab within one bar.

Readings ([probe 2](probes/probe-2.browser.test.ts.txt), [readings](checks/probe.txt)), for both elements, in a plain `mx-tabs` or `mx-link-tabs` and in a wrapper:

| The page | `eee5b7d84`, Chromium and Firefox | `47747f650`, Chromium and Firefox | WebKit, both |
| --- | --- | --- | --- |
| Selects alone | Moves from the former tab | The same | The same |
| Selects, then `slot = ''` where there was no attribute | Moves from the former tab | **No motion** | No motion |
| Selects, then removes an empty `slot` | Moves from the former tab | **No motion** | No motion |
| Selects, two frames pass, then `slot = ''` | The motion goes on | **The motion ends** | The motion ends |
| `slot = ''`, then selects | Moves from the former tab | The same | The same |

**Required property:** while a tab stays in its container, a change of its `slot` doesn't end the motion that its selection started, at least in Chromium and Firefox, as at the base.

**For the architect, the other half of the report's limit:** one bar with two slots, where the page selects the tab and its `slot` then moves it to the bar's other slot. The base was wrong too: in Chromium and Firefox the motion started 600px from the former tab's indicator, and WebKit had none. Now no engine has a motion. #1281 doesn't name this case, and `RD-160` property 8 read alone asks for a motion from the former tab.

### The JSDoc of `useChildren` leaves out who may use the new announcement, and `append` says less than is true

**`proof-2`, tier C.** Both are internal. The `comments` agent found them, and I confirmed them in the code.

- **`useChildren.ts`, _"A child can also announce that its `slot` attribute moved it, as a tab does"_:** the reader who writes a parent has nothing to do about it. The reader who writes a child isn't told when a child needs it, nor by what, and `useConnectionAnnouncement`, which the sentence before names, doesn't do it. `documentation.md` §5.4 asks that an edge case tell the reader what to do.
- **`ChildrenCallbacks.append`, _"Runs after a child that announced its connection joins after the last child"_:** since this unit it also runs for a child that was connected all along and that its `slot` moved. The comment on `join` has the same gap.
- **Required property:** the JSDoc says when `append` runs, for each announcement, and what the author of a child does to have the early join.

**No condition for the caller is lost.** The unit adds one sentence to `useChildren`'s JSDoc and rewords none. `CHILD_CONNECTED`'s text keeps both of its facts: the event announces a connection, and it isn't public.

The agent read `useChildren.ts`, `useConnectionAnnouncement.ts`, `TabCore.ts`, `TabsCore.ts`, `link-tab.ts` and `wrapper.fixtures.ts` whole, the changed comments of `tabs.fixtures.ts`, `tabs.browser.test.ts` and `tabs-reduced-motion.browser.test.ts`, the diff of `tab.ts` and of the snapshot, and `useAttributes.ts` of the core. Its growth report, run from another worktree because this branch doesn't have the tool:

```text
packages/material-x/src/core/utils/useChildren.ts | useChildren | 389 -> 417 words (+28) | growths in a row on main before it: 5, from 173 words
packages/material-x/src/core/utils/useConnectionAnnouncement.ts | CHILD_CONNECTED | 21 -> 31 words (+10) | no growth on main before it
```

## The case that no row covers

**The contract doesn't ask for a tab that moves by the `name` or the `slot` of a `<slot>` that passes it on.** #1281's description, its table, its required property and each witness name a change of the tab's own `slot`. `RD-126` property 4 fixes which parent holds a child only once every slot change of the task has run. So this is no finding against the unit, and the report is right to name it.

**The unit makes the case better and not worse** (cases 12 to 15 of probe 1, the same in the three engines but for 1px):

| The page | `eee5b7d84` | `47747f650` |
| --- | --- | --- |
| Renames the forwarded slots, then selects, two scrollable bars | The first bar jumps from 60px to 507px, and the second doesn't show the tab | The first bar stays at 60px, and the second still doesn't show the tab |
| The same, in fixed bars, the second with a drawn tab | A motion from the first bar's place | No motion |
| Selects, then renames | The motion goes on, 38px from the second bar's drawn tab | The same |

What is left is wrong for a visitor: the selected tab stays out of view.

## For the architect

Neither is caused by the unit. Each outlives it, and each is proposed as a finding of its own:

- **The case above, tier A.** Read alone, `RD-270` property 1 and `RD-160` property 8 ask that the second bar show the tab and that its line start at the bar's drawn tab.
- **In WebKit, a scrolled bar doesn't show a selected tab that has joined as its first, tier A.** A bar at 200px gets a new first tab, and the page selects it in the same task or two frames later. The bar stays at 200px, against `RD-270` property 1. Chromium and Firefox go to 0. It is the same at `eee5b7d84`, with no `slot` involved. In that state WebKit's `scrollBy` to exactly the bar's start does nothing, also without a selection, while `scrollTo` to 0 and `scrollBy` to 1px work. An existing first tab is shown, and a plain box with a new first child scrolls. Why isn't known ([readings](checks/webkit-start.txt), probes [3](probes/probe-3.browser.test.ts.txt), [4](probes/probe-4.browser.test.ts.txt) and [5](probes/probe-5.browser.test.ts.txt)).

## Not read

The other components that act on a report of their child, Safari itself, painted pixels, and the built files' size.
