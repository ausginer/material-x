# PR #1150, a dialog or a search view that a page moves or removes while it is open: feature proof

**Files were read at:** `1d40a1cc1`, the head of `material-x/dialog-moved-1` and of PR #1150. Runs and mutations were made in a worktree of its own at that commit, and each mutation was reverted.

**Governing records:** #1045 r4, [`repo:RD-151`](../../decisions/RD-151.md) property 14 and [`repo:RD-113`](../../decisions/RD-113.md) property 3 at `808eaea6e`, and the [plan](../../dialog-moved-1/dialog-moved-plan.md). The [report](../../dialog-moved-1/implementation-report.md) was read as a claim.

**Verdict: the feature is proved at `1d40a1cc1` in Chromium, Firefox and WebKit.** Both elements do what the two properties say, and nothing in them moves after a move or a removal. There is one finding, tier C, which doesn't block. `verify`'s Chromium job was still running when this was written, so acceptance waits for it. The merge of #1141 gets a recheck of its own.

## Finding

### The hook asks for the whole subtree's transitions, and needs the dialog's alone

**proof-1, tier C.**

- **Current behavior:** `useCloseOnRemoval` calls `getAnimations({ subtree: true })`. The transition that keeps a closed dialog drawn is the one of `display`, on the dialog itself. When it is finished, the dialog has no box, and the browser ends the motion of everything in it.
- **Evidence:** without the option, the #1045 rows pass in the three engines. My probe reads the same for the two elements in Chromium, the engine that draws an exit.
- **Why it is a problem:** the option and the comment above it suggest that the elements in the dialog need something of their own. No row can show that they do.
- **Required property:** the hook asks for what its result needs, or a comment says why it asks for more.

## Whether any other motion stays

**None does.** The hook leaves out animations, and the search view's exit has two: the header's `header-narrow` and the docked results' `results-fold`. Both end with the box, because neither is what keeps the dialog drawn. The same holds for a page's animation on `::part(impl)`, finite or infinite.

The [probe](probes/moved.browser.test.ts.txt) read every transition and animation of both elements, in both layouts and the three engines, when the page's call returned and two frames later:

- **The moment of the move:** at rest, during the entry, during the exit, and after a `close()` in the same task.
- **The way:** appended, and inside an element that reads its layout both when it leaves and when it arrives.
- **The surroundings:** a page's own transition of every property on the part or on the host, its animations on the part, forced colors, reduced motion, a move into an iframe, a search view open in an open dialog, and a dialog with an open select list.

Every moved element was closed, with no box and no error. Two things in the lists aren't motion that a person sees:

- **WebKit goes on listing the fade of the `::backdrop`,** when the element is moved or removed during its entry. It draws no scrim: with a slowed fade, the page's color is back at once, and the entry ends by itself ([readings](checks/readings.txt)).
- **A slotted `mx-button` or list item has a finished, zero-length effect** after any reconnection. A button that moves alone has it too.

## The properties

| Property | State | How |
| --- | --- | --- |
| Closed when the page's call returns, with no box | Holds | _Moved_ and _Removed_, and the probe |
| One `close` and no `cancel` | Holds | The same |
| No motion, also when an element around it reads the layout | Holds | _Moved_'s third case, and the section above |
| `showModal()` opens it as a modal dialog | Holds | _Moved_. In the probe, the next opening and the next ordinary closing have the same motion as an element that never moved |
| The focus returns only when it is still in the element | Holds | The probe: it goes to the body after a move, and to the opener after `moveBefore()` in Firefox. No row reads it, and #1045 asks for none |
| `close()` first returns the focus | Holds | _Closed first_ and the probe |
| A dialog that the browser keeps modal stays open | Holds | _`moveBefore()`_ in Chromium. Firefox closes it, and WebKit doesn't have the method |
| A closed element that is moved fires nothing more | Holds | _Closed first_ and the probe |
| The search view's text stays | Holds | By reading: nothing in the change writes the field |
| The documentation, #1045's property 1 | Holds | Read in the JSDoc of both elements, `dialog.mdx` and `search.mdx`. Each has all five statements |

## Runs

**The affected files, unmutated.** They are the 19 behavior and spec files that test the dialog, the search or every component.

| Engine   | Passed | Failed | Skipped |
| -------- | -----: | -----: | ------: |
| Chromium |   1416 |      0 |       4 |
| Firefox  |   1219 |      0 |     201 |
| WebKit   |   1211 |      0 |     209 |

The two changed files alone give the report's counts: 177, 170 and 167 passed.

**The mutations, each repeated in the three engines** on the rows of #1045. None was read from the implementer's record alone. The counts are of failing rows.

| Change | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| no hook in `mx-dialog` | 22 | 24 | 22 |
| no hook in `mx-search-view` | 22 | 24 | 22 |
| the exit left running | 12 | 0 | 0 |
| closed at every disconnection | 4 | 0 | 0 |
| closed only when the host is out of the document | 40 | 44 | 40 |
| `open` removed in place of `close()` | 16 | 20 | 16 |
| every animation finished, not only transitions | 4 | 0 | 0 |
| mine: no check of `open` | 0 | 0 | 0 |
| mine: no `subtree` | 0 | 0 | 0 |

- **They agree with the report** wherever it has a reading.
- **The zeros of Firefox and WebKit are explained.** Neither draws an exit, so nothing is left to finish. No modal dialog is kept there: Firefox doesn't keep one in a shadow tree, and WebKit has no `moveBefore()`.
- **The check of `open` survives and isn't a finding.** It does more than the report says. Without it, an element that `moveBefore()` moves in Chromium while it closes would lose its exit. No property asks for that exit, so no row is owed.

**Size:** `aube exec just size` gives the report's three figures, 3859, 5651 and 59580 bytes, and CI's comment gives the first one.

**Baselines:** the unit has no proposal and changes nothing that a visual row draws.

## The plan

Its properties, witnesses and reasons hold. Its example patch throws on a page's infinite animation, as the report says. The hook's narrower loop is the right reading of _leaves nothing of its exit running_.

## Not read

- Safari itself, a screen reader, and a framework's own reordering.
- `verify`'s Chromium job on this head, which was running.
- The text for `accessibility.md`, which the plan gives to a unit of its own after the merge.
