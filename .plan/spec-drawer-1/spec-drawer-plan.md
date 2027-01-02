# The pages and sections of a spec page, opened from anywhere on a phone: plan

**Written 2026-12-31 by the architect, on `repo/spec-drawer-1`,** from `ec4be609d` (#1343), for [#1358](https://github.com/ausginer/material-x/issues/1358). The decision is [`repo:RD-294`](../decisions/RD-294.md). #1343 is on `main` since 2027-01-01 (`3afb54109`) and this branch has it, so an implementer can take the plan.

**Changed 2027-01-01 by the architect,** on the owner's answers, which `RD-294` records: no prototype, the side sheet alone, and no button to the top. The plan had a prototype's task, with the bottom sheet to compare. Its place is now [_The owner's look before the merge_](#the-owners-look-before-the-merge).

**Read again 2027-01-01 by the architect against the merged code,** with `RD-294`'s second amendment of that day. #1343's last repair changed when its button takes the fragment from the address, and a [probe](checks/back-with-sheet.txt) read what that means for the sheet. New are witnesses 11 and 12, the part of the approach on [Back](#back), and what the [other units](#the-other-units) mean for this one.

**Changed 2027-01-02 by the architect,** on the owner's look at the built pages. He accepted them and asked for a movement at a press on a section's link. `RD-294`'s third amendment has it as property 9. New are witnesses 13 to 19, the part of the approach on [the movement](#the-movement), step 7 of the work list and [what the rows say in Firefox and WebKit](#two-faults-that-the-rows-show).

**Changed again 2027-01-02 by the architect,** on the implementer's question about Back in the column. `RD-294`'s fourth amendment answers it: Back returns to the place there too. New are witness 20, a part of the approach on [Back](#back) and step 8 of the work list.

**It goes to an implementer,** and not into an architect's session. The movement is a mechanism that the project doesn't have, and [one session for a whole unit](../../.agents/docs/agent-workflow.md#one-architect-session-for-a-whole-unit) needs a solution that it has. The architect began with one line of CSS, which would have been such a solution, and the readings refused it.

## What a reader sees

In a window narrower than 840px:

- **In the middle of a page, the round button at the lower corner has the icon of a list, and not an arrow.** A press slides the list of pages in from the side, over the page. It is open at the current page, with the page's sections under it and the one being read marked.
- **A press on a section** closes the list and leads there. **A press beside the list, or on its close button,** leaves the reader where they were.
- **At the top of the page, _Pages_ is where it is today,** and opens the same list from the side. It no longer unfolds down the page.
- **To go to the top,** the reader opens the list and presses the current page's name.
- **The component pages have the same,** with their list of components.

**A press on a section moves the page there,** in about half a second, and the same press in the column from 840px does too. Nothing else changes from 840px.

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
| 6 | Property 4 | A section's link, by mouse and by Enter: the sheet is closed, the heading is under the top app bar, the next Tab reaches the first link after the heading, and Back returns to the place. On a spec page, the current page's link, twice from two places, on a page opened with no fragment and on one opened at the start's own address: the page is at its start and wasn't loaded again, and each Back returns to the place of its press | The sheet closed after the link is followed: Tab goes on from the opener, and the page jumps to its end. The current page's link left as it is: the page loads again. The step's address left alone: `RD-288` R8's case |
| 7 | Property 5 | `RD-288`'s witness 12, on both kinds of page, with the new button | The page's end without its room |
| 8 | Property 6 | With scripts disabled, with the page's entry held, and with the sheet's module failing: the control at the top opens the tree in place, and the round button leads to the page's start, with the control next in the Tab order. In the first case the round button is shown | A control that only a script answers |
| 9 | Property 6, at load | The build's check that no script changes a page at rest passes | — |
| 10 | Property 8 | At 840px and wider, `RD-288`'s rows 1 to 8 pass as they are and no round button is shown. With the sheet open, a change from 390 to 1000px closes it and puts the tree in its column. No request for the sheet's module before the first opening | The tree left in the sheet. The module in the page's entry |
| 11 | Property 4, a spec page whose address names a section | On Buttons opened at `#specs`, at 390×844 and 800×900, after reading on from there: one press, by mouse and by Enter, on another section's link, on the link of _Specs_ itself and on the current page's link. After each, Back returns to the place of the press. One press and not two: after a second one, Chromium's Back is right without the repair | The fragment taken only when it is the start's own, and the sections' links left as the browser has them: in Chromium, Back then leads to the section's start, or leaves the page after a press on the same section's link |
| 12 | Property 4, a component page | On Buttons at 390×844, in _Playground_ with no fragment, in _Tokens_ opened at `#tokens`, and in _Tokens_ reached by its tab: after reading on, the current page's link puts the page at its start with _Playground_ shown, and the page isn't loaded again. Back returns to the place of the press, with the section and its selected tab as they were | The fragment taken from the address, as on a spec page: Back shows _Playground_. The link's step alone: after a press on the tab, Back stays at the page's top |
| 13 | Property 9, the movement | On Buttons, from the page's top and from its end to a section in the middle: by a link of the sheet at 390px, by a link of the column at 1280px, and by the sheet's current page's link on both kinds of page. The places of the page in each frame from the press on: some lie between the start and the end of the movement, none is farther than two windows from the end, each is nearer to it than the one before, and the heading ends under the top app bar. The end itself is never seen before the movement | The jump of today. The whole way shown. The link followed in one frame and the movement started in the next. The column's links left out |
| 14 | Property 9, an image on the way | On Date pickers, Icon buttons and Badges, whose images before _Guidelines_ and _Accessibility_ have no height, with each image answered after 150 to 450ms: each section's link, from the top and from the end, puts its heading under the top app bar | One aim at the start of the movement |
| 15 | Property 9, reduced motion | With `reducedMotion: 'reduce'`: the frames after a press have the start and the end alone | The setting not read |
| 16 | Property 9, Back | On a spec page in the sheet and in the column, and on a component page: a step back 60ms and 250ms after the press. The page is at the place of the press, and is still there a second later. After a movement that has ended, the frames of Back have no place between the two | The movement not stopped by the step: in Chromium the page ends at the section |
| 17 | Property 9, the reader's own scroll and the sheet | 100ms after a press: a turn of the wheel, and a key that scrolls, each move the page from where it is, and it doesn't go on to the heading. The sheet opened at that time: the page's place doesn't change while it is open | The movement not stopped by each |
| 18 | Property 9, what doesn't move | A load at `#specs`, a reload, a return from another page and a link from another page to a section: the frames have no place on the way | `scroll-behavior: smooth` on the root |
| 19 | Property 9, the rest stays | Witnesses 6, 11 and 12 pass as they are, with the movement on | — |
| 20 | Property 9, Back after each link that moves the page | On Buttons under `/material-x/spec/`, in the column at 1280×900, after reading on before each press: opened at `#specs`, then _Accessibility_; _Specs_ and then _Accessibility_; _Specs_ twice. Each Back returns to the place of its press. So does a reload after it, a Back during the movement, and a Back with reduced motion. At 390×844 with the sheet's module failing, on a page opened at `#specs`: the same for the round button, and for a section's link of the tree that is open in place | The step's address left alone outside the sheet. _Specs_ twice fails in each engine, and the other two cases at least after the reload |

Witnesses 13 and 16 to 18 read frames, and WebKit draws few of them on a busy machine: one place on the way is enough there. No row reads the movement's time, which a busy machine changes.

**The rows that change:** `RD-288`'s witnesses 11 and 13 go, and rows 6, 8 and 11 here take over what they hold on Back and on a page without scripts. Witness 11 has had the single press from a section's address since #1343's last repair. Its case that a component page has no button goes too, and its case that there is none from 840px stays in row 10. SP13's _Back to top_ and SP16's hidden button follow the new name.

## Approach

- **`mx-side-sheet` with `showModal()`,** and the tree moved into it at an opening. In a wide window the tree has to be drawn while the sheet is closed, which it can't be from inside the sheet. The tree goes back when the window becomes wide, and can stay in the sheet between two openings, so that it is there while the sheet slides out.
- **Both controls stay what they are in the HTML,** a `<summary>` and a link to the page's start, and the script takes their press over. That gives property 6 with nothing to switch at load ([probe](probes/place.ts.txt)). The press is taken over only when the sheet can open.
- **The sheet closes before the link's own step.** Closing returns the focus to the opener, and the link then moves it to the heading. In this order Tab went on from the heading in the three engines ([place](checks/place.txt)).
- **The current page's link and the sections' links** need the page's help for Back: [below](#back).
- **The lock** is `overflow: hidden` on the root while the sheet is open ([lock](checks/lock.txt)). In a browser whose scrollbar takes room, the page must not become wider: witness 5 reads it.
- **The icon** is `list`, which the icon font has, so the unit needs no run of the font's recipe. Explainer named a table-of-contents icon, which the font doesn't have. `arrow_upward` leaves the font at the next run of its recipe, if nothing else uses it.
- **The code is loaded at the first opening,** as the palette's is (`load-picker.ts`).

### Back

**On a spec page, the page takes any fragment from the address before a link of the sheet adds its step.** `to-top.ts` does that on `main` since #1343, for its button and whenever the address has a fragment. Before, it did so only when the fragment was the button's own, and this plan was written from that. The unit takes the listener over, and applies it to the sections' links as well as to the current page's.

**On a component page that is wrong,** because the fragment in the address chooses the section that is shown (`section-bar.ts`). Without it, a reader who was in _Tokens_ comes Back to _Playground_. So the address stays, and the page keeps the reader's place itself.

- **The browser can't do it there.** After a press on a tab, the section bar has turned off the browser's own restoration for that step, and Back stays at the page's top.
- **What worked in the three engines:** the place in the state of the step that the reader leaves, and a scroll to it on `popstate`, after the section bar has shown the section ([readings](checks/back-with-sheet.txt)). It is evidence that there is a way, and not the code to write.
- **The state of that step must not be `null`.** The section bar takes such a step for a new one, and scrolls to the section's start.
- **The probe turned the browser's restoration off for that step.** What a reload of it, or a return to it from another page, then does wasn't read. Where the browser restores the place today, it must go on doing so.
- **The page's start** needs an element with an id on a component page too, where the HTML has none yet. It is in no section, so the section bar shows the first one for it, as property 4 asks.

One way for both kinds of page would be simpler than two, if the kept place also passes row 11. The implementer may choose that.

**In the column, and wherever else a link moves the page, the same rule holds** ([readings](checks/column-back.txt)). The sheet has the repair for both kinds of page already, and the other callers of the movement don't. The repair belongs to following a link on the page and not to the sheet, so one place for all the callers is enough, and it needs no new mechanism. It reads the place before the link is followed, and in the sheet it still runs after the sheet has closed.

### The movement

**The page moves itself: in each frame it aims at the heading again, and lies a shrinking distance from it.** The [probe](probes/movement.ts.txt) has it in some ten lines, and it passed in the three engines what the browser's own smooth scroll failed ([readings](checks/movement.txt)):

- **An image without a height** can grow the page by thousands of pixels on the way. Aiming again makes that invisible, because the distance to the heading is what changes, and not a place in the page.
- **Back:** the browser restores the place itself, once the movement has stopped. With the browser's smooth scroll, Chromium goes on with the movement after the step, and loses the place.
- **The time** is the page's to choose. Half a second is Material's `md.sys.motion.duration.long2`. The curve is the implementer's, from Material's, as long as it doesn't go past the place.

**The link is still followed first, and the page is put back before a frame is drawn.** The address, the step of the history, the kept place and the start of Tab are then as they are now, with no code for them. In the three engines no frame showed the place before the movement.

- **The section bar didn't need a change for it.** It shows the first section and scrolls to it while the link is followed, so before the movement starts. That is a reading of the page's start, which is the only link of the tree on a component page.
- **A step that the link itself adds also tells the page of a new address,** so what stops the movement at Back must not stop it at its own start.
- **The time of a frame can be earlier than the time of the press.** The probe's second frame therefore went back, by up to 1,650px, and farther than two windows from the end. Witness 13 fails on that.
- **The sheet closes before the link is followed,** and its lock goes a moment later. The movement ran through both in the three engines.

**What to watch for:**

- **The tree's styles depend on `.spec-tree` and `.spec-page` around it,** so a tree in the sheet loses them. In the probe's pictures it is a plain list. The rule that hides the sections in the _Markdown_ view is one of them.
- **The sheet scrolls its whole content,** and the field has to stay above the list.
- **A reader can open the disclosure in place before the script has run.** When the sheet then takes the tree out of the page, the page gets shorter above them by up to 3,000px, and must not move under their eyes.
- **A material-x element that the HTML holds is serialized by the build** ([`repo:RD-143`](../decisions/RD-143.md)), which needs its definition on the page. A sheet that the script makes at the first opening doesn't raise that.

## Work list

1. _Done:_ this branch has `main` with #1343 and #1355. The arrow is on `main` until this unit merges.
2. The sheet with the tree, on a spec page: properties 2 to 4, with witnesses 2 to 6 and 11.
3. The two controls, and the page without the script: properties 1, 5 and 6, with witnesses 1 and 7 to 9. The button to the top and its rows go.
4. The component pages: property 7, with witness 12.
5. The move to the column at 840px, and the loading at the first opening: property 8, with witness 10.
6. `RD-294`'s status sentences, once the pull request has its number, and the implementation report.
7. The movement: property 9, with witnesses 13 to 19, and the two faults below. Then the third amendment's status sentence, the report, #1396's description and a new build for the owner's second look.
8. Back in the column: property 9 after the fourth amendment, with witness 20. Then that amendment's status sentence, the report, whose question in _To know_ is answered, and the open point in #1396's description. The owner's build changes only after his second look, or when he agrees.

The pull request says `Closes #1358`. The unit has a feature proof, because the focus, the scrolling and the history are the engines' own.

## Two faults that the rows show

**`tree-sheet.node.test.ts` fails 7 of its rows in Firefox and WebKit,** on the branch at `bc8b7030d`, without the movement ([rows](checks/rows-firefox-webkit.txt)). The implementation report says that these engines weren't read. `verify` on the pull request doesn't read them either, and the merge queue would stop there. All 7 are rows of _the reader's last place after Back_ on a component page.

- **After a reload, the page is at the section's start,** and not at the reader's place, in both engines. WebKit does the same after a return from another page. In the probe's frames, WebKit's page is at the right place first and then goes to the section's start: the browser scrolls to the address's fragment after the page's script has run. Property 4 and the approach on [Back](#back) ask for the place, so this is a repair of the unit.
- **One row in Firefox** has 1527.5 where it expects 1528. It looks like the row's rounding, and not a wrong place: Firefox keeps half a pixel here.
- **One row in WebKit** stops earlier, at `expected 1 to be +0`. Its cause wasn't read.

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
5. Press the current page's name, to go to the top. Is the arrow missed? On the component page, from _Tokens_, this also shows _Playground_ again, as opening the page does. Would he rather stay in _Tokens_?
6. On Android, press the phone's Back while the list is open. It should close the list and not leave the page. No property promises it, so what he sees is a reading.
7. Turn the phone with the list open. A phone whose long side is 840px or more then has the column.

**His second look,** at the movement, on the same pages and in the same build:

1. In the list, press a section that is near, and one that is far. Is the movement what he expects, and is half a second right?
2. On the computer, press the sections in the column.
3. Press a section and scroll at once with a finger. The page is his, and doesn't go on.
4. Press Back. The page is at once where he was. A build from before step 8 of the work list doesn't do that in the column, when he presses one section, reads on and presses another.

**What the phone can't show:**

- **Safari before 27.3 on an iPhone:** a press beside the list doesn't close it, which is `mx-side-sheet`'s known limit. The close button does.
- **If the phone doesn't reach the preview,** the device mode of a browser on the computer shows the same pages. It has no finger that scrolls with its own speed, no keyboard over the page and no bars that hide, so points 3, 4 and 6 stay unread, and the pull request says so.

## The other units

Two are open and change the site's files. Neither has to wait for this one, and the second of two to merge takes the other's change.

**#1349, the pages with enlarged text** ([#1339](https://github.com/ausginer/material-x/issues/1339), `repo:RD-292`, on `repo/enlarged-text-1`). It shares the most with this unit. Its first part is on its branch, and its second part, the spec pages, is still to do.

- **Its property holds for the sheet,** because a list of pages is something that a visitor opens: nothing is wider than the window at 240px, at 320px with every text at 200%, and at 320px with the root's font size at 200%. No text or control is cut off: a text wraps, and a word is divided only where it is wider than its line. Witness 4 here reads 240px and the text's own size alone. If #1349 is on `main` first, its rows read the open sheet too.
- **Its rows open the list of components in place.** ET3, in `enlarged-text.node.test.ts`, presses the tree's `<summary>` and expects the disclosure to be open. With this unit the press opens the sheet. Its second part adds the spec pages' list to the same row, and repairs what #1343 added, the button to the top included.
- **The titles of the component pages become 32px under 600px,** so these pages get shorter. Read a place from the page in a row, and don't write it as a number.
- **Conflicts to expect:** `components.styles.css`, which has its first part, and `spec.styles.css`, which its second part changes.

**#1342, the swatch** ([#1265](https://github.com/ausginer/material-x/issues/1265), `repo:RD-285`, on `repo/site-own-elements-1`). It shares no file with this unit as the plan has it.

- **It moves the swatch's styles** from `picker/controls.styles.css` to `picker/swatch.styles.css`, for Home's bar and the palette in the top app bar. `picker.ts` loads the new file. `load-picker.ts`, the example for the loading at the first opening, doesn't change.
- **`RD-285` says when a part of the site is a custom element of its own, and the sheet isn't one.** What shows the tree is material-x's element, and the tree is the page's HTML, which works in place without a script and has the page's styles. What is left is a script that joins the two, as the filter's and the section mark's are.

**#1355, icons and fields with enlarged text,** is on `main` and in this branch. It changes the text field and `mx-icon`, so the filter field in the sheet has it.

## Not read

- **A real phone:** a finger's scroll on the sheet and beside it, the keyboard over the filter, the browser's bars that hide while the page scrolls, and Android's Back while the sheet is open. The owner's look is the first reading of these.
- **A screen reader** on the two controls.
- **A scrollbar that takes room.** The three engines drew none that changed the article's width.
