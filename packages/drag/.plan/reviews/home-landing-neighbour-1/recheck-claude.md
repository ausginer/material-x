# #639, a home landing whose gap's anchor left the list is skipped with no report (#632 r1): recheck

**Files read at `dd2e0c6a7`**, the head of `drag/home-landing-neighbour-1` and of #639, detached in slot c because slot g holds the branch. The diff since the [feature proof](feature-proof-claude.md) at `e9e51aafb` (recorded at `ec8f4efb3`) is:

- `2bd84177d`, by the architect: `DRD-75`'s dated note, properties 2 and 4, `DRI-13` and its change-record row;
- `b61a71ff8`, by the implementer: the new row in `landing.browser.test.ts`, and `DRD-75`'s status;
- `dd2e0c6a7`, by the implementer: the [report](../../home-landing-neighbour-1/report.md)'s _#632 r1_ section, `witnesses.sh`'s `base` and `either`, and their transcripts.

No file under `packages/drag/src` or `packages/drag/bench` changed since `e9e51aafb`.

Written by the reviewer on 2026-12-09.

**Governing records:** #632 r1, read with `node .scripts/finding.ts 632 r1`. `drag:DRD-75` was read at `dd2e0c6a7`, with the architect's note of `2bd84177d`.

**Verdict: accepted at `dd2e0c6a7`.** `reviewer-1` is answered by the architect's ruling and witnessed. `reviewer-2` is fixed. There is no new finding. `verify` run 48191472225 passed on the head ([CI](#ci)).

## `reviewer-1`: answered by the ruling, and witnessed

- **The ruling.** `DRD-75` property 2 now reads _"A home landing whose gap's anchor isn't in the list that holds the placeholder is skipped, and nothing is reported. The anchor is the row after the item's place, or the row before it when the item is last. A home landing whose gap keeps its anchor runs, whatever the other neighbor."_ The architect's dated note gives the reason. Property 4 and `DRI-13`'s sentence and change-record row name the anchor in the same words.
- **The code meets it as it was.** `movePlaceholder` throws only when `insertion.after ?? insertion.before` is outside the placeholder's list, and `#landingTarget` skips on that throw. So a gap that keeps its anchor lands, and one that loses it skips. That is what the feature proof's probe read at `e9e51aafb`.
- **#632 r1's witnesses.**
  - The first two now name the list's last item. The rows _"removes the row before the last item and rejects"_ and _"… and the verdict is canceled"_ drag `r3` and remove `r2`, unchanged.
  - The third is the new row _"should run the home landing with no report when the consumer removes the row before a middle item and rejects (#632)"_. It drags `r1`, removes `r0` in `onReorder` and rejects, then reads `rejected`, no report, and at least one animation on `r1` within the 1000 ms landing.
- **The mutations, repeated in Chromium, Firefox and WebKit,** one engine at a time with the implementer's [`witnesses.sh`](../../home-landing-neighbour-1/witnesses.sh) ([transcript](checks/recheck-runs.txt)). Each count covers the `browser` and `consumer` projects.

  | `operation.ts` | Chromium | Firefox | WebKit |
  | --- | --- | --- | --- |
  | head | 16 passed | 16 passed | 16 passed |
  | `base`: as at `1a39fad2c`, without the `try` | 14 failed. The new row passes | the same | the same |
  | `either`: a home landing also skipped when either neighbor left | the new row fails, 14 pass | the same | the same |

  So the new row passes before the repair and fails in a repair that skips for either neighbor, as #632 r1 says. The six skip rows of the first two witnesses and the displacement row fail before the repair, 14 failures over the two projects. These match the implementer's [`witnesses-r1.txt`](../../home-landing-neighbour-1/checks/witnesses-r1.txt).

## `reviewer-2`: fixed

`DRD-75`'s status keeps the sentence _"Property 2 and property 4's last sentence are #632's, and are not implemented yet."_ as it was at `1a39fad2c`. It then adds _"**Implemented** by #639: property 2 and property 4's last sentence, with the owner's approval of its size on 2026-12-08."_ It names no branch, and the date is the approval of the form at this head. That meets [documentation.md §6](../../../../../.agents/docs/documentation.md#a-decisions-status).

## Unchanged since the feature proof

- **Size.** No source or bench file changed, so the readings at `e9e51aafb` stand: 6777, 6722 and 7641 B, and the control at 2189 ([reading](checks/size.txt)). The implementer read them again at `dd2e0c6a7` ([`r1-checks.txt`](../../home-landing-neighbour-1/checks/r1-checks.txt)).
- **The feature proof's m1 and m2** remove the same mechanism in the same source, and they stand. `base` repeats m1 on the head.

## CI

`verify` run 48191472225 on `dd2e0c6a7`, event `pull_request`, ran in full mode and concluded **success** ([transcript](checks/recheck-ci.txt)).

- **`chromium`:** `Test Files 322 passed (322)`. drag's `landing` (57) and `displacement` (140) pass in the `browser` and `consumer` projects, and so does `size.node`.
- **`firefox`:** `Test Files 225 passed | 1 skipped (226)`. The same browser files pass in both projects.
- **`webkit`:** `Test Files 224 passed | 2 skipped (226)`. The same browser files pass in both projects.

**Locally, unmutated, in Chromium:** `landing.browser.test.ts` and `displacement.browser.test.ts`, 394 of 394 in both projects.

## Limits

- Safari wasn't run.
- Focus and the release after a skipped home landing are not read by a row, as the feature proof said. #632 r1's witnesses don't ask for them.
