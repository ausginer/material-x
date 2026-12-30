# The answers to the feature proof of #1319

Written 2026-12-30 by the architect, on `material-x/chips-expressive-1` at `bfa58c56e`, on the [feature proof](../reviews/chips-expressive-1/feature-proof-claude.md) and the coordinator's task. [`repo:RD-287`](../decisions/RD-287.md) and the [plan](chips-expressive-plan.md) are amended where a row below says so. No question is open.

| Item | Answer |
| --- | --- |
| The question on the remove button's focus ring | **It doesn't have to stay clear of the label.** The ring keeps the tokens' offset and thickness. `RD-287` property 8 now says so |
| The image `chip-set-wrapped-focused` | **It stands,** as #1320 has it |
| `reviewer-1`, tier B | **Agreed.** The words of property 5 were too wide, and are corrected. The JSDoc and the page are the implementer's |
| `reviewer-4`, tier C | **Agreed.** E15 loses its clause on _Variants_, and nothing replaces it |
| `reviewer-2` and `reviewer-3`, tier C | The implementer's |

## The focus ring of the remove button

**Read:** the reviewer's readings in the three engines, the image, and Material's figures `specs-7`, `specs-9` and `accessibility-2` to `-4`, of the release 2026-12-17. **Run:** a count of the pixels in the image and in two of the figures ([readings](checks/ring-pixels.txt), [script](probes/ring-pixels.py.txt)). No browser was run.

- **The overlap follows from three tokens:** `focused.indicator.offset` 2px and `focused.indicator.thickness` 3px, against `gap.horizontal` 4px. The ring lies over at most the last 1px of the label's box.
- **`accessibility-4` doesn't show Material's focus ring,** so it doesn't support the overlap, as the review supposed. Its circle is 32dp wide and 4dp thick, in the purple of the callouts in `accessibility-2` and `accessibility-3`. It marks the place in the figure.
- **`specs-7` does show it, and differs from the token.** The ring there is 23dp wide and 3dp thick, so it has no offset from the 18dp icon, and it stays about 2dp clear of the label. Around a whole chip, the same figure draws the 2dp offset.
- **The token applies.** The owner's answer to #414's Q2, which is [`repo:RD-90`](../decisions/RD-90.md) property 1, covers a figure that differs from a token, and `RD-287` property 10 repeats it. The set gives one offset and names no other for the remove icon.
- **What it costs is small.** In the image, the ring begins at the pixel after the last letter's stroke, and the label stays readable. It is drawn only while the remove button has the keyboard's focus.

**Rejected:** the ring with no offset, as `specs-7` draws it, which is a value of a figure over a token; and a wider space before the remove icon, always or only with focus, which departs from `gap.horizontal`, and with focus also moves the layout.

If the owner prefers the ring of `specs-7` when he looks at the image, that is his exception to `RD-90` property 1. It changes one offset, this image and property 8.

## What the implementer does

1. **Merge `repo/spec-rows-1`, now at `18f17c2d5`.** It conflicts in three files, in comments alone:
   - `src/chip/styles/main.styles.css` stays deleted.
   - In `src/chip/styles/input/main.styles.css` and `tests/chip/chip.spec.browser.test.ts`, what this branch says of the 4px space stays, because the 8px space and its citation are gone.
   - The base's citation of `guidelines-49` with the copy's release stays, at `SET_GAP` and in `src/chip/styles/set/main.styles.css`. That is the repair of `reviewer-3`.
2. **`reviewer-1`:** the JSDoc of `mx-input-chip` and _Anatomy_ on its page say that no press moves a remove-only chip's corners, and no longer that they never move.
3. **`reviewer-2`:** each of the three comments is true of both chips and of each state that it names.
4. **The deltas on the input chip's page** also say that the remove button's focus ring has the tokens' offset, so it can touch the end of the label, where Material's figure draws it closer to the icon.

No style, no behavior and no test's assertion changes, and no row and no image is owed. Then `verify` passes on the head once #1320 is merged, as the review's condition says.
