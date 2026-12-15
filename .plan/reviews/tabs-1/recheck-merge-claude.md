# PR #713 — recheck of its merge of main at `764230117`

**Files read at:** `764230117`, the head of PR #713 (`material-x/tabs-1`), from `origin`, checked out detached in slot e. The head didn't change during the recheck.

**Subject:** the merge commit `764230117` alone. Its first parent, `f80b614a5`, is #714's nine baselines merged onto `408f24781`, the [recheck](recheck-claude.md) that accepted #713 at `7d4a3ce9d`. Its second parent is `origin/main` at `315654595`. The merge base is `f59553231`. Main brings #704 (`mx-tooltip`, `mx-rich-tooltip`), #717, #718, #719, #721 and #724.

What must hold: the merge loses or alters neither #713's nor main's behaviour, tests or records. The traits snapshot changes exactly as the two units' traits imply. Nothing enters the branch beyond main's changes.

The browsers are Playwright's Chromium, Firefox and WebKit, headless, on Linux. Readings: [`checks/merge-recheck.txt`](checks/merge-recheck.txt).

**Verdict: #713 is accepted at `764230117`.** The merge is git's automatic merge, except for three conflicts and the regenerated snapshot. Each conflict is resolved by keeping both sides' text. In the ten files that both sides change, the merge keeps each side's changed lines exactly. The snapshot is the union of the parents' snapshots, with the other unit's flag set to `false`. `verify` passes on the head. The recheck raises no finding.

## `verify`

