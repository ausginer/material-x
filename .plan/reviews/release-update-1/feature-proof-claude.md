# PR #1255, a former parent that updates itself once: the feature proof

**Files were read at:** `25ffc3106`, the head of `material-x/release-update-1` and of PR #1255. Runs, mutations and probes were made in slot q, on 2026-12-29. `verify` passed on this head, in Chromium only.

**Governing records:** [#1218](https://github.com/ausginer/material-x/issues/1218) r2, [`repo:RD-126`](../../decisions/RD-126.md) property 4 as amended on this branch, and the [plan](../../release-update-1/release-update-plan.md), which this proof also reviews. One architect session wrote the plan and the implementation.

**Verdict: I don't accept `25ffc3106` for merging.** proof-1 is a regression that the removed call causes, in the three engines: an open select can keep an active option that it doesn't show, and Enter then chooses it. The rest of the unit holds.

- **proof-1, tier A,** returns to the author.
- **proof-2, tier A,** is on `main` too and isn't caused by this unit. #1218's property 4 is wider than what the unit does. The architect decides whether the property or the behavior changes.
- **proof-3 and proof-4, tier C,** are on the contract's witness and on the plan.

## The properties

| Property | State | How |
| --- | --- | --- |
| `RD-126` property 4, fourth point | **Holds** | The release takes the child out of the parent's children and takes back its values, and doesn't call `update`. Without the first two, rows fail in the three engines ([mutations](checks/mutations.txt)). For the third, see proof-3 |
| `RD-126` property 4, fifth point | **Broken for the select** | proof-1 |
| #1218, property 1, the rows | **Holds** | See [The runs](#the-runs) |
| #1218, property 2, the JSDoc of `useChildren` | **Holds** | It says what the property asks for |
| #1218, property 3, the plan of the parent and child rows | **Holds** | It says that `H-no-update` is no longer a mutation of PC-T11, and names #1218 |
| #1218, property 4, the tabs | **Holds for a tab that is appended to or inserted in the other container** | Both rows pass, and both fail without the new condition, in the three engines. For a move by the `slot` attribute, see proof-2 |

## Findings

### An option that comes back to its open select is active and doesn't look so

**proof-1, tier A,** caused by this unit.

- **Current behavior,** the same in the three engines ([readings](checks/moves.txt), [probe](probes/moves.browser.test.ts.txt)). The menu of a select is open and its option X is active. In one task, the page moves X to another select and back. It makes no difference whether X comes back as the first or the last option.

  | After the task                   | `main`          | This branch         |
  | -------------------------------- | --------------- | ------------------- |
  | Options with `:state(active)`    | none            | none                |
  | The combobox's active descendant | none            | X                   |
  | Enter                            | chooses nothing | fires `change` at X |

  Before Enter, the probe set the `value` to another option, because choosing the selected option fires nothing. The state stays until the active option changes or the menu closes.

- **Contract:** `RD-126` property 4, fifth point: after the task, _"the element has that parent's states, values and registrations"_. X lacks the `active` value of the select that holds it.
- **Why it is a problem:** no option is highlighted, while assistive technology is told that X is the active one. Enter chooses an option that the user can't see is active.
- **Cause:** the release takes `active` back from X. The select gives that value only when its active option changes, and its `update` clears the active option only when the select no longer holds it. On `main`, the `update` in the release saw the select without X and cleared it. Now the one `update` runs when X is back, and finds nothing to clear.
- **Why no row or reading showed it:** the select's link of `parent-child-sequences` reads a closed select, which has no active option. The plan's readings have no child that comes back.
- **No other parent has it.** I read each value that a parent gives to one child. Every other one is given again at each `update`, the sortable list's `dragged` included.
- **Required property:** after any sequence of moves in one task, a select's active descendant and the option with `:state(active)` are the same option, or there is neither. A row shows it with an open menu and an option that leaves for another select and comes back.

### A tab that changes bars by its `slot` attribute still starts the motion from the other bar

**proof-2, tier A, on `main` too,** for the architect.

- **Current behavior,** the same in the three engines, and on `main` ([readings](checks/moves.txt)). A page's own element has two `mx-tabs` in its shadow tree, each with a slot. The page changes the `slot` of the selected tab, which puts it in the second bar, and selects another tab of the first bar in the same task. The indicator of that tab slides in from the second bar.
- **Contract:** #1218's property 4: _"When the page moves the selected tab […] to another container of the same kind, and selects another tab of the first container in the same task, […] no motion starts."_ `RD-126` property 4 counts a change of the `slot` attribute among the ways to leave.
- **Cause:** such a move has no connection, so no join runs before the `slotchange`. The first container still holds the tab, and the new condition is true.
- **The plan's reason is also too narrow.** It says that a removed tab has no such defect because it has no box. A tab that the page moves into a plain element has a box, and the motion starts from there, on `main` too. That markup is hardly useful, so I give it no weight.
- **Required property:** property 4 holds for each way in which a tab moves to another container, or it names the ones that it covers.

### No row fails when the former parent updates itself twice again

**proof-3, tier C,** on the contract.

- **Current behavior:** with `update?.(children)` back in the release, all 115 rows of the three files that test moves pass in the three engines ([M5](checks/mutations.txt)).
- **Why it is a problem:** #1218 names `RD-126`'s fourth point as witnessed by its property 1, whose rows passed before the change too. So the point that this unit adds, _"It doesn't update what the parent derives from its children"_, has no witness. #1218 was opened because a line of this function had no row.
- **Required property:** a row fails when the release runs the former parent's `update`, or the contract says that this point has no witness, and why.

### The plan's table is wrong in two places and lacks one parent

**proof-4, tier C,** on the plan.

- **`mx-select`, _"as after a removal"_:** not for an option that comes back. An option that is removed and put back keeps `active`, because the select never released it. See proof-1.
- **The tooltips, _"as after a removal"_:** a removed anchor can't take focus, and a moved one can. When the page moves a text field from an open rich tooltip to another tooltip and closes the first in the same task, with focus on its action, the text field gets focus. On `main` nothing has focus then. For a native button as the anchor, `main` does what the branch does ([readings](checks/moves.txt)). So I don't call the behavior a defect.
- **The panels of `mx-tabs`** also pass an `update`, which pairs them with the tabs, and the table doesn't have them. I found no defect there: each `update` of either list pairs all of both again.
- **Required property:** the table says what these three have between the release and the read.

## What a page or a frame can see

**A frame sees nothing of the time between the move and the read.** The `slotchange` comes in a microtask of the same task, before any frame, also when the page moves the child in a frame's callback. Only a page's script that reads in the same task sees the former state, and proof-1 is the only state that I found to stay wrong after the read.

| Parent | Between the move and the read | After it |
| --- | --- | --- |
| `mx-tabs`, `mx-link-tabs` | The new condition covers the one use of the former tab. A page that hides another tab in between starts no motion either | Right |
| The panels of `mx-tabs` | The former pairs | Right |
| `mx-connected-button-group` | The ends can be incomplete, as the plan says | Right |
| `mx-button-group`, the toolbars, `mx-chip-set` | The former neighbors and tab stop | Right |
| `mx-select` | The former field and form value | Right, but for proof-1 |
| `mx-sortable-list` | The drag has the former items | Right, and a dragged item that comes back gets its state again |
| `mx-carousel` | No difference: it already arranged its items in a microtask | Right |
| The tooltips | The former anchor (proof-4) | Right |
| `mx-navigation-bar`, `mx-navigation-rail` | They derive nothing | Right |

**The one that a page is most likely to meet is the select's form value.** After `other.append(option)`, a `FormData` of the form in the same task still has the moved option's value. On `main` it has none. `RD-126` as amended allows it, and a removed option did the same before, so it isn't a finding. The pull request's description doesn't say it.

**Two readings of the tabs that aren't findings:**

- **A tab that leaves and comes back as the last one** is now where the motion starts, and on `main` none started. A tab that the page moves within its own bar does the same on both.
- **A motion that already runs goes on.** When the tab that the page selects still has a motion from an earlier selection, the new condition doesn't end it. `main` does the same.

## #1241

**The two conflict, in text and in behavior.** I read #1241 at `2f711e512` and made a trial merge in Chromium, which I aborted ([readings](checks/merge-1241.txt)).

- **In text:** both change the same condition in `TabsCore.ts`, and both add rows at one place of `tabs-reduced-motion.browser.test.ts`.
- **In behavior:** #1241 replaces `shown` with `drawn`, which only a frame and the container's own read change. With #1241's side alone, both new rows of #1218 fail, because `drawn` can be a tab that another container holds.
- **They can be joined.** With #1241's condition and the test that the container still holds `drawn`, all 189 rows of the three tabs files pass. The rows of this unit guard the merge, so whichever branch comes second must keep them.

## The runs

**The affected files pass in the three engines,** unmutated, one engine after the other ([readings](checks/runs.txt)). They are the files of every parent that uses `useChildren`, and the shared ones.

| Engine   | Files | Passed | Failed | Skipped |
| -------- | ----: | -----: | -----: | ------: |
| Chromium |    89 |   5527 |      0 |       5 |
| Firefox  |    89 |   5366 |      0 |     166 |
| WebKit   |    89 |   5321 |      0 |     211 |

**Mutations repeated in the three engines:** #1218's property 4 (M1), the release's three steps (M2 to M4) and the call put back (M5), on the three files that test moves. M1 fails the two new rows and nothing else in each engine. **Read from the author's record:** none. The author's one mutation is M1.

## Scope

- **Covered:** the diff, each parent that uses `useChildren`, the plan and its readings, the amendment of `RD-126`, and the tabs with #1241.
- **The plan's history is right:** at `d7c9010ae` the connected group moved its ends with `internals`, and `55f1570bb` (#961) replaced that with `giveTo`.
- **Not covered:** the size of the built files, and #1241 itself beyond this conflict. The unit has no baselines proposal.
