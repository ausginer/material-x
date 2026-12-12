# PR #721, the list items' press on the runtime spring: recheck of the feature proof

**Files were read at:** `8544a03b6`, the head of `material-x/spring-list-press-1` and of PR #721, in slot e. **Remediation reviewed:** `49256110c...8544a03b6`, the changes in source and tests: `211d3d4f6`, and the merge `8544a03b6`, which brings in only `f695b6a21`'s renamed probes. Slot e was used read-only. The probe sat in `packages/material-x/tests/list/` while it ran and was removed, each mutation was reverted after its run, and `git status` was clean before this record was written.

**Governing records:** [the feature proof](feature-proof-claude.md) of `49256110c`, its `reviewer-1` to `reviewer-4`. [The plan's rulings](../../spring-list-press-1/spring-list-press-plan.md#feature-proofs-rulings), [`repo:RD-167`](../../decisions/RD-167.md), and `repo:RD-164` properties 4 and 5. The implementer's [report](../../spring-list-press-1/report.md), _Remediation of the feature proof_.

**Lens:** feature proof, recheck. Every claim comes from my own reading or from a run I made, except where it says it was read from the implementer's record.

**Verdict:** `reviewer-2` is fixed: L-19 fails without `repo:RD-167` in each engine. `reviewer-1` is fixed for L-2 and L-3, and the report's reason why W2 can't fail L-2 in Firefox, or for items with `actions`, holds. `reviewer-1` stays open in part, for L-10, as `recheck-1`, tier B. The report's reason for L-10 doesn't hold: a selection change starts the corner's transition in each engine for each item, and L-10's check for that transition can't see it. Nothing regresses in the rows that I ran. **`verify` fails on `8544a03b6`:** its `webkit` job fails one card row outside the affected files. The unit doesn't change the card's sources or anything they import, and the row passes locally in WebKit. #721 isn't accepted until `verify` passes on its head.

## Scope

- **Read:** the diff of `src/list/press.runtime.ts` and of `tests/list/list-item-press.spec.browser.test.ts`, the helpers it uses in `list-item-press.fixtures.ts`, `RD-167`, `RD-164`'s supersession paragraph, the plan's rulings, and the report's remediation section with its `checks/remediation-*.txt`.
- **Ran:**
  - The witnesses on `list-item-press.spec.browser.test.ts` in Chromium, Firefox and WebKit, one engine at a time ([script](probes/recheck-mutations.sh.txt), [output](checks/recheck-mutations.txt)): W2 and W15 for `reviewer-1`, W3 for L-3, `<length>` for L-19, and L-10 with a longhand name, unmutated and under W2.
  - A probe of what W2 starts on the container, in the three engines ([probe](probes/recheck-w2.browser.test.ts.txt), [output](checks/recheck-probe.txt)).
  - The affected files unmutated in Chromium ([chromium](checks/recheck-chromium.txt)).
  - `verify` on `8544a03b6`, read from CI ([CI](checks/recheck-ci.txt)).
- **Not rerun:** the mutations of the feature proof that the remediation doesn't touch. The remediation changes one word of the runtime module and three rows of one test file.
- **`reviewer-3` and `reviewer-4`:** `reviewer-3` is the architect's, and the ruling accepts #721 with #722 open. `reviewer-4` asked for nothing. Neither changed, and I didn't recheck them.

## `reviewer-1`: L-2 and L-3 read the corners with the two values apart

- **The change.** L-2 and L-3 press with `pressHeld`, which moves the focus away and finishes the transitions that the hover and the focus start. Each row now also requires that the resting and pressed values are at least 1px apart. Unmutated, each of these rows passes in Chromium locally, and in Firefox and WebKit in CI, so the values are apart in each engine.
- **W15 fails L-2 in each engine.** It fails L-2 at 139 ms, L-1 and L-10 for each of the four items, 12 rows in each engine ([output](checks/recheck-mutations.txt)). This matches the implementer's record.
- **W2 fails L-2 in Chromium and WebKit, for the two items without `actions`.** In Firefox it fails L-13 alone. This matches the implementer's record.
- **The report's reason for L-2 holds.** As the press runs, my probe reads the container's animations after each of L-2's seeks ([output](checks/recheck-probe.txt), _course_):

  |  | Without `actions` (the corner on `.host`) | With `actions` (the corner on the host) |
  | --- | --- | --- |
  | Chromium | `border-*-radius` transitions start | none |
  | Firefox | none | none |
  | WebKit | `border-*-radius` transitions start | none |

  The press value is an animation on the host. No engine starts a transition from a change that the element's own animation makes. Chromium and WebKit start one from a value that `.host` inherits from that animation, and Firefox doesn't. So no row that reads the course can fail W2 where the table says none. L-13, which reads the declared list, fails W2 in each engine for each item.

- **L-3** reads its continuity with the values apart. W3 still fails it in each engine. W2 and W15 don't fail it, which the report explains: a corner mixed from the same two values stays continuous under either mutation.

**Fixed for L-2 and L-3.**

## `recheck-1`, tier B: L-10's check that the corner has no transition can't fail

- **Finding:** L-10, _"should mix the selection's transition at rest with the press, with no transition of the corner"_, looks for a `CSSTransition` whose `transitionProperty` is `border-radius`. Engines report a transition of `border-radius` as four transitions of its longhands, so that check passes whether the corner transitions or not. The report says that L-10 fails W2 in Chromium only "for the same reason" as L-2. That is not the reason.
- **Current behaviour:** under W2, one frame after L-10 sets `selected` mid-press, the container runs `border-top-left-radius`, `border-top-right-radius`, `border-bottom-right-radius` and `border-bottom-left-radius` transitions. This is so in Chromium, Firefox and WebKit, for each of the four items, mid-press and at rest ([output](checks/recheck-probe.txt), _selection change_). Unmutated, none runs. A selection change sets a new resting value, so the corner's after-change value differs, and each engine starts its transition. L-10 still passes W2 in Firefox and WebKit:
  - `transitionOf(container, 'border-radius')` finds nothing in any engine.
  - The corner check passes. In Firefox, the corner's transition starts at 16.04px, beside the mix's 16.00px. In WebKit, the corner reads the mix's value while its transitions run.
  - In Chromium the corner check fails, at 12.7px against 16.0px, which is the only reason L-10 fails W2 there.
- **The row can show it in each engine.** With `'border-top-left-radius'` in place of `'border-radius'` in L-10's check, L-10 passes unmutated, and fails W2 for each of the four items, in each of the three engines ([output](checks/recheck-mutations.txt), `L10-longhand-unmutated` and `L10-longhand-W2`). That edit was a probe and is reverted. How the row reads the corner's transition is the implementer's choice.
- **Why it is a problem:** `reviewer-1` asked that, where a witness of L-2 or L-10 can't be shown in an engine, the row or the report say why. W2 can be shown by L-10 in each engine, and the row's own check for it can't fail. `repo:RD-164` property 5's _"`border-radius` has no transition"_ is still covered in each engine by L-13's declared list, so no consumer sees a difference. The instrument is unsound, so this is tier B.
- **Evidence:** [`checks/recheck-probe.txt`](checks/recheck-probe.txt) and [`checks/recheck-mutations.txt`](checks/recheck-mutations.txt).
- **Required property:** L-10's requirement that the corner has no transition during a change of state fails under W2, in each engine, for each of the four items.

## `reviewer-2`: `repo:RD-167`

- **The source.** `src/list/press.runtime.ts` registers `--_rest-container-shape` and `--_pressed-container-shape` as `<length-percentage>`, with `inherits: true` and the initial `0px`, as `RD-167` property 1 says. Its comment names `RD-167`. Nothing else in the sheets changed.
- **L-19** sets `--md-list-item-container-shape: 50%` and reads each of the container's four corners at 0 ms, 139 ms and the press's end, for each of the four item cases. It expects `50%` at each. With the syntax back at `<length>`, it fails for the four items in each engine, and the file's other rows pass ([output](checks/recheck-mutations.txt), `L19-witness-length`).
- **Its file.** The ruling places L-19 in `list-item-press.browser.test.ts`, "beside L-12", and L-12 is in `list-item-press.spec.browser.test.ts`. The implementer put it beside L-12, and the report says so. I read the ruling's file name as a slip: the row and its place match what the ruling describes.
- **The record.** `RD-167`'s status sentence reads _"**Implemented** by #721"_, and `RD-164` names its partial supersession by `RD-167`.

**Fixed.**

## Regressions

- **Chromium, unmutated:** `tests/list/` and the other files that test the list's sheets and registrations (`tests/reduced-motion.browser.test.ts`, `tests/private-properties.browser.test.ts`, `tests/core/elevation.spec.browser.test.ts`, `tests/forced-colors/forced-colors.spec.browser.test.ts`). 18 files, 1493 rows passed ([chromium](checks/recheck-chromium.txt)).
- **Firefox and WebKit, from CI:** `verify`'s run 48916557409 on `8544a03b6`, merged into `ca2a2af5f` ([CI](checks/recheck-ci.txt)). Every affected file passes in its `firefox` and `webkit` jobs, `list-item-press.spec.browser.test.ts`'s 39 rows included. In WebKit, `forced-colors.spec.browser.test.ts` is skipped by its own engine condition.
  - **`verify` fails, and the failure is outside the affected files.** The `webkit` job fails one row, `tests/card/interactive-card.spec.browser.test.ts`, _"mx-button-card elevated states (IC-3) > should draw the hovered group's state layer and elevation on hover"_. It read the state layer's opacity as 0.02 where it expects 0.08. `chromium` and `firefox` pass.
  - The unit changes no source under `src/card/`, and no card source imports a press module. Locally at `8544a03b6`, the file passes twice in WebKit, 112 rows and 2 skipped each time. I read it as a timing failure of that row, not this unit's. The gate still needs a `verify` that passes on the head.

## Mutations

| Mutation | Rows of `list-item-press.spec.browser.test.ts` that fail | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| W2, `border-radius`'s transition kept | L-1, L-2 (without `actions`), L-10, L-13 | 16 | 4 (L-13) | 12 (L-1, L-2, L-13) |
| W15, the unselected pressed corner on `:active` | L-1, L-2 at 139 ms, L-10 | 12 | 12 | 12 |
| W3, release by `spring.set(0)` | L-3 | 1 | 1 | 1 |
| `<length>` syntax (L-19's witness) | L-19 | 4 | 4 | 4 |
| L-10 with a longhand name, unmutated | none | 0 | 0 | 0 |
| L-10 with a longhand name, under W2 | as W2, and L-10 for the four items | 16 | 8 | 16 |

All of them were repeated in the three engines. W2 and W15 were repeated for `reviewer-1`, the `<length>` syntax for `reviewer-2`, and W3 because L-3's setup changed. **Read from the implementer's record:** nothing. Each count in the table is from my runs. My W2, W15 and `<length>` counts match [`remediation-witnesses.txt`](../../spring-list-press-1/checks/remediation-witnesses.txt).

## Next

`recheck-1` goes back to the implementer. A recheck of it reruns L-10 under W2 in the three engines. Before acceptance, `verify` has to pass on #721's head: a rerun of the run's failed `webkit` job, or a new head's run.