Run [49035998282](https://github.com/ausginer/material-x/actions/runs/49035998282) on `764230117` (`pull_request`) **passed**. `scope`, `static`, `system-deps` (3), `measurements`, `docs`, `chromium`, `firefox` and `webkit` passed, and `records` and `deploy` were skipped.

- **`chromium`:** 369 files passed. 12889 tests passed and 30 were skipped. `tabs.visual.browser` passes its 9 rows, and `tooltip.visual.browser` its 8.
- **`firefox`:** 261 files passed and 1 was skipped. 10095 tests passed, 12 were expected fails and 446 were skipped.
- **`webkit`:** 260 files passed and 2 were skipped. 9847 tests passed, 3 were expected fails and 703 were skipped.
- **The affected files pass in `firefox` and `webkit`:** `traits-baseline` (1), `core/hidden` (343), `reduced-motion` (95), `tabs.browser` (36, 5 skipped), `link-tabs.browser` (10, 2 skipped), `tabs-reduced-motion` (14, with 5 skipped in WebKit), `tabs.spec.browser` (67), `link-tabs.spec.browser` (22), and the tooltip files. `axe.browser` runs in Chromium only (`describe.runIf(server.browser === 'chromium')`), at both parents as at the merge, and its 159 rows pass there.

## Readings

1. **What the merge resolves by hand.** `git show --remerge-diff 764230117` lists four files, and every other file is git's automatic merge:
   - `src/react.ts`: main's `TooltipJSX` and `RichTooltipJSX` follow #713's five tab JSX types. The markers are removed, and a blank line separates the two blocks.
   - `tests/axe.browser.test.ts`: #713's `TABS_HTML` is closed, and main's `RICH_TOOLTIP_CONTENT` and `showTooltip` follow it.
   - `tests/core/hidden.browser.test.ts`: #713's `TabPanel` import is kept beside main's `RichTooltip` and `Tooltip` imports.
   - `tests/__snapshots__/traits-baseline.json`: regenerated (reading 3).

   So nothing enters the branch beyond main's changes and these four resolutions.

2. **Each side's changes survive in the files that both sides change.** The ten files are `files.json`, `package.json`, `preflight-restore.css`, `src/react.ts`, and the tests `axe.browser`, `core/hidden.browser`, `reduced-motion.browser`, `support/visual-contracts.node`, `support/visual-contracts.node.test` and `traits-baseline.browser`. In each one, the changed lines of main's diff from the base equal those of the merge's diff from `f80b614a5`. Likewise, the changed lines of #713's diff from the base equal those of the merge's diff from `315654595`. In `react.ts`, both units' imports, JSX types, `IntrinsicElements` entries and CSS property types are present. The merge changes nothing under `src/tabs/`, `tests/tabs/`, `.plan/tabs-1/`, `.plan/reviews/tabs-1/` or `RD-160`. The tabs source imports nothing that main changes: main changes `core/animations/press`, `core/utils/nativeElements` and `ButtonCore`, and the tabs import none of them.

3. **The traits snapshot is the union of the two units' snapshots.** [`probes/snapshot-union.ts`](probes/snapshot-union.ts) compares each element at the merge with its parents' entries.
   - The base has 48 elements, `f80b614a5` has 53, main has 50, and the merge has 55: the 48, plus #713's `mx-tabs`, `mx-tab`, `mx-tab-panel`, `mx-link-tabs` and `mx-link-tab`, plus main's `mx-tooltip` and `mx-rich-tooltip`.
   - Aside from `TabsLike` and `RichTooltipLike`, every element equals its entry in the parent that changed it. No element of the base is changed by either side.
   - `TabsLike` is `true` on `mx-tabs` and `mx-link-tabs`, as at `f80b614a5`. `RichTooltipLike` is `true` on `mx-rich-tooltip`, as at main. Each flag is `false` on every element that lacked it. That is the five `RichTooltipLike: false` and the two `TabsLike: false` that the remerge diff adds.
   - Every element lists its flags in one order.

4. **Typecheck:** `aube exec just typecheck` at the repository root passes.

5. **The affected files, unmutated, in Chromium (local).** 15 files, with 996 passed and 2 skipped: `traits-baseline`, `axe`, `core/hidden`, `reduced-motion` and `support/visual-contracts.node`, plus `tests/tabs/` and `tests/tooltip/` without their visual files. In the two resolved test files, both units' rows run and pass: `axe.browser` has 10 tabs rows and 3 tooltip rows, and `core/hidden.browser` has 30 tabs rows and 12 tooltip rows.

6. **The snapshot is required, in the three engines.** With either parent's `traits-baseline.json` in place of the merge's, `traits-baseline.browser.test.ts` fails its one row (_should keep the runtime shape of every element_) in Chromium, Firefox and WebKit. That is six runs, and all six fail.

   **Repeated in the three engines:** the two snapshot reversions. **Read from the implementer's Chromium record only:** none. The merge changes no source mechanism of either unit, so the feature proof's and the recheck's source mutations were not repeated. Their rows pass on the head in `verify`'s three engines.

7. **Baselines.** The tabs' `__screenshots__` tree is the same at #714's `57798f256`, at `f80b614a5` and at the merge (`bf689ffe6`), so the images are the ones that the [recheck](recheck-claude.md#714) approved. The merge adds no tabs image. The eight PNGs that it brings are #704's tooltip baselines, from main. `verify`'s `chromium` job passes both visual files against them. No baselines proposal is recorded at the head, and none is owed, so no `baselines` pass ran.

## Findings

None.

## Scope

**Covered:** the merge's resolutions against git's automatic merge; each side's changed lines in the ten files that both sides change; the traits snapshot against its parents; typecheck; the affected files in Chromium locally; the two snapshot reversions in the three engines; `verify` on the head, including the affected files in `firefox` and `webkit` and the visual files in `chromium`.

**Not covered:** #713's and main's content beyond what the merge touches. #713 was accepted at `7d4a3ce9d` with #714's images, and main's units were reviewed on their own pull requests. Main's `.plan/` and `packages/site/` changes were read only as automatic merge results that no conflict touches. A screen reader and the Storybook page were not checked.

## Handoff

- **Reviewed:** `764230117`. `verify` run 49035998282 passed.
- **#713:** accepted at `764230117`, with no finding.
- **Next:** the coordinator arms #713 for merging.
