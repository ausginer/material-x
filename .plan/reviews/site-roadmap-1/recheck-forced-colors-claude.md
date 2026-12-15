# The site's Roadmap page (#735, `repo:RD-169`): recheck of the card links' forced-colors edge

**Files were read at:** `bc1f83301` (`repo/site-roadmap-1`, slot `f`, clean), PR #735. **Remediation reviewed:** `d7d9f9a8c..bc1f83301`, one commit. In `packages/` it changes only `roadmap.styles.css`: a comment, and `@media (forced-colors: active) { padding: 4px 12px; border: 1px solid; }` nested in `.card-links a`.

**Governing records:** [`repo:RD-169`](../../decisions/RD-169.md); the [plan](../../site-roadmap-1/site-roadmap-plan.md), row RM10; the [feature proof](feature-proof-claude.md) and the [recheck](recheck-claude.md) at `8cc3e02fd`, with its [observation](recheck-claude.md#observation-forced-colors); the implementer's [_Forced colors_](../../site-roadmap-1/site-roadmap-report.md#forced-colors), with [`checks/forced-colors-735.txt`](../../site-roadmap-1/checks/forced-colors-735.txt) and its probe. The owner's choice to have the edge back was relayed by the coordinator and is recorded in that section, not in `RD-169` or the plan.

**Lens:** feature proof, recheck, under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). The recheck repairs nothing and amends no record. The evidence is in [`checks/recheck-forced-colors-735.txt`](checks/recheck-forced-colors-735.txt), and the probe's source is [`checks/forced-colors-edges-probe.node.test.ts.txt`](checks/forced-colors-edges-probe.node.test.ts.txt).

