# Unit 4 of the owner's review, `ChildContext`: feature proof

**Files read at `b8c4c936d`,** the head of `material-x/child-context-1`, in slot k. The unit's diff is `0031746d6..b8c4c936d`. Written by the reviewer on 2026-12-22, on the coordinator's task. The branch is on top of #925, #933 and #932, which aren't part of this review, and has no pull request yet.

**Governing records:** [`repo:RD-204`](../../decisions/RD-204.md), [`RD-209`](../../decisions/RD-209.md), [`RD-126`](../../decisions/RD-126.md), [`RD-168`](../../decisions/RD-168.md) and [`RD-216`](../../decisions/RD-216.md), and the [plan](../../owner-review-2026-12-21/owner-review-plan.md#unit-4-childcontext)'s unit 4. The implementer's record is [`unit-4.md`](../../owner-review-2026-12-21/unit-4.md).

**Verdict: accepted at `b8c4c936d` on what ran locally.** `RD-204`'s ten properties hold, and I found no defect in the behavior. Two findings of tier C don't block the unit. **No CI run exists for this head,** so nothing may merge before `verify` passes on the pull request's head ([what CI still has to show](#what-ci-still-has-to-show)).

| Finding | Tier | Whose |
| --- | --- | --- |
| `reviewer-1`: two parts of the squeeze have no row | C | the implementer |
| `reviewer-2`: the button group's consistency document names "receivers", which no longer exist | C | the implementer |

## Findings

### Two parts of the squeeze have no row: `reviewer-1`, tier C

- **Contract.** `RD-204` property 8: the group tells each member whether the neighbour before it and the one after it are pressed, and _"A member that leaves the group is at rest at once."_
- **Current behavior.** The code does both, in the three engines. But two mutations pass every row that I ran with them, in each engine:
  - **The member after the pressed one stays narrowed when it leaves the group** (`x5`). The row _should be at rest at once when one leaves the group_ moves out the first member only, whose pressed neighbour is after it.
  - **The group ignores a press that began before the member joined** (`x6`). This is the change that `unit-4.md` names as _beyond the plan_, and no row holds it.
- **Why it is a problem.** The first would be visible: a button outside any group would stay narrow. The second is the unit's one deliberate change beyond the plan, and it can go unseen.
- **Evidence.** Sections 3 and 4 of the [readings](checks/unit-4-readings.txt), and the [probe](probes/unit-4-squeeze.browser.test.ts.txt).
- **Required property.** A row fails when either side's squeeze outlives the membership, and a row fails when a member's press from before its join isn't told to its neighbours.

### The consistency document names "receivers": `reviewer-2`, tier C

- **Current behavior.** [`spec-consistency.md`](../../../packages/material-x/src/button-group/spec-consistency.md) line 29 says that `color` is given to the buttons _"through their package-internal receivers"_. The unit removed the last receivers, and the word is nowhere else in the package's source.
- **Why it is a problem.** The document describes the current implementation, and a reader looks for something that isn't there.
- **Required property.** The document names the link that exists.

## The change beyond the plan

**It follows `RD-204` property 8 as written,** because the group tells each member whether its neighbours _are_ pressed. It is narrower than `unit-4.md` says. A press ends when its button disconnects, so a button that is moved into a group is never pressed when it joins. The one way that I found is a group that is defined while a button inside it is held. At `0031746d6` its neighbours then stay at rest, and at `b8c4c936d` they narrow until the release.

**For the architect:** the plan's list _What a user of the package sees_ doesn't have it. Whether it belongs there is his call. It doesn't block the unit.

## The properties of `RD-204`

| Property | Reading |
| --- | --- |
| 1, `internals` on its own host | **Holds.** `ydin/host-first` is `error` in both packages, with no suppression. I also read what the rule can't see: no variable is renamed to `host`, and the one helper outside a hook, the ripple's, gets its own host |
| 2, the child declares its values | **Holds** for each link. The 18 writes of the plan's table are gone |
| 3, to all or to one | **Holds** (`m2`, `m3`, `m4`) |
| 4, the release withdraws | **Holds** (`m1`, `m6`). A mutation for each value fails a row, except `reviewer-1`'s |
| 5, one callback | **Holds** (`m5`, `m8`) |
| 6, one token for each kind | **Holds** (`m14`). The toolbar gives only the tab stop, and the connected group takes only the buttons that declare `value` |
| 7, typed methods | **Holds,** by reading |
| 8, the squeeze is a value | **Holds** (`m7`, `m8`, the probe). `nativeElements.ts` is gone, and nothing names it |
| 9, the drag state | **Holds** (`m9`, `m10`) |
| 10, every link | **Holds.** The one other map to a child is `menuItemLabels`, which the property leaves |

- **The two traps hold.** A switch that leaves a group keeps the `checked` that the group's `value` gave. The sortable list's wait accepts an item that isn't connected.
- **The rows owed are there,** the toolbars', the second parent's of both kinds and #728's included. #728's row passes in Firefox, and fails there under `m8`.
- **The size** reproduces: each figure that the implementer gives for the unit, `complete` at 56,383 B included. I didn't measure the base again.
- **No published declaration names a token.** I read the built declarations of the four modules that import the protocol.

## What ran

- **Chromium, unmutated:** 83 files that test the changed source, 4801 rows passed and 14 skipped. `tabs-reduced-motion`'s flaky row passed. Core's controllers passed 297 rows, and the lint plugin 32.
- **Firefox and WebKit, unmutated,** as a control for the mutations: `useChildContext`, `parent-child`, `parent-child-sequences`, `button-group` and `sortable-list`. All pass.
- The root `just lint`, `just typecheck` and `just fmt-check` exit 0.
- **Mutations repeated in the three engines:** the implementer's `m1` to `m14`. Each fails the same number of rows in each engine.
- **Mutations read from his record:** `m15` alone.
- **Mine:** 19 in Chromium. Two are `reviewer-1`, repeated in Firefox and WebKit. `x20` and `x21`, on the end that a connected group gives a member as it is appended, also survive and aren't findings: a microtask corrects the state, and nothing is drawn from the wrong one ([probe](probes/unit-4-ends.browser.test.ts.txt)).

## What CI still has to show

On the pull request's head, after `main` is merged:

- **`verify`'s `firefox` and `webkit` jobs** for the affected files other than the five above: the rest of `button` and `button-group`, and `chip`, `list`, `navigation`, `select`, `tabs` and `toolbar`.
- **The visual rows.** The unit expects no baseline to change, and has no proposal. A baseline that changes is a finding, and its images then need the `baselines` pass.
- **The rest of the suite and the documentation site,** which I didn't run.

A merge of `main` that conflicts in the unit's files needs a recheck of the resolution.
