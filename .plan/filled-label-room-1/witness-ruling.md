# The witnesses of #828's properties 3 and 4: the ruling on reviewer-1 and reviewer-2

Written 2026-12-19 by the architect, on `material-x/filled-label-room-1` at `cd65d4f8a`, on the two findings of tier C that go to the architect: `reviewer-1` of the [feature proof](../reviews/filled-label-room-1/feature-proof-claude.md) and `reviewer-2` of the [recheck](../reviews/filled-label-room-1/feature-proof-recheck-claude.md). #828 holds the contract, and this ruling takes it from revision 0 to revision 1. This file holds the ruling and its reasons. The readings are the reviews' and the implementer's, which this ruling cites and doesn't repeat.

## The ruling

1. **#828 is amended before the acceptance,** for both findings, in one amendment. Revision 1 changes the witness of property 3, property 4 and its witness, the _Evidence_ and the _Not read_. Properties 1 to 3 are unchanged.
2. **reviewer-1: the witness of property 3 names a mutation for each part.** The rows of the suffix, the trailing icon and the arrow fail when the label's column is as wide as the label. Each row of the value, with or without a prefix or a leading icon before it, fails when a column before the value takes room for the label.
3. **reviewer-2: property 4 states what may change in a filled element with a label, and its witness asks for no more than that.** Such an element, given a width by its page or its container, draws each part at the same place, in the same size and in the same colour, and only the antialiasing of the label's glyphs may differ. The committed images pass unchanged, or with only that difference in a baselines proposal that the owner merges. _Not read_ loses the visual suite's images, and _Evidence_ gains V8's reading.
4. **Nothing in the unit's code, rows or records changes for either finding.**

## Why it is amended before the acceptance

- **The acceptance fixes the contract.** An accepted body whose witness its own rows don't give misleads the next unit that reads it. A change to the label's column would take property 3's sentence as the mutation to try, and the value rows would seem to fail it. A later change in how a filled label's text is drawn would read as forbidden by property 4's witness.
- **It costs no reading.** Each witness of revision 1 is what the reviews already read in the three engines: MA, MB and MD of the feature proof's [mutations](../reviews/filled-label-room-1/checks/mutations.txt), and the recheck's [reading of V8](../reviews/filled-label-room-1/checks/recheck-v8.txt).

## Why reviewer-2 changes the property and not only the witness

- **Property 4 said nothing about a filled element with a label that has a width.** Property 3 says that the label's length doesn't move the parts of such an element. It doesn't say that the parts are where they were before the repair. Only property 4's witness covered that, through the images. Making the witness ask for no more than the property, the recheck's first option, would leave a change of those parts' place or size allowed by every property.
- **Requiring V8's image unchanged would require what no style controls.** Chromium chooses subpixel or grayscale antialiasing for each layer that it paints, and the header's text in the same baseline is subpixel already. The repair puts the filled label in the grid, as #828's prototype did, and with it Chromium's layer for the labels that overlap starts two labels later ([the implementer's layer probe](probes/v8-layers.diff.txt)). A property can't name a compositor's layers.
- **The bound is what the readings show.** In V8, the glyphs are the same at the same place, in the same size and in the same colour. Every other image passes unchanged. In the prototype's readings, no filled element with a width of its own changes size.

## What each role owes

- **The implementer owes nothing.** The repair, the rows and the records stand. The implementer's record of mutation C, which says that the rows of the value without a prefix discriminate no mutation that it read, stays as the record of that reading. The feature proof's MD answers it.
- **The recheck's remaining step is the one that it already states:** once #874 has merged into the branch, it reads `verify` on the resulting head (`repo:RD-15`). It reads that head against #828 r1, and owes no new mutation and no new reading of an image, because the readings that its report and the feature proof's report hold meet revision 1's witnesses.
- **The architect's acceptance** on #828, before the merge, names revision 1.
