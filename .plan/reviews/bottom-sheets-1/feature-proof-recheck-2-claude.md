# The repair after #1097's recheck: second recheck

By the reviewer, on the coordinator's task, 2026-12-25.

- **Read at** `9a548d474`, which is `5dfc75383` with #1098's six images and nothing else. **Diff reviewed:** `9056d0db2..9a548d474`. The local runs are at `5dfc75383`.
- **Contract:** `repo:RD-197` property 10 as amended again on 2026-12-25, the [ruling](feature-proof-recheck-ruling-claude.md), the [plan](../../bottom-sheets-1/bottom-sheets-plan.md)'s B12 and its witnesses, and the site's row CP6.
- **Verdict: both repairs hold, and the merge of `main` changes nothing else of the unit.** `verify` on `9a548d474` is pending, and nothing is accepted before it passes. `reviewer-9` is new: the code is right, but no row holds a part of property 10.

| Finding | Tier | Now |
| --- | --- | --- |
| `reviewer-7`: the site's tile is cut at its bottom | A | Repaired |
| `reviewer-8`: a fast drag has no speed when its last two moves are more than 50 ms apart | A, rare | Repaired |
| `reviewer-9`: no row fails when the speed is always that of the last two moves alone | B | New, on the plan's B12 and its rows |

## Scope

**Covered:** the two repairs, the merge `4c26c5f5b`, B12's new row and its witness, the amendment's status sentence, the size, and that the merged images are the approved ones.

**Not covered:** what the [feature proof](feature-proof-claude.md) lists as not covered, Q5, and the site's rows other than those of the _Components_ and home pages.

## The runs

**CI:**

- `verify` [51834210933](https://github.com/ausginer/material-x/actions/runs/51834210933), on `9a548d474`: **pending** when I wrote this. It gives the first comparison of V1 to V6 with their images, and Firefox's unmutated pass.
- `verify` [51829853420](https://github.com/ausginer/material-x/actions/runs/51829853420), on `5dfc75383`: the push of the images canceled its `chromium` and `firefox` jobs. **`webkit` passes,** 12577 rows with 819 skipped, among them the sheet's four files and CP6. `static`, `docs`, `windows` and `measurements` pass.

**Local, one engine at a time:**

| What | Engine | Result |
| --- | --- | --- |
| the sheet's behavior, drag, motion and spec files, and the dialog's behavior file | Chromium | 232 pass |
| the site's rows of the _Components_ and home pages, on a fresh build | Chromium | 333 pass |
| the drag's file, as the control of the mutations | Chromium | 48 pass |
| the same | Firefox, WebKit | 46 pass, 2 skipped in each |
| the size |  | `bottom-sheet/bottom-sheet` 6324 B, of 6400; `complete` 58897 B; `dialog/dialog` 3818 B |

Another session's test run was on the machine during a part of these.

## The repairs

The readings are in [`checks/recheck-2-probes.txt`](checks/recheck-2-probes.txt).

**`reviewer-7`:** the tile is whole. At 360, 599, 840 and 1280px in the light scheme, and at 360 and 1280px in the dark one, the card is 116px tall in an area of 136px, with 10px above it and below it. I looked at the six pictures: the bottom edge and the rounded corners are drawn ([probe](probes/recheck-2/tile.ts.txt)). CP6 passes at its four widths in Chromium here and in WebKit in CI. Firefox's reading is pending.

**`reviewer-8`:** the speed follows the amended property, with the same readings in the three engines ([probe](probes/recheck-2/speed.browser.test.ts.txt)):

- **Four moves of 40px, 50, 51, 60 and 79 ms apart, are fast,** 0.8 to 0.51px/ms, and so are four of 80px, 101 and 150 ms apart. Just below 0.5px/ms, they are slow: 40px in 81 ms, and 24px in 49 or 60 ms.
- **Two moves are enough, and one has no speed.** A fast end after a slow drag is fast, and a slow end after a fast drag is slow.
- **The rest of 100 ms still counts:** a release 99 ms after the last move is fast, and one after 101 ms isn't.
- **A real touch gesture at 1px/ms in Chromium,** which left the sheet open in 2 of 3 runs before, now expands or closes it in all 36 runs, with frames of 0 to 120 ms.
- **The case that the ruling gives up** reads as it says: after a rest of 300 ms, one move of 60px settles the sheet by its place.

## The merge of `main`

**It changes nothing else of the unit.** `4c26c5f5b` has the tree that git makes by itself from its two parents, so nobody edited it. The unit's patch against `main` is the same before and after it, by `git patch-id`. Of material-x's source, `main` brings the field's styles and the circular progress indicator's shape, which neither the sheet nor its visual rows use.

## `reviewer-9`: no row fails when the speed is always that of the last two moves alone

**Tier B, on the plan and its rows.** The code is right.

- **Observed:** with the 50 ms taken out, so that each release has the speed of its last two moves alone, all rows of the drag's file pass in the three engines.
- **Contract:** property 10 says that the speed is the mean of the last 50 ms of moves, and that of the last two only when they are further apart. B12's flicks have moves of one speed, for which both give the same result. The plan has no witness for this change.
- **Why it matters:** the change isn't equivalent. In Chromium, with exact times ([probe](probes/recheck-2/uneven.browser.test.ts.txt)):

| Gesture on a collapsed modal sheet | The code | The last two moves alone |
| --- | --- | --- |
| 1px/ms, the last move 2px in 8 ms | expands, or closes downward | stays collapsed |
| 0.2px/ms, the last move 6px in 8 ms | stays collapsed | expands, or **closes downward** |

- **Required property:** a row fails when moves of the last 50 ms before the last two don't count.
- **It is older than this repair.** I didn't make this change in the last recheck. The repair makes it easier to meet, because the condition on two moves is now in the same line. As the code is right, I don't think that it has to hold the unit. That is the architect's to say.

## Mutations

Each was made alone in `useHeights.ts` and restored, **in the three engines, with the same rows failing in each** ([output](checks/recheck-2-mutations.txt), [changes](probes/recheck-2/mutations.mjs.txt)).

| Change | Rows that fail |
| --- | --: |
| a mean of the last 50 ms alone, as at `02ee2a5e5` | 2, the new row's cases of 40px |
| at least the last three moves | 2 |
| a mean that keeps the moves before the last 50 ms | 4 |
| one move with no check | 2 |
| the speed at 0 | 12 |
| **the last two moves alone** | **0**, `reviewer-9` |

None is read from the implementer's record alone. Its one witness, the first, agrees. For the tile, the `verify` run on `9056d0db2` is the witness: CP6 failed there in the three engines.

## The baselines

**No image needs a new inspection.** The six files on the branch are byte for byte those of `fe934d822`, which the `baselines` pass approved for the [feature proof](feature-proof-claude.md), with the scope that it gives there. No style or template that they draw changed since they were recorded at `96fcd0919`.

## Records

The status sentence of `RD-197`'s second amendment of 2026-12-25 names #1097. The report's section agrees with what I read.

## Open

- `verify` on `9a548d474` is the last gate: Firefox, V1 to V6, and the rest of Chromium.
- `reviewer-9` goes to the architect.
- Q5 is the owner's.
