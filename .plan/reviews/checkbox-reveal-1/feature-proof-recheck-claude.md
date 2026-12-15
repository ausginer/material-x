# #750, #741 r2: recheck of the no-change rows added after the feature proof

**Files read at `c28005c56`**, the head of `material-x/checkbox-reveal-1` and of #750, in slot d. Written by the reviewer on 2026-12-15, on the coordinator's task.

**Subject:** `0532d3a69..c28005c56`, the remedy of `reviewer-1` in the [feature proof](feature-proof-claude.md), against property 5 of #741 r2, read with `node .scripts/finding.ts 741 r2`.

**Verdict: accepted at `c28005c56`.** `verify` passes on the head.

- **`reviewer-1` is remedied.** The two new rows witness property 5's third row as r2 states it, for both states. They fail in Chromium, Firefox and WebKit when `check-reveal` and `indeterminate-reveal` stay set after the reveal.
- **Nothing else changed.** The commit changes one test file and the implementer's records. No source changes after `e776904e0`.
- **`recheck-1`, tier B, for the architect:** no row reads a box that is hidden during its reveal. The behavior is correct in the three engines and r2's witness doesn't ask for such a row, so it doesn't block.

## Scope

- **Read:** the commit's whole diff, #741 r2 with its second amendment, `checkbox.ts`, the reveals in `main.styles.css`, and the helpers that the rows use.
- **Ran,** in slot d at `c28005c56`, one engine at a time: `checkbox.browser.test.ts` unmutated and under four mutations in the three engines ([transcript](checks/recheck-mutations.txt)), and the feature proof's probe P2 at the head and under M7 in the three engines ([readings](checks/recheck-probes.txt)).
- **From CI:** `verify` run [49321977245](https://github.com/ausginer/material-x/actions/runs/49321977245) on `c28005c56` ([readings](checks/recheck-ci-verify.txt)). `checkbox.browser.test.ts` passed with 35 rows in the `chromium`, `firefox` and `webkit` jobs, the six of _"the mark at rest when a hidden box returns"_ among them. The checkbox's spec rows, the reduced-motion sweep and the site's fixture rows passed in each job, and the checkbox's visual rows in `chromium`.
- **Not repeated:** the feature proof's M2, M3 and M4 and its run of M1 on the fixture's rows. The commit changes neither their code nor their rows.

## The rows against property 5

| Property 5's third row in r2 | The rows at `c28005c56` |
| --- | --- |
| _"For both states"_ | One row for `checked` and one for `indeterminate` |
| _"gives a drawn box its mark by a change"_ | `drawnCheckbox()` connects a box with no mark and waits two frames. The row then sets the attribute |
| _"lets the reveal end"_ | The row waits for the mark's `animationend`, so a box that plays no reveal can't pass |
| _"hides and shows the box with no change"_ | `animationsOnReturn` sets `display: none` on the box, waits three frames, and removes it. Its change is empty |
| _"reads the same"_ | `animationsAfter`, as the change rows do: no animation in the root at the return and on each frame until the reveal's duration has passed |
| _"fails when the box's reveal states … stay set after the reveal has ended"_ | M5 and M6 fail both rows in the three engines. Each names the reveal that played again |

The rows replace r1's row of a box that is checked when it connects. That row failed only under M1 in the feature proof, and the new rows fail there too.

## Mutations

The number of the 35 rows that fail. All are repeated in the three engines, and none is read from the implementer's record alone.

| Mutation | Chromium | Firefox | WebKit | Rows that fail |
| --- | --- | --- | --- | --- |
| none | 0 | 0 | 0 | — |
| M1, the finding's witness: `main.styles.css` as at `2488572dd` | 16 | 16 | 16 | Those of properties 1, 2 and 5. Property 3's three pass |
| M5: no `animationend` or `animationcancel` listener | 2 | 2 | 2 | The two new rows |
| M6: no `animationend` listener | 2 | 2 | 2 | The two new rows |
| M7: no `animationcancel` listener | **0** | **0** | **0** | None, which is `recheck-1` |

M1 and M5 agree with the implementer's Chromium record.

## Findings

### No row reads a box that is hidden during its reveal: `recheck-1`, tier B

- **Current behavior.** A reveal's state leaves at `animationend` when the reveal completes, and at `animationcancel` when the box gets `display: none` during it. The new rows guard the first. Without the `animationcancel` listener alone (M7), the 35 rows pass in the three engines.
- **M7 isn't equivalent.** P2 hides a box two frames into its reveal and shows it again with no change. At the head, the return runs no animation in the three engines. Under M7 it plays the reveal again, for both states, in the three engines.
- **Why it is a problem.** Property 5's second sentence, _"A box whose box returns with no change of its mark runs no animation on its mark either"_, covers this box too, and no row guards the mechanism that gives it. The implementer did what was asked: r2's third row, and the required property of `reviewer-1`, name only a reveal that has ended. The feature proof described both cases and asked for a row of one.
- **Evidence.** M7 in [`recheck-mutations.txt`](checks/recheck-mutations.txt), and [`recheck-probes.txt`](checks/recheck-probes.txt).
- **Required property.** If the contract is to guard the whole sentence, a row hides a drawn box during the reveal of a change, shows it with no change, and reads no animation. It fails under M7. Whether #741 owes that row is the architect's call.

## Baselines

**No proposal exists at `c28005c56`, and none is owed.** The commit changes no source and no visual row, and #750 has no `record-baselines` label. The `baselines` pass wasn't launched.

## Next

The architect's closure acceptance of #741, with `recheck-1` to decide. As far as this review goes, #750 can be armed for merging.
