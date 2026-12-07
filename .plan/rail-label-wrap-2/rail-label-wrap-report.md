# The rail lays its items out at the width that its transition ends at (#610 r1) — implementation report

**Written by the implementer on 2026-12-07,** on the coordinator's task for #610 r0 (tier A), with decisions at `e2d372ee9`. The branch is `material-x/rail-label-wrap-2`, from `origin/main` at `e2d372ee9`. `material-x/rail-label-wrap-1` was #590's branch, merged, and is still a local ref, so this unit takes the next number. **Governing records:** #610 r0, which names [`repo:RD-105`](../decisions/RD-105.md) properties 5 and 6. The owner made this repair a condition of #570's Q2 (a).

## Outcome

- **`src/navigation/navigation-rail.ts`.** When `expanded` changes, the rail reads its own running transition of `width` through `getAnimations()`, which computes the rail's style first and so starts the transition in the same task. _r1:_ it pauses the transition, seeks it to its end, reads its own used `width`, and seeks and plays it back, all in the same task. At its end the transition no longer applies, so the used width is the one that it ends at, in pixels whatever unit the page gives, and within the maximum. The rail gives its default slot, the items' flex column, that width less its own scrollbar's (`offsetWidth − clientWidth`). _At r0, the end was the transition's last keyframe, taken only when it was in `px`._" Each item stretches to that size on every frame, and the rail's `overflow-x: hidden`, which `RD-105` property 5 already had, clips what passes its current width. On the rail's own `transitionend` or `transitioncancel`, the rail reads its transitions again: the slot takes the end of a transition that replaced the one that ended, or loses its inline size and follows the rail's width.
- **Collapse.** The end is the collapsed width, so each vertical item centres its icon in the collapsed column on every frame (`RD-105` property 6).
- **A page's inline size, in any unit.** The end is the page's value as the rail uses it: a percentage or a `calc()` that holds one resolves against the rail's containing block, and the maximum clamps it as it clamps the rail.
- **The JSDoc and `navigation-rail.mdx`** say that the items change their layout at once, at the width that the transition ends at, in whatever unit the page sets it, and that the rail clips them until it reaches that width.
- **No CSS changes, so no visual reference changes.** The visual rows draw rails with no transition running, and then the slot has no inline size. The pull request doesn't take `record-baselines`.

**Limits.**

- _r0's limit for a percentage end width is removed by r1:_ the rail reads its used width at the end, not the keyframe.
- **A change of the page's inline size while `expanded` stays the same.** Nothing lays the items out at its end, so they follow the width. #610 names the expansion and the collapse. A listener on `transitionrun` would reach that transition one frame late, and no row could pin its first frame, so the unit doesn't add one.
- _r0's limit for a classic scrollbar is removed by r1:_ the rail subtracts its scrollbar's inline size at the end. The test engines draw overlay scrollbars; Chromium reserves a scrollbar's space for a page's `::-webkit-scrollbar` with `scrollbar-gutter: stable`, so the row for it runs in Chromium only. WebKit and Firefox reserve none there, and weren't read with a classic scrollbar.
- **The read's cost.** Each change of `expanded` computes the rail's style and layout once more, at the transition's end, in the same task.
- **The pause.** WebKit starts a second transition when a running one is sought to its end, and the first then stops drawing: the rail's earlier rows at a tenth failed there. A paused one doesn't. The `play()` that follows makes the transition pending again, so it resumes on the next frame from the same time.
- **Upgrade.** An `expanded` rail's upgrade runs the handler, and `getAnimations()` computes the rail's style once.

## Rows

In `packages/material-x/tests/navigation/navigation-rail.browser.test.ts`, _mx-navigation-rail width transition_. The labels are _Home_, _Saved articles_, _Inbox_ and _More_. Each frame row starts the transition with motion on and pauses it. It seeks the transition to a tenth, a half and nine tenths of its duration, and at each point reads each item's anchor inline size, its icon's inline offset from the rail's inline start, and its label's block size. It then finishes the transition and expects the three readings to equal the reading at the end.

- _should lay out each item as it ends on every frame of an expansion to its own width_;
- _… of an expansion to a page's width_: a page rule `mx-navigation-rail[expanded] { inline-size: 300px }`;
- _… of an expansion to the maximum from a wider page width_: the same rule with `480px`;
- _r1:_ _… of an expansion to a page's percentage width_: `25%`, and _… to a page's calc() with a percentage width_: `calc(20% + 60px)`. The frame rows of an expansion now place the rail in a 1200px container, against which a percentage resolves, so both end at 300px;
- _r1:_ _… of an expansion with a classic scrollbar_, in Chromium only: a page rule gives the rail `scrollbar-gutter: stable` and a 16px `::-webkit-scrollbar`, at a block size that overflows, and the row also reads the 16px;
- _should lay out each item as it ends on every frame of a collapse_;
- _should lay out its items at a page's width set once an expansion has ended_: the rail's item takes 300px after a page rule changes the expanded rail's width.

## Verification

