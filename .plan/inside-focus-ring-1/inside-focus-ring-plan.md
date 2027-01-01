# The focus ring inside a dialog that fills the window

The plan of [#1195](https://github.com/ausginer/material-x/issues/1195), by the architect, 2027-01-01, on the coordinator's task. One architect session does the whole unit. The finding has the properties and their witnesses, and this plan adds none. `main` was read at `6f0d77d17`.

## What was read

Each case of the finding holds on `main`, in the three engines, with the numbers that it had ([readings](checks/readings.txt), part 1). Three things are new:

- **An offset alone doesn't repair it.** The finding read `outline-offset: -3px` over plain text. Inside the box, the ring is under every positioned element of the content, and `mx-list` has such elements. In a full-screen search view with a list, 3 of the dialog's 4 edges have no ring at their middle, and in the dialog and the side sheet the lower edge has none (part 2). In WebKit, a scroller with a colored block covers the dialog's ring too.
- **The date picker's list of years has the fault,** as the months do. Firefox stops at it with Tab (part 3).
- **Firefox doesn't draw a `::after` that a `:has()` after a `:host()` adds.** The computed style is right, and the pseudo-element gets no box. The same rule without the `:host()` is drawn (part 6).

## The approach

**The ring stays the browser's own where the dialog or the package's own scroller has it.** The element has `outline-offset: -3px`, which holds the whole width of the ring in each engine. What is in the element goes to the layer under its outline, with `z-index: -1` on the parts that are boxes of the package:

- the full-screen `mx-dialog`, over its content;
- the full-screen `mx-search-view`, over its results;
- the docked `mx-side-sheet`, over its content;
- `mx-modal-date-picker`, over its view, and the months and the years over their track, only while the ring shows. A view that always has a layer changes three recorded images: Chromium then draws the text and the curved edges in it with another antialiasing ([readings](checks/readings.txt), part 7). The view needs its own layer for the track's, because a track under a view without one gets no press.

**The dialog draws the ring of a scroller of slotted content,** in the full-screen `mx-dialog` and in `mx-side-sheet`. The slotted elements have no box of the package around them in the scroller, so nothing can put them under its outline. A `::after` of the dialog has the scroller's place in the grid and draws `outline: auto` there. With the color `-webkit-focus-ring-color`, and `Highlight` in forced colors, it is the browser's ring to the pixel, but for up to 8 pixels at the corners in Chromium that differ by a little (part 5).

**Both are solutions that the project has:**

- The docked `mx-search-view` draws its results' edge in forced colors with a `::after` of the dialog, so that no slotted content paints over it: `src/search/styles/view/main.styles.css`.
- `mx-bottom-sheet` draws its handle's focus indicator with a pseudo-element, and the handle's own outline is `none`: `src/bottom-sheet/styles/main.styles.css`.

## Where the ring is

**A box that can touch the window's edge has the ring inside, and a box that has a margin to it has the ring outside.** The rule doesn't depend on the window's present size, so the ring doesn't change its place while a window is resized, and no media query repeats the dialog's measurements.

So two rings move in windows where they could be seen, which the finding doesn't ask for and doesn't exclude:

- **`mx-modal-date-picker`** has its ring 3px further inwards in a large window too.
- **A docked `mx-side-sheet`** shows its ring along each edge in the window. It showed the whole ring along one edge, the one towards the page.

A detached side sheet, the basic `mx-dialog`, the docked `mx-search-view` and `mx-bottom-sheet` keep theirs.

**In forced colors, the docked modal side sheet has no ring at the window's edge beside it.** Its box goes 8px beyond the window there, so that edge isn't in the window.

## Rejected

- **`outline-offset` alone,** for the first reading.
- **`outline: none` on each element and a drawn ring for all.** It is more CSS, and it imitates a ring that the browser draws right.
- **A box around the slot,** which could go under the scroller's outline. A percentage height of a slotted element would then have no height to refer to.
- **The ring inside only in a window that the date picker fills.** Its height depends on its content and on the window, so a media query would repeat its measurements, and the ring would change its place during a resize.

## The work

1. The four style sheets.
2. A row for each element, as property 1's witness says, with one helper in `tests/` for the pixels.
3. Properties 3 and 4: the row of the basic dialog's edge, and the name of the alert dialog's row.

No recorded image shows one of these rings, so none should change. A changed image stops the unit, and the coordinator gets a message.
