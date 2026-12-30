# PR #1244, a sheet that slides in leaves the page where it is: recheck

**Files were read at:** `4ccf864ba`, the head of `material-x/bottom-sheet-scroll-1` and of PR #1244. The feature proof read `31c3ea436`, and the base is `2fff6f9a6`. Each mutation was reverted.

**Contract:** #1230 r3, with [`repo:RD-273`](../../decisions/RD-273.md) as amended on 2026-12-29, read at `4ccf864ba`. The [answers](../../bottom-sheet-scroll-1/feature-proof-answers.md) give the scope. The [report](../../bottom-sheet-scroll-1/bottom-sheet-scroll-report.md) was read as a claim.

**Verdict: `4ccf864ba` isn't accepted, because of `recheck-1` and `recheck-2`.** The four findings of the [feature proof](feature-proof-claude.md) are repaired, and the page never scrolls. But an opening can now scroll a sheet's heading out of view, although the control below it was in view already. And the documentation's new snippet doesn't work for an `mx-button`. In both, the code or the text does what `RD-273` says, so both go to the architect first.

**`verify` passes on this head,** in Chromium ([run 52582700358](https://github.com/ausginer/material-x/actions/runs/52582700358)). The unit has no baselines proposal, and its description expects no changed image.

## Findings

### An opening scrolls the heading above a tall element out of view, although the control is in view

**recheck-1, tier A, on the code and on the decision.** New in this unit, in the three engines. It is also so at `31c3ea436`, where the feature proof didn't read it.

- **Current behavior:** the sheet has a heading, and then an element of the page that is taller than the content's view, such as a form with its first field at its top. The opening focuses that field, which is in view without any scroll. The content still scrolls to the element's top, and the heading is gone.
- **Evidence:** a heading of 100px and an element of more than 1200px, in a window of 1000px by 600px ([probe](probes/recheck-scroll.browser.test.ts.txt), [readings](checks/recheck-readings.txt)). The three engines agree:

| Opening | Base | Head |
| --- | --- | --- |
| `mx-bottom-sheet`, both variants | The content stays at 0. The heading and the control are in view | The content scrolls by 100px. **The heading is out of view** |
| The modal `mx-side-sheet`, with the heading in its content | The same | The content scrolls by 124px. **The heading is out of view** |

- **The cases:** a `<button>`, an `mx-button`, an `<input>` and an `mx-text-field` at the top of an element with an open tree, and a `<button>` in one with a closed tree. With a `<button>` or an `mx-button` as the slotted element itself, the content stays.
- **The requirement:** property 2 says that the content scrolls by the least amount that brings the control into view, and the slotted element only when it fits. Here that amount is 0.
- **The cause:** `scrollIntoView()` with `nearest` on an element that is taller than the view, whose top is in view and whose bottom isn't, moves its top to the top of the view.
- **Why it is a problem:** the documentation of `mx-bottom-sheet` names a sheet with a slotted `<h2>`. A person who opens such a sheet doesn't see what it is, and has to scroll back.
- **It is a finding on the plan too.** The decision's approach scrolls to the slotted element whether or not it fits, and that contradicts property 2. No row reads the case.
- **Required property:** the content doesn't scroll when the control is in view and the slotted element can't fit, with a row that shows it. Or the architect accepts this scroll, and property 2 and the decision's costs say so.

### The snippet for a closed shadow tree leaves an `mx-button` out of view

**recheck-2, tier B, on the documentation and on property 6.** New in this unit.

- **Current behavior:** an element follows the snippet as it is written, and the control in its closed tree is an `mx-button` below the view. The opening focuses the button, and it stays out of view.
- **Evidence:** the same probe has the snippet's lines unchanged, in an element with its control 900px down. "In view" is the control's place after the opening, in both sheets.

| Control in the closed tree | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `<button>`, `<input value>` with a selection, `mx-text-field` with a selection | In view | In view | In view |
| `mx-button` | **Out of view** | **Out of view** | **Out of view** |

- **At the base,** the browser's own scroll showed that `mx-button` in the three engines.
- **The cause:** a listener in the closed tree gets the `mx-button` as the event's target, and not the `<button>` inside it. The `mx-button` has no box, so `scrollIntoView()` on it scrolls nothing. That is the cause of `proof-1`, one tree further in.
- **An element without a box** with the same snippet reads the same in Chromium. In WebKit its `mx-button` is in view, by the browser's own scroll. In Firefox such an element takes no focus, at the base too.
- **Why it is a problem:** the text says that such an element scrolls to its control itself, and this is the only way that it gives. The package's own buttons are the likely controls. `bottom-sheet.mdx` and `side-sheet.mdx` both have it.
- **It is a finding on the plan too.** Property 6 prescribes the scroll to the event's target. The architect's probe read it with a `<button>` alone.
- **Required property:** the documented way brings the package's own controls into view too, or the text names the ones that it doesn't serve.

### No row reads a control in a tree inside the slotted element's tree

**recheck-3, tier C, on the rows and on the contract.**

- **Current behavior:** property 2 also promises a control "in an open tree inside that one". Every row passes in the three engines when the scroll stops after the slotted element's own tree (M10 below). With that mutation, an `mx-button` 900px down in a tall element of the page is out of view, read in Chromium. The code is right, and brings it into view in the three engines.
- **Required property:** a row fails when the scroll stops at the first tree, or #1230 says that this part owes no row.

## The findings of the feature proof

| Finding | State at `4ccf864ba` |
| --- | --- |
| `proof-1`, an `mx-button` out of view | Repaired. The feature proof's [probe](probes/into-view.browser.test.ts.txt) has the control in view in each of its 66 openings, in each engine, and the page never scrolls. The filter and suggestion chips and `mx-search-bar` are in view too |
| `proof-2`, a control in a tall element out of view | Repaired for an open tree, with a `<button>`, an `mx-button`, an `<input>` and an `mx-text-field`. Property 6 gives up a closed tree |
| `proof-3`, no row for the least amount | Repaired: the two rows of the `mx-button` fail with `block: 'center'` in the three engines. They don't read `recheck-1` |
| `proof-4`, witnesses that some engines don't show | Repaired: the rows of the `mx-button` show their mutations in every engine, and #1230 names the engine of the other two |

**The other properties hold.** Property 1: the page is at 0 on both axes in every opening of the new probe, and at its place in the first one. Property 4 is unchanged. Property 5: the change is inside the branch that only the sheets that slide in take, and M3 and M4 fail as #1230 says. Property 6: both pages have the text, with `recheck-2`.

## Runs

**The affected files, unmutated,** one engine at a time ([counts](checks/recheck-mutations.txt)): the three behavior files, and the eleven files of the feature proof.

| Engine | Three files: passed, skipped by a condition, failed | Eleven files: passed, skipped by a condition, failed |
| --- | --- | --- |
| Chromium | 288, 0, 0 | 652, 1, 0 |
| Firefox | 275, 13, 0 | 643, 10, 0 |
| WebKit | 270, 18, 0 | 621, 32, 0 |

**The mutations,** all repeated in the three engines on the three behavior files ([rows](checks/recheck-mutations.txt)). None was read from the implementer's record alone. The counts are of failing rows. M1 to M9 are the implementer's, and fail the same rows as in its report.

| Mutation | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| M1: the browser's own `focus()` in both sheets | 2 | 2 | 6 |
| M2: `preventScroll`, and no `scrollIntoView()` | 4 | 4 | 3 |
| M3: `mx-dialog` focuses as the sheets do | 1 | 1 | 1 |
| M4: the standard side sheet focuses as the modal one does | 0 | 1 | 0 |
| M5: `scrollIntoView()` on the slotted element alone | 3 | 3 | 3 |
| M6: `scrollIntoView()` on the control alone | 1 | 1 | 1 |
| M7: the same scrolls with `block: 'center'` | 2 | 2 | 2 |
| M8: the same scrolls, and then the control to the middle | 2 | 2 | 2 |
| M9: the browser's own `focus()`, and then the same scrolls | 2 | 2 | 3 |
| M10: no scroll below the first open tree | 0 | 0 | 0 |
| M11: from the control outward to the slotted element | 0 | 0 | 0 |

- **M4** shows in Firefox alone, as #1230 says.
- **M10** is `recheck-3`.
- **M11** isn't a finding. The contract asks for no order, and I know of no control inside its element's box that this order leaves out of view.

**Not read:** what `RD-273` lists as not read, right-to-left, the visual rows, and the whole package in Firefox and WebKit, which the merge queue runs. The dialogs' probe of the feature proof wasn't repeated, because their code is unchanged since `31c3ea436`. Other sessions ran on the same machine during these runs.
