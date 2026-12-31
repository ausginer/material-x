# Components find what a page's own element passes on: the recheck of the last three repairs

**Files read at `ffc1e0136`,** the head of `material-x/forwarded-parts-2` (#1175), in slot m. The repairs are `2050d12db` and `ffc1e0136`, over `7a670a336`. Written by the reviewer of the [recheck](recheck-claude.md) on 2026-12-28, on the coordinator's task.

**Contract:** [#1142](https://github.com/ausginer/material-x/issues/1142) r6, `repo:RD-111` property 3, `repo:RD-126` properties 2 and 12 and `repo:RD-154` property 10 as the branch amends them, and the [plan](../../forwarded-parts-2/forwarded-parts-plan.md)'s section _The rulings on the recheck_.

**Scope:** the three findings that the recheck left, and Tab and the keys of the other components with a tab stop. Everything else stands as the recheck accepted it.

**Verdict: accepted.** The three findings are repaired in Chromium, Firefox and WebKit. There are three new findings, and none holds the unit. `recheck-4` comes from the repair, and the architect decides on it. `recheck-5` is on `main`.

| Finding | Tier | State |
| --- | --- | --- |
| `recheck-1`: in WebKit, Tab skips a component whose children are shown while it isn't drawn | A | repaired, with the limit of `RD-126` property 12 |
| `recheck-2`: a chip set loses focus when the next chip can't take it | A | repaired |
| `recheck-3`: no row has a document's own `<slot>` as a tooltip's text | C | repaired |
| `recheck-4`: a chip set takes focus back when the next chip's `focus` listener moves it away | A | new, from the repair, for the architect |
| `recheck-5`: a chip set takes focus back when the page moves it just before the removal | A | new, on `main`, proposed as an issue |
| `recheck-6`: the JSDoc of `getCurrent` says that each choice calls it | B | new |

## The repairs

- **`recheck-1`.** In WebKit, Tab skips none of the recheck's 64 cases, and by the plan's readings it skipped 27 before. A result of the search view is a tab stop in all 96 readings by the frames before its opening ([readings](checks/recheck-2-readings.txt), sections 5 and 7). In the random changes with hidden slots, 28 of 6722 readings differ in WebKit and none in the other two. All 28 are in the closed search view, with one tab stop on each side, which is the decided limit (section 8). The run was sound: it has all 6722 readings.
- **The item that still has focus while a style hides it.** The implementation is right by `RD-111` property 3. The property gives an item the tab stop for its focus only while it can take focus, and its last case names the current item, the one that focus was in last and the first. Without a current item, the focused one still gets the tab stop, as the one that focus was in last.
- **`recheck-2`.** I removed a chip beside each of the four kinds of chip, before and after it. The set passes over one that is disabled, that `hidden` or `display: none` hides, and also one with `visibility: hidden` or `inert`, on to the next and then back to the nearest. It sends one `focusin`. The three engines give the same lines (section 3).
- **`recheck-3`.** The new row fails in the three engines without the check of the shadow tree.

## Tab and the keys of the other components

They haven't changed, except where property 3 asks for it. I ran the same 2816 seeded steps on the source before and after the repair, in each engine: toolbars, tabs, link tabs, chip sets, the connected group and the search view, direct and in a closed wrapper, with real Tab, Shift+Tab and keys (section 2).

- **Tab stops:** in every line whose tab stops differ, no item had one before and one item has one now.
- **Focus:** the same in WebKit. In Firefox and Chromium, one Tab now reaches a tab that a style had hidden and shown again, and it skipped the component before.
- **Chromium has 12 more such lines, in the search view.** The first is a Tab that now reaches a result. The other 11 are in one later run, with the same tab stops on both sides, and start where Tab leaves the open dialog. That run alone in its page gives the same lines before and after, so I read them as left over from the first.

## New findings

### A chip set takes focus back when the next chip's focus listener moves it away: `recheck-4`, tier A

- **Current behavior.** Three input chips are in a set, and the page's `focus` listener on the second moves focus to a button outside. Delete on the first chip, which the page then removes, leaves focus on the third chip. When the listener is on the set, focus ends on the button, but the set focuses each chip in turn and the tab stop is the last one (section 3).
- **Before the repair** focus stayed on the button, with one focused chip (section 4). It is the same in the three engines.
- **Contract.** `RD-154` property 10 passes over a chip that can't take focus. This one took it. The set can't tell the two apart, because it only looks at where focus is afterwards.
- **Weight.** It needs a page that redirects focus from a chip, which is rare. The implementer's report names the case.
- **Required property.** The architect decides: focus stays where the page's listener put it, or property 10 has the limit.

### A chip set takes focus back when the page moves it just before the removal: `recheck-5`, tier A, on `main`

- **Current behavior.** A page's `remove` handler focuses a button outside the set and then removes the chip. The set moves focus from that button to the next chip. It is the same when the handler sets a timer for the removal and then moves focus, and the removal's timer runs first. With 20 ms between the two, focus stays on the button (section 3). The three engines agree.
- **Contract.** `RD-154` property 10: "When focus moved elsewhere before the removal, the set moves nothing." The pages of the set and of the input chip say the same to page authors.
- **Cause, by the source.** `useRemovedFocus` ends its record of the chip in a `setTimeout` after `focusout`, and a removal before that still finds the record.
- **On `main`** the hook is the one that this branch had before the repair, and the first case reads the same there. So it isn't this unit's, and I propose an issue.
- **A row probably shows it under load.** `chip-set.browser.test.ts:517` failed in 3 of my 27 mutated runs of that file, with focus on a chip in place of the page's button. The mutated code can't cause that. It passed in each unmutated run, 14 more in Chromium and 14 in WebKit among them. In the merge queue it can fail for no fault of the branch.

### The JSDoc of `getCurrent` says that each choice of the tab stop calls it: `recheck-6`, tier B

- **Current behavior.** `RovingTabindexOptions.getCurrent` is "called with the items each time the tab stop is chosen". By the source, the choice now returns the focused item first and doesn't call it. Before the repair that choice called it. A choice at `focusin` called it in neither.
- **Weight.** The four components' functions only read, so nothing changes for them.
- **Required property.** The sentence says when the function is called.

## The report

One sentence isn't right: the fourth mutation, "the focused item first there too", fails its row in Firefox as well as in WebKit. Chromium doesn't show it because setting `tabIndex` on a focused element that a style hides takes focus from it at once there, and the controller then chooses again (section 9).

## What ran

- **`verify`:** the [run](https://github.com/ausginer/material-x/actions/runs/52223172044) passed on this head, in Chromium, with the visual rows and the site's. It skipped Firefox and WebKit.
- **Unmutated, locally, in the three engines:** core's roving file, 223 rows in each, and 26 files of material-x with 1233, 1169 and 1160 rows in Chromium, Firefox and WebKit. None fails (section 1).
- **Mutations repeated in the three engines:** the plan's six, the report's fourth, and two of mine ([list](checks/recheck-2-mutations.txt)). Each fails a row in each engine, except the report's fourth in Chromium. None was read from the implementer's record alone.
- **The counts** agree with the report's, apart from the row of `recheck-5`.
- **Images:** the unit has no baselines proposal and needs none, because the visual rows pass.
- **Limits:** Firefox's and WebKit's unmutated runs overlapped, and other sessions used the machine. Not read: Safari itself, a screen reader, the `spec` rows in Firefox and WebKit, and the sizes again.
