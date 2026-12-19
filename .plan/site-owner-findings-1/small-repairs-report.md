# Unit A, small repairs: #848, #849 and #850

**Implemented on 2026-12-19 by the implementer, on `repo/site-owner-findings-1`,** from `45b1ae626`, on the coordinator's task: `#848 r0`, `#849 r0` and `#850 r0`, with decisions at `45b1ae626`. Its pull request is #861. The [plan](site-owner-findings-plan.md) sets the unit's boundary. [`RD-191`](../decisions/RD-191.md) property 1 is the decision that it implements. `#849` also covers the two observations of #839's review.

## What changed

- **#848.** A content entry may name `alwaysPresent` attributes. Their control and their row in _Variants_ have only their values, and the build fails, naming the entry, when the playground's markup doesn't give the subject such an attribute (`checkContent`). `readControls` takes the entry. The extended FAB's entry names `extended` and no longer names its absence, so its page offers _Open_ and _Closed_.
- **#849.** From 840px, the title, the introduction and the three groups of `/spec/` are the first column's rows, and the card _For agents_ spans them. The last row takes what the card adds, as the tree's last row does on a spec page. The card's paragraph has its space before _llms.txt_, and `/spec/`'s link colour is the groups' alone, so the card's links keep its text's colour.
- **#850.** The one status element of a spec page and a component page is an `mx-snackbar` with a `timeout` of 4000ms, at the window's bottom start, above the navigation bar under 600px. `announce` writes the message into it and shows it. After a copy that worked, the pressed button shows a check mark for 2 seconds: the class `copied` draws it on a token's and the code's buttons, and _Copy as Markdown_ has a second icon for it. The spec pages' entry defines `mx-snackbar`. A spec page's grid has one row fewer, because the snackbar takes none.

## Rows

In `packages/site/tests/rows/`:

- `components.node.test.ts`: `#848`'s describe reads the extended FAB's control, its row of _Variants_ and every `mx-fab` of the built page, and that Buttons still offers the absence of `size`. CC11 refuses an entry whose markup lacks `extended`.
- `spec-page.node.test.ts`: `#849`'s describe reads the boxes at 840px and 1280px, as built and with the card one line high, the order under 840px, and the card's text and link colour on `/spec/` and a spec page. `#850`'s describe presses the last token of Buttons and a token of a spec page, with the clipboard allowed and refused, and reads the message's box in the window, its text, the snackbar open, the button's icon, the focus, and the status regions that hold the text. It also reads _Copy as Markdown_'s check mark, the snackbar closing by itself, and the message that the Markdown couldn't be loaded.

**Discrimination** ([transcript](checks/small-repairs.txt)): with the sources of `45b1ae626`, 10 of the 14 rows fail. The 4 that hold are the two rows of what must not change, Buttons' `size` and the order under 840px, and the two box rows of #849 in their first form. Those read the distance from the title's bottom, which a box that stretches with its row hides, so they now read the boxes' tops, and the sheet of `45b1ae626` fails them. A second status region fails the four token rows with 2 regions, and a _Variants_ row that keeps the absence fails #848's row.

**Status regions in Firefox and WebKit.** Chromium's accessibility tree is the only one that a row reads. In the other engines the row counts the elements with the role `status` and the snackbars that hold the text. CI runs them.

## Verification

- The site's whole suite in Chromium: 611 rows passed before the final change of #849's box rows. The final run had 608 passed and 3 failed: _Copy as Markdown_'s row read the icon's text untrimmed after `just fmt` put it on its own line, and now trims it; spec-page's 50 rows then passed. SR2's and PL-3's rows of Home at 1280px failed once and passed when run again; this unit changes nothing on Home.
- `just fmt`, `just lint-fix`, `just fmt` and `just lint` on the 16 changed files: no error. ESLint ignores the `.astro` and `.css` files.
- `just typecheck` in `packages/site`: 0 errors.

## Sizes

What the plan's _Not read_ left open ([transcript](checks/small-repairs.txt), [probe](probes/script-size.ts.txt)). A spec page's scripts grow by 5,294 B raw and 1,752 B Brotli, `mx-snackbar`'s module. A component page already imported it, and its scripts grow by 281 B raw and 1,168 B Brotli, because its chunks are split otherwise. Each page's HTML grows by about 4.8 KB raw on a spec page and 4.0 KB on a component page, the snackbar's serialized shadow root.

## Not read

- Firefox and WebKit, which CI runs.
- A screen reader's announcement. The rows read Chromium's tree.
