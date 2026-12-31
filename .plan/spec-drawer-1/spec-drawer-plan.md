# The pages and sections of a spec page, opened from anywhere on a phone: plan

**Written 2026-12-31 by the architect, on `repo/spec-drawer-1`,** from `ec4be609d` (#1343), for [#1358](https://github.com/ausginer/material-x/issues/1358). The decision is [`repo:RD-294`](../decisions/RD-294.md). An implementer builds the [prototype](#the-prototype) first, and the owner tries it before the production code.

## What a reader sees

In a window narrower than 840px:

- **In the middle of a page, the round button at the lower corner has the icon of a list, and not an arrow.** A press slides the list of pages in from the side, over the page. It is open at the current page, with the page's sections under it and the one being read marked.
- **A press on a section** closes the list and leads there. **A press beside the list, or on its close button,** leaves the reader where they were.
- **At the top of the page, _Pages_ is where it is today,** and opens the same list from the side. It no longer unfolds down the page.
- **To go to the top,** the reader opens the list and presses the current page's name.
- **The component pages have the same,** with their list of components.

From 840px nothing changes.

## Why a prototype first

The mechanics are settled by the probes. What they can't show is the part that the owner judges: how the sheet feels under a thumb, on a real phone, and whether he misses the arrow. Those two answers can change the surface and the button, and with them most of the rows, so the rows wait for him.

## The prototype

**The task, for an implementer,** as [Architecture prototypes](../../.agents/docs/agent-workflow.md#architecture-prototypes) says:

- **Where:** on this branch, at the normal source paths, committed and pushed. If he accepts it, the production code goes on from it.
- **What works:** `RD-294` properties 1 to 5 and 7, on every spec page and every component page, with the tree drawn as it is today. Property 8's move to the column at 840px works too, because he may turn the phone.
- **Q1's other answer, to compare:** `?sheet=bottom` at the end of an address opens the same tree in `mx-bottom-sheet`, at its full height, with its handle, the headline and the close button. The switch is the prototype's alone.
- **What it may leave out:** property 6 beyond what comes by itself, the loading on the first opening, and new rows. The rows of `RD-288` property 6 fail, and the return says so.
- **How he runs it:** the build and the preview of #1343's description. The return gives the command that also serves a phone in the same network, or says that the container doesn't allow it. In that case he uses the browser's device mode, and the return says that a finger's scroll wasn't tried.

**What the owner is asked to try,** on Typography, Buttons and Tooltips under `/material-x/spec/`, and on Buttons under `/material-x/components/`:

1. From the middle of the page, open the list and go to another section, then Back.
2. Open the list, scroll it to its end and further, close it, and see that the page hasn't moved.
3. Filter the pages with the phone's keyboard open.
4. The same with `?sheet=bottom`: Q1.
5. Go to the top without the arrow: Q2.

**Then it stops.** His answers go into `RD-294` by the architect, and the production unit takes the witnesses below.

## Witnesses

For the production unit, in `packages/site/tests/rows/`: `spec-page.node.test.ts` for the spec pages and `components.node.test.ts` for the component pages. The images are served as the rows of #1343 serve them.

| # | `RD-294` | Witness | Mutation that fails it |
| --- | --- | --- | --- |
| 1 | Property 1 | At 390×844 and 800×900, on both kinds of page: at the top, in the middle and at the end, exactly one of the two controls is in view and not covered. Each has the tree's name | The round button always shown. It not shown on a component page |
| 2 | Property 2 | On _Tooltips_, from the middle: the sheet is modal, its name is _Pages_, the close button has the focus, the current page's link is in view with its sections, and the section being read is marked. After the list is scrolled to its end, the close button and the field are where they were | The list opened at its top. The field focused |
| 3 | Property 2, one tree | A group opened and a text typed in the filter are there at the next opening, and in the column after the window becomes 1000px wide. The page has one element with each of the tree's links | The tree copied into the sheet |
| 4 | Property 2, the fit | At 240, 320, 390 and 800px: the sheet and its content aren't wider than the window, and from 320px 48px of the page or more are beside it | The sheet 320px wide in each window |
| 5 | Property 3 | From the middle of the page, with the wheel over the page's part and past the list's end, and with End: the page's scroll position is the same after the close by the close button, by Escape and by a press beside the sheet. The article's width doesn't change. The history has no new step, and the opener has the focus | No lock of the page: the wheel moves it |
| 6 | Property 4 | A section's link, by mouse and by Enter: the sheet is closed, the heading is under the top app bar, the next Tab reaches the first link after the heading, and Back returns to the place. The current page's link, twice from two places, on a page opened with no fragment and on one opened at the start's own address: the page is at its start and wasn't loaded again, and each Back returns to the place of its press | The sheet closed after the link is followed: Tab goes on from the opener, and the page jumps to its end. The current page's link left as it is: the page loads again. The step's address left alone: `RD-288` R8's case |
| 7 | Property 5 | `RD-288`'s witness 12, on both kinds of page, with the new button | The page's end without its room |
| 8 | Property 6 | With scripts disabled, with the page's entry held, and with the sheet's module failing: the control at the top opens the tree in place, and the round button leads to the page's start, with the control next in the Tab order. In the first case the round button is shown | A control that only a script answers |
| 9 | Property 6, at load | The build's check that no script changes a page at rest passes | — |
| 10 | Property 8 | At 840px and wider, `RD-288`'s rows 1 to 8 pass as they are and no round button is shown. With the sheet open, a change from 390 to 1000px closes it and puts the tree in its column. No request for the sheet's module before the first opening | The tree left in the sheet. The module in the page's entry |

**The rows that change:** `RD-288`'s witnesses 11 and 13 go, and rows 6 and 8 here take over what they hold on Back and on a page without scripts. SP13's _Back to top_ and SP16's hidden button follow the new name.

## Approach

- **`mx-side-sheet` with `showModal()`,** and the tree moved into it at an opening. In a wide window the tree has to be drawn while the sheet is closed, which it can't be from inside the sheet. The tree goes back when the window becomes wide, and can stay in the sheet between two openings, so that it is there while the sheet slides out.
- **Both controls stay what they are in the HTML,** a `<summary>` and a link to the page's start, and the script takes their press over. That gives property 6 with nothing to switch at load ([probe](probes/place.ts.txt)). The press is taken over only when the sheet can open.
- **The sheet closes before the link's own step.** Closing returns the focus to the opener, and the link then moves it to the heading. In this order Tab went on from the heading in the three engines ([place](checks/place.txt)).
- **The current page's link** needs what `to-top.ts` does today for Back.
- **The lock** is `overflow: hidden` on the root while the sheet is open ([lock](checks/lock.txt)). In a browser whose scrollbar takes room, the page must not become wider: witness 5 reads it.
- **The icon** is `list`, which the icon font has. `arrow_upward` leaves the font at the next run of its recipe, if nothing else uses it.
- **The code is loaded at the first opening,** as the palette's is (`load-picker.ts`).

**What to watch for:**

- **The tree's styles depend on `.spec-tree` and `.spec-page` around it,** so a tree in the sheet loses them. In the probe's pictures it is a plain list. The rule that hides the sections in the _Markdown_ view is one of them.
- **The sheet scrolls its whole content,** and the field has to stay above the list.
- **A reader can open the disclosure in place before the script has run.** When the sheet then takes the tree out of the page, the page gets shorter above them by up to 3,000px, and must not move under their eyes.
- **A material-x element that the HTML holds is serialized by the build** ([`repo:RD-143`](../decisions/RD-143.md)), which needs its definition on the page. A sheet that the script makes at the first opening doesn't raise that.

## Order with the other units

- **#1343 merges first, as it is.** It gets a change of a color and a merge of `main` before that, and this branch takes both. The arrow is on `main` until this unit merges.
- **#1339** makes the site's pages fit from 240px, and has its spec pages still to do. Either can go first. The second one gives its new parts the other's properties: the sheet is something that a visitor opens on a page, so `RD-292` property 1 holds for it too.

## Not read

- **A real phone:** a finger's scroll on the sheet and beside it, the keyboard over the filter, the browser's bars that hide while the page scrolls, and Android's Back while the sheet is open. The prototype is for these.
- **A screen reader** on the two controls.
- **A scrollbar that takes room.** The three engines drew none that changed the article's width.
