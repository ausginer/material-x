# The focus ring inside a dialog that fills the window

The plan of [#1195](https://github.com/ausginer/material-x/issues/1195), by the architect, 2027-01-01, on the coordinator's task. One architect session does the whole unit. The finding has the properties and their witnesses, and this plan adds none. `main` was read at `6f0d77d17`.

**Amended on 2027-01-02,** after the [feature proof](../reviews/inside-focus-ring-1/feature-proof-claude.md). The first approach put the content in a layer under the dialog's own ring. Nothing slotted in the content could then cover the header or the actions, which a page could do before (proof-1), and the divider of a side sheet still covered a pixel of the ring in Firefox (proof-2). The dialog now draws its own ring too, in the way that it already drew its content's, above everything in it. No part of these three elements has a layer.

## What was read

Each case of the finding holds on `main`, in the three engines, with the numbers that it had ([readings](checks/readings.txt), part 1). Three things are new:

- **An offset alone doesn't repair it.** The finding read `outline-offset: -3px` over plain text. Inside the box, the ring is under every positioned element of the content, and `mx-list` has such elements. In a full-screen search view with a list, 3 of the dialog's 4 edges have no ring at their middle, and in the dialog and the side sheet the lower edge has none (part 2). In WebKit, a scroller with a colored block covers the dialog's ring too.
- **The date picker's list of years has the fault,** as the months do. Firefox stops at it with Tab (part 3).
- **Firefox doesn't draw a `::after` that a `:has()` after a `:host()` adds.** The computed style is right, and the pseudo-element gets no box. The same rule without the `:host()` is drawn (part 6).

## The approach

**Where an element has slotted content, the dialog draws the ring, above everything in it:** in the full-screen `mx-dialog`, the full-screen `mx-search-view` and the docked `mx-side-sheet` for the dialog itself, and in `mx-dialog` and `mx-side-sheet` for the scroller too. A slotted element can have any `z-index`, and an outline that the focused element draws is under each positioned one. So that element draws none, and a `::after` of the dialog draws `outline: auto` inside the box, 3px from its edge, which holds the whole width of the ring in each engine.

- **It has the greatest `z-index`, 2147483647.** The `::after` is the last in the dialog, so it is also above a slotted element with the same one.
- **It is the browser's ring** to the pixel, with the color `-webkit-focus-ring-color`, and `Highlight` in forced colors, but for up to 8 pixels at the corners in Chromium that differ by a little (part 5). In WebKit, a channel of its translucent color can differ by 1 of 255.
- **It takes no press.**
- **Its box is always there, and only its outline comes and goes with the focus.** When a focused dialog gets a new box, Firefox loses the place that Tab goes on from. With a `::after` that came with the focus, Tab went from a side sheet to its content and passed over its close button. Two rows of `tests/side-sheet/side-sheet-change.browser.test.ts` showed it.
- **A standard side sheet has `isolation: isolate` while a ring shows,** because the sheet is a part of the page and has no stacking context of its own. Without it, the ring would be above the elements of the page that cover the sheet. With it at all times, an overlay in the sheet's content would no longer cover what comes after the sheet in the page.

Without a ring, these three elements are drawn as on `main`: the box of the `::after` draws nothing and takes no press, and each other new rule applies only while `:focus-visible` matches. The basic dialog and the docked search view have no such box.

**In `mx-modal-date-picker`, the ring stays the browser's own,** with `outline-offset: -3px`. Its content is the package's, so its parts can go under the ring with `z-index: -1`: the view under the dialog's, and the track under that of the months and the years, only while the ring shows. Its dialog scrolls in a low window, and a `::after` would scroll with it. A view that always has a layer changes three recorded images: Chromium then draws the text and the curved edges in it with another antialiasing ([readings](checks/readings.txt), part 7). The view needs its own layer for the track's, because a track under a view without one gets no press.

**A `::after` of the dialog over the slotted content is a solution that the project has:**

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
- **The content in a layer under the dialog's own ring,** which was the first approach, for proof-1 and proof-2.
- **The `::after` only while the ring shows,** for the place of Tab in Firefox.
- **The layer of the content only while a ring shows,** as the date picker has it. A page's overlay would then stop covering the header and the actions whenever the dialog has the keyboard's focus.
- **A note in the documentation that an overlay doesn't cover the header.** A page uses such an overlay to keep a person from pressing _Save_ twice, and a way to draw the ring that keeps it exists.
- **The view of the date picker under its buttons too,** so that none of them passes over the ring while the dialog scrolls. Each of its parts would need a layer, for a part of the ring that returns with the next scroll.
- **A box around the slot,** which could go under the scroller's outline. A percentage height of a slotted element would then have no height to refer to.
- **The ring inside only in a window that the date picker fills.** Its height depends on its content and on the window, so a media query would repeat its measurements, and the ring would change its place during a resize.

## The work

1. The four style sheets.
2. A row for each element, as property 1's witness says, with one helper in `tests/` for the pixels.
3. Properties 3 and 4: the row of the basic dialog's edge, and the name of the alert dialog's row.

No recorded image shows one of these rings, so none should change. A changed image stops the unit, and the coordinator gets a message.
