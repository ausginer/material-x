# A connected group's members have their corners in their first frame (#614, #611 r0): feature proof

**Files were read at:** `d987e1a58`, the head of `material-x/group-corner-first-frame-1`, detached in slot `e`, clean. **Diff reviewed:** `e2d372ee9..d987e1a58`, one commit: the repair in `src/core/utils/useChildren.ts`, the witness `tests/button-group/button-group-first-frame.browser.test.ts`, and the implementer's [report](../../group-corner-first-frame-1/group-corner-first-frame-report.md) with [`checks/first-frame-rows.txt`](../../group-corner-first-frame-1/checks/first-frame-rows.txt).

**Governing records:** #611 r0, tier A, read with `.scripts/finding.ts`, with decisions at `e2d372ee9`, as the coordinator pinned them. The body names no decision. The coordinator asked for the repair to be judged against [`repo:RD-125`](../../decisions/RD-125.md), read at `e2d372ee9`, and `CONTRIBUTING.md` Part I, _Component encapsulation_ and _Parent and child components_.

**Lens:** feature proof under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). The unit changes `useChildren`, which the button groups, the split button, the navigation bar and rail, the select and the list use. So the affected files are the witness and those components' test files. Nothing is repaired, and no record is amended. The evidence is in [`checks/`](checks/) and [`probes/`](probes/).

**Verdict: not accepted at `d987e1a58`.**

