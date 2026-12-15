# A prerendered progress indicator carries its loops across its upgrade — report

Implements #744 r0 on `material-x/progress-upgrade-1`, from `origin/main` at `e1be99747`. It reads `repo:RD-143` on `main`, and `repo:RD-175` at `origin/repo/site-components-1`. Written by the implementer on 2026-12-14. The indicators' sources at `e1be99747` are as at `b0e41a563`. Every reading below is Chromium's. Firefox and WebKit are CI's `verify`.

## The change

- **`packages/material-x/src/progress-indicator/ProgressIndicatorCore.ts`** gains `readLoopTimes` and `restoreLoopTimes`:
  - `readLoopTimes` reads the current time of each infinite CSS animation that a list of nodes runs.
  - `restoreLoopTimes` gives that time, in a microtask, to the animation of the same name on the node at the same index of a second list. The microtask comes after the upgrade's attribute and connection callbacks, which set the states that start the animations, such as `wavy`.
- **The two indicators.** Each one reads its declarative root's looping nodes before `useProgressIndicatorCore` attaches its root, and passes the nodes of the root that replaces them: `.indicator`, `g` and `.arc` for the circular indicator, and `.indicator` for the linear one. An element without a declarative root reads nothing and queues nothing.
- **Styles, keyframes and templates** don't change. `repo:RD-143` property 4 stands: after the upgrade, the root holds the tree that the script builds.
- **Rows.** `tests/progress-indicator/progress-indicator-upgrade.browser.test.ts` holds the two definitions back. It serializes an upgraded copy of each indicator as the site's snapshot does: the sheets' rules, each `:state(x)` read as the host's marker attribute, then the tree. It puts six hosts with those declarative roots into the document and lets 20 frames pass. Then it defines the two names, which upgrades all six hosts. It reads each infinite CSS animation of the host and of the root, by part, name and current time, on the frame of the upgrade and on each of the five frames after it.

## Witnesses

| Property | Rows | Head | Mutation |
| --- | --- | --- | --- |
| 1 | _"should carry each loop of %s %s on from the time that it had reached"_: an indeterminate, a wavy determinate and an indeterminate wavy indicator of each kind | 6 pass | the base's indicators fail all six, for example the circular indicator's `rotation`, `arc-head` and `spins` at 16.7 ms after the upgrade, against 333.3 ms before it |
| 2 | The indicators' browser, spec and a11y rows, unchanged, within the whole `browser` and `spec` projects: 154 files, 8259 passed, 17 skipped | pass | — |

[`checks/mutation-chromium.txt`](checks/mutation-chromium.txt) holds the mutation run and [`checks/suites-chromium.txt`](checks/suites-chromium.txt) the runs at the head. The visual rows compare on CI's runner only, so property 2's visual reading is CI's. The finding's site witness, CR4 in `packages/site/tests/rows/snapshot-rest.node.test.ts`, is on `repo/site-components-1`. It is the components unit's (#743) reading after this unit merges, as the coordinator's task says, and isn't read here.

## Size

Brotli bytes, from `aube exec just size --json` at the head and with `src/progress-indicator` at `e1be99747` ([`checks/size.txt`](checks/size.txt)):

| Row                                              |  Base |  Head |    Δ |
| ------------------------------------------------ | ----: | ----: | ---: |
| `progress-indicator/linear-progress-indicator`   |  2933 |  3085 | +152 |
| `progress-indicator/circular-progress-indicator` |  3486 |  3662 | +176 |
| `complete`                                       | 54477 | 54630 | +153 |

The other 53 rows are equal, so no other element pays. No row has a ceiling here.

## The choice of place

The finding allows the indicators' code or the upgrade of a prerendered root. A carry in `@ydinjs/core`'s `useShadowDOM`, beside its focus carry, would cover any element, including a later one whose root's nodes loop. Every element would pay for it, although these two are the only elements that loop on a node of their root: `mx-loading-indicator` loops on `:host::before`, which the upgrade keeps. The carry stays with the two indicators (`CONTRIBUTING.md` §7). A later element that loops on a node of its root needs the same two calls, and `repo:RD-175` property 3's row would find one that lacks them. The architect may prefer the general place.

## Not read

- Firefox and WebKit, which CI's `verify` runs on the pull request's head.
- The site's CR4, as above.
