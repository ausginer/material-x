# The side sheet with the page tree — implementation report

By the implementer on 2027-01-01, on the coordinator's task for #1358, by the [plan](spec-drawer-plan.md), under [`repo:RD-294`](../decisions/RD-294.md) with its two amendments. The input is `ac11b34ff`.

The pull request is #1396.

**Status: implemented, and not yet seen by the owner.** The feature proof and [his look](spec-drawer-plan.md#the-owners-look-before-the-merge) follow.

## What there is

- **`PageTree.astro`** is what the trees of the spec pages and the component pages share: the page's start, the control at the top and the landmark. `TreeButton.astro` is the round button.
- **`tree-controls.ts`** is in the entries of both kinds of page. It shows the round button while the control at the top isn't in view, and loads `tree-sheet.ts` at the first opening.
- **`tree-sheet.ts`** makes the `mx-side-sheet`, moves the page's tree into it, holds the page in its place while the sheet is open, and follows the links that stay on the page.
- **`section-bar.ts`** returns to the reader's place on a component page, where the address's fragment has to stay.
- **`to-top.ts`** and the button to the top are gone.

## Choices that the plan left open

- **The page is held by `overflow: hidden` on the root.** A scrollbar that takes room keeps it by `scrollbar-gutter: stable`, which the script adds only when the lock has made the page wider. With the gutter always there, Chromium reserved 15px also where the scrollbar takes none: the text wrapped anew, and the sheet ended 15px before the window's edge.
- **A tree that is already open in place closes by a press on its control,** as a disclosure does. The reader opened it before the scripts ran, or the sheet couldn't be loaded. The round button takes such a tree into the sheet, and the page gets shorter. The text stays where it is by the browser's scroll anchoring, in all three engines. A correction by script passed the same row with and without it, so it isn't there.
- **Where the sheet's module can't be loaded, the next press tries again.**

## Where the rows differ from the plan

- **The witnesses are in a file of their own,** `tests/rows/tree-sheet.node.test.ts`, and not in the files of the spec pages and the component pages, because most of them read both kinds. `openWithImages` moved to `tests/support/` for it.
- **More than the plan asks:** a row where the scrollbar takes room, which the plan had as not read. It is in Chromium alone, because Playwright hides the scrollbars there and only its flag shows them. Another has the tree open in place when the round button is pressed. Others read a component page after Back and a reload, and after a return from another page.

## The rows of before that changed

- **`spec-page.node.test.ts`:** the rows of the button to the top are gone. What they read of Back, of the page's end and of the messages is in the new file, for both kinds of page. The row of the section mark opens the sheet before each press under 840px. SP16 leaves out the round button.
- **`components.node.test.ts`:** the page without scripts beside the upgraded one (CG1) leaves out the round button.

## What ran

| Rows | Engine | Result |
| --- | --- | --- |
| The site's whole suite, before `main` was merged | Chromium | 1,467 of 1,467 pass |
| The site's whole suite, at `da5d56527`, with `main` at `6f0d77d17` merged | Chromium | 1,460 of 1,473 pass, on a machine with a load of about 50 from other work. The other 13 are limits of time, and the row of the section bar (CC4) among them. All 13 passed when they ran again: 6 at once, the 7 with a limit of 1 second one at a time |

- **The mutations** are in [checks/mutations.txt](checks/mutations.txt), and each fails the rows that it should. Some were read on a build without the snapshot, which the file marks.
- **The build's check** that no script changes a page at rest passes on all the pages (witness 9).

## To know

- **The round button's rows in Firefox and WebKit are not read here.** The review and the merge queue run them.
- **On a component page, `side-sheet.js` is in the page's entry already,** for the page's own examples. There the first opening loads only `tree-sheet.ts`. The entry of a spec page doesn't have it.
- **A page that is built without its snapshot** (`MX_SNAPSHOT=off`, which no published build has) is shorter until its elements have upgraded. After a reload there, the page is 128px below the reader's place in _Tokens_. With the snapshot it is at the place.
- **#1349:** its row ET3 opens the list of components in place, and that press now opens the sheet. The second of the two units to merge takes this over, as the plan says.
