# The repair of #1097's feature proof: recheck

By the reviewer, on the coordinator's task, 2026-12-25.

- **Read at** `9056d0db2`, whose last commit that changed more than records is `02ee2a5e5`. **Diff reviewed:** `bf2c0ec22..9056d0db2`.
- **Contract:** `repo:RD-197` and `repo:RD-151` as amended on 2026-12-25, the [ruling](feature-proof-ruling-claude.md) and the [plan](../../bottom-sheets-1/bottom-sheets-plan.md)'s B8, B12 and witnesses.
- **Verdict: the six findings are repaired, and the unit isn't accepted yet.** `reviewer-7` is new and holds it: the merge with `main` cuts the unit's tile on the site's _Components_ page, and `verify` fails on it. `reviewer-8` is new too, rare, and a question for the architect.

| Finding | Tier | Now |
| --- | --- | --- |
| `reviewer-1`: a dismissed file picker makes the host fire `cancel` | A | Repaired, in the sheet and in `mx-dialog` |
| `reviewer-2`: a short flick reads as slow | A | Repaired |
| `reviewer-3`: the release of a hidden sheet closes it | A | Repaired |
| `reviewer-4`: no row holds an interrupted drag | B | Repaired |
| `reviewer-5`: a sheet thrown back up closes | A | Repaired |
| `reviewer-6`: three amendments without their status | C | Repaired |
| `reviewer-7`: the site's tile is cut at its bottom | A | New, for the implementer |
| `reviewer-8`: a fast drag has no speed when its last two moves are more than 50 ms apart | A, rare | New, on the decision, for the architect |

## Scope

**Covered:** the two hooks, their rows, both documentation pages, the status sentences, the size, and `verify` on this head.

**Not covered:** what the [feature proof](feature-proof-claude.md) lists as not covered, Q5, and the cause of `drag:DRD-47`'s failures in WebKit, which another session reads. That row passed in this `verify` run.

## The runs

