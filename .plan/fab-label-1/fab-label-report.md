# A FAB that isn't extended draws its icon alone (#914): the report

**Implemented 2026-12-21 by the implementer, on `material-x/fab-label-1`,** on the coordinator's task for #914 r0, from `8d5851b49`. [`repo:RD-191`](../decisions/RD-191.md), amended at that commit, no longer rejects the rule. No property of it changes, so its status sentences stay as they are.

**Repaired 2026-12-22 by the implementer,** from `11905f7ae`, for `reviewer-1` and `reviewer-2` of the [feature proof](../reviews/fab-label-1/feature-proof-claude.md), under #914 r1 and the [ruling](review-ruling.md). _The repair after the feature proof_ has the changes and their readings.

**Completed 2026-12-22 by the implementer,** from `923542ccc`, for the place that #914 r2 adds to property 4. _The site's FAB entry_ has it.

**Repaired again 2026-12-22 by the implementer,** from `2cc852237`, for `reviewer-3` of the [recheck](../reviews/fab-label-1/recheck-claude.md), in the tests alone. _The repair after the recheck_ has it. The other sections describe the unit as the proof read it, except where they name a repair.

## What changed

- **`packages/material-x/src/fab/styles/default/main.styles.css`:** one rule, `:host(:not(:state(extended))) .label`. It gives the label's slot a box of no size, out of the flow, that clips its content. The rule applies to no `open` or `closed` FAB, and both elements use the sheet.
- **`packages/material-x/src/fab/fab.ts`, `link-fab.ts` and `fab.mdx`:** the default slot's lines say what property 4 asks.
- **`packages/material-x/tests/fab/fab-label.browser.test.ts`:** 120 new rows, in Chromium. In Firefox and WebKit, the 12 rows that read the accessibility tree don't run.

**Why the label isn't `opacity: 0`:** a change from `none` to `open` would then start a fade of the label that it doesn't have at `8d5851b49`. The rule leaves the opacity as it was.

## The properties

1. **Its icon alone.** For each element, each `size`, and a label as text and as an element, the rows compare the FAB with the same FAB with an empty default slot. They compare the container's box, the icon's box and the painted pixels, with `extended="none"`, without `extended`, and after a change from `open` to `none`.
2. **Its name.** The rows read the button's or the link's name in Chromium's accessibility tree, for the same three forms and both kinds of label.
3. **`open` and `closed` as before.** The existing rows of `tests/fab/` pass unchanged. [`checks/motion.txt`](checks/motion.txt) also reads each change between the forms, with and without the rule: every change to `open` or `closed` starts the same transitions and has the same widths. Only the width of a FAB that isn't extended differs, 96px and not 142.6px. The [probe](probes/motion.browser.test.ts.txt) isn't a row.
4. **The documentation:** the three places above, the four of the repair, and the site's FAB entry.

## Witnesses

[`checks/witnesses.txt`](checks/witnesses.txt) has the counts, in Chromium.

| Sheet | What fails |
| --- | --- |
| M1: without the rule | the container and the painted pixels, 36 of 36 rows each |
| M2: `display: none` in place of the rule's declarations | the name, for a label that is an element, 6 of 6 |
| M3: without `overflow: hidden` | the painted pixels, 36 of 36 |
| M4: the label in the flow, before the icon | the container, the icon and the painted pixels, 36 of 36 each |

- **M1 leaves the icon's rows passing,** because the label stands after the icon and doesn't move it. M4 shows that those rows can fail.
- **M2 leaves the name's rows with a text label passing.** Chromium still takes bare text in a `display: none` slot into the name, and not an element there. So the rows read both kinds, and the element's rows are property 2's witness.

## Other checks

- **Behavior, in Chromium:** the 22 files that render a FAB or a component that holds one pass, 1,268 rows. **Spec:** `tests/fab`, `tests/toolbar`, `tests/navigation` and `tests/core` pass, 636 rows.
- material-x's typecheck passes, and format and lint pass on the changed files. `fab.mdx` has no formatter.
- **Size,** in Brotli bytes: `fab/fab` 5168 to 5190, `fab/link-fab` 5191 to 5226, `complete` 56567 to 56593. The other 55 rows don't move.
- **No visual row changes.** The FABs in the visual files that have a label are `open` or `closed`.

## The repair after the feature proof

### `reviewer-1`: the name in WebKit

