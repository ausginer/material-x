# PR #1326, the repair of the feature proof's findings (#1281): recheck

**Files were read at:** `666d82700`, the head of `material-x/tabs-slot-move-1` and of #1326. The scope is that commit, the only one after `dd0ecdc1f`. The branch before it was read at `47747f650` ([feature proof](feature-proof-claude.md)). Mutations and probes ran in the slot, and each was reverted.

**Governing records:** [#1281](https://github.com/ausginer/material-x/issues/1281) revision 3, with `repo:RD-160` property 8 and its rulings, `repo:RD-270` properties 1 and 4, and `repo:RD-126` properties 2 and 4, at `dd0ecdc1f`. The architect's [ruling](../../tabs-slot-move-1/feature-proof-ruling.md) says what the repair owes. The [report](../../tabs-slot-move-1/tabs-slot-move-report.md) was read as a claim.

**Verdict: the behavior is proved at `666d82700`,** in Chromium, Firefox and WebKit, and `proof-1` is repaired. Two findings are left, and neither is a defect that a visitor sees now: `recheck-1`, tier B, is a half of the new condition that no row needs, and `recheck-2`, tier C, is what is left of `proof-2`, a sentence in an internal JSDoc.

**`verify` passes on this head,** with the tests in Chromium ([run 52847981668](https://github.com/ausginer/material-x/actions/runs/52847981668)). Its Firefox and WebKit jobs are skipped, so I ran those engines locally. No baselines proposal exists, and the repair changes nothing that is drawn at rest.

## What the ruling asks

| Item | State |
| --- | --- |
| `proof-1`: three new cases for each element | Repaired. The six rows are those of #1281 revision 3 |
| `proof-2`: the JSDoc of `useChildren` and of `append` | `append` and `join` are repaired. The new JSDoc of `CHILD_CONNECTED` has `recheck-2` |
| The comment in `TabCore.ts`, and the report's limit on a move within one bar | Both agree with the ruling |
| The status sentence of `RD-160`'s ruling | Says that #1326 implements it for the item's own `slot`, and that #1327 has the rest |

## The behavior

[Probe 2](probes/probe-2.browser.test.ts.txt) of the feature proof ran again, and [probe 6](probes/probe-6.browser.test.ts.txt) is new, for both elements in the three engines ([readings](checks/recheck.txt), [script](probes/recheck-run.mjs)):

| The page | Reading |
| --- | --- |
| Selects, then changes the `slot` between none and an empty one, in the same task or two frames later | The motion from the former tab goes on in Chromium and Firefox. WebKit ends it, as #1281 accepts |
| Selects, then writes the same `slot` again | The motion goes on in each engine |
| Selects, then moves the tab to another slot of the same bar, in the same task or two frames later, also when the tab keeps its place | No motion, and the line is in its own place |
| The same, and later selects another tab | The motion starts at the moved tab's line |
| Changes the `slot` within the bar, then selects | The motion starts at the former tab's line |
| Moves the tab from a named slot to the one without a name, by removing the attribute or by an empty one, within a bar and between two bars | As in the other direction |
| Selects the last tab of a scrollable bar, then writes an empty `slot` | The bar shows the whole tab, as without the write |

A tab that goes to another slot and back in one task loses its motion. The ruling's measure, `insertBefore` to the tab's own place, does the same.

## The rows

Unmutated:

| Files | Engine | Passed | Skipped by an engine condition | Failed |
| --- | --- | --: | --: | --: |
| The tabs' three behavior files | Chromium | 217 | 0 | 0 |
| The same | Firefox | 210 | 7 | 0 |
| The same | WebKit | 201 | 16 | 0 |
| The related files of the feature proof | Chromium | 952 | 0 | 0 |
| The same | Firefox | 939 | 13 | 0 |
| The same | WebKit | 935 | 17 | 0 |

The four rows that the repair skips in WebKit are the two of the `slot` between none and an empty one, for each element. #1281 asks for that.

## Mutations

Failing rows of the tabs' three behavior files. **All of these were repeated in the three engines:**

| Mutation | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| A `slot` that leaves the tab in its slot ends the motion | 4 | 4 | 0 |
| The tab's motion goes on when its `slot` moves it | 4 | 4 | 0 |
| The tab doesn't announce that its `slot` moved it | 4 | 4 | 4 |
| The bar reacts to a tab that its slot no longer has | 2 | 2 | 2 |
| The bar doesn't find the tabs that a forwarded slot passes on | 6 | 6 | 6 |
| Mine: the bar starts a motion at a drawn tab that its slot no longer has | 4 | 4 | 4 |
| Mine: the tab does nothing when it leaves the slot without a name | 8 | 8 | 4 |
| Mine: the tab does nothing when it goes to the slot without a name | **0** | **0** | **0** |

WebKit's 0 in the first two rows is no finding: it ends the motion by itself, as #1281 says. The last row is `recheck-1`. **Read from the implementer's record:** the sources of `eee5b7d84` and of `47747f650`.

## Findings

### No row moves a tab out of a named slot

**`recheck-1`, tier B.** The code is right, and the rows don't keep it so.

- **Current behavior:** the repair adds a condition to `slot()` in `TabCore.ts`, which returns when neither the old nor the new value names a slot. When the condition reads the new value alone, every row still passes in the three engines. In each row that moves a tab by its `slot`, the tab goes from the slot without a name to a named one.
- **The contract:** `RD-160` property 8 and its ruling, and `RD-270` property 1, hold for a move in either direction. #1281 revision 3 names its rows without a direction, so the unit has each row that it asks for.
- **Why it is a problem:** the condition is new, and a wrong half of it brings back #1281's defects for a tab that a page moves back, such as one that it unpins. With that mutation in Chromium, for both elements:

| The page moves the tab out of the named slot | `666d82700` | With the mutation |
| --- | --- | --- |
| To another bar, then selects it | The motion starts at that bar's drawn tab | No motion |
| Selects it, then to another bar | No motion | A motion that starts 371px from that bar's drawn tab |
| Selects it, then to the bar's other slot | No motion | A motion that starts 200px from the former tab |

**Required property:** a row fails when a tab that leaves a named slot for the one without a name doesn't end its motion, and one fails when it doesn't join its new bar before the selection.

### The JSDoc of `CHILD_CONNECTED` says that more children announce a new slot than do

**`recheck-2`, tier C.** It is internal. The `comments` agent found it, and I confirmed it in the code.

- **The sentence,** in `useConnectionAnnouncement.ts`: _"A child whose parent acts on what the child reports, such as its selection, also dispatches it on its host when its `slot` attribute puts it in another slot."_
- **The code:** the event is dispatched in two places, at a connection and in `TabCore.ts`. An option reports its `value` and its `disabled`, and the select acts on them. A chip, a carousel's item and a member of a connected button group report too, and their parents act. None of them handles its `slot`.
- **Why it is a problem:** the JSDoc of `useChildren` now sends its reader here for _"which child also announces a change of its `slot` attribute"_. That reader concludes that those children do. #1281 leaves them out as not read, so the text also hides what isn't known. The former text, _"can also announce \[…\] as a tab does"_, made no such claim.
- **Required property:** the JSDoc is true of the children at the head, and still tells the author of a child when to dispatch the event.

## The JSDoc and the `comments` agent

**No condition for the caller is lost.** From the texts at `dd0ecdc1f` I listed these, and found each at the head:

- The event announces a connection or a new slot, and isn't public: in `CHILD_CONNECTED`.
- Every child announces its connections with `useConnectionAnnouncement`: in `useChildren`.
- A child that announces its new slot joins its new parent before the `slotchange`: moved from `useChildren` to `CHILD_CONNECTED`, as _"to hold it now"_ and what happens without it.
- `append` runs with the child that joined after the last one, and `update` at the read that the join queues: in `append`.

**One finding of the agent isn't mine:** that _"The child can have been connected before"_ in `append` gives the reader nothing to do. `proof-2` asked for that fact, and it tells the author of a callback not to take the child for a new one.

**The agent read** `useChildren.ts`, `useConnectionAnnouncement.ts`, `useChildContext.ts`, `TabCore.ts`, `TabsCore.ts`, `useConnectedMembers.ts` and the core's `useAttributes.ts` whole. It read parts of `tabs-reduced-motion.browser.test.ts`, with every changed comment, and of `option.ts`, `useSelection.ts` and `useGroupMember.ts`. Its growth report, from `dd0ecdc1f` to `666d82700`:

```text
packages/material-x/src/core/utils/useChildren.ts | useChildren | 417 -> 405 words (-12) | growths in a row on main before it: 5, from 173 words
packages/material-x/src/core/utils/useConnectionAnnouncement.ts | CHILD_CONNECTED | 31 -> 82 words (+51) | no growth on main before it
packages/material-x/src/core/utils/useChildren.ts | ChildrenCallbacks.append | 25 -> 36 words (+11) | no growth on main before it
```

The agent couldn't check the test's comment that WebKit ends the motion at any change of the attribute. Probe 2 shows it.

## Not read

#1327 and #1328, which are findings of their own, the other components that act on a report of their child, Safari itself, painted pixels, and the built files' size.
