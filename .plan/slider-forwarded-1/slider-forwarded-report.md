# A slider keeps its `<label>`'s name while a wrapper forwards an empty label (#1139)

Contract: #1139, revision 3. Base: `8c5457c5d`.

## The repair

[`useSliderARIA`](../../packages/material-x/src/slider/hooks/useSliderARIA.ts) asks [`hasSlottedContent`](../../packages/material-x/src/core/utils/hasSlottedContent.ts) whether its `label` slot has a label, in place of `assignedElements()`. Nothing else changes. The slider already read its name's sources again on the slot's `slotchange`, which bubbles from a forwarded slot, and on each connection, through `useARIAReferences`. Properties 3 and 4 rest on these two reads.

## Rows

All are in [`forwarded-slots.browser.test.ts`](../../packages/material-x/tests/forwarded-slots.browser.test.ts), under _mx-slider ARIA in a wrapper_, and read the `ariaLabelledByElements` of the slider's input.

| Property | What the rows read | Before the repair |
| --- | --- | --- |
| 1 | an empty forwarded `label`, with a `<label for>` and with a `<label>` around the slider: that `<label>` alone | both fail |
| 1 | the same with an `aria-label` and a `<label for>`: no reference, and the input has the `aria-label` | fails |
| 1 | a page's own empty `<slot>` outside a shadow tree: the slider's label container | passes |
| 1, 2 | a forwarded `label` with an element, with fallback text alone and with white space alone: the container | all pass |
| 1, 3 | a label added and removed through one wrapper and through two: the `<label>`, the container, the `<label>` | both fail |
| 4 | built with an empty forwarded `label` in an earlier task than the insertion, outside the document and in it: the `<label>` | both fail |

## Mutations

In Chromium, over this file and the slider's behavior file, 443 rows, which all pass with the repair:

| Mutation | Rows that fail |
| --- | --- |
| `assignedElements()`, as before the repair | 7 |
| forwarded content left out | 6 |
| text not counted | 2 |
| every `<slot>` left out, also one outside a shadow tree | 1 |
| no read at `slotchange` | 3, one of them the slider's own |
| references read at the first connection only | 2, one of them the slider's own |

With the last mutation, the row that builds the slider outside the document passes, because its insertion is the first connection. The row that builds it in the document fails.

## Size

Brotli bytes, from `just size-reading` before and after the repair. No other row changes.

| Row           | Before | After | Change |
| ------------- | ------ | ----- | ------ |
| slider/slider | 4656   | 4693  | +37    |
| complete      | 59635  | 59598 | −37    |

`complete` already had `hasSlottedContent`, so there the repair replaces one call by a shorter one. The fall is more than the source that went, so most of it is the compressor's.

## Not checked

- Firefox and WebKit, which CI runs.
- What a screen reader says, and Safari itself.
