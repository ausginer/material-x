# Recheck of the feature proof of #1200 (#1177, #1176)

By the reviewer, on the coordinator's task, 2026-12-28.

**Verdict: accepted in the three engines, for #1177 r3 and #1176 r1 properties 1 and 2.** reviewer-1 and reviewer-2 are repaired. One new finding, reviewer-4, is on the contract's text and doesn't hold the unit.

| Finding | State |
| --- | --- |
| reviewer-1, a `zoom` in Firefox | **Repaired** |
| reviewer-2, no row on `--md-fab-container-width` | **Repaired** |
| reviewer-3, three rows of the FAB menu | **Open, with #1157** (#1176 properties 3 and 4). Not read here |
| reviewer-4, a closed FAB whose square changes | **New.** For the architect |

- **Read at** `f689b3927`, the changes since `adb9b6877`. The source is that of `a2dfb553d`.
- **Contract:** #1177 r3, #1176 r1, `repo:RD-265`, and the [answers](../../fab-motion-1/feature-proof-answers.md).
- **The first proof:** [feature-proof-claude.md](feature-proof-claude.md).

## Findings

### reviewer-1: repaired

**Under a `zoom` of 0.75, 1.5 and 2, on an ancestor and on the FAB, every FAB has its size and its padding multiplied once.** I read real frames, with nothing paused, of both elements in the three sizes: at rest, opening, closing, reversed halfway, and getting or losing `extended`.

- **At rest and one way:** each frame agrees with the FAB at `zoom: 1` to 0.1px, in the three engines. The padding of a `large` FAB moves there as it does without a `zoom`.
- **Reversed halfway:** to 0.05px in Chromium and WebKit. In Firefox the first frames after the reversal differ by up to 1px. That is a difference in time and isn't the unit's: the sources from before #1177 have it too, up to 0.62px, and at a slow speed it is 0.09px.
- **With the pointer arriving,** at `zoom` 1 and 1.5: the padding has no step, in WebKit either.

### reviewer-2: repaired

**The 24 new rows fail when the property isn't read, and the 12 with `50%` when a registered `<length>` is in the way,** in each engine. With `120px`, `50%`, `6em` and `calc(20% + 20px)`, a FAB is as at `7729387a6`: closed, open and in motion.

### reviewer-4: a closed extended FAB takes a changed square at once, and the contract says so of an open one

**Tier A by its consequence, small,** and a finding on the contract. `repo:RD-265` property 2 allows it: when an end itself changes, the length has the new value at once.

- **Contract:** #1177 property 1 allows the new value at once _"when the `size` of an open FAB changes"_. The report and the pull request's description say the same. None of them names a closed FAB, or an end that changes by another property.
- **Observed,** the same in the three engines, for a `large` closed FAB unless the row says otherwise:

  | What changes | Before #1177 | Now |
  | --- | --- | --- |
  | `--md-fab-icon-size` 36 to 60px | 96px wide all the way | **72px at once, then back to 96** |
  | `--md-fab-container-width` 96 to 160px | 96 to 160 by the spring | 160 at once |
  | `size`, `regular` to `large` | 56 to 96 by the spring | 84 at once, then to 96 |

- **Why it matters:** the first row is a step of 24px outside both ends. The padding is at its end at once, and the icon's column still moves by the spring. A page has to change the icon's size while the FAB is drawn, which is rare.
- **No row reads it,** and the end is right in each case.
- **Evidence:** [`recheck.txt`](checks/recheck.txt), the part on an end that changes.
- **Required property:** the contract says what a closed FAB does when its square changes.

## Without a `zoom`

**The unfolding is as it was proved at `7729387a6`.** I compared 302 motions in each engine, each 10 ms, with the sources of that commit. They have both elements, each size, the elevation moving with them, widths of their own, narrow, flex, grid and right-to-left boxes, a toolbar, a rail, other easings and reduced motion.

- **The same to 0.05px,** apart from the two groups below and, in Firefox alone, 10 held reversals. Those are the effect of a pause that the first proof describes.
- **The `size` of an open FAB changes:** its padding has the new value at once, as #1177 allows. The icon's column and the gap go on by the spring, and the end is right. The same holds when the `size` changes halfway through an opening or a closing.
- **`--md-fab-container-width: auto`,** and `0`, `fit-content` and `max-content`, which are no length either: an open FAB now has no inline padding, so a `large` one is 154.6px wide and not 210.6. **I don't report it as a defect.** Such a value never drew a whole FAB: before #1177 the same FAB is 210.6px wide and 36px high, because the value also takes its block padding away. Now it is 96px high.
  - **A correction of the first proof:** it says that `auto` draws the widths of the merge base. That was right for the widths, and it didn't say that the height differs.

**The FAB menu's way of moving a FAB,** by a `--md-fab-container-width` that moves, has the readings that the report has for `4818a2107`. #1157's own code wasn't run.

## Scope

**The affected files, unmutated, have no failure.** They are those of the first proof and the new `fab-container-size.browser.test.ts`, run one engine at a time.

| Engine   | Pass | Skipped |
| -------- | ---: | ------: |
| Chromium | 1586 |       0 |
| Firefox  | 1380 |     206 |
| WebKit   | 1192 |     394 |

**`verify`** [52238887421](https://github.com/ausginer/material-x/actions/runs/52238887421) passes on `f689b3927`, in Chromium only.

**Mutations repeated in the three engines** ([output](checks/recheck-mutations.txt)), each on the 104 rows of `fab-extended-*` and `fab-container-size`:

- the two registered lengths of `7729387a6`: the 38 rows under a `zoom` fail in Firefox alone, as #1177 property 4 says;
- the number isn't registered; the padding has the transition and the number none; a FAB without `extended` has the number 1;
- the FAB's square is registered as a `<length>`;
- two of my own: `--md-fab-container-width` isn't read; the open end is the square too.

Each fails a row in each engine. With `src/fab/` of `ab464709a`, the rows of properties 3, 4 and 5 pass, as their witnesses ask.

**Read from the implementer's record alone:** the mutation with registered lengths on an extended FAB only (`708790623`). The mutations of #1186 and #1176 weren't repeated, because the first proof has them and their rules didn't change.

**Baselines:** the unit has no proposal, and `verify` passes with the present images. Nothing was inspected.

**Not covered:** Safari itself, the browser's own page zoom, and #1157 with this head.
