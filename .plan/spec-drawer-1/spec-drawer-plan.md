# The pages and sections of a spec page, opened from anywhere on a phone: plan

**Written 2026-12-31 by the architect, on `repo/spec-drawer-1`,** from `ec4be609d` (#1343), for [#1358](https://github.com/ausginer/material-x/issues/1358). The decision is [`repo:RD-294`](../decisions/RD-294.md). An implementer takes the plan once #1343 is on `main`.

**Changed 2027-01-01 by the architect,** on the owner's answers, which `RD-294` records: no prototype, the side sheet alone, and no button to the top. The plan had a prototype's task, with the bottom sheet to compare. Its place is now [_The owner's look before the merge_](#the-owners-look-before-the-merge).

## What a reader sees

In a window narrower than 840px:

- **In the middle of a page, the round button at the lower corner has the icon of a list, and not an arrow.** A press slides the list of pages in from the side, over the page. It is open at the current page, with the page's sections under it and the one being read marked.
- **A press on a section** closes the list and leads there. **A press beside the list, or on its close button,** leaves the reader where they were.
- **At the top of the page, _Pages_ is where it is today,** and opens the same list from the side. It no longer unfolds down the page.
- **To go to the top,** the reader opens the list and presses the current page's name.
- **The component pages have the same,** with their list of components.

From 840px nothing changes.

**How the sheet is laid out,** from its top: the headline with the close button at its end, the filter field, and the tree as the column draws it, with the current page and its sections. At 390px it is about 320px wide, and the page is under the scrim beside it. Mx Architect Explainer drew it so for the owner, in a [picture](checks/sheet-from-the-end.png) over the built page. The picture has the real tree in a drawn box, so the sheet's measures are `mx-side-sheet`'s and the colors of the tree are the column's.

## Witnesses

In `packages/site/tests/rows/`: `spec-page.node.test.ts` for the spec pages and `components.node.test.ts` for the component pages. The images are served as the rows of #1343 serve them.

| # | `RD-294` | Witness | Mutation that fails it |
| --- | --- | --- | --- |
| 1 | Property 1 | At 390×844 and 800×900, on both kinds of page: at the top, in the middle and at the end, exactly one of the two controls is in view and not covered. Each has the tree's name | The round button always shown. It not shown on a component page |
| 2 | Property 2 | On _Tooltips_, from the middle: the sheet is modal, its name is _Pages_, the close button has the focus, the current page's link is in view with its sections, and the section being read is marked. After the list is scrolled to its end, the close button and the field are where they were. The current page's link, a section's link and the marked section have the colors and the indents that they have in the column at 1000px | The list opened at its top. The field focused. The tree's styles left to `.spec-tree` alone |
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
- **The icon** is `list`, which the icon font has, so the unit needs no run of the font's recipe. Explainer named a table-of-contents icon, which the font doesn't have. `arrow_upward` leaves the font at the next run of its recipe, if nothing else uses it.
- **The code is loaded at the first opening,** as the palette's is (`load-picker.ts`).

**What to watch for:**

- **The tree's styles depend on `.spec-tree` and `.spec-page` around it,** so a tree in the sheet loses them. In the probe's pictures it is a plain list. The rule that hides the sections in the _Markdown_ view is one of them.
- **The sheet scrolls its whole content,** and the field has to stay above the list.
- **A reader can open the disclosure in place before the script has run.** When the sheet then takes the tree out of the page, the page gets shorter above them by up to 3,000px, and must not move under their eyes.
- **A material-x element that the HTML holds is serialized by the build** ([`repo:RD-143`](../decisions/RD-143.md)), which needs its definition on the page. A sheet that the script makes at the first opening doesn't raise that.

## Work list

1. Once #1343 is on `main`, this branch takes `main`, as [_Stacks_](../../.agents/docs/agent-workflow.md#stacks) says. The arrow is on `main` until this unit merges.
2. The sheet with the tree, on a spec page: properties 2 to 4, with witnesses 2 to 6.
3. The two controls, and the page without the script: properties 1, 5 and 6, with witnesses 1 and 7 to 9. The button to the top and its rows go.
4. The component pages: property 7.
5. The move to the column at 840px, and the loading at the first opening: property 8, with witness 10.
6. `RD-294`'s status sentences, once the pull request has its number, and the implementation report.

The pull request says `Closes #1358`. The unit has a feature proof, because the focus, the scrolling and the history are the engines' own.

## The owner's look before the merge

He looks at the built pages, on his phone and on the computer, and the pull request waits for him. Its description has this section's commands and list.

**The preview,** from the repository's root, with the dependencies installed:

```sh
aube exec just _package-builds
aube exec nx run @ydinjs/material-x:build --skipNxCache
cd packages/site
rm -f node_modules/.astro/data-store.json
aube exec just build
aube exec just preview --host 0.0.0.0 --port 6006
```

- **On the computer:** <http://localhost:6006/material-x/spec/components/buttons/>.
- **On the phone:** the address at which he opens Storybook there, with `/material-x/spec/components/buttons/` after it. He reached port 6006 from his Android phone that way on 2026-12-23 ([record](https://github.com/ausginer/material-x/blob/main/.plan/scroll-field-1/prototype-p1.md)). How the port is forwarded isn't recorded, so the preview needs 6006 itself. A Storybook or a preview of another worktree on that port is stopped first, by whoever started it.
- **`--host 0.0.0.0` is needed.** Without it the preview listened on `[::1]` alone. With it, it answered on `127.0.0.1` and on the container's own address. Read on 2027-01-01 with port 6007, and not from a phone.
- **The preview goes on after the command ends.** `aube exec astro preview stop`, in `packages/site`, stops it.

**What he tries on the phone,** on Buttons and Typography under `/material-x/spec/`, and on Buttons under `/material-x/components/`, in _Tokens_:

1. From the middle of the page, press the round button. Is it where the thumb is, and does its icon say what it opens?
2. Go to another section, and then Back.
3. Open the list again, scroll it to its end and further, scroll beside it too, and close it. The page is where it was.
4. Type in the filter, with the phone's keyboard open. Can the pages that are left be seen and pressed?
5. Press the current page's name, to go to the top. Is the arrow missed?
6. On Android, press the phone's Back while the list is open. It should close the list and not leave the page. No property promises it, so what he sees is a reading.
7. Turn the phone with the list open. A phone whose long side is 840px or more then has the column.

**What the phone can't show:**

- **Safari before 27.3 on an iPhone:** a press beside the list doesn't close it, which is `mx-side-sheet`'s known limit. The close button does.
- **If the phone doesn't reach the preview,** the device mode of a browser on the computer shows the same pages. It has no finger that scrolls with its own speed, no keyboard over the page and no bars that hide, so points 3, 4 and 6 stay unread, and the pull request says so.

## Order with the other units

- **#1339** makes the site's pages fit from 240px, and has its spec pages still to do. Either can go first. The second one gives its new parts the other's properties: the sheet is something that a visitor opens on a page, so `RD-292` property 1 holds for it too.

## Not read

- **A real phone:** a finger's scroll on the sheet and beside it, the keyboard over the filter, the browser's bars that hide while the page scrolls, and Android's Back while the sheet is open. The owner's look is the first reading of these.
- **A screen reader** on the two controls.
- **A scrollbar that takes room.** The three engines drew none that changed the article's width.
