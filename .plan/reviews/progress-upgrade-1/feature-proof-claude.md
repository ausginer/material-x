# #752, #744 r0, a prerendered progress indicator carries its loops across its upgrade: feature proof

**Files read at `bc684ae7e`**, the head of `material-x/progress-upgrade-1` and of #752, in slot h. The last commit that changes source is `9fb039360`. `bc684ae7e` changes only `.plan/`. Written by the reviewer on 2026-12-14, on the coordinator's task.

**Governing records:** #744 r0, read with `node .scripts/finding.ts 744 r0`, its properties 1 and 2 and its mutation witness. Also [`repo:RD-175`](https://github.com/ausginer/material-x/blob/repo/site-components-1/.plan/decisions/RD-175.md) property 3, read at `origin/repo/site-components-1` because it isn't on `main` yet, and [`repo:RD-143`](../../decisions/RD-143.md) on `main`. The implementer's [report](../../progress-upgrade-1/report.md) and its `checks/`.

**Verdict: accepted at `bc684ae7e`.** `verify` passes on the head. Properties 1 and 2 hold in the three engines, and the witness and one more mutation fail property 1's six rows in each engine. One finding of tier C stands and doesn't block:

- **`reviewer-1`, tier C:** the rows' reader says that it reads the animations of the host's pseudo-elements, and it doesn't. The indicators run no animation there, so nothing that property 1 covers today goes unread.

## Scope

- **Read:** the diff from `origin/main` to `bc684ae7e`: `ProgressIndicatorCore.ts`, the two indicators' modules and `progress-indicator-upgrade.browser.test.ts`, with the report and its `checks/`. Also the indicators' sheets and templates, as far as they run and hold the looping nodes.
- **Ran,** in slot h at `bc684ae7e`, one engine at a time, with nothing else running:
  - **unmutated, in Chromium:** `tests/progress-indicator/` in the `browser` and `spec` projects, 7 files and 176 rows passed ([transcript](checks/unmutated-chromium.txt)). These are the rows that the unit adds and the files that test the indicators' source, including their a11y rows. The visual rows are CI's;
  - **two mutations in the three engines,** with the upgrade rows unmutated in each engine first ([readings](checks/mutations.txt));
  - **probe P1 in the three engines** ([probe](probes/review-probe.browser.test.ts.txt), [readings](checks/probe.txt)).
- **From CI:** `verify` run [49303350112](https://github.com/ausginer/material-x/actions/runs/49303350112) on `bc684ae7e` ([readings](checks/ci-verify.txt)).
- **Not read:**
  - **The site's CR4,** the finding's site witness, in `packages/site/tests/rows/snapshot-rest.node.test.ts` on `repo/site-components-1`. The coordinator's task gives it to #743 after this unit merges, and the report says the same. So the part of the mutation witness that reads CR4 isn't read here either.
  - **The size,** read as recorded in [`size.txt`](../../progress-upgrade-1/checks/size.txt): +152 and +176 brotli bytes on the two indicators' rows, and no other element's row changes. No row has a ceiling.

## `verify`

**Passed on `bc684ae7e`:** run [49303350112](https://github.com/ausginer/material-x/actions/runs/49303350112). `records` and `deploy` were skipped. In the `chromium`, `firefox` and `webkit` jobs, `progress-indicator-upgrade.browser.test.ts` passed with 6 rows. The indicators' `browser`, `spec` and a11y files passed in the three jobs, and the two visual files passed in `chromium`. So the affected files pass unmutated in Firefox and WebKit, and property 2's visual reading holds.

## Properties

- **Property 1.** The six rows cover the finding's three cases for each indicator: indeterminate, wavy determinate and indeterminate wavy. Each row builds its host's declarative root as the site's snapshot does, lets 20 frames pass, defines the name, and reads each infinite CSS animation by part, name and current time on the frame of the upgrade and on the five frames after it. Each row passes in the three engines, locally and in CI.
- **Property 2.** No sheet, keyframe or template changes. An element without a declarative root reads no node and queues no microtask: `readLoopTimes` reads `undefined` parts as nothing, and `restoreLoopTimes` returns when the list is empty. The indicators' existing rows pass unchanged in the three engines in CI, and the visual rows pass in Chromium.
- **`repo:RD-143` property 4** stands. The element still attaches its root and builds the template's tree. The carry gives a time to the animations of the new nodes and moves no node.

## Mutations

Each is written into the source, the upgrade rows run, and the source restored. All are repeated in Chromium, Firefox and WebKit. The number of rows that fail, of 6:

| Mutation | Rows | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| none | property 1 | 0 | 0 | 0 |
| W, the finding's witness: `src/progress-indicator` as at `b0e41a563` | property 1 | 6 | 6 | 6 |
| M-sync: `restoreLoopTimes` gives the times in the constructor, without the microtask | property 1 | 6 | 6 | 6 |

- **W** removes property 1's mechanism. The implementer's record has it in Chromium.
- **M-sync** is the review's. The order of an upgrade's constructor, callbacks and style is a mechanism that engines can implement differently. In the three engines the animations don't exist yet in the constructor, so the times reach nothing.
- **Property 2's rows** under W are the base's own rows, which pass on `main`. The review doesn't repeat them.
- **No mutation is read from the implementer's record alone.**

## Findings

### The rows' reader misses the host's pseudo-elements, which its comment names: `reviewer-1`, tier C

- **Current behavior.** `readLoops` in `progress-indicator-upgrade.browser.test.ts` is documented as reading _"each infinite CSS animation of the host, of its pseudo-elements and of its root's nodes"_. It reads `host.getAnimations()` and `host.shadowRoot!.getAnimations()`. P1 reads an element with an infinite animation on `::before` and an open shadow root, in Chromium, Firefox and WebKit. The element's `getAnimations()` returns 0 animations, its shadow root's returns 0, and `getAnimations({ subtree: true })` returns 1. So the reader doesn't see an animation of the host's pseudo-elements.
- **Why it is a problem.** Property 1 covers an animation _"on its host, a pseudo-element of the host or a node of its root"_, and the comment tells a maintainer that the rows read all three. Today neither indicator's sheet runs an animation on the host or its pseudo-elements: every `animation` declaration is on `.indicator`, `g` or `.arc`. So the rows read every animation that the indicators run, and no consumer sees a difference. If an indicator later runs a loop on `:host::before`, as `mx-loading-indicator` does, the rows would leave it out of `before` without failing.
- **Evidence.** P1 in [`probe.txt`](checks/probe.txt). The indicators' sheets: `styles/circular/main.styles.css` and `styles/linear/main.styles.css` at `bc684ae7e`.
- **Required property.** The reader's comment states what it reads, or the reader reads what property 1 names.

## The implementer's choice of place

The report places the carry in the two indicators rather than in `@ydinjs/core`'s `useShadowDOM`, and leaves the general place to the architect. #744's body requires the carry and doesn't fix its place, and `CONTRIBUTING.md` §7 supports one that only the two indicators pay for. The size reading shows no other element's row changes. No finding. Whether a later element that loops on a node of its root needs a general carry is the architect's question, as the report says.

## Baselines

**No proposal exists at `bc684ae7e`, and none is owed.** The unit changes no sheet, template or fixture that a visual row reads, and the indicators' visual rows pass unchanged in CI's `chromium` job. #752 has no `record-baselines` label. The `baselines` pass wasn't launched.

## Next

#752 can be armed for merging on `bc684ae7e` as far as this review goes. `reviewer-1` goes to the implementer, on this branch or with a later change to the rows, and needs no decision. After the merge, #743 reads the site's CR4 for the two indicators.