**Verdict: accepted at `bc1f83301`.** The three properties the coordinator named hold. `verify` passes on the head (run [49300081466](https://github.com/ausginer/material-x/actions/runs/49300081466)). The recheck has no findings. One RM10 run in Chromium failed with no log kept, which this change can't have caused (§[RM10](#rm10-stays-stable)).

## Scope

**Covered.**

- **The edge in forced colors:** all 23 card links on `/roadmap/`, at 599px and 1280px, scripts off and on, with forced colors emulated and not, in Chromium, Firefox and WebKit.
- **Normal rendering against `8cc3e02fd`:** each link's pixels with the rule and without it, in the three engines and the same eight configurations.
- **The mutation that removes the mechanism,** `norule`, in the three engines, with `roadmap.node.test.ts` and the probe.
- **RM10 in Chromium:** `roadmap.node.test.ts` whole, and RM10 alone in 37 invocations.
- **CI:** `verify` run 49300081466 on `bc1f83301`.

**Not covered.**

- Forced colors in an operating system's own high-contrast mode. The readings use Playwright's `forcedColors` emulation, whose palette is the engine's default.
- The site's other test files locally. The changed CSS is imported only by the Roadmap page, and CI's three jobs pass every file on the head.
- Visual rows, which are CI's. **Baselines: no proposal exists, and none is owed.** The pull request has no label, the remediation changes no `packages/material-x` file and no visual test, and the site has no visual row. So the `baselines` pass wasn't launched.
- `fmt`, `lint` and `typecheck`, which CI's `static` job ran on the head and passed.
- Everything the recheck accepted at `8cc3e02fd` and that this commit doesn't change. It stands as that recheck reports it.

## The edge in forced colors: holds

- **Chromium and Firefox draw it.** With forced colors emulated, each link's computed `border` is `1px solid` in the forced link colour (`rgb(0, 0, 159)` in Chromium, `rgb(0, 0, 238)` in Firefox), its `box-shadow` is `none`, and its padding is `4px 12px`. The first link's left edge is the link colour, with white on both sides. All four sides are drawn on every link, at both widths, with and without scripts. Where the probe's side count misses a top or bottom, the box starts on a fractional pixel and the same miss appears without forced colors. The screenshots show the four sides.
- **The link keeps its size:** `61.61×30` in Chromium and WebKit and `61.60×30` in Firefox, with forced colors and without.
- **The witness:** with `norule`, the border is `0px none` and the shadow `none`, and no side of any link is drawn in Chromium or Firefox, at either width.
- **WebKit:** Playwright's emulation matches `(forced-colors: active)` in WebKit but doesn't force colours. So the rule's border is drawn in the link's normal colour, `rgb(76, 102, 43)`, and the inset shadow stays inside it. Safari has no forced-colors mode, so no reader sees this. Without the rule, the shadow alone draws the edge there.

## Normal rendering is as at `8cc3e02fd`: holds

`norule`'s `packages/` tree draws what `8cc3e02fd`'s does, because the rest of the diff is a comment. Without forced colors, each of the 23 links is pixel-identical with the rule and without it, in Chromium, Firefox and WebKit, at 599px and 1280px, scripts off and on: 23 of 23 in each of the 12 comparisons. The computed values are unchanged: `border 0px none`, the inset `box-shadow` in `rgb(197, 200, 186)`, `padding 5px 13px`.

## RM10 stays stable

- **The change can't move RM10.** RM10's pages don't emulate forced colors, and there the links draw the same pixels with and without the rule (above). So RM10 measures the same page as at `8cc3e02fd`, and its measurement is unchanged.
- **Runs, Chromium:** `roadmap.node.test.ts` passes, 34 of 34. RM10 alone ran 37 times: 27 passed, 1 failed, and 9 stopped before any test.
- **The 9 stopped runs** are the global setup's build failing in the `site-snapshot` hook, a `page.goto` timeout or a crashed renderer on a spec page, at load averages from 7 to 58 on the shared machine. The implementer's _no tests_ invocation fits the same cause. They test nothing about RM10.
- **The one failure** reported `4 failed | 30 skipped (34)` in the first series, whose logs weren't kept, and nothing of it survives. All four of RM10's tests failed together. Reviewer-1's corner pixels at `4757ea74f` failed single comparisons, so this failure looks different, but its cause isn't established. Twenty-seven runs after it, and CI's `chromium` job, pass. If RM10 fails again with a log, that failure is a new finding against RM10, not against this commit.

## Mutations

One mutation, the one that removes the mechanism. Forced colors are implemented differently by each engine, so it ran in the three, with the whole row file and the probe, and the tree was restored afterwards:

| Mutation | Rows, Chromium / Firefox / WebKit | Probe, Chromium / Firefox / WebKit |
| --- | --- | --- |
| `norule`: the `@media (forced-colors: active)` block removed from `.card-links a` | 34 of 34 pass in each engine | the edge is gone / the edge is gone / no change, because the shadow stays |

No row catches `norule` in any engine, so no engine differs from another for a row. No record requires the edge (§[Observation](#observation-no-row-holds-the-edge)).

**Read from the implementer's record:** `norule` in Chromium, with the first link's left edge drawn and not drawn ([`forced-colors-735.txt`](../../site-roadmap-1/checks/forced-colors-735.txt)), which agrees with the runs above.

## CI

`verify` run [49300081466](https://github.com/ausginer/material-x/actions/runs/49300081466) ran on `bc1f83301`, the reviewed head, and succeeded:

- `chromium`: `Test Files 375 passed (375)`, and `tests/rows/roadmap.node.test.ts (34 tests)` passes.
- `firefox`: `Test Files 266 passed | 1 skipped (267)`, and `tests/rows/roadmap.node.test.ts (34 tests)` passes.
- `webkit`: `Test Files 265 passed | 2 skipped (267)`, and `tests/rows/roadmap.node.test.ts (34 tests)` passes.
- `scope`, `static`, `docs` and `measurements` succeeded. `records` and `deploy` were skipped.

## Observation: no row holds the edge

This is not a finding. The owner's choice is recorded only in the implementer's report and in the stylesheet's comment. `RD-169` and the plan don't require the edge, so nothing fails in any engine when `norule` removes it. If the edge is to stay guarded, a requirement and a row are the architect's, as the implementer's record also says. The verdict doesn't depend on it.

## Next

Nothing for the implementer. The coordinator can treat #735 as accepted at `bc1f83301`, where `verify` passes. If the owner wants the forced-colors edge guarded, that goes to the architect.
