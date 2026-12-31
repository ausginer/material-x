# Scrollable tabs keep the visitor's position and start with their selected tab in view: recheck

**Files read at `7b0b65931`,** the head of `material-x/tabs-scroll-1` (#1214), with `main` merged at `1e7e0e20a`. Written by the reviewer on 2026-12-28, on the coordinator's task. It continues the [feature proof](feature-proof-claude.md) of `508dbd585`.

**Contract:** [#1173](https://github.com/ausginer/material-x/issues/1173) r2 and [#1174](https://github.com/ausginer/material-x/issues/1174) r2, with [`repo:RD-270`](../../decisions/RD-270.md) at `102d25306`, which is the same at the head, and the [ruling](../../tabs-scroll-1/feature-proof-ruling.md).

**Verdict: `7b0b65931` is accepted.** The four findings are closed, and the repair holds in Chromium, Firefox and WebKit. `verify` passes on this head: [run 52324611999](https://github.com/ausginer/material-x/actions/runs/52324611999), with Chromium alone. One new finding, on a test helper's comment, doesn't hold the unit back.

| Finding | State |
| --- | --- |
| `reviewer-1`, tier A: a selected tab added before the first frame stays out of view | Closed |
| `reviewer-2`, tier B: the row for an appended tab required the opposite of property 2 | Closed |
| `reviewer-3`, tier C: `scroll.astro` wasn't formatted | Closed. `static` passes, with lint and types |
| `reviewer-4`, tier C: the rail's guard fails in WebKit too | Closed by #1173 r2 |
| `reviewer-5`, tier C: the comment on `resizeObserved` doesn't hold in Firefox | New, for the implementer, whenever the file is next changed |

## The repair

- **`reviewer-1`.** The first position asks for the item that is selected when the bar is about to be drawn, and `shown` stays where the indicator's motion starts. The cases `a`, `b` and `k` of the feature proof have the tab in view, also when the page deselects the former tab a frame later. I read the case of the layout in right-to-left text too ([readings](checks/recheck-probes.txt)).
- **The later jump is gone.** In case `m` the bar goes from 1093 to 1026 when the page removes a tab, because the content gets shorter, and the tab stays in view. A bar that the user scrolls back to its start after its first frame stays there when the former tab is removed and the bar gets narrower.
- **`reviewer-2`.** The row does its steps after a frame has drawn the bar. It fails when an appended tab counts as one that the page selects, in each engine, so it is a witness of property 4.
- **The indicator's motion** starts from the former tab in both cases that the ruling's probe reads, as before the repair. The wrong start after an appended tab is #1220, and not this unit's.
- **The merges** have no resolution by hand. `main` changes nothing under `src/tabs`, `tests/tabs` or core's source.

## Case `b` in Firefox: the author's claim holds

My probe read too early, and the frame that Firefox draws has the tab in view. In one frame, an observer that is made at once reads the bar at 0, and one that is made after the container's microtask reads it at 1093. **At the start of the next frame, before any resize observer of that frame, the bar is at 1093 with nothing of the tab cut off.** So the first frame was drawn with the tab in view. It is the same for both elements and both directions of text, and `first-frame-order` agrees. In Chromium and WebKit, both observers read 1093.

The feature proof's reading of case `b` at `508dbd585` stands: the tab stayed out of view there in the three engines, and Chromium and WebKit don't have this order.

## Finding

### The comment on `resizeObserved` doesn't hold in Firefox: `reviewer-5`, tier C

- **Current behavior.** The comment in `packages/material-x/tests/browser.ts` says that the helper resolves _"after the resize observers that existed before the call have run"_. In Firefox, an observer that existed before the call, and that disconnects and observes again after it, runs later than the helper's. The container's observer does that whenever `start` runs.
- **Why it is a problem.** A row that changes the tabs and calls the helper in the same task reads the bar before the container has moved it, in Firefox alone. My own probe made this mistake.
- **No row is wrong today.** Each row that makes the container observe again waits for a frame before it calls the helper. All 12 mutations fail their rows in Firefox.
- **Required property.** The comment says when the helper's read comes after another observer's in each engine.

## What ran

- **Mutations repeated in the three engines:** all 12 of the element, the four new ones among them ([output](checks/recheck-mutations.txt)). Each fails the rows that the report names, and the same ones in each engine.
- **Mutations read from an earlier record:** the four of the site, which the [feature proof](feature-proof-claude.md) repeated in the three engines. The remediation doesn't change the code that they edit.
- **Unmutated, one engine at a time** ([output](checks/recheck-unmutated.txt)):

| Files | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| material-x: `tests/tabs`, `forwarded-children`, `forwarded-slots`, `roving-children` | 496 pass | 483 pass, 13 skipped | 478 pass, 18 skipped |

- **The site:** the rows of #1173, of #1174 and of the section bar pass in the three engines, 207 in all. The whole files `snapshot-fixture` and `components` in Firefox and WebKit are read from the author's [record](../../tabs-scroll-1/checks/rows.txt), where they pass on the repair with `main` at `994d493ea`. In Chromium they pass in `verify`.
- **Baselines.** The unit draws nothing new, and `verify`'s `chromium` passes. No proposal exists and none is owed.
- **Probe:** [the recheck's](probes/recheck.browser.test.ts.txt), a scratch copy in `tests/tabs/` that I removed.

## Not covered

What the feature proof lists: Safari itself, touch, and the cases that `RD-270` leaves out. The rest of `main`'s changes were read only as an automatic merge.
