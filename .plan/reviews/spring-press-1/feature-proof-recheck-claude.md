# #698: recheck of the spring press's feature proof

**Files read at:** `83ba53616`, the head of PR #698 (`material-x/spring-press-1`), from `origin`, checked out detached in slot e. The head didn't change during the recheck.

**Subject:** the remedy of the [feature proof](feature-proof-claude.md)'s blocker and its findings `reviewer-1` to `reviewer-4`:

- the merge `22a40b6c8` with `main` at `dd0da909a`;
- `2d1b96744`: the rows and the two records;
- `83ba53616`: the report's section _The feature proof's remedy_ and `checks/remedy-mutations.txt`.

Read against [`repo:RD-156`](../../decisions/RD-156.md), the [plan](../../spring-press-1/spring-press-plan.md), and [`repo:RD-153`](../../decisions/RD-153.md) for the merged row.

**Verdict: accepted at `83ba53616`.**

- **The blocker is resolved.** `verify` [48771804454](https://github.com/ausginer/material-x/actions/runs/48771804454) passed on `83ba53616`:
  - every job passed: `scope`, `static`, `system-deps` (3), `docs`, `measurements`, `chromium`, `firefox` and `webkit`;
  - in `firefox` and `webkit`, every affected file passed: `press.spec` (66 rows), `press.browser` (24), `press-wave.spec` (10), `button-group.browser` (39), `button-disabled-press` (192), `reduced-motion.browser` (84) and `private-properties` (51);
  - in `chromium` the same files passed, as did `press.node` and the button, split button and group visual rows.

  This is the Firefox and WebKit reading that the feature proof left open ([`checks/recheck-verify.txt`](checks/recheck-verify.txt)).

- **`reviewer-1` to `reviewer-4` are remedied.** Each mutation below fails the rows named, in Chromium, Firefox and WebKit.
- **`recheck-1`, tier C, for the architect:** no row reads that a standard group's neighbours start their springs with the member's. The behaviour is correct on the clock in the three engines, so it doesn't block acceptance.
- **Baselines:** no proposal is needed. #698 has no `record-baselines` label, and the visual rows passed in `chromium` on the head.

## Scope

- **Read:**
  - the merge's combined diff: it resolves by hand only `tests/reduced-motion.browser.test.ts`, and `ButtonCore.ts` and `ripple.ts` merged without conflicts;
  - the diff from `22a40b6c8` to `2d1b96744`;
  - the report's new section and `checks/remedy-mutations.txt`;
  - `RD-153` property 1.
- **Runs, in slot e at `83ba53616`, after `aube install` and the builds of core, `vite-custom-element-assets`, `drag` and `tproc`, one engine at a time** ([`checks/recheck-mutations.txt`](checks/recheck-mutations.txt)):
  - **The affected files, unmutated, in Chromium:** `tests/button`, `tests/button-group`, `reduced-motion`, `private-properties`, `core/animations` and `core/press-target`, the node rows included and the visual rows excluded. 35 files and 1443 rows passed.
  - **Mutations:** [`probes/recheck.sh`](probes/recheck.sh) ran 8, through [`probes/run.sh`](probes/run.sh) and [`probes/mutate.sh`](probes/mutate.sh), on `press.spec` and `reduced-motion.browser` in each of the three engines. Unmutated, the two files passed 150 rows in each engine.
- **Not repeated:** the other mutations of the feature proof, whose code and rows the remedy doesn't change, and the size reading, which the remedy doesn't change.

## The findings against their remedies

| Mutation | What it removes | Chromium | Firefox | WebKit | Rows that fail |
| --- | --- | --- | --- | --- | --- |
| `squeeze-half` | half of the neighbours' narrowing | 10 | 10 | 10 | S2-10's 5 settled rows, and 5 of its 6 extent rows |
| `squeeze-set` | the neighbours' springs | 6 | 6 | 6 | S2-10's 6 extent rows |
| `squeeze-late` | the neighbours' start, 50 ms late | 11 | 11 | 11 | S2-10's settled and extent rows |
| `squeeze-next-frame` | the neighbours' start, a frame late | 0 | 9 | 11 | Firefox and WebKit: S2-10, by the count of springs (`recheck-1`) |
| `release-set` | the release on the spring | 4 | 4 | 4 | S2-3 and S2-10's 3 release rows |
| `multiplier-off` | the group's multiplier on `.host` | 5 | 5 | 5 | S2-10's settled rows |
| `button-spring-in-group` | the standard group's spring tokens | 1 | 1 | 1 | S2-11's standard group row |
| `group-initial` | the multiplier's path through the connected group's host (RD-153 1) | 3 | 3 | 3 | the merged nested-tree row, and the split button's closed and open reduced-motion rows |

- **The merge: accepted as resolved.** `main`'s `RD-153` property 1 row for nested shadow trees now reads the inner `mx-button`'s `--_rest-outer-corner` in place of `border-radius`.
  - `RD-153` property 1 says that every element inherits the multiplier through every nested shadow tree, and names no property of the button. The row still reads `--_motion` as `0` on the split button, its connected group and the inner button.
  - It also still reads that a multiplied duration of the inner button takes no time. `--_rest-outer-corner` is that button's multiplied corner transition now, because `RD-156` property 6 moved the transition from `border-radius` onto it.
  - With `--_motion: initial` on the connected group's host (`group-initial`), the row fails in the three engines.
- **`reviewer-1`: remedied.** S2-10's six rows read the members' extent, from the first member's `.host` to the last's.
  - `squeeze-half` fails five of them, and `squeeze-set` fails all six, in the three engines.
  - **The sixth row, 139 ms after a release at 100 ms, can pass `squeeze-half`, and that's acceptable.** By the closed form, the press value there is −0.096. Halving the neighbours' narrowing then moves the extent by 2 × 16px × 0.15 × 0.096 / 2 ≈ 0.23px, which is less than the rows' bound of 0.5px. At 0 and 50 ms after the release it moves the extent by 2.43px and 1.35px, and those rows fail. The sample times are the plan's, and the six rows together catch a narrowing of the wrong amount and a missing spring.
- **`reviewer-2`: remedied.** S2-11's row gives the member's own shadow root a stiffness of 200 and a damping of 0.9. It expects the member to read the standard group's `pressed.item.width.motion.spring` tokens, and to press for as long as a member without that sheet. Removing the group's declarations makes the member read its own 200 and 0.9, and the row fails in the three engines.
- **`reviewer-3`: remedied.** `button/spec-consistency.md`'s XS and S rows name the default sheet's `:host`, which the compiled sheets have.
- **`reviewer-4`: remedied.** `createScopedDeclarationRenderer`'s JSDoc is directly before it again, and `pressAtRest` has only its own.

## recheck-1: no row reads that the neighbours' springs start with the member's

- **Tier:** C. The behaviour is correct on the clock in the three engines. The feature proof's probe read the members' extent within 0.031px of rest during a press and its release, with the member's spring and the neighbours' sharing one start time. The plan names no witness for the start.
- **Behaviour.** S2-10's extent rows seek the member's spring and the neighbours' springs to one `currentTime`, so they can't see springs that start at different times.
  - In Chromium, `squeeze-next-frame` fails no row. It starts the neighbours' springs in the next animation frame.
  - In Firefox and WebKit it fails rows only because the rows look for the springs before that frame has run and find one where they expect three.
  - On the clock, a start one frame late moves the extent by up to 1.375px in WebKit, 0.1px in Firefox and 0.06px in Chromium: the feature proof's [`checks/group-live.txt`](checks/group-live.txt).
- **Requirement.** `RD-156` property 5: the neighbours' springs are _"started in the same task as the member's spring. So a press and its release, from rest, keep the group's width"_. The engines rule asks why a row catches a mutation in one engine and not in another. Here the reason is the timing of the rows' reads, and neither the rows nor the plan state it.
- **Routing.** For the architect: whether a row reads the start times, or the extent on the clock. The feature proof described this under `reviewer-1`, whose required property didn't include it. It doesn't block this unit.
- **Required property.** A row fails, in each engine, when the neighbours' springs start later than the member's.

## Open

- **For the gate:** nothing. `verify` passed on the accepted head, `83ba53616`. This record's commit changes only records.
- **For the architect:** `recheck-1`, proposed as a finding that outlives the branch.
