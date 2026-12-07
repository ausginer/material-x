# The rail lays its items out at the width that its transition ends at (#615, #610 r0): feature proof

**Files were read at:** `22999f5d7`, the head of `material-x/rail-label-wrap-2`, detached in slot `e`, clean. **Diff reviewed:** `e2d372ee9..22999f5d7`, one commit:

- the repair in `src/navigation/navigation-rail.ts`;
- the JSDoc and `navigation-rail.mdx`;
- five rows in `tests/navigation/navigation-rail.browser.test.ts`;
- the implementer's [report](../../rail-label-wrap-2/rail-label-wrap-report.md) and its [`checks/`](../../rail-label-wrap-2/checks/).

**Governing records:** #610 r0, tier A, read with `.scripts/finding.ts`, with decisions at `e2d372ee9`, as the coordinator pinned them. It names [`repo:RD-105`](../../decisions/RD-105.md) properties 5 and 6. The coordinator asked for the repair to be judged against [`repo:RD-125`](../../decisions/RD-125.md) too.

**Lens:** feature proof under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). The unit changes `navigation-rail.ts`, so the affected files are material-x's `tests/navigation`. Nothing is repaired, and no record is amended. The evidence is in [`checks/`](checks/) and [`probes/`](probes/).

**Verdict: not accepted at `22999f5d7`.**

