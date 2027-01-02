# The side sheet with the page tree — implementation report

By the implementer on 2027-01-01, on the coordinator's task for #1358, by the [plan](spec-drawer-plan.md), under [`repo:RD-294`](../decisions/RD-294.md) with its two amendments. The input is `ac11b34ff`. Step 7 of the plan, the movement and the rows in Firefox and WebKit, followed on 2027-01-02, from `435c72712`, with `RD-294`'s third amendment.

The pull request is #1396.

**Status: implemented.** The owner accepted the look on 2027-01-01 and asked for the movement. The feature proof and [his second look](spec-drawer-plan.md#the-owners-look-before-the-merge), at the movement, follow.

## What there is

- **`PageTree.astro`** is what the trees of the spec pages and the component pages share: the page's start, the control at the top and the landmark. `TreeButton.astro` is the round button.
- **`tree-controls.ts`** is in the entries of both kinds of page. It shows the round button while the control at the top isn't in view, and loads `tree-sheet.ts` at the first opening.
- **`tree-sheet.ts`** makes the `mx-side-sheet`, moves the page's tree into it, holds the page in its place while the sheet is open, and follows the links that stay on the page.
- **`movement.ts`** follows a link that stays on the page, and moves the page to its place. `tree-sheet.ts` uses it for the sheet's links, and `tree-controls.ts` for the sections' links of a tree in the column or open in place, and for the round button when the sheet can't be loaded.
- **`section-bar.ts`** returns to the reader's place on a component page, where the address's fragment has to stay.
- **`to-top.ts`** and the button to the top are gone.

## Choices that the plan left open

- **The page is held by `overflow: hidden` on the root.** A scrollbar that takes room keeps it by `scrollbar-gutter: stable`, which the script adds only when the lock has made the page wider. With the gutter always there, Chromium reserved 15px also where the scrollbar takes none: the text wrapped anew, and the sheet ended 15px before the window's edge.
- **A tree that is already open in place closes by a press on its control,** as a disclosure does. The reader opened it before the scripts ran, or the sheet couldn't be loaded. The round button takes such a tree into the sheet, and the page gets shorter. The text stays where it is by the browser's scroll anchoring, in all three engines. A correction by script passed the same row with and without it, so it isn't there.
- **Where the sheet's module can't be loaded, the next press tries again.**

### The movement

- **The curve is Material's `md.sys.motion.easing.standard.decelerate`,** `cubic-bezier(0, 0, 0, 1)`, over the 500ms of `long2`. The emphasized one passes two thirds of the way in its first tenth. This curve has a closed form, so there is no solver.
- **The time starts at the first frame** and not at the press, because a frame's time can be earlier than the press's.
- **The `navigate` event of the Navigation API stops the movement at Back.** The link's own step fires it before the movement has begun, so nothing has to tell the two apart. It also stops the movement at a press on a tab of the section bar and at an edited address.

### The reader's place after a reload, in Firefox and WebKit

Both engines scroll to the address's fragment after the page's script has run ([readings](checks/reload.txt)).

- **WebKit** does it as late as the `load` event. While the step loads, its state has the fragment and its address doesn't. The address has it again at `load`.
- **Firefox** has read the fragment before any script runs, and scrolls before the next frame. The page scrolls to the place in that frame, before it is drawn.
- **The row in WebKit whose cause the plan hadn't read,** `expected 1 to be +0`, stopped at its one wait for a zero, which is for the end of the sheet's motion and had a limit of 1 second. It passed in both later runs, so it looks like the busy machine. The limit is 5 seconds now.
- **The row in Firefox with half a pixel** is the row's rounding, as the plan took it. The rows round the place.

## Where the rows differ from the plan

- **The witnesses are in a file of their own,** `tests/rows/tree-sheet.node.test.ts`, and not in the files of the spec pages and the component pages, because most of them read both kinds. `openWithImages` moved to `tests/support/` for it.
- **More than the plan asks:** a row where the scrollbar takes room, which the plan had as not read. It is in Chromium alone, because Playwright hides the scrollbars there and only its flag shows them. Another has the tree open in place when the round button is pressed. Others read a component page after Back and a reload, and after a return from another page.

- **Witnesses 13 to 18 read the element's distance from the window's top, and not the page's place,** because an image that loads moves the element. They read it after each frame is drawn.
- **Witness 17 sends the wheel, the touch and the key as events of the page,** 100ms after the press, because a message to a busy browser can take longer than the movement. A real turn of the wheel follows, and moves the page from where it stopped.
- **More than the plan asks:** the movement by the round button alone, by a tree that is open in place, and none at an edited address.

## The rows of before that changed

- **`spec-page.node.test.ts`:** the rows of the button to the top are gone. What they read of Back, of the page's end and of the messages is in the new file, for both kinds of page. The row of the section mark opens the sheet before each press under 840px. SP16 leaves out the round button.
- **The row of the section mark** also waits until the page is still after the last press. It scrolls by script, which doesn't stop the movement.
- **`components.node.test.ts`:** the page without scripts beside the upgraded one (CG1) leaves out the round button.

## What ran

| Rows | Engine | Result |
| --- | --- | --- |
| The site's whole suite, before `main` was merged | Chromium | 1,467 of 1,467 pass |
| The site's whole suite, at `da5d56527`, with `main` at `6f0d77d17` merged | Chromium | 1,460 of 1,473 pass, on a machine with a load of about 50 from other work. The other 13 are limits of time, and the row of the section bar (CC4) among them. All 13 passed when they ran again: 6 at once, the 7 with a limit of 1 second one at a time |
| `tree-sheet`, `spec-page`, `components`, the gates and the snapshot, with the movement and `main` at `3c035d8d1` merged | Chromium | 520 of 528 pass. 7 are the row of the section mark, which passes since it waits for the page. The eighth is a row of the section bar (CC4) whose page has its script refused, and it passed three times when it ran again |
| `tree-sheet`, `spec-page` and `components`, at `480beb2d0` | Firefox | 483 of 485 pass. The other two read the output of builds that the site refuses, which this run left out |
| The same | WebKit | The same |

- **The mutations** are in [checks/mutations.txt](checks/mutations.txt), with those of the movement at its end, and each fails the rows that it should. Some were read on a build without the snapshot, which the file marks.
- **The build's check** that no script changes a page at rest passes on all the pages (witness 9).

## To know

- **From 840px, in Chromium, Back from a page that was opened at a section's address leads to that section's start,** and not to the place of the press. The browser does that without this unit too: read on Buttons at 1280px, opened at `#specs`, with a press at 9,000px and Back to 2,748px. Firefox and WebKit return to the place. `RD-294` property 9 asks both for the address as without the movement and for Back to the place of the press, and here the two exclude each other. The column is left as the browser has it, and the question is the architect's.
- **Without the script's repair, which only a step of the sheet has,** Firefox and WebKit go to the section's start after a reload of a component page that was opened at a section's address. They did so before this unit.
- **On a component page, `side-sheet.js` is in the page's entry already,** for the page's own examples. There the first opening loads only `tree-sheet.ts`. The entry of a spec page doesn't have it.
- **A page that is built without its snapshot** (`MX_SNAPSHOT=off`, which no published build has) is shorter until its elements have upgraded. After a reload there, the page is 128px below the reader's place in _Tokens_. With the snapshot it is at the place.
- **#1349:** its row ET3 opens the list of components in place, and that press now opens the sheet. The second of the two units to merge takes this over, as the plan says.
