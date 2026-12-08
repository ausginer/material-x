# A connected group's members have their final corners in the first frame (#614, #611 r1): recheck

**Files were read at:** `a2bd71be1`, the head of `material-x/group-corner-first-frame-1`, detached in slot `e`, clean, after core and the other packages were built. The branch's last source change is `49b8701f8`, after the merge of `main` at `afa7232ef` (`6c1d23c00`). **Diff reviewed:** `6c1d23c00..49b8701f8`:

- `useChildren.ts`;
- the new `useConnectionAnnouncement.ts`;
- its four callers: `ButtonCore.ts`, `ListItemCore.ts`, `navigation-item.ts` and `option.ts`;
- `button-group-first-frame.browser.test.ts`.

The implementer's account is the report's [§#611 r1](../../group-corner-first-frame-1/group-corner-first-frame-report.md).

**Governing records:** #611 r1, read with `.scripts/finding.ts 611 r1`. The architect's [ruling](../../group-corner-first-frame-1/review-ruling.md). `repo:RD-125` and `CONTRIBUTING.md`'s _Parent and child components_. Decisions are at `0a4dba01c`. The round rechecked is the [feature proof](feature-proof-claude.md) of `d987e1a58`.

**Lens:** recheck of `reviewer-1` against #611 r1 and `RD-125`, and of nothing broken by the change or the merge. Nothing is repaired. The evidence is [`checks/recheck-runs.txt`](checks/recheck-runs.txt), [`checks/recheck-ci.txt`](checks/recheck-ci.txt), [`probes/recheck.sh`](probes/recheck.sh), the [scale probe](probes/reviewer-scale-probe.browser.test.ts) and the feature proof's [probe](probes/reviewer-upgrade-probe.browser.test.ts).

**Verdict: not accepted at `a2bd71be1`.**

- **`reviewer-1` is resolved.** No material-x code calls `customElements.upgrade()`. No page element nested in slotted content is constructed or connected while `useChildren` is on the stack, in Chromium, Firefox and WebKit.
- **#611 r1's property 1 holds,** and each witness fails under its mutation in each engine.
- **The announcement is the channel that `CONTRIBUTING.md` names,** and the parent reads nothing of it.
- **`verify` run 47918320536 passes on the head** in full mode.
- **`recheck-1`, tier A, routed to the architect.** Each child's connection now makes its parent read its slot again. Inserting N children into a connected parent costs N reads, and the time grows faster than N. At 1000 children, `mx-select` takes 149 ms in Chromium and 318 ms in Firefox, against 11 and 22 ms with `main`'s `useChildren`. The announcement is the ruling's mechanism, so the cost is the architect's to weigh. If the architect rules it acceptable, nothing else in this recheck stands against acceptance.

## `reviewer-1`: resolved

**#611 r1, property 2:** _"No material-x code calls `customElements.upgrade()`. No custom element nested in slotted content … is constructed or connected while a material-x read of a slot is on the call stack."_

- **The mechanism.**
  - `useChildren` no longer upgrades or waits for `whenDefined()`.
  - It listens for `CHILD_CONNECTED` on its slot in the capture phase and runs `read`. `read` takes no argument, so it reads nothing of the event.
  - Each child kind calls `useConnectionAnnouncement(host)`, which dispatches a plain `Event` on the child's own host at each connection, neither bubbling nor composed. The children are the button family, the list items, `mx-option` and `mx-navigation-item`.
  - `grep -rn "customElements.upgrade" packages/material-x/src` finds nothing.
- **The rows, in each engine.** Property 2's row passes at the head and fails when the `upgrade()` loop is put back. The feature proof's probe reads the page's elements constructed and connected outside `useChildren` at the head. With the loop back, it reads all four records _"inside useChildren"_.
- **`RD-125` and `CONTRIBUTING.md`.**
  - `CONTRIBUTING.md`: _"A child tells its parent something by an event on its own host."_ `RD-125` property 1 counts _"an event that reaches the host or its shadow tree"_ as given by the platform, not a look.
  - **The parent** listens on its own slot, in its shadow tree, and reads only its slot's assigned elements. **The child** dispatches on its own host and names no parent.
  - _"A parent reads its slot on each slot change, connection and definition"_ still holds. A child defined later upgrades, connects and announces, and _"should become a child of a button group once it is defined"_ passes.
  - The event's type and the hook are `@internal`.
- **One thing the event reaches.** Being non-composed keeps it out of the child's own shadow tree only. Its path goes from the child through its slot to the parent's host and on to the document and the window. A page's capture listener for `mx-child-connected` on any ancestor sees it. That is the platform's event path, and the ruling accepts it by keeping the type unpublished. No finding.

## Property 1 and the mutations

**Repeated in the three engines.** The counts are failing rows of `button-group-first-frame`, `parent-child` and `parent-child-sequences`, 31 rows in all.

| `useChildren.ts` | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| main, as at `afa7232ef` | 3: property 1's `getComputedStyle()`, `offsetWidth` and `innerHTML` rows | the same 3 | the same 3 |
| upgrade: the loop put back | 1: property 2's row | the same 1 | the same 1 |
| silent: no listener | 4: property 1's three and _"should become a child of a button group once it is defined"_ | the same 4 | the same 4 |
| bubble: the listener without `capture` | the same 4 | the same 4 | the same 4 |

- **These match the implementer's record.** The bubble mutation, which the record doesn't have, shows that the capture phase is required: a non-bubbling event reaches a listener on the slot only while capturing.
- **The feature proof's probe at the head** reads no corner transition after an `innerHTML` insertion with a style read, in each engine. Under main, it reads eight.

**Nothing broken.**

- **Chromium, at the head:** material-x's `tests/button`, `tests/button-group`, `tests/list`, `tests/select`, `tests/navigation` and both parent-child files, in `browser*` and `spec*`: `Test Files 48 passed (48)`, `Tests 2733 passed | 1 skipped (2734)`.
- **`verify` run 47918320536** on `a2bd71be1` concluded **success**, in full mode ([transcript](checks/recheck-ci.txt)).
  - **`chromium`:** `Test Files 313 passed (313)`.
  - **`firefox`:** `Test Files 218 passed | 1 skipped (219)`.
  - **`webkit`:** `Test Files 217 passed | 2 skipped (219)`.

  The first-frame and parent-child files pass in each engine.

## Findings

### `recheck-1`: inserting many children into a connected parent now reads the slot once per child (tier A, routed to the architect)

- **Finding.** Every child connection dispatches `CHILD_CONNECTED`, and the parent runs a full `read` for each one.
  - Each read calls `assignedElements()`, filters it, and compares the old and new lists with `includes` in both directions. It then calls the parent's `update` with every child.
  - Inserting N children into a parent that is already connected runs N such reads. Without the announcement, as on `main` and under the `silent` mutation, the insertion's reads are the parent's own `slotchange` and connection.
- **The readings.** The scale probe takes the median of three `innerHTML` insertions of N children into a connected parent (ms, [transcript](checks/recheck-runs.txt)):

  | Parent, N = 1000 (500) | Chromium head | Chromium main | Firefox head | Firefox main |
  | --- | --: | --: | --: | --: |
  | `mx-select` with `mx-option` | 149 (54) | 11 (8) | 318 (90) | 22 (23) |
  | `mx-sortable-list` with `mx-list-item` | 66 (24) | 15 (7) | 125 (36) | 28 (16) |
  | `mx-navigation-rail` with `mx-navigation-item` | 95 (34) | 36 (14) | 116 (34) | 48 (22) |
  | `mx-connected-button-group` with `mx-button` | 774 (135) | 29 (15) | 355 (93) | 34 (37) |
  - **The cause is the announcement.** The `silent` and `bubble` mutations, which stop the per-child reads, bring the times back to `main`'s, for example `mx-select` at 1000: 12 and 21 ms in Chromium.
  - **WebKit** reads the same direction, `mx-select` at 1000 taking 1171 ms against 598, but its times vary most under the machine's load.
  - **At 100 children** the difference is a few milliseconds in Chromium and Firefox.

- **Why it is a problem.** A consumer that fills a select with a few hundred options, or a list or a rail with many items, blocks the main thread longer than before. The time grows faster than the number of children. That is a timing a correctly integrated consumer observes. `CONTRIBUTING.md` asks this library to prefer better performance.
- **Why it is routed.** The ruling says _"Each child's event makes the parent read again"_. The reading behind it covered the timing of the joins, and its _Not read_ doesn't mention cost. Whether the cost is acceptable, or the read should change, is the architect's call.
- **Required property.** Inserting N children into a connected parent costs no more than linear time in N, or a decision accepts the cost.
