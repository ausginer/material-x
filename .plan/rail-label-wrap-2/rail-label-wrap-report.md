# The rail lays its items out at the width that its transition ends at (#610 r0) — implementation report

**Written by the implementer on 2026-12-07,** on the coordinator's task for #610 r0 (tier A), with decisions at `e2d372ee9`. The branch is `material-x/rail-label-wrap-2`, from `origin/main` at `e2d372ee9`. `material-x/rail-label-wrap-1` was #590's branch, merged, and is still a local ref, so this unit takes the next number. **Governing records:** #610 r0, which names [`repo:RD-105`](../decisions/RD-105.md) properties 5 and 6. The owner made this repair a condition of #570's Q2 (a).

## Outcome

- **`src/navigation/navigation-rail.ts`.** When `expanded` changes, the rail reads its own running transition of `width` through `getAnimations()`, which computes the rail's style first and so starts the transition in the same task. The rail gives its default slot, the items' flex column, the inline size `min(<end>, var(--_container-width-maximum))`, where `<end>` is the transition's last keyframe. Each item stretches to that size on every frame, and the rail's `overflow-x: hidden`, which `RD-105` property 5 already had, clips what passes its current width. On the rail's own `transitionend` or `transitioncancel`, the rail reads its transitions again: the slot takes the end of a transition that replaced the one that ended, or loses its inline size and follows the rail's width.
- **Collapse.** The end is the collapsed width, so each vertical item centres its icon in the collapsed column on every frame (`RD-105` property 6).
- **A page's inline size.** The end is the page's value, and the maximum clamps it as it clamps the rail.
- **The JSDoc and `navigation-rail.mdx`** say that the items change their layout at once, at the width that the transition ends at, and that the rail clips them until it reaches that width.
- **No CSS changes, so no visual reference changes.** The visual rows draw rails with no transition running, and then the slot has no inline size. The pull request doesn't take `record-baselines`.

**Limits.**

- **A percentage end width.** All three engines name the transition and its keyframes by the physical `width`, and give a page's percentage as a percentage (`20%`), which the slot would resolve against the rail's current width. With an end width that isn't in `px`, the items follow the width as they do on `main`.
- **A change of the page's inline size while `expanded` stays the same.** Nothing lays the items out at its end, so they follow the width. #610 names the expansion and the collapse. A listener on `transitionrun` would reach that transition one frame late, and no row could pin its first frame, so the unit doesn't add one.
- **A classic scrollbar.** The slot takes the rail's end border-box width. If a rail whose content overflows on the block axis shows a classic scrollbar, which takes inline space, the items are wider than at the end by the scrollbar's width until the transition ends. Measuring the scrollbar would need a layout read on each change. The test engines show overlay scrollbars (`offsetWidth − clientWidth` was 0 in each).
- **Upgrade.** An `expanded` rail's upgrade runs the handler, and `getAnimations()` computes the rail's style once.

## Rows

In `packages/material-x/tests/navigation/navigation-rail.browser.test.ts`, _mx-navigation-rail width transition_. The labels are _Home_, _Saved articles_, _Inbox_ and _More_. Each frame row starts the transition with motion on and pauses it. It seeks the transition to a tenth, a half and nine tenths of its duration, and at each point reads each item's anchor inline size, its icon's inline offset from the rail's inline start, and its label's block size. It then finishes the transition and expects the three readings to equal the reading at the end.

- _should lay out each item as it ends on every frame of an expansion to its own width_;
- _… of an expansion to a page's width_: a page rule `mx-navigation-rail[expanded] { inline-size: 300px }`;
- _… of an expansion to the maximum from a wider page width_: the same rule with `480px`;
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
