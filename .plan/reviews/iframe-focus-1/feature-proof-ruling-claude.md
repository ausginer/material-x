# Ruling on the feature proof of #1217

**Read at:** `1c66ae17d` (`material-x/iframe-focus-1`), whose source is that of `14b743358`: the [feature proof](feature-proof-claude.md) with its outputs, the unit's diff, its [report](../../iframe-focus-1/iframe-focus-report.md), and #1198 r5 with its three decisions, which are the same at `0b89edb12`. **By:** an architect who wrote none of these, on the coordinator's task, 2026-12-28. I ran two probes in the three engines and one mutation in Chromium ([readings](checks/ruling.txt)), and none of the unit's rows.

**#1198 isn't accepted for closure yet. The code is right and stays as it is, and the unit owes one row.** Both findings are upheld.

| Finding | Ruling | Where it is |
| --- | --- | --- |
| proof-1, tier C: no row opens a dialog or a sheet in a shadow tree of the page | Into this unit, as one row of `mx-dialog` | #1198 r6, the witness |
| proof-2, tier A: in Chromium, a slotted custom element that takes no focus itself can keep it | Outside this unit | #1219 r0 |

## proof-1

- **The unit wrote the line that no row guards.** Its report gives the closed shadow tree as the reason to ask the element's own tree. With `document.activeElement` in its place, an `<iframe autofocus>` in a closed tree loses the focus to the native dialog in all five places. `:focus`, which the line replaced, had no such dependence on the tree.
- **One element is enough,** because the three share `focusDialog`.
- **It goes into this unit because it costs less here.** It is one case with the fixture that the unit has. As an issue, it would take a branch, a review and a `verify` of its own.

## proof-2

- **Property 5 of `repo:RD-151` covers such an element, and the next element that takes focus has the focus.** The property gives one result in every engine, and says that the dialog reads its slotted elements and not their descendants. An element whose `focus()` does nothing takes no focus. #1219 states this as #1198 does for a frame, and the decision doesn't change.
- **The control inside the page's element can't be the result.** The dialog doesn't see into a closed shadow tree, so it can't focus that control in Firefox and WebKit. A page that wants it focused gives its element `delegatesFocus` or a `focus()`, which works in the three engines.
- **The result can be reached in Chromium,** and without a `blur` event on the element that gets the focus, which #1219 also requires.
- **It doesn't hold this unit.** The case with a button is older. The case with a frame in the page's element is new in Chromium, where it now reads as the one with a button does and as a native `<dialog>` does. The focus is in the dialog's first control there, and not on nothing. The repair is another one, in how the native dialog opens, and has rows of its own.

## For the implementer

1. The row that #1198 r6 adds to the witness, in `dialog.browser.test.ts`.
2. Its mutation: `focusDialog` asks for `document.activeElement`. The row fails.
3. The report: the row, the mutation, the counts, and r6 in place of r5. The pull request's description: the same revision and the row.

No source file changes.

## What the closure waits for

- A recheck of the added row and its mutation in the three engines. What the proof read of the rest stands.
- `verify` on the new head.
- The architect's acceptance of #1198 r6 on the issue.

## The closure

**#1198 r6 is accepted for closure, on the coordinator's task, 2026-12-28.** Read at `ec5681b73`, whose code is that of `7f00f04b8`.

- **The row is the one that r6 asks for,** and nothing else of the unit's code changed after `14b743358` but the name and the export of the fixture's function.
- **The [recheck](feature-proof-claude.md#recheck-of-the-row-for-a-closed-shadow-tree) accepts it:** the row passes in the three engines, and fails in each with `document.activeElement` and with the source of `d9f161b2d`.
- **`verify`** passed on `7f00f04b8`, with Chromium (run 52309988537).
- The three decisions that #1198 names are the same as at `0b89edb12`. I ran no test for this.

The acceptance itself is the comment on #1198. #1219 stays open.
