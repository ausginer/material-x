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

## Remediation of the feature proof

**Implemented on 2026-12-19 by the implementer,** on the coordinator's task: #850 r1 properties 5 and 6, and `reviewer-3` of the [feature proof](../reviews/site-owner-findings-1/feature-proof-claude.md) at `c49d1bf58`, with decisions at `45b1ae626`. The architect's rulings are in the [plan](site-owner-findings-plan.md)'s _Feature proof's rulings_. `origin/main` is merged first, at `59c11bb9f`, for #844's snackbar repair. Its one conflict was in `spec-page.node.test.ts`, where #839's rows of #838 and this unit's rows were added at the same place, and both are kept.

### What changed

- **Property 5.** `showSnackbar` in `src/spec/status.ts` closes every other `mx-snackbar` of the page and then opens the one that it is given, so the snackbar opened last is the one that stays. The copy's message opens through it, and so does the playground's _Show_ for a snackbar.
- **Property 6.** A failure's message opens with `announceFailure`, with no `timeout` and an `mx-icon-button` in the snackbar's `close` slot, which closes it. A copy that worked opens with `announce`, which gives the snackbar a `timeout` of 4000ms and removes the close button. The `timeout` is set at each message, so the pages' markup no longer has it. The chrome's entry defines `mx-icon-button` on every page. Each failure of the pages is such a failure: a token's or the code's copy refused, and the Markdown not loaded or not copied.
- **`reviewer-3`.** Each of #849's two box rows now also reads the boxes with the card at least `200vh` high, taller than the title's and the introduction's rows at any width, and compares both readings with the card as built.

### Rows

In `tests/rows/spec-page.node.test.ts`, `#850`'s describe:

- **Property 5** on `/components/snackbar/`: _Show_, then the code's copy button, reads the open snackbars' text, `['Copied the code']`. _Show_ again reads `['Email archived']`.
- **Property 6**, twice on a spec page: a token's copy with the clipboard refused, and _Copy as Markdown_ with the Markdown failing to load. Each reads the message open, the pressed button focused and one status region, then the message still open with its close button 4.5 seconds later. A press on the close button closes it. After a second failure, a copy that works shows its own message with no close button, which closes by itself.
- The rows read a message from the snackbar's text nodes, without the close button's icon.

**Discrimination** in Chromium ([transcript](checks/remediation.txt)):

| Mutation | Fails |
| --- | --- |
| The `>= 840px` grid of `45b1ae626`, with the card's `<pre>` hidden (only a shorter card) | both box rows of #849 |
| The same grid, with the card as built | both box rows of #849 |
| `showSnackbar` closes no other snackbar | the row of property 5, on `afterCopy` |
| Only the playground's _Show_ opens its snackbar with `show()` | the row of property 5, on `afterShow` |
| A failure's message has the `timeout` of 4000ms | both rows of property 6, `open: false` after 4.5 seconds |
| A failure's message has no close button | both rows of property 6, `closable` |
| `packages/site/src` as at `c49d1bf58` | the three rows of properties 5 and 6 |

The first run read the rows of property 6 in a form that pressed the close button before it asserted anything, so with the `timeout` they timed out at the button. They now assert each step, and the next run repeats that mutation with a reading.

### Verification

- The site's whole suite in Chromium, on the merged and remediated state: 17 files, 623 of 623 rows.
- `just fmt`, `just lint-fix`, `just fmt` and `just lint` on the 7 changed files: no error. ESLint ignores the `.astro` files. `just typecheck` in `packages/site`: 0 errors.
- Not run here: Firefox and WebKit, which CI runs. Property 5 needs #844's repair in those engines, which the merge brings.

## Repair of the recheck's `recheck-1`

**Implemented on 2026-12-19 by the implementer,** on the coordinator's task: `recheck-1` of the [recheck](../reviews/site-owner-findings-1/feature-proof-recheck-claude.md) at `848312908`, read at `96ed9ff24`, with #848 r0, #849 r0 and #850 r1 and decisions at `45b1ae626`.

### What changed

- **The button.** `announceFailure` in `src/spec/status.ts` gives the close button `color="standard"`, as `mx-snackbar`'s documentation draws it, so it has no filled container.
- **The icon.** `close` is in the icons that `src/layouts/Page.astro` requests from Material Symbols. A script adds the button, so no built page has its `mx-icon`, and the list names it by hand. Without it, the font has no `close` glyph, and the icon draws the first letter of the word.
- **The rows.** In `#850`'s describe, `readMessage` reads what the close button draws, where it read only that the button is there. It reads the button's `aria-label`, its icon's name, whether the page's `icon_names` request names that icon, and the background colour of the button's `impl` part. The rows refuse the font, so the request is what says whether the icon draws its glyph. Both rows of property 6 expect `{ label: 'Close', icon: 'close', requested: true, container: 'rgba(0, 0, 0, 0)' }`, and `null` for the message of a copy that worked.

**Discrimination** in Chromium ([transcript](checks/close-button.txt)):

| Mutation | Fails |
| --- | --- |
| The sources of `96ed9ff24` | both rows of property 6, on `container` (`rgb(177, 209, 138)`) and `requested` |
| The button without `color="standard"` | both rows, on `container` |
| The request without `close` | both rows, on `requested` |

**The drawing** in Chromium, with the fonts, with the recheck's `recheck-close-zoom.ts`: the button has `color=standard`, `document.fonts.check` is true for `close`, and the text "close" is one glyph 24.5px wide, as "check" is. The [screenshot](checks/close-repaired-chromium.png) shows the close icon with no container.

### Verification

- `spec-page.node.test.ts` and `components.node.test.ts` in Chromium: 175 of 175 rows, CG4's check of every icon included.
- `just fmt`, `just lint-fix`, `just fmt` and `just lint` on the two changed `.ts` files: no error. ESLint ignores the `.astro` file. `just typecheck` in `packages/site`: 0 errors.
- Not run here: Firefox and WebKit, which CI runs, and which the recheck reads next.

### With #857

#857, open, makes the site serve its own icon font and checks the icons from the built pages. The `icon_names` link that the rows read goes away there, and a built page has no close button. Whichever of #857 and #861 merges second moves `close` into #857's list and makes `readMessage` read whether the served font holds the icon.

## Not read

- Firefox and WebKit, which CI runs.
- A screen reader's announcement. The rows read Chromium's tree.
- What the remediation adds to the pages' scripts. The merge of `main` changes the same chunks, so a difference from the sizes above wouldn't be the remediation's alone.
