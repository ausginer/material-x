# A standard button group's width row (#134 r1, #719, `repo:RF-80`): feature proof

**Files were read at:** `43684ab3e` (`material-x/press-width-row-1`, slot `e`, detached, clean), PR #719. **Diff reviewed:** `origin/main...43684ab3e`: the architect's probe (`f5845c40f`), the row (`1d2ef2a5a`) and the report's account of the mutation (`43684ab3e`).

**Governing records:** #134 r1, read with `node .scripts/finding.ts 134 r1`, and [`repo:RD-156`](../../decisions/RD-156.md) properties 2 and 5, which it names. The implementer's [report](../../press-width-row-1/press-width-row-report.md) and [runs](../../press-width-row-1/checks/width-row-runs.txt), and the architect's [readings](../../press-width-row-1/checks/rf80-widths.txt).

**Lens:** feature proof under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). The unit adds one row and changes no source, so the affected file is `packages/material-x/tests/button/press.spec.browser.test.ts`. The review repairs nothing and amends no record.

**Verdict: no finding.** The row meets #134 r1's one property, and #134's mutation fails it in each engine while the other rows of property 5 pass. **It isn't accepted yet:** `verify` run 48904957500 on `43684ab3e` was in progress when this was written (`static` succeeded; `chromium`, `firefox` and `webkit` were running). The verdict for Firefox and WebKit waits for that run, and nothing is accepted until `verify` passes on the head. #134 also needs the architect's closure acceptance.

## Scope

**Covered.**

- The row and its helper `widthsOf`, against #134 r1's property 1 and its witness.
- **Unmutated, Chromium, slot `e`:** the whole file, `Test Files 1 passed (1)`, `Tests 70 passed (70)`.
- **#134's mutation in Chromium, Firefox and WebKit,** one engine at a time ([runner](checks/feature-proof-mutation.sh), [output](checks/feature-proof-mutation.txt)).

**Not covered.** Visual rows, which are CI's. No baselines proposal exists, and none is owed: the unit changes no source and no visual row. The Firefox and WebKit unmutated pass, which run 48904957500 gives.

## The row against #134 r1

| #134 r1, property 1 | The row |
| --- | --- |
| a standard group of three `mx-button`s at one size | `standardGroup()`, three `mx-button`s at the default size |
| a real pointer press on each member in turn, settled | `it.each([0, 1, 2])`, `pointerPress` on the member's `.host`, then `settleAnimations` |
| the rendered width of each member's `.host`, its box's inline size | `widthsOf`: each member's `.host` `getBoundingClientRect().width` |
| the pressed member grows by the space × the multiplier for each side with a neighbour; each neighbour shrinks by the space × the multiplier | each member's expected width is its resting width + its expected inline paddings − 2 × the space. `expectedPaddings` gives `space × (1 + factor)` on a pressed member's side that has a neighbour, `space × (1 − factor)` on a neighbour's facing side, and `space` elsewhere. So a member that is neither pressed nor a neighbour is expected at its resting width too |
| after the release, settled, each width is its resting width | `commands.pointerRelease()`, `settleAnimations`, each width against the resting one |
| within 0.5px; the space and the multiplier from the tokens | `PIXEL`, 0.5; `space()`, which the padding rows use |

The expected widths come from the resting widths that the row reads and from the tokens, not from what the implementation computes under the press. With the width held, each pressed width differs from the expected by the space × the multiplier, 2.40px in the architect's readings, which is more than 0.5px.

## Mutation

#134 r1's witness: after the group settles, `standardGroup()` adopts into each member's shadow root a sheet that sets `.host { box-sizing: border-box; inline-size: <its resting width>px; }`. It is the property's mechanism, and it reads layout, which engines round differently, so it runs in the three engines.

| Engine   | The width row, 3 cases | The other 12 rows of property 5 |
| -------- | ---------------------- | ------------------------------- |
| Chromium | 3 fail                 | pass                            |
| Firefox  | 3 fail                 | pass                            |
| WebKit   | 3 fail                 | pass                            |

This matches the implementer's record. No mutation is caught in one engine and missed in another. The implementer's record has no other mutation.

## Next

- **The coordinator:** read `verify` run 48904957500 on `43684ab3e`. When it passes, the unit is ready for the architect's closure acceptance of #134.