- **The cause:** the label's box has no size, so its text broke into a line for each word. WebKit leaves out of the name the space where a line ends between two text runs. A closed FAB's label has `white-space: nowrap`, and this rule didn't.
- **The repair:** the rule has `white-space: nowrap` too. The label stays in the accessibility tree, and no documentation gets an exception.
- **The rows:** `fab-label.browser.test.ts` reads the name in WebKit as well as in Chromium, for four labels: text, an element, text and an element, and two elements. It reads each of the three forms that aren't extended, and a closed FAB, on both elements: 32 rows in each engine, in place of 12 in Chromium alone. Firefox still runs none of them.
- **The command behind them:** `readWebKitAccessibility`, in `tests/support/accessibility-commands.node.ts`, asks WebKit's inspector, as the proof's probe did. Playwright has no public API for that session, so the command uses the one inside Playwright's own page object. A Playwright update can break it, and the rows then fail.
- **The witness, N1:** without `white-space: nowrap`, the rows of the two labels with more than one text run fail in WebKit, 12 of 12, and every row passes in Chromium. With `display: none` (M2), all 24 rows of a FAB that isn't extended fail in WebKit, and 18 in Chromium, where text alone still passes ([`checks/names.txt`](checks/names.txt)).
- **Other markup:** a [probe](probes/label-markup.browser.test.ts.txt) reads 14 more labels on both elements, in plain, right-to-left, vertical and `pre-wrap` contexts, in WebKit and Chromium. They include line breaks, inline blocks, nested elements, an image, a long label, Japanese and Arabic. Each of the 112 names is the same with `none` as while closed ([`checks/label-markup.txt`](checks/label-markup.txt)).

### `reviewer-2`: the documentation

The four places of #914 r1 property 4 that the unit hadn't changed:

- **`packages/material-x/src/fab/link-fab.mdx`, _Accessibility_, item _Name_:** the label names the link FAB in each form, and a link FAB with nothing in its default slot needs `aria-label`.
- **`packages/material-x/src/fab/link-fab.mdx`, _Anatomy_:** what the `default` slot is, as `fab.mdx` says it.
- **`packages/material-x/src/fab/fab.mdx`, _Accessibility_, item _Name_:** the need for `aria-label` depends on an empty default slot, and not on what the FAB draws.
- **`packages/site/src/components/content/extended-fab.ts`, item _Name_:** the label names the extended FAB, open and closed.

### Checks of the repair

- **Chromium:** the 57 behavior and spec files that render a FAB or a component that holds one, or that use the accessibility commands, pass, 3,150 rows. **WebKit:** `fab-label.browser.test.ts` alone passes, 140 rows.
- The typechecks of material-x and the site pass, and format and lint pass on the changed files. The `.mdx` files have no formatter.
- **Size,** in Brotli bytes, built without the declaration and with it: `fab/fab` 5190 to 5178, `fab/link-fab` 5226 to 5233, `complete` 56593 to 56617. The other 55 rows don't move.

## The repair after the recheck

### `reviewer-3`: a FAB that WebKit hides

- **The cause:** WebKit's inspector gives a role and a label for an element that WebKit ignores, with `ignored: true` beside them, and `readWebKitAccessibility` dropped `ignored`.
- **The repair:** the command returns `null` for an element that WebKit ignores, and for one that isn't rendered, for which the inspector answers `exists: false`. The name rows then read no button or link, as they do in Chromium, and fail. No product file changes.
- **The witness, K2:** with `aria-hidden="true"` on the frame that the rows mount, all 32 name rows fail in WebKit and in Chromium. Without it, all 140 rows of the file pass in each ([`checks/hidden.txt`](checks/hidden.txt)).
- **What else hides a FAB:** a [probe](probes/hidden.browser.test.ts.txt) reads `null` for both elements in a frame with `aria-hidden="true"`, `inert`, `visibility: hidden` or `display: none`, and the role and the name in a plain frame before and after them.
- **Checks:** material-x's typecheck passes, and format and lint pass on the three changed files. `fab-label.browser.test.ts` is the only file that uses the command, so no other file ran.

## The site's FAB entry

#914 r2 names one more place for property 4, and its text is the only change:

- **`packages/site/src/components/content/floating-action-button.ts`, item _Name_:** a FAB with no label in its default slot needs an `aria-label`. It said that a FAB that shows only an icon needs one.
- **The search:** every line that has `fab` or `floating action` together with a name, a label or an icon, and every _"only an icon"_, in `packages/site`, `packages/material-x/src` and material-x's README. Then the text of `extended-fab.mdx`, and each line about a FAB in the navigation rail's, the toolbars', the tooltips' and the dialog's pages. No other text says that a FAB that shows only an icon needs an `aria-label`, or contradicts the `@slot` line.
- **Read and left as they are:** _Accessibility_ of `extended-fab.mdx` asks for a clear label and says nothing of `aria-label`. The navigation rail's example, the site's own rail and the story _Link FAB_ give a closed FAB an `aria-label` equal to its label, which a page may do.
- **Checks:** the site's typecheck passes, and format and lint pass on the file. No row is owed.

## Limits

- Firefox wasn't run locally, and WebKit only for `fab-label.browser.test.ts` and the repairs' probes. CI's `verify` runs them.
- Safari, and a FAB with a label in a floating toolbar's `fab` slot, weren't read, as in #914.
