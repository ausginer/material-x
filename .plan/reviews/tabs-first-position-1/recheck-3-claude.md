# PR #1241, the merge with #1255 (#1233, #1234, #1274, #1218): recheck

**Files were read at:** `2f3dd097c`, the head of `material-x/tabs-first-position-1` and of #1241. The scope is the merge `8a1c16776` and the commit after it. The branch before the merge was proved at `a205bbef8` ([recheck 2](recheck-2-claude.md)), and #1255 on `main`. Mutations ran in the slot, and each was reverted.

**Governing records:** [#1233](https://github.com/ausginer/material-x/issues/1233) revision 1, [#1234](https://github.com/ausginer/material-x/issues/1234) revision 3, [#1274](https://github.com/ausginer/material-x/issues/1274) revision 0 and [#1218](https://github.com/ausginer/material-x/issues/1218) revision 3, with `repo:RD-126`, `repo:RD-160` and `repo:RD-270` at the head. The joined code follows [this unit's ruling](../../tabs-first-position-1/recheck-ruling.md#1255), [#1255's](../../release-update-1/recheck-ruling.md#the-merge-with-1241) and [its answers](../../release-update-1/feature-proof-answers.md#what-the-merge-with-1241-has-to-keep). The [report](../../tabs-first-position-1/tabs-first-position-report.md#the-merge-with-1255) was read as a claim.

**Verdict: the joined code is proved at `2f3dd097c`,** in Chromium, Firefox and WebKit. It keeps the rows and the conditions of both units. Two findings are for the architect, and neither is a defect of the source: `recheck-1`, tier B, is a part of the condition that no row needs, and `recheck-2`, tier C, is the reason of the new row.

**`verify` passes on this head,** with the tests in Chromium ([run 52800223712](https://github.com/ausginer/material-x/actions/runs/52800223712)). Its Firefox and WebKit jobs are skipped, so I ran those engines locally. The unit has no baselines proposal, and nothing that a visual row draws at rest has changed.

## The merge

Git left conflicts in four files: `TabsCore.ts`, `TabCore.ts` and `utils.ts` of the tabs, and `tabs-reduced-motion.browser.test.ts`.

| What the rulings ask | State |
| --- | --- |
| A motion starts only at `drawn`, and only while the bar's own slot has it at the selection | Kept, in `change` of `TabsCore.ts` |
| Without such a tab, a motion that the selected tab still has ends | Kept: `moveIndicatorFrom` runs without a box |
| The first read in `moveIndicatorFrom` stays | Kept |
| #1218's four rows stay, and wait until a frame has drawn the selected tab | Kept, with `createDrawnTabs()` and `indicatorDrawn()`. Nothing else in them changed |

## The rows

Unmutated ([readings](checks/recheck-3-rows.txt)):

| Files | Engine | Passed | Skipped by an engine condition | Failed |
| --- | --- | --: | --: | --: |
| The tabs' three behavior files | Chromium | 199 | 0 | 0 |
| The same | Firefox | 192 | 7 | 0 |
| The same | WebKit | 187 | 12 | 0 |
| The tabs' two visual contracts, `useChildContext`, `parent-child`, `parent-child-sequences`, `forwarded-children` and `roving-children` | Each | 330 | 0 | 0 |

- **With each `nextFrame()` 500ms late,** `tabs-reduced-motion` passes in the three engines: 83, 83, and 78 with 5 skipped. That covers #1274's two rows in Firefox, which the report lists as not run after the merge.
- **The new row and #1218's four,** alone, passed ten runs of ten in each engine.

## Each way to leave, on the joined code

My [probe](probes/recheck-3.browser.test.ts.txt) has 88 cases, for both elements, in a page's own element that passes its tabs on. The drawn tab leaves by removal, by `append` to another bar, by its `slot` attribute into another bar, and by that attribute into a plain element. **All 88 are as I expected in the three engines:**

- **A selection in the same task, or after a frame,** starts no motion.
- **A selected tab's own motion that still runs** ends, before and after the `slotchange`.
- **A drawn tab that leaves and comes back in one task** still starts the motion.
- **#1234's first position:** the page selects a tab, which leaves in one of these ways, and appends a selected one. The bar shows all of the appended tab, or stays at the visitor's 300px.
- **An upgrade** in whose task the tab that the markup has selected leaves starts no motion.

**The merge needs both halves:** 24 of the 88 fail with the tabs' source of `main` at `cef71505a`, and 14 others with that of `a205bbef8`, the same in each engine.

## Mutations

The numbers are failing rows of the tabs' three behavior files, `parent-child`, `useChildContext`, `forwarded-children` and `roving-children` ([rows](checks/recheck-3-mutations.txt), [script](probes/recheck-3.mjs)). **All were repeated in the three engines:**

| Mutation | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| The tabs ask their children, and not their slot | 2 | 2 | 2 |
| The tabs start a motion from any drawn tab | 4 | 4 | 4 |
| The tabs leave a running motion when the drawn tab left | 1 | 1 | 1 |
| The indicator's first read is gone | 0 | 0 | 1 |
| The release runs the former parent's `update` | 2 | 2 | 2 |
| A read keeps a `drawn` that has left the bar | 2, the new row | 2 | 2 |
| A read keeps a `latest` that has left the bar | 2 | 2 | 2 |
| A selection starts no motion | 43 | 43 | 43 |
| A selection always counts as drawn | 5 | 5 | 5 |
| No drawn item: the indicator is left as it is | 1 | 1 | 1 |
| Mine: the slot is asked without what its forwarded slots pass on | **0** | **0** | **0** |

The first read is needed in WebKit alone, and the comment in `TabCore.ts` says so.

**Read from the implementer's Chromium record:** the select that doesn't give `active` again, the sources of `f22b69630` and `6262be76c`, and the other mutations of the report's table. `useSelection.ts` is the file of `main`, and `useBarScroll.ts` that of `a205bbef8`.

## Findings

### No row needs the motion of tabs that a page's own element passes on

**`recheck-1`, tier B.** The line came with #1255, and I read it here because it is now half of the joined condition.

- **Current behavior:** the source is right. `change` in `TabsCore.ts` asks for the slot's elements with `flatten: true`, so it finds a tab that a page's own element passes on through its slot.
- **What is missing:** without `flatten`, such tabs never have a motion, and every row still passes in the three engines. 42 cases of my probe fail then, first the one in which nothing leaves ([readings](checks/recheck-3-probe.txt), part 3).
- **Why it is a problem:** #1218's two rows of the `slot` attribute are the only ones in the tabs' files that read the motion of such tabs, and they read that there is none. With this mutation they pass without testing anything. A page that wraps the tabs would lose the motion, and no test would say so.
- **Required property:** `RD-160` property 8 holds for each item, and `RD-126` property 2 counts a tab that a forwarded slot passes on among the items. A row fails when the indicator of such a tab doesn't start at the drawn one.

### The reason of the new row also covers cases in which the motion starts

**`recheck-2`, tier C,** on the report. Whether the row's property is right is the architect's to say.

**The row does what it says.** It fails without its line, for both elements in the three engines. It isn't a new behavior: it passes with the tabs' source of `main` at `cef71505a` and with that of `a205bbef8`. The report lists that as not run.

**No contract states its property.** `RD-160`'s second ruling of 2026-12-28 draws the indicator in place _"While the bar holds no item whose indicator a frame drew"_, and names _"a bar whose drawn item the page removed"_. In the row, that item is in the bar again at the selection. The ruling can be read either way.

**The report's reason is that _"no tab had the line in between"_.** That is also so in two cases in which the motion does start, in the three engines, on the joined code and on both sources before it:

| The page, with the first tab drawn | The third tab's motion, some frames later |
| --- | --- |
| Removes the tab, and after a frame puts it back unselected: the new row | None |
| Removes the tab and puts it back unselected, in one task | Starts at the first tab |
| Only deselects the tab | Starts at the first tab |

In each, the visitor saw frames without a line before the selection. So the code's rule is whether the container has read its slot without the tab, and not whether a frame had a line. The last case follows the first ruling of 2026-12-28, by which the motion starts at the item whose indicator a frame drew last. **What is needed:** the row's property has a reason that tells the first case from the other two, or the architect rules that it isn't one to hold.

## Not read

- The package's other files in Firefox and WebKit, which the merge queue runs, and the site's rows there.
- The size of the built files after the merge.
- #1281, a tab that the page puts in another bar by its `slot` attribute and selects. Its repair waits for this merge.
- Safari itself, and the painted pixels.
