# PR #1255, the repairs that answer the feature proof: recheck

**Files were read at:** `b320aa1e9`, the head of `material-x/release-update-1` and of PR #1255. **Change reviewed:** `91ace669e..b320aa1e9`. The commits after `e24d97dbf` change only records.

**Governing records:** [#1218](https://github.com/ausginer/material-x/issues/1218) r3, [`repo:RD-126`](../../decisions/RD-126.md) property 4, and proof-1 to proof-4 of the [feature proof](feature-proof-claude.md). The author's [answers](../../release-update-1/feature-proof-answers.md) and [readings](../../release-update-1/checks/feature-proof-answers.txt) were read as claims.

**Lens:** feature proof, of what the remediation changed.

**Verdict: I accept `b320aa1e9`.** proof-1 to proof-4 are repaired, and the new style read in `TabCore.ts` does what its comment says. recheck-1, tier A, is on `main` too, is outside #1218's properties, and doesn't block this unit.

**`verify` passed on this head,** in run 52630505666, in Chromium only: its Firefox and WebKit jobs were skipped. The readings of those two engines are this recheck's own.

## The feature proof's findings

| Finding | State | How |
| --- | --- | --- |
| proof-1, tier A | **Repaired** | An active option that leaves an open select and comes back has `:state(active)` again, and ArrowDown, ArrowUp and Escape then work from it. After 60 random sequences of one to five moves in one task, the active descendant and the option with the state were the same option, or there was neither. The moves went through three selects, a plain element and another slot |
| proof-2, tier A | **Repaired** | No motion starts from a tab that left by its `slot` attribute. A motion that already runs ends when the former tab leaves by its `slot` attribute, into a plain element or by removal. On `main` it goes on in the first two. A former tab that leaves by its `slot` attribute and comes back in the task still starts the motion from its place |
| proof-3, tier C | **Repaired** | The new row of `useChildContext.browser.test.ts` fails when the release calls `update` |
| proof-4, tier C | **Repaired** | The plan's table has the select's option that comes back, the moved anchor of a tooltip, and the panels. Its text agrees with the feature proof's readings |

Each state is the same in Chromium, Firefox and WebKit ([readings](checks/recheck.txt), [probe](probes/recheck.browser.test.ts.txt)).

## The style read at the start of `moveIndicatorFrom`

**It is needed in WebKit alone, and a row guards it there.** Without it, _"should draw the indicator in place when the page removes the former tab and selects a tab again during its own motion"_ fails in WebKit, and no other row does. In Chromium and Firefox all 130 rows of the four files pass without it. The author's record doesn't have this mutation.

The code's comment names the engine and the reason, so the difference between the engines is stated where a reader needs it. When the former tab is still in the slot, the read of its box has already computed the style.

## Finding

### A tab that the page puts in another bar by its `slot` attribute, and then selects, slides in from the first bar

**recheck-1, tier A, on `main` too,** for the architect. This unit neither causes it nor makes it worse.

- **Current behavior,** the same in the three engines and for `mx-tabs` and `mx-link-tabs`. A page's own element has two bars in its shadow tree, each with a slot. In one task, the page deselects the selected tab of the first bar, changes the `slot` of another tab of that bar, which puts it in the second bar, and selects it. Its indicator slides in the second bar from the place of the first bar's tab. It does so whether the second bar is empty or has a selected tab.
- **Contract:** `RD-126` property 4 says that a child which moved has the values of the parent that it moved to. #1218's property 4 is narrower: it covers the _selected_ tab that leaves, and not the tab that the page selects. So no property of this unit is broken.
- **Why it is a problem:** it is proof-2's wrong motion with the two tabs' parts exchanged. The new condition asks whether the slot still has the former tab, and not whether it still has the selected one.
- **How likely it is:** the page has to change the `slot` and select the tab in one task, so few pages can meet it.
- **Required property:** a tab's indicator never moves from a place in a bar that the tab isn't in. The architect decides whether it is worth a finding of its own.

## The runs

**The 90 affected files ran at this head,** unmutated, one engine after the other. This closes the gap in the author's record, whose full run was at `dff07ff96`.

| Engine   | Passed | Failed | Expected to fail | Skipped |
| -------- | -----: | -----: | ---------------: | ------: |
| Chromium |   5541 |      1 |                0 |       5 |
| Firefox  |   5369 |      0 |               12 |     166 |
| WebKit   |   5334 |      0 |                2 |     211 |

**The one failure isn't this unit's.** _"should render the state layer on a button item by its handle in a pointer drag"_ of `sortable-list.spec.browser.test.ts` read an opacity of 0.089 where it expects 0.1. The row reads the press wave once and doesn't wait for its fade to end, and other sessions used the machine. The file passed alone in three runs of three, and in `verify`.

**Mutations repeated in the three engines.** The numbers are failed rows of `useChildContext`, `parent-child`, `parent-child-sequences` and `tabs-reduced-motion`.

| Mutation | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| The release runs the former parent's `update` | 2 | 2 | 2 |
| The select doesn't give `active` again | 1 | 1 | 1 |
| The tabs ask their children, and not their slot | 2 | 2 | 2 |
| The tabs start a motion from any former tab | 4 | 4 | 4 |
| The tabs leave a running motion when the former tab left | 1 | 1 | 1 |
| `moveIndicatorFrom` has no style read at its start | 0 | 0 | 1 |

The first five fail the same rows as in the author's record. With the third, a row of `parent-child-sequences` also reached its time limit in Firefox. That file passed alone with the same mutation, so the table doesn't count it.

**Read from the author's record:** no mutation.

## Scope

- **Covered:** the whole diff, the four repairs, the texts of #1218 r3, the plan and the answers.
- **Not checked:** #1241, the merge with it, and the author's trial of that merge (part 5 of his readings, and _What the merge with #1241 has to keep_ in his answers). The task leaves the merge out.
- **Not covered:** the size of the built files, and what a screen reader says of the active option. The probe's sequences on `main`'s sources reached their time limit in WebKit, so that reading is missing. It isn't needed for the verdict.
- **Baselines:** the unit has no proposal and changes nothing that a visual row draws at rest, so no inspection is owed.
