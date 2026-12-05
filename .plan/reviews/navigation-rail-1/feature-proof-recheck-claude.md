# PR #525 — recheck of the feature proof of `mx-navigation-rail` (`repo:RD-105`, #521)

**Files read at:** `11e4f90e3`, the head of PR #525 (`material-x/navigation-rail-1`), from `origin`, checked out detached in slot h. The [feature proof](feature-proof-claude.md) read `7dfd4fb90`. The repair is Mx Implementer B's, up to `11e4f90e3`. The head didn't change during the recheck.

**Subject:**

- the plan's [_Rulings on the feature proof, 2026-12-04_](../../navigation-rail-1/navigation-rail-plan.md#rulings-on-the-feature-proof-2026-12-04), with R9, R15, R16, V3 and the documentation as amended there;
- [`repo:RD-105`](../../decisions/RD-105.md) properties 5 and 7, as amended on 2026-12-04;
- the [report's _Repair of the feature proof, 2026-12-04_](../../navigation-rail-1/navigation-rail-report.md#repair-of-the-feature-proof-2026-12-04) and its rewritten witnesses;
- the change from `7dfd4fb90` to `11e4f90e3`;
- the four baselines that PR #526 (`baselines/material-x/navigation-rail-1`) proposes into the branch, at `9ff1dddb7`.

The browsers are Playwright's Chromium, Firefox and WebKit, headless, on Linux.

**Verdict: findings.** The repair does what each ruling asks, and the element holds `RD-105` properties 5 and 7 as amended, in the three engines. Each repaired mechanism has rows that fail without it, and they fail the same rows in Chromium, Firefox and WebKit. V2 and V3 changed as the rulings expect, and V1 and V4 didn't. Two findings remain, both in what the branch says rather than what the element does:

- recheck-1 (B): the rail's documentation and the item's `badge` slot still put the expanded badge on the icon;
- recheck-2 (C): `RD-105`'s amendment still says it is unimplemented.

**`verify` hasn't passed on the head.** It fails only V1 to V4, which have no baselines on the branch until #526 merges. Nothing is accepted until a run passes on a head that has them.

## `verify`

Run [47444165536](https://github.com/ausginer/material-x/actions/runs/47444165536) on `11e4f90e3` (`pull_request`).

- passed: `scope`, `static`, `system-deps` (3), `docs`, `measurements`, **`firefox`** (6627 passed, 1 expected fail, 301 skipped) and **`webkit`** (6607 passed, 7 expected fail, 315 skipped);
- skipped: `records` and `deploy`;
- **`chromium` failed:** 4 failed, 8242 passed, 16 skipped. The 4 are V1 to V4 in `navigation-rail.visual.browser.test.ts`, which have no reference screenshot on the branch. Every other row passed, and the bar's four visual rows passed against their baselines (R17);
- **the affected files in CI's `firefox` and `webkit` jobs:** in each engine, `navigation-rail.spec.browser.test.ts` (129), `navigation-rail.browser.test.ts` (25, R13's Chromium tree row skipped), `navigation-rail-reduced-motion.browser.test.ts`, `navigation-item.browser.test.ts`, `navigation-item-reduced-motion.browser.test.ts`, `navigation-bar.browser.test.ts`, `navigation-bar.spec.browser.test.ts`, `traits-baseline.browser.test.ts` and `preflight-restore.browser.test.ts` passed. `axe.browser.test.ts` runs in Chromium only. reviewer-1's two R15 rows pass in Firefox now.

## Readings

1. **The affected files, unmutated, in Chromium** ([transcript](checks/recheck-unmutated.txt)): the same 14 files as the feature proof, 477 of 477 passed. That is 11 rows more than at `7dfd4fb90`: R9's rows, and R15's collapse row.

2. **Mutations, repeated in the three engines.** [`mutate-recheck.py`](mutate-recheck.py) applied each mutation to `packages/material-x/src`, ran the rail's spec, browser and reduced-motion files, `navigation-item.browser.test.ts` and `navigation-bar.spec.browser.test.ts` in one engine, and wrote the file back ([transcript](checks/recheck-mutations.txt)). Unmutated, the 254 rows pass in each engine, with R13's tree row skipped outside Chromium. **Each mutation fails the same rows in Chromium, Firefox and WebKit.**

   | Mutation | Ruling | Rows that fail, in each engine |
   | --- | --- | --- |
   | R1: `max-inline-size` under `[expanded]` only, as at `7dfd4fb90` | reviewer-3 | 1: R15's collapse row from 480px |
   | R2: `max-inline-size` removed | reviewer-3 | 2: the collapse row and R2's 480px row |
   | R3: the transition removed | reviewer-1 | 3: the timing row, the tenth row and the row back |
   | R4: the reduced-motion rule removed | reviewer-2 | 1: the reduced-motion row |
   | R5: `overflow-y: hidden` | reviewer-4 | 1: R16's row |
   | R6: the rail sets none of the badge's properties | reviewer-5 | 12: R9's expanded rows, the place and the indicator's end, for each badge and direction |
   | R7: the rail's badge properties set on every horizontal item | reviewer-5, R17 | 4: the bar's horizontal badge rows |
   | R8: the horizontal indicator ends at the label's track | reviewer-5 | 19: R9's 6 indicator-end rows, the rail's 4 hugging rows and its wrap row, and the bar's 8 horizontal rows |
   | R9: `--_badge-space` not set | reviewer-5 | 6: R9's expanded place rows |
   | R10: `--_badge-align` not set | reviewer-5 | 6: the same |
   | R11: `--_badge-position` not set, so the badge stays absolute | reviewer-5 | 12: R9's expanded rows |
   | R12: `--_badge-slot-position` not set, so the slot stays absolute | reviewer-5 | 6: R9's indicator-end rows |
   | R13: the badge's slot `display: block` | reviewer-5 | 6: R9's expanded place rows |

   R1 to R7 are the rulings' five witnesses, the transition's and R2's. R8 to R13 are this recheck's, one for each part of the badge's placement. R3 fails the same 3 rows in Firefox as elsewhere, where at `7dfd4fb90` two of them already failed there unmutated. R4 and R5, which survived in Firefox or everywhere at `7dfd4fb90`, now fail in each engine.

   **Read from the implementer's Chromium record:** the plan's witnesses that the repair didn't touch, the rail's values removed, the context's attribute, the expanded box ending with its indicator, the 16px inset, `expressive.fast-spatial`, the internals' role and the FAB's level ([report](../../navigation-rail-1/navigation-rail-report.md#witnesses-1)). The feature proof repeated each in the three engines at `7dfd4fb90`, as W1 to W8. The repair's rows add R9's expanded rows to two of them, the values removed and the context's attribute. This recheck didn't repeat them.

   **No mutation survived.**

3. **The documentation's snippets, applied as a page applies them** ([probe](placement-probe.browser.test.ts), [readings](checks/placement-probe.txt)). The probe reads `placementSnippet`, `widerSnippet` and `mirrorSnippet` from `navigation-rail.mdx` and puts them in the page, with the rail and a `main` 3000px tall. In each engine:
   - on each frame while the rail expands and collapses, `main` starts where the rail ends, and also at `widerSnippet`'s 300px. With `7dfd4fb90`'s snippet, those two rows fail;
   - with the document scrolled 500px, the rail's top is 0 and its height the window's;
   - the snippet's selector gives the expanded menu's icon `scale: -1 1` right to left, and none left to right or collapsed.

4. **The four proposed baselines** (#526, `9ff1dddb7`, recorded on GitHub's runner at `11e4f90e3`), read as images.
   - **V1 and V4 are byte-identical** to #526's at `02b153d7e`, which the feature proof read. The rulings expect them not to change.
   - **V2:** _Favorites_' small badge and _Settings_' `3` follow their labels, centred on them. The selected _Inbox_ indicator hugs its icon and label. The menu draws `menu_open` with its arrow towards the inline start.
   - **V3:** right to left, the badges follow the labels towards the left, and `999+` no longer covers _Settings_. The menu's arrow points to the right, the rail's inline start, so it is mirrored. The badge's text still renders as `+999`, which the feature proof attributed to the bidirectional algorithm and `mx-badge`.
   - V2 and V3 draw `RD-105` properties 3 and 7 as amended, and V3 the plan's amended row.

5. **reviewer-8:** `navigation-item.ts`'s description wraps at 80. In the changed files, only one line is longer than 80, line 166 of the item's sheet, which the repair didn't change.

## The rulings, one by one

| Finding | At `11e4f90e3` |
| --- | --- |
| reviewer-1 | Repaired. `createRail()` reads the rail's box once it is connected. R15's rows pass in Firefox in CI, and R3 fails them in each engine |
| reviewer-2 | Repaired. R4 fails the reduced-motion row in each engine |
| reviewer-3 | Repaired. `max-inline-size` is on every rail. The collapse row samples each frame, and R1 fails it in each engine |
| reviewer-4 | Repaired. R16's row scrolls with the wheel and reads that the document didn't scroll. R5 fails it in each engine |
| reviewer-5 | Repaired in the element and the rows: the expanded badge follows the label, with the item's one template, and the bar's rows and baselines didn't change. The documentation still says otherwise (recheck-1) |
| reviewer-6 | Repaired. The documentation, the story and V3's fixture mirror `menu_open` right to left. V3 draws it |
| reviewer-7 | Repaired. The placement keeps the content beside the rail's actual width, as reading 3 measures |
| reviewer-8 | Repaired |

## Findings

### recheck-1 (B): the rail's documentation and the item's `badge` slot still put the expanded badge on the icon

- **Current behaviour:** at `11e4f90e3`, three places say what `RD-105` property 7 said before its amendment:
  - `src/navigation/navigation-rail.mdx` line 164, _Badges and selection_: _"In both rails, a badge sits at its icon's top trailing corner."_ The `Badges` story below it draws an expanded rail whose badges follow their labels;
  - the same file, line 203, among the deltas from Material 3: _"In the expanded rail, the badge stays at the icon's corner, as the page's figures draw it, rather than beside the label."_ The rail now does what the rail page's _Badges_ text says, so this isn't a delta;
  - `src/navigation/navigation-item.ts` line 63, `@slot badge`: _"An `mx-badge`, placed at the icon's top trailing corner."_ The custom elements manifest carries it into the item's API table, on the navigation bar's page, which the rail's page refers to for the item.
- **Why it is a problem:** `RD-105` property 7, amended: _"In the expanded rail it follows the label, `md.comp.nav-rail.item.horizontal.icon-label-space` after the label's inline end, centred on the label's block."_ A developer who reads the page or the API table is told where the badge isn't, and that the rail differs from Material 3 where it doesn't. The ruling for reviewer-5 changed where the badge is, and the plan's status line names the documentation pages among what it amended.
- **Evidence:** the three lines at `11e4f90e3`, and V2 and V3 in #526.
- **Required property:** the documentation and the published JSDoc state the badge's place in each rail as `RD-105` property 7 does.

### recheck-2 (C): `RD-105`'s amendment still says it is unimplemented

- **Current behaviour:** `RD-105`'s paragraph _"Amended 2026-12-04, before merge, by the architect"_ ends _"**Unimplemented:** the plan's rulings on the feature proof are ready for an implementer on this branch."_ `11e4f90e3` implements that amendment in #525, and the paragraph has no _"**Implemented** by #525"_.
- **Why it is a problem:** [`documentation.md` §6](../../../.agents/docs/documentation.md#a-decisions-status): _"The pull request that implements a decision, or one of its amendments, updates that sentence itself"_, and _"A review reads the sentence. A pull request that implements a decision and leaves its status unimplemented has a finding."_ No consumer sees the record, and no instrument reads the sentence.
- **Evidence:** `.plan/decisions/RD-105.md` at `11e4f90e3`, the paragraph after the decision's heading.
- **Required property:** the amendment's status sentence says that #525 implements it.

## Scope and limits

- **Covered:** each ruling against the change; `RD-105` properties 5 and 7 as amended, through the rows and 13 mutations in the three engines; the documentation's placement, wider-width and mirror snippets, rendered in the three engines; V1 to V4 as proposed in #526 at `9ff1dddb7`, read as images and compared with `02b153d7e`; the decision's status sentence.
- **Not covered:** the visual rows' runs, which are CI's; the stories rendered in Storybook; the size reading, which the report gives and this recheck didn't repeat; the witnesses that the repair didn't touch, read from the implementer's record (reading 2).
- **Scratch:** the probe ran from `tests/navigation/` as `zz-placement-probe.browser.test.ts` and was removed. Each mutation's file was written back from its saved text. Slot h's tree was clean before and after the runs, apart from this record.
