# #732, the site's seed picker (S6): feature proof, second recheck

**Files read at `72c0e5909`**, the head of `repo/site-picker-1` and of #732, from `origin`, in slot b. The remediation is `9884fb069..72c0e5909`, one commit. It changes `picker.ts` and `picker.node.test.ts`, and adds the report's [_Remediation of the recheck_](../../site-picker-1/site-picker-report.md#remediation-of-the-recheck), with [`checks/recheck-remediation-mutations-chromium.txt`](../../site-picker-1/checks/recheck-remediation-mutations-chromium.txt). The reviewer wrote this record on 2026-12-14, on the coordinator's task. It rechecks the [first recheck](feature-proof-recheck-claude.md) at `100a421e6`.

**Governing records:** [`repo:RD-170`](../../decisions/RD-170.md), its [plan](../../site-picker-1/site-picker-plan.md), the [feature proof](feature-proof-claude.md) and the first recheck.

**Verdict: not accepted at `72c0e5909`.** `verify` passes on the head, and `recheck-1`, `recheck-2` and `recheck-3` are repaired. The remediation's `toggle` listener adds one finding of tier B:

- **`recheck-4`, tier B:** the popover's `toggle` on opening also removes `.keyed`. When the first arrow key's `keydown` is dispatched before that `toggle`, the class is removed after the arrow key added it. In WebKit the swatch then draws no ring. PK10's WebKit rows depend on that order, and M-pointer failed the ring row in WebKit instead of the pointer row.

## Scope