- **Property 1 holds for an end width in pixels,** in Chromium, Firefox and WebKit. That covers the rail's own width, a page's width in `px` or in any unit that computes to `px`, and the maximum. The four frame rows fail without the repair in each engine.
- **`reviewer-1`, tier A: property 1 doesn't hold when the page's inline size is a percentage, or a `calc()` with one.** The items follow the rail's width as they do on `main`, and on the first frames a label has up to four times its final block size, in each engine. The report names this as a limit, but #610 property 1 has no such exception, and no decision makes one. This returns to the implementer, unless the architect narrows property 1.
- **`RD-125` holds,** and so do `RD-105` properties 5 and 6 for what the rows cover.
- **`verify` run 47831106483 passes on the head**, in full mode ([CI](#ci)).

No baselines proposal exists for the unit, and none is owed. The unit changes no CSS, and CI's visual rows of the rail and the bar pass unchanged in Chromium.

## Scope

**Covered.**

- The diff, against #610 r0 property 1 and its witness, and `RD-105` properties 5 and 6.
- The rail's new code against `RD-125` property 1 and `CONTRIBUTING.md`'s _Component encapsulation_ and _Parent and child components_.
- **Unmutated, in Chromium:** material-x's `tests/navigation`, `Test Files 8 passed (8)`, `Tests 277 passed (277)`.
- **m1, m3 and the reviewer's probe,** in Chromium, Firefox and WebKit, one engine at a time, with nothing else running ([`probes/run.sh`](probes/run.sh), [probe](probes/reviewer-rail-probe.browser.test.ts), [transcript](checks/runs.txt)). The probe file was in `packages/material-x/tests/navigation/` only while it ran.
- **The report's size reading:** `just size-reading` at the head. All 54 rows equal the report's _after_ column: `navigation/navigation-rail` 2400, `complete` 44492 ([reading](checks/size.txt)).
- `verify` on the head ([CI](#ci)).

**Not covered.**

- Safari. It needs macOS.
- A classic scrollbar, the report's third limit. The test engines show overlay scrollbars, and this review didn't force classic ones.
- A vertical writing mode, in which the rail's inline size is its physical `height`. The repair looks for a transition of `width`. With none found, the items follow the width as on `main`.
- The report's _before_ column of the size reading.

## The required property

**Property 1: on every frame of the rail's width transition, in either direction, each item has the inline size, the icon's inline position and the label's lines that it has when the transition ends, and the rail clips whatever passes its current inline end.**

**Holds for an end width in pixels.**

- **The mechanism.** On a change of `expanded`, the rail reads its own `width` transition with `this.getAnimations()`. It gives its default slot `min(<last keyframe>, var(--_container-width-maximum))`, and the host's existing `overflow-x` clips the rest. On its own `transitionend` or `transitioncancel` it reads again, and with no transition running it clears the slot's size.
- **The witness.** The rows expand to the rail's own width, to a page's `300px` and to the maximum from a page's `480px`, and collapse. Each seeks the paused transition to a tenth, a half and nine tenths, and reads each item's anchor width, icon offset and label block size against the end. They pass with the repair in each engine, locally and in CI. Without it (m1), the four fail in each engine. #610's witness asks for one row per direction and an expansion to a page's width between the minimum and the maximum, and the rows have them.
- **The reviewer's probe, at the head, in each engine:**
  - **A collapse that reverses an expansion at its half (P3):** each frame equals the end, and the slot's size is cleared after the cancelled transition's event.
  - **A rail removed during an expansion and inserted again (P4), and one given `display: none` during it (P5):** the slot's size is cleared. The rail and its items then take a page's later `300px` together. Under m3, with no `transitionend` or `transitioncancel` listener, the slot keeps `min(220px, …)` and the items stay 220px wide in a 300px rail, in each engine. So the listeners also cover these two cases.

**Doesn't hold for a percentage end width:** `reviewer-1`.

**A width transition with `expanded` unchanged (P2)** is the report's second limit. A page rule takes an expanded rail from 220px to 300px. At a tenth, the items are 237px wide instead of 300px. Their icons hold, and no label gains a line. #610's description names the expansion and the collapse, and this review reads property 1's _"in either direction"_ as those two, so it doesn't report this case. If the architect reads property 1 as every width transition, this case doesn't hold either.

## `RD-125` and `RD-105`

- **`RD-125` property 1 holds.** The rail reads its host's own animations: `Element.getAnimations()` without `subtree` returns the host's animations only. It writes an inline size on the default slot of its own shadow tree, which it finds in its own root. It listens on its host for `transitionend` and `transitioncancel`. Those events reach the host, and some bubble from slotted items. The handler compares `event.target` with the host by identity and reads nothing of another target. Property 1's last paragraph puts an event that reaches the host outside the rule. No attribute or inline style is written on an item.
- **`RD-105` property 5.** The rail never passes the maximum, and m2 of the implementer's record pins the slot's clamp. Its content is clipped past the inline end. The items change their layout at once when `expanded` changes.
- **`RD-105` property 6.** At every probed frame of an expansion and a collapse at the end width, each icon is 36px from the rail's inline start, as it is at the end. Under m1, the reversed collapse in Chromium and WebKit has the icons at 85px at a tenth.

## Mutations

**Repeated in the three engines.** Transitions, their events and `getAnimations()`'s naming of the property are mechanisms that the rule names as engine-specific.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| m1: `navigation-rail.ts` as at `e2d372ee9` (property 1's mechanism) | the 4 frame rows fail | the 4 fail | the 4 fail |
| m3: no `transitionend` or `transitioncancel` listener | the row for a page's width set after an expansion fails; P4 and P5 keep a stale slot size | the same | the same |

**From the implementer's record,** in Chromium ([transcript](../../rail-label-wrap-2/checks/mutations.txt)):

- m1 and m3, which match;
- m2, the slot takes the end without the maximum: the row for the maximum from a wider page width fails. It wasn't repeated, because `min()` and a custom property are not engine-specific.

No mutation survived, and none was caught in one engine and missed in another.

## CI

`verify` run 47831106483 on `22999f5d7`, event `pull_request`, concluded **success**, with `scope`'s _"mode: full"_. [Transcript](checks/ci.txt).

- **`chromium`** (job 146670406693): `Test Files 310 passed (310)`. `tests/navigation/navigation-rail.browser.test.ts` passes, 30 tests. The rail's spec and visual files pass.
- **`firefox`** (job 146670406551): `Test Files 215 passed | 1 skipped (216)`. The same file passes, 30 tests and 1 skipped. The skip is the Chromium-only `describe` at `:152`, which this unit doesn't change.
- **`webkit`** (job 146670406486): `Test Files 214 passed | 2 skipped (216)`. The same file passes, with the same skip.

## Findings

### `reviewer-1`: with a page's percentage inline size, the rail's items still follow its width while it expands, and their labels break onto more lines (tier A)

- **Finding.** The repair takes the end width from the transition's last keyframe only when it ends in `px` (`navigation-rail.ts`, `layOutAtEndWidth`). Each engine gives a page's percentage as a percentage, and a `calc()` that holds one as a `calc()`. The slot then gets no inline size, and the items follow the rail's width as they do on `main`.
- **Current behavior.** In the probe, a page rule `mx-navigation-rail[expanded] { inline-size: 25% }` applies to a rail in a 1200px container, and its transition ends at 300px. At a tenth of the expansion, the rail is 139px wide, and so is each item. The labels' block sizes are:

  | Engine   | _Home_ | _Saved articles_ | _Inbox_ | _More_ | At the end |
  | -------- | ------ | ---------------- | ------- | ------ | ---------- |
  | Chromium | 36     | 76               | 36      | 16     | 16 each    |
  | Firefox  | 37     | 57               | 37      | 17     | 17 each    |
  | WebKit   | 36     | 76               | 36      | 16     | 16 each    |

  `calc(20% + 60px)` gives the same readings. The readings are the same under m1, the source of `main`.

- **Why it is a problem.**
  - #610 property 1 requires each item to have its end inline size and its label's end lines on every frame, and says that _"no label has more lines on any frame than it has at the end"_. It makes no exception for how the page sets the width.
  - `RD-105` property 5 lets the page set the expanded rail's inline size, and `navigation-rail.mdx` says so without restricting the unit.
  - The JSDoc and the `.mdx` now say that the items take the width that the transition ends at, which isn't so for such a page.
  - The report names this as a limit. A limit in a report isn't an exception, and no decision makes one.
- **Evidence.** [`probes/reviewer-rail-probe.browser.test.ts`](probes/reviewer-rail-probe.browser.test.ts), P1 and P1b, and [`checks/runs.txt`](checks/runs.txt), at `22999f5d7` and under m1, in the three engines. `navigation-rail.ts` at `22999f5d7`, the `endsWith('px')` test.
- **Required property.** #610 property 1 for every inline size that the page may give the expanded rail, with a row that pins one that isn't in pixels. Otherwise the architect narrows property 1, and the JSDoc and the `.mdx` say which page widths it covers.