**CI:** `verify` [51817376215](https://github.com/ausginer/material-x/actions/runs/51817376215), on the reviewed head merged with `main` at `3b120e9da`. It fails.

- **`chromium`, `firefox` and `webkit`** each fail CP6 at its four widths, which is `reviewer-7`. `chromium` also fails V1 to V6, which #1098 supplies. Nothing else fails in the three jobs, so every row of the sheet, the dialog, the search view and the layer passes in Firefox and WebKit.
- **`static`, `docs`, `windows` and `measurements`** pass.

**Local, one engine at a time:**

| What | Engine | Result |
| --- | --- | --- |
| the sheet's, the dialog's, the search view's and the layer's files, unmutated | Chromium | 632 pass, 1 skipped, 2 timed out at a load average of 49. Their two files then passed alone, 117 rows |
| the size |  | `bottom-sheet/bottom-sheet` 6327 B, of 6400; `complete` 58886 B; `dialog/dialog` 3818 B |

## The six repairs

The readings are in [`checks/recheck-probes.txt`](checks/recheck-probes.txt), from the feature proof's own probes and two new ones ([repairs](probes/recheck/repairs.browser.test.ts.txt), [interruption](probes/recheck/interruption.browser.test.ts.txt)). They are the same in the three engines unless an engine is named.

- **`reviewer-1`:** a `cancel` or a `close` that bubbles from a slotted input reaches the page once, with the input as its `target`, and closes nothing. In Chromium, a real canceled file chooser does the same in both elements, and the next Escape fires the host's one `cancel` and closes.
- **`reviewer-2`:** each of the 50 constant flicks of the first proof, 0.6 to 1.5px/ms in 2 to 8 moves, now counts as fast.
- **`reviewer-5`:** the throw back expands a modal sheet and a standard one from 300px below the collapsed height, and keeps an expanded one expanded from 700px below its height. It fires no `cancel`, also when the page would prevent it. A slow release upward from there still requests the close, as property 10 says.
- **`reviewer-3`:** a release or an interruption changes and fires nothing with `hidden` on the host, and with `display: none` or `content-visibility: hidden` on an ancestor. `visibility: hidden` on the host leaves the sheet drawn, as the report says, so a release settles it.
- **`reviewer-4`:** the new rows fail for both of the plan's changes.
- **`reviewer-6`:** the three sentences name #1097, and so do those of the two amendments of 2026-12-25.

The two pages say what the ruling asks, and #1097's description has `mx-dialog`'s change.

## `reviewer-7`: the merge with `main` cuts the _Bottom sheets_ tile

**Tier A.** It holds the unit, because `verify` can't pass with it.

- **Observed:** on `/components/`, the card in the tile's preview ends 4px below the preview's area, which clips it. The card's bottom edge and its rounded corners aren't drawn. The card is 132px tall in an area of 136px, and its top is at 8px. The Dialogs tile's card, 112px tall, fits.
- **Contract:** the site's row CP6, _should draw each tile in its column and each preview whole_. It fails at 360, 599, 840 and 1280px in the three engines, with `Bottom sheets: mx-card is outside`.
- **Cause:** #1093, on `main` since the first proof, gives a card in a tile its own padding again, and shortens the Dialogs tile's text. The unit's tile was made for the smaller padding. Neither branch fails alone.
- **Evidence:** the `verify` run above, and the merge built here and read in Chromium ([probe](probes/recheck/tile.ts.txt), [output](checks/recheck-probes.txt)).
- **Required property:** on the branch with `main` merged, CP6 passes and the tile's preview is drawn whole.

## `reviewer-8`: a fast drag has no speed when its last two moves are more than 50 ms apart

**Tier A, and rare. On the decision, for the architect.** The code follows the amended text.

- **Observed:** with exact event times, four moves of 40px each settle as follows, in the three engines. I ran the code of `bf2c0ec22` in Chromium only.

| Time between moves | Speed     | `bf2c0ec22` | `9056d0db2` |
| ------------------ | --------- | ----------- | ----------- |
| 50 ms              | 0.8px/ms  | fast        | fast        |
| 51 ms              | 0.78px/ms | fast        | **slow**    |
| 60 ms              | 0.67px/ms | fast        | **slow**    |

- **Why:** only the last move is then within the last 50 ms, and one move has no speed.
- **Who meets it:** a user whose browser takes more than 50 ms for a frame at the end of the gesture. A touch gesture that Chromium makes itself, down at 1px/ms on a page whose every frame takes 70 ms, left the modal sheet open in 2 of 3 runs. With frames of 55 ms or less, all 12 such gestures closed it.
- **Contract:** property 10 says that _"a drag of one move has no speed"_, and gives the reason of a press that slips. It doesn't say that a longer drag can have none. The ruling's table has moves 16 ms apart only.
- **What the architect settles:** whether such a release is fast. If it isn't, property 10 names the case as given up. I know no page where it happens, and the result is the nearer height, so I don't think that it has to hold the unit.

## Mutations

Each was made alone, and **the three engines catch each one, in the same rows** ([output](checks/recheck-mutations.txt), [changes](probes/recheck/mutations.ts.txt)). The unmutated control passes in each.

| Change | Rows that fail |
| --- | --: |
| a mean that starts at 0 | 5 |
| a mean that keeps the moves before the last 50 ms | 4 |
| the place of a release read before its direction | 2 |
| an interrupted drag settles nothing | 1 |
| an interrupted drag requests the close | 1 |
| a hidden sheet settled by its place | 2 |
| the same, at an interruption alone | 1 |
| one move with no check | 2 |
| a speed that outlasts a rest | 1 |
| the speed at 0 | 10 |
| the host's `cancel` for any `cancel` | 2, the sheet's and `mx-dialog`'s |
| the host's `close` for any `close` | 2, the sheet's and `mx-dialog`'s |

None is read from the implementer's record alone. Its counts agree with these.

## The baselines

**No image needs a new inspection.** #1098 is still at `fe934d822`, the six images that the pass approved, and the repair changes no style and no template.

## Notes without a finding

- **`mx-search-view` doesn't use the shared hook,** although the task said so. Only the sheet and `mx-dialog` do. The view has a `close` listener of its own, which still fires the host's `close` for one that bubbles from a slotted element. It does so on `main`, I know no native element that fires such a `close`, and this unit doesn't change it.
- **An interruption in my first probe seemed to toggle the sheet.** It was the click of the probe's own release after a synthetic `pointercancel`. Read before that release, the sheet has changed nothing.

## Open

- `reviewer-7` returns to the implementer.
- `reviewer-8` goes to the architect.
- `verify` passes only after `reviewer-7`'s repair and #1098's merge. Its run on that head is the last gate.
- Q5 is the owner's.