- **On `main`'s source,** with this unit's rows, the 3 frame rows that #610's witness asks for fail in Chromium, Firefox and WebKit ([transcript](checks/main-rows.txt)). The rows that the unit added later, for the maximum and for the end, ran only under the mutations.
- **With the repair:** material-x's `tests/navigation` passes in Chromium, 277 tests, and in Firefox and WebKit, 275 tests and 2 skipped ([transcript](checks/engines.txt)). The whole of material-x's tests in Chromium, `aube exec just test`: 123 files, 6974 passed and 13 skipped.
- **Mutations,** in Chromium, with [`probes/mutations.sh`](probes/mutations.sh), which restores the source from the index after each ([transcript](checks/mutations.txt)):

  | Mutation | Rows that fail |
  | --- | --- |
  | m1: nothing lays the items out when `expanded` changes | the 4 frame rows |
  | m2: the slot takes the end without the maximum | the expansion from a wider page width |
  | m3: no `transitionend` or `transitioncancel` listener | the page's width set once an expansion has ended |

  None survived.

- **Visual rows** compare only on GitHub's runner. A local run fails on unchanged rows of the bar too, so the unit reads them from CI.
- **Format, lint and typecheck:** `fmt`, `lint-fix`, `fmt` and `lint` on the two changed `.ts` files, with no error left, and `aube exec just typecheck` in `packages/material-x`. `fmt` on `navigation-rail.mdx`. No linter is configured for Markdown.

## Size

Brotli bytes from `just size-reading`, on this unit's tree and on the same tree with `navigation-rail.ts` from `e2d372ee9` ([table](checks/size-rows.tsv)). The rows have no limits yet (`repo:RD-24`).

| Row                          | Before | After | Delta |
| ---------------------------- | -----: | ----: | ----: |
| `navigation/navigation-rail` |   2223 |  2400 |  +177 |
| material-x's `complete`      |  44492 | 44492 |     0 |

- **The other 52 rows don't change.** No other entry imports `navigation-rail.ts`, so they are the control.
- **`complete` is 434 bytes larger minified (273 941 to 274 375) and the same after Brotli.** The new code is in the bundle. Bundled again with Rolldown, both builds compress to 44 492 bytes, with the default window and a 24-bit window alike. The same bundle with 200 random hexadecimal characters appended compresses to 44 657, so the compressor counts new content. Brotli is the figure that governs.

## Pending

- `verify` on the pull request's head, including the visual rows.
- The feature proof of #610.

## r1 (#610 r1, the feature proof's `reviewer-1`)

**#610 r1 covers a page's inline size in any unit,** percentages and `calc()` included, as the architect ruled on the feature proof's `reviewer-1`. Written by the implementer on 2026-12-07, on `material-x/rail-label-wrap-2` after merging `origin/main`.

- **The mechanism** is the _Outcome_'s r1: the rail's own box, read with its own transition at its end. `RD-125` property 1 holds as before: the rail reads and seeks only its host's own animation, reads its host's own style and box, and writes only its own slot.
- **The witness.** On `main`'s source, the six frame rows fail in Chromium, Firefox and WebKit. On r0's source, the percentage and `calc()` rows fail in the three engines, and the scrollbar row in Chromium.
- **Mutations** ([script](probes/mutations.sh), [transcript](checks/mutations-r1.txt)), in each engine:

  | Mutation | Chromium | Firefox | WebKit |
  | --- | --- | --- | --- |
  | m1: nothing lays the items out | the 7 frame rows | the 6 frame rows | the 6 frame rows |
  | r0: #610 r0's repair at `22999f5d7` | percentage, `calc()`, scrollbar | percentage, `calc()` | percentage, `calc()` |
  | m3: no `transitionend` or `transitioncancel` listener | the page's width set once an expansion has ended | the same | the same |
  | m4: no pause before the seek | none | none | the two rows at a tenth |
  | m5: no scrollbar subtracted | the scrollbar row | — (the row doesn't run) | — (the row doesn't run) |

  r0's m2, the end without the maximum, has no counterpart: the used width is already within the maximum, and the maximum's row passes.

- **The reviewer's probe** at the head ([reading](checks/reviewer-probe-r1.txt)), in each engine: P1 (`25%` of 1200px) and P1b (`calc(20% + 60px)`) have every frame equal to the end. P3, P4 and P5 clear the slot's size as before. P2, a width transition with `expanded` unchanged, still follows the width, and is outside #610.
- **Engines** ([transcript](checks/engines-r1.txt)): material-x's `tests/navigation` passes in Firefox and WebKit, 277 passed and 3 skipped each. Material-x's browser and spec projects pass in Chromium, 6425 passed and 13 skipped.
- **Size,** Brotli bytes from `just size-reading`, on this tree and on it with `navigation-rail.ts` from `e2d372ee9` ([table](checks/size-rows.tsv)), which replaces r0's table: `navigation/navigation-rail` 2223 → 2438 (+215), `complete` 44449 → 44669 (+220). The other 52 rows don't change. The bases differ from r0's because the tree now has `main`'s later commits.
- **No CSS changes,** so no visual reference changes.
