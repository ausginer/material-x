# A FAB that isn't extended draws its icon alone (#914): the report

**Implemented 2026-12-21 by the implementer, on `material-x/fab-label-1`,** on the coordinator's task for #914 r0, from `8d5851b49`. [`repo:RD-191`](../decisions/RD-191.md), amended at that commit, no longer rejects the rule. No property of it changes, so its status sentences stay as they are.

## What changed

- **`packages/material-x/src/fab/styles/default/main.styles.css`:** one rule, `:host(:not(:state(extended))) .label`. It gives the label's slot a box of no size, out of the flow, that clips its content. The rule applies to no `open` or `closed` FAB, and both elements use the sheet.
- **`packages/material-x/src/fab/fab.ts`, `link-fab.ts` and `fab.mdx`:** the default slot's lines say what property 4 asks.
- **`packages/material-x/tests/fab/fab-label.browser.test.ts`:** 120 new rows, in Chromium. In Firefox and WebKit, the 12 rows that read the accessibility tree don't run.

**Why the label isn't `opacity: 0`:** a change from `none` to `open` would then start a fade of the label that it doesn't have at `8d5851b49`. The rule leaves the opacity as it was.

## The properties

1. **Its icon alone.** For each element, each `size`, and a label as text and as an element, the rows compare the FAB with the same FAB with an empty default slot. They compare the container's box, the icon's box and the painted pixels, with `extended="none"`, without `extended`, and after a change from `open` to `none`.
2. **Its name.** The rows read the button's or the link's name in Chromium's accessibility tree, for the same three forms and both kinds of label.
3. **`open` and `closed` as before.** The existing rows of `tests/fab/` pass unchanged. [`checks/motion.txt`](checks/motion.txt) also reads each change between the forms, with and without the rule: every change to `open` or `closed` starts the same transitions and has the same widths. Only the width of a FAB that isn't extended differs, 96px and not 142.6px. The [probe](probes/motion.browser.test.ts.txt) isn't a row.
4. **The documentation:** the three places above.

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

## Limits

- Firefox and WebKit weren't run locally. CI's `verify` runs them.
- Safari, and a FAB with a label in a floating toolbar's `fab` slot, weren't read, as in #914.
- Section _Accessibility_ of `link-fab.mdx` says that only an open extended link FAB is named by its label, and otherwise to set `aria-label`. The label names it in each form. That sentence isn't one of property 4's three places, so it stays.