- **Read:** the remediation's diff, `palette.ts` as the mechanism of PK3's new row, and the remediation's mutation script.
- **Ran,** in slot b at `72c0e5909`, one engine at a time, with nothing else of the reviewer's running, on a machine shared with other slots ([unmutated and CI](checks/recheck-2-unmutated-and-ci.txt), [probes](checks/recheck-2-probes.txt)):
  - **unmutated, in Chromium:** `picker.node.test.ts`, 38 passed. The remediation changes `picker.ts` and the row file, and only this file loads `picker.ts`;
  - **the remediation's four mutations in the three engines,** with its script unchanged ([Chromium](checks/recheck-2-mutations-chromium.txt), [Firefox](checks/recheck-2-mutations-firefox.txt), [WebKit](checks/recheck-2-mutations-webkit.txt));
  - **P11** (the first recheck's) and **P13** (a keyboard-only reopening) in the three engines ([probe](probes/recheck-2-probe.node.test.ts.txt));
  - **P14, P15 and P16** on the order of the opening's `toggle` and the first arrow key ([P14](probes/recheck-2-p14.node.test.ts.txt), [P15](probes/recheck-2-p15.node.test.ts.txt), [P16](probes/recheck-2-p16.node.test.ts.txt)), and PK10 unmutated in WebKit, 5 runs.
- **From CI:** `verify` run [49314907582](https://github.com/ausginer/material-x/actions/runs/49314907582) on `72c0e5909`.
- **Not read:** what the remediation leaves unchanged, which the feature proof and the first recheck cover.

## `verify`

**Passed on `72c0e5909`:** run [49314907582](https://github.com/ausginer/material-x/actions/runs/49314907582). `records` and `deploy` were skipped. `picker.node.test.ts` passed with 38 rows in the `chromium`, `firefox` and `webkit` jobs, and no file failed. So the affected file passes unmutated in Firefox and WebKit.

## Mutations

All four of the remediation's mutations were repeated in Chromium, Firefox and WebKit. Each focuses, closes a popover or reads a count, and the first recheck asked for R1 and R5 in the three engines. The rows that fail:

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| M-close: the popover's `toggle` doesn't remove `.keyed` | PK10 reopening row | PK10 reopening row | PK10 reopening row |
| M-pointer: the press doesn't remove `.keyed` | PK10 pointer row | PK10 pointer row | **PK10 ring row**, and the pointer row passes |
| R5: the count of names not compared | PK8 missing last role | PK8 missing last role | PK8 missing last role |
| R1: Escape returns no focus to the palette icon | PK3 new row | PK3 new row | PK3 new row |

- **M-close, R5 and R1** fail the same row in each engine, as the implementer's Chromium record says. Under R1, PK3's first Escape row passes in the three engines, as its new comment says.
- **M-pointer in WebKit** failed the ring row (_"should draw a focus ring on an element that is not clipped"_): `outlineStyle` was `none` after the arrow key. M-pointer doesn't touch the `keydown` that adds `.keyed`. The pointer row passed. That is `recheck-4`.
- **No mutation is read from the implementer's record alone.** M-keyed and M-compare stand as the first recheck reports them, because the remediation doesn't change their mechanisms.

## The first recheck's findings

- **`recheck-1`, repaired.** The `toggle` removes `.keyed` when the popover closes. P11 in the three engines: after an arrow key, a press outside leaves `.keyed` false, and the swatch that the reopening focuses has no ring and doesn't match `:focus-visible`. After Escape instead, the reopened swatch matches `:focus-visible` and has its ring in the three engines. The new PK10 row follows P11 and fails under M-close in the three engines. P13 shows that WebKit keeps the ring after an arrow key in a keyboard-only reopening. The same listener also runs on opening, which is `recheck-4`.
- **`recheck-2`, repaired.** PK8's _"a missing last role"_ entry keeps the build's roles in order, less the last. Under R5 it fails in the three engines, and the 48 roles that are set show the entry was applied.
- **`recheck-3`, repaired.** The Escape row's comment now says what R1 does: each engine returns focus to the icon, which had it at the opening. The new row opens the popover with `click()` from a script, so the icon has no focus at the opening, and R1 fails it in the three engines. So `palette.focus()` has a witness in each engine, and the report's line agrees.

## Findings

### The opening's `toggle` can remove `.keyed` after the first arrow key: `recheck-4`, tier B

- **Current behavior.** `popover.addEventListener('toggle', unkey)` runs on both of the popover's `toggle` events, opening and closing. The `toggle` is dispatched in a task after `showPopover()`. `palette.ts` focuses the checked swatch synchronously after `showPopover()`. So an arrow key whose `keydown` is dispatched before that task adds `.keyed`, and the `toggle` then removes it. In WebKit, which doesn't match `:focus-visible` after an arrow key, the swatch then has no ring.
- **Evidence.**
  - **P14:** on 12 fresh pages, with PK10's `openPicker` and an ArrowRight, WebKit dispatched `keydown ArrowRight` before `toggle open` 6 times. All 6 read `keyed` false and `outline` `none`, and the other 6 read `solid`. Chromium did the same once in 20 reopenings, still `solid` through `:focus-visible`. Firefox dispatched the `toggle` first in all 32 openings.
  - **P16:** PK10 ring row's steps alone, with no listener added, 30 fresh pages in WebKit: 1 read `outline` `none` with `keyed` false.
  - **M-pointer in WebKit:** the ring row failed with `outlineStyle` `none`, and the pointer row passed. With `.keyed` removed by the `toggle`, the pointer row has no class left for M-pointer to keep.
  - **P15:** the `toggle` follows `showPopover()` by 0 to 8 ms in WebKit, 3 to 11 ms in Chromium and 3 to 9 ms in Firefox, within two frames.
  - CI and 4 of 5 local `-t PK10` runs in WebKit pass. The fifth timed out at 30 s under load and reached no assertion.
- **Why it is a problem.** [Engines in development and in review](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review): M-pointer is caught by its row in Chromium and Firefox and not in WebKit, and no row or contract says why. PK10's ring row in WebKit, the row that witnesses `reviewer-1`'s repair (`RD-170` property 8), and its pointer row depend on whether the `toggle` task runs before Playwright's first key. So they don't give the same result on every run, and a mutation's result in WebKit depends on that order. The visitor's exposure isn't established. A key that a person presses after the popover appears comes after a window of at most two frames, unless the input is queued while the page is busy. So this is tier B, an instrument that the repository relies on and that is unsound.
- **Required property.** After an arrow key, the focused swatch's ring in WebKit doesn't depend on whether the opening's `toggle` was dispatched before that key. PK10's rows give the same result on every run in the three engines, and M-pointer fails PK10's pointer row in each engine.

## Baselines

**No proposal exists at `72c0e5909`, and none is owed.** The remediation changes the site's picker and its row file only. The site has no visual row, and #732 has no `record-baselines` label. The `baselines` pass wasn't launched.

## Next

`recheck-4` returns to the implementer on this branch. It needs no decision. A third recheck reads that remediation, repeats M-pointer, M-close and P14 in the three engines, and reads `verify` on the new head.
