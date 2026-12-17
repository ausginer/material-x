# The fields in right-to-left text — implementation report

**Implemented on 2026-12-17 by the implementer,** on `material-x/field-rtl-1`, for [#766](https://github.com/ausginer/material-x/issues/766) r1, from `main` at `3b6e73927`. Property 3's row follows r2.

## What is implemented

Three sheets of `packages/material-x/src/core`, which `mx-text-field`, `mx-multiline-text-field` and `mx-select` share:

- **`styles/field/field.styles.css`:** in right-to-left text, the label scales from `bottom right`.
- **`styles/field/outlined.styles.css`:** the label's horizontal translation is multiplied by `--_label-translate-direction`, which is `-1` in right-to-left text. The sheet's layer unsets it on the host, as it does the other private properties.
- **`animations/notched-outline/notched-outline.ctr.css`:** the sections drop the radii of their logical corners at the gap. The two halves of the gap's top edge are placed at physical sides, as their `transform-origin` is, so they need no rule for a direction.

## Rows and witnesses

`tests/text-field/field-rtl.spec.browser.test.ts` has 114 rows for the three elements. [The readings](checks/mutations.txt):

| Source                             | Chromium | Firefox  | WebKit   |
| ---------------------------------- | -------- | -------- | -------- |
| With the repair                    | 114 pass | 114 pass | 114 pass |
| The three sheets as at `3b6e73927` | 69 fail  | 69 fail  | 69 fail  |

- **Property 1:** the label's two ends, at rest, with a value and with the focus, with and without a leading icon, with `dir` on the field and on an ancestor, and the label inside the gap. One row for each element and variant has a left-to-right field in a right-to-left ancestor.
- **Property 2:** the radii of the three sections, at rest and with a value.
- **Property 3:** the halves of the gap's top edge, half way through their change, in both directions of text.
- **Property 4:** the committed images, which CI compares. No committed image has a field in right-to-left text.

Six mutations of the repair each fail rows in Chromium.

## The probe

[`field-rtl.browser.test.ts.txt`](probes/field-rtl.browser.test.ts.txt) is the probe that the finding asks for, and [its readings](checks/field-rtl.txt) are from the three engines, before and after the repair. The label there is 31px wide with a value, and the finding's is 52px wide, so the distances differ from the finding's table. The finding's _Not read_ has three cases, which the probe reads:

- **The gap while it opens** is as the finding says from the source, in Chromium and Firefox.
- **A field with the focus and no value** has the fault of a field with a value, and the repair covers it.
- **A prefix, a suffix, a supporting text, a counter and a trailing icon** have the same place in both directions, before the repair too. The select has no slot for the prefix, the suffix, the counter and the trailing icon, so its readings of them mean nothing.

## Property 3's row in WebKit

**Playwright's WebKit runs no transition of the gap's halves,** so property 3's row has no transition to hold there. The gap opens at once when the field gets a value, in left-to-right text too, and before the repair. The label's own transitions run. In Playwright's WebKit and in Safari, the row holds an animation of the same change in place of the transition, and reads the same geometry, as r2 of the finding says. It fails in Playwright's WebKit without the repair. Safari isn't read.

The missing transition is [#823](https://github.com/ausginer/material-x/issues/823), which has its cause, and this unit doesn't repair it. [A second probe](probes/webkit-gap-transition.browser.test.ts.txt) has [the first readings](checks/webkit-gap-transition.txt) of it. Their case without anchor functions still has the functions in the logical insets that it overrides, so it doesn't clear them as the cause.