- **Property 1 holds** in Chromium, Firefox and WebKit. The witness fails without the repair in each engine, and passes with it.
- **The repair also covers a case that the witness doesn't.** A group inserted with `innerHTML` and then read starts 8 corner transitions without the repair, and none with it, in each engine. A standalone group inserted that way is one of them.
- **`reviewer-1`, tier C, routed to the architect.** `customElements.upgrade(element)` in `useChildren`'s read upgrades the shadow-including descendants of an assigned element. The page's own custom elements nested in slotted content are constructed and connected from inside the component's slot read. That includes those inside an assigned element that isn't the parent's child. `RD-125` property 1 bars a component from reading or querying the descendants of an assigned element, and no decision names this as an exception. Whether it becomes an exception by decision or the repair changes is the architect's call. Acceptance waits for that ruling, and for whatever it requires of this branch.
- **`verify` run 47830402324 passes on the head**, in full mode ([CI](#ci)).

No baselines proposal exists for the unit, and none is owed. CI's visual rows of the button group, the split button, navigation and select pass unchanged in Chromium.

## Scope

**Covered.**

- The diff, against #611 r0 property 1 and its witness.
- `useChildren`'s new read against `RD-125` properties 1 and 2 and `CONTRIBUTING.md`'s _Parent and child components_.
- **Unmutated, in Chromium:** the witness, and material-x's `tests/button-group`, `tests/button/split-button` (browser and spec), `tests/parent-child` (browser and sequences), `tests/navigation`, `tests/select` and `tests/list`: `Test Files 39 passed (39)`, `Tests 2215 passed | 1 skipped (2216)`.
- **m1 and the reviewer's probe,** in Chromium, Firefox and WebKit, one engine at a time, with nothing else running ([`probes/run.sh`](probes/run.sh), [probe](probes/reviewer-upgrade-probe.browser.test.ts), [transcript](checks/runs.txt)). The probe file was in `packages/material-x/tests/` only while it ran.
- **The report's size table:** `just size-reading` at the head. Each row equals the report's _After_ column ([reading](checks/size.txt)).
- `verify` on the head ([CI](#ci)).

**Not covered.**

- Safari. It needs macOS.
- The report's _Before_ column of the size table.
- A group that the HTML parser creates while it parses the document, and a change of the group's ends after the first frame, which #611 excludes.
- Whether the values that a group gives a member when it joins start transitions of their own, which #611 leaves under _Not read_.

## The required property

**Property 1, a connected group's members, a split button's parts included, have their final corners in their first frame, whether or not the page reads a style or a layout value in the task that inserts them: holds.**

- **The cause is as the report says.** `useShadowDOM` clones the split button's template, and the clone's custom elements upgrade only as they connect. The group connects first and reads its slot while its parts are undefined, so it finds them only after `whenDefined()`, a microtask later. A style read in between starts the transitions.
- **The repair:** each read of `useChildren` calls `customElements.upgrade()` on each assigned element that doesn't match `:defined`, before it filters the children. An element whose definition exists joins in that read. An element without one is left as before, and the read after `whenDefined()` finds it.
- **The witness** is the row that #611 asks for: three `mx-button` members and an `mx-split-button`, inserted in one task, a `getComputedStyle()` read and, in a second case, an `offsetWidth` read, then `getAnimations()` of every shadow root under them one frame later. It doesn't use `settleAnimations`. Without the repair, both cases fail in each engine with the split button's four outer-corner transitions. With the repair, both pass in each engine, locally and in CI.
- **A standalone group created with `createElement`** starts no transition, with or without the repair: its members are upgraded when they are created.
- **The probe's `innerHTML` case:** a container's `innerHTML` inserts a standalone group of three buttons and a split button, and the page reads a style. Without the repair, 8 corner transitions start in each engine: the standalone group's two end buttons and the split button's parts. With the repair, none start. The fragment parser creates the elements undefined, so the group reads its slot before its members upgrade, as with the template.

## Mutations

**Repeated in the three engines.** The mechanism is custom element upgrade timing and CSS transitions, both of which the rule names as engine-specific.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| m1: `useChildren.ts` as at `e2d372ee9`, so the read doesn't upgrade (the property's mechanism) | both witness rows fail, 4 transitions each | both fail, 4 each | both fail, 4 each |

**From the implementer's record:** the same m1 in Chromium ([`first-frame-rows.txt`](../../group-corner-first-frame-1/checks/first-frame-rows.txt)), which matches. No mutation survived, and none was caught in one engine and missed in another.

## CI

`verify` run 47830402324 on `d987e1a58`, event `pull_request`, concluded **success**, with `scope`'s _"mode: full"_. [Transcript](checks/ci.txt).

- **`chromium`** (job 146667805127): the witness passes, 2 tests, and so do the affected browser, spec and visual files.
- **`firefox`** (job 146667805156): `Test Files 216 passed | 1 skipped (217)`. The witness passes, and so do the affected files.
- **`webkit`** (job 146667805079): `Test Files 215 passed | 2 skipped (217)`. The witness passes, and so do the affected files.

## Findings

### `reviewer-1`: `useChildren`'s read upgrades the descendants of assigned elements, which `RD-125` property 1 doesn't allow and no decision excepts (tier C, routed to the architect)

- **Finding.** `customElements.upgrade(root)` tries to upgrade every shadow-including inclusive descendant of `root`. For each one, the engine looks up the definition of its name and, when one exists, runs its constructor and, when it is connected, its `connectedCallback`. `useChildren`'s read calls it on each assigned element that doesn't match `:defined` (`src/core/utils/useChildren.ts`, the loop after `slot.assignedElements()`). So the read reaches past the assigned element into its descendants. It runs on every such assigned element, the parent's children and other slotted content alike, and on each read for an assigned element that has no definition.
- **Current behavior.** In the probe, a container's `innerHTML` inserts an `mx-connected-button-group` holding:
  - an `mx-button` with a page's own custom element inside it;
  - an undefined `<x-never-defined>`, slotted content that isn't the group's child, with a page's own custom element inside it.

  With the repair, both page elements are constructed and connected with `useChildren` on the call stack, in Chromium, Firefox and WebKit. Without the repair, neither is: the engine upgrades them in its own reactions. Their order is the same in both cases ([transcript](checks/runs.txt), _PROBE order_).

- **Why it is a problem.**
  - `RD-125` property 1 says that a component's script and the controllers that it uses don't read, query, observe or listen to the descendants of an assigned element. Property 2 says that only a decision makes an exception. `upgrade()` has the engine look up each descendant's definition and run the page's code for it, on the component's behalf. No decision names it.
  - `CONTRIBUTING.md`'s _Parent and child components_ says that an assigned element that isn't the parent's child is slotted content, and that the parent gives it nothing of the link. The read upgrades such an element and its subtree as well.
  - No consumer outcome changed in the probe: the page's elements upgrade in the same order, and before the insertion returns. The difference that the probe observed is that the page's constructors and `connectedCallback`s run from inside the component's slot read.
- **Evidence.** [`probes/reviewer-upgrade-probe.browser.test.ts`](probes/reviewer-upgrade-probe.browser.test.ts), the second case, and [`checks/runs.txt`](checks/runs.txt), at `d987e1a58` and with m1, in the three engines. `useChildren.ts` at `d987e1a58`.
- **Required property.** `RD-125` property 1 holds for `useChildren`'s read, or a decision names this upgrade as an exception under property 2. #611 property 1 keeps holding. Which of the two applies is the architect's call, and this review proposes neither.
