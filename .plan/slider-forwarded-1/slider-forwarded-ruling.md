# Ruling on the feature proof of #1139

Ruled 2026-12-27 by the architect, on [the feature proof](../reviews/slider-forwarded-1/feature-proof-claude.md) of #1166, read at `5fd4895d0`, on the coordinator's task. The contract is #1139, and this record restates none of its properties.

**Both findings are right, and neither changes the unit's code.** The unit meets #1139 r4.

| Finding | Ruling | Where the property is |
| --- | --- | --- |
| `reviewer-1`, tier A: white space alone in a forwarded label takes the name away | Accepted as a defect, and wider than the review says. It is a finding of its own | #1184, properties 1 to 5 |
| `reviewer-2`, tier C: an empty `<slot>` in the fallback content counts by the contract's words | Accepted. The code is right, and the words change | #1139 r4, property 1 |

## Why `reviewer-1` is a finding of its own

- **It doesn't need a wrapper.** An empty `<span slot="label">` in the slider itself takes the `<label>`'s name away in the same way ([readings](checks/blank-label-chromium.txt), [probe](probes/blank-label.browser.test.ts.txt)). #1139 is about a forwarded slot that nothing fills. The fault in #1184 is that the slider names its control by content that has nothing to read, forwarded or not.
- **It is the slider's alone.** `mx-select` keeps the `<label>`'s name in each of the cases, and an `aria-label` is kept by the slider, the select and the text field. So what counts as content in #1108 stays, and with it the marks that stand in for `:has-slotted`.
- **It isn't a change of one condition.** A test for text alone would leave out an image with an `alt`, which names the slider today. A text that a framework changes in place dispatches no `slotchange`, so the name could then stay the `<label>`'s while the slot shows another. #1184 says what must hold in both cases.
- **The unit makes nothing worse.** The slider behaves in these cases as on `main`.

**Rejected: a reason in the contract for why white space takes the name.** The reason in #1108 is about whether a slot has content, as the reviewer says. A control without a name, which nothing on the screen shows, is what #1139 calls a problem.

**Rejected: the repair in this unit.** It would hold back a repair that is proven, for a defect that is as old and that needs rows and a proof of its own.

## `reviewer-2` in the other findings

- **#1108** has the same words, is closed and stays as it is. Its elements ask the same function as the slider, which doesn't count such a slot.
- **#1142** has the same words in the paragraph before its properties, and its unit is in work. Its architect takes #1139 r4's sentence with the next amendment. A flattened read already gives what the sentence says, so the implementer has nothing to change for it.

## What ran

The probe above, in Chromium. The review's readings and the unit's source and rows were read, and none of the tests was run again.
