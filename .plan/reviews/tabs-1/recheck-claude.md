# PR #713 — recheck of the tabs' feature proof (`repo:RD-160`, #531), with the baselines proposal PR #714

**Files read at:** `7d4a3ce9d`, the head of PR #713 (`material-x/tabs-1`), from `origin`, checked out detached in slot e. The head didn't change during the recheck. The decisions were read at the same commit.

**Subject:**

- the [feature proof](feature-proof-claude.md) of `d5c109b93`, and its findings reviewer-1 to reviewer-5;
- [`repo:RD-160`](../../decisions/RD-160.md): the ruling on reviewer-2, the owner's answer (a) to 531-Q2 (`b3927d1aa`), the ruling on the state layer, and the witness clause as corrected at `7d4a3ce9d`, with the architect's [recheck](../../tabs-1/checks/531-q2-witness-recheck.txt);
- the remediation: `57dc52240` (reviewer-1, reviewer-3, reviewer-4) and `a2e74a2e4` (531-Q2), with the [report](../../tabs-1/tabs-report.md)'s section _The feature proof's findings, and 531-Q2_;
- PR #714 (`baselines/material-x/tabs-1`, head `57798f256`), recorded on GitHub's runner at `a2e74a2e4`.

The browsers are Playwright's Chromium, Firefox and WebKit, headless, on Linux.

**Verdict on #713: the five findings are fixed, and nothing regresses.** Each fix has rows that fail without it, in each engine that can show it. The affected files pass in the three engines, locally in Chromium and in `verify`'s `firefox` and `webkit` jobs. The recheck raises no new finding.

**Verdict on #714: the images are approved.** Six images are blob-identical to the ones that the feature proof approved. The three that changed are V5, V6's section bar and V8, and their pixels change only in the selected tab's indicator band, which is now drawn over the ring. The `baselines` pass approved them, and I read their pixels (_#714_ below). The nine are pixel-identical to what `verify`'s `chromium` job captured on `7d4a3ce9d`.

## `verify`

Run [48906892159](https://github.com/ausginer/material-x/actions/runs/48906892159) on `7d4a3ce9d` (`pull_request`). `a2e74a2e4` is the last commit that changed more than records, and its run 48905804615 was cancelled when `7d4a3ce9d` was pushed. So the run on the head is the one that counts.

- passed: `scope`, `static`, `system-deps` (3), `measurements`, `docs`, `firefox` and `webkit`. Skipped: `records` and `deploy`;
- **`chromium` failed**, with 1 failed file of 356: `tests/tabs/tabs.visual.browser.test.ts`. Its nine rows V1 to V8 fail with _"No existing reference screenshot found"_ until #714 merges. Nothing else failed: 12528 passed and 28 skipped;
- **`firefox`** passed: 250 files passed and 1 skipped; 9798 tests passed, 1 expected fail, 432 skipped. Among the affected files: `tabs.browser` (36, 5 skipped), `link-tabs.browser` (10, 2 skipped), `tabs-reduced-motion` (14), `tabs.spec.browser` (67), `link-tabs.spec.browser` (22), `core/hidden` (331), `reduced-motion` (94), `parent-child` (30) and `parent-child-sequences` (5);
- **`webkit`** passed: 249 files passed and 2 skipped; 9541 tests passed, 3 expected fails, 687 skipped. The same files passed: `tabs.browser` (36, 5 skipped), `link-tabs.browser` (10, 2 skipped), `tabs-reduced-motion` (14, 5 skipped), `tabs.spec.browser` (67), `link-tabs.spec.browser` (22), `core/hidden`, `reduced-motion`, `parent-child` and `parent-child-sequences`.

The run's conclusion is `failure`, from the `chromium` job's visual rows alone. Merging #714 into `material-x/tabs-1` gives #713 a new head, on which `verify` must pass before anything is accepted.

## Readings

1. **The affected files, unmutated, in Chromium:** `tests/tabs/` without the visual file (`tabs.browser`, `link-tabs.browser`, `tabs-reduced-motion`, `tabs.spec.browser`, `link-tabs.spec.browser`), `reduced-motion` and `core/hidden`: 7 files, 574 passed. The remediation changes only `src/tabs/` and the tabs' test files. The visual file is CI's.

2. **The remediation's mutations, repeated in the three engines.** [`recheck-mutate.py`](probes/recheck-mutate.py) applies each to `packages/material-x/src/tabs/`, and [`run-recheck.sh`](probes/run-recheck.sh) runs the files that it names in one engine and restores the source with `git checkout`. The transcript is [`checks/recheck-mutations.txt`](checks/recheck-mutations.txt). The table counts the failed rows:

   | Mutation | Finding | Chromium | Firefox | WebKit |
   | --- | --- | --- | --- | --- |
   | R1a no `animationend` or `animationcancel` listener | reviewer-1 | 3 | 3 | 3 |
   | R1b no `animationend` listener | reviewer-1 | 2 (the two _after_ rows) | 2 | 2 |
   | R1c no `animationcancel` listener | reviewer-1 | 1 (_during_) | 1 | 1 |
   | R2a the indicator without `position: relative` and `z-index: 1` | reviewer-2, 531-Q2 | 4 | 2 | 2 |
   | R2b the indicator without `z-index: 1` | 531-Q2 | 0 | 0 | 0 |
   | R2c the indicator without `position: relative` | 531-Q2 | 1 (see 3) | 0 | 0 |
   | R3 the bar without `scrollbar-width: none` | reviewer-3 | 0 | 0 | 2 (LTR, RTL: `[60, 48]`) |
   - **R1a to R1c** fail the reviewer-1 rows in each engine, as the report's witnesses say. R1a fails the first row (the container shown again) in Firefox too, where the report's run on the source at `402194e62` passed it. R1a keeps `a2e74a2e4`'s positioned indicator, and Firefox now restarts the animation. Either way, the row fails in each engine without the fix.
   - **R2a** fails the primary tab's and the primary link tab's rows: in Chromium in both modes, and in Firefox and WebKit in the default mode. The secondary tab's rows pass, and so do Firefox's forced colours, where WebKit is skipped. That is the witness clause as `RD-160` corrected it at `7d4a3ce9d`, and the architect's recheck.
   - **R2b and R2c are equivalent mutations.** A positioned indicator with `z-index: auto` is drawn above the native element's outline, and so is a grid item with `z-index: 1`. Each declaration is enough for the property in the three engines. Removing both fails the rows (R2a).
   - **R3** fails T11's new row in WebKit and passes in Chromium and Firefox. The row's comment says why: Playwright's Chromium hides scrollbars, and Firefox draws overlay scrollbars on Linux. `RD-160` property 7 asks for a row that fails in one engine of the gate, and this one does.

   **Repeated in the three engines:** all of them. **Read from the implementer's Chromium record only:** none. The feature proof's mutations M1 to M19 were not repeated: the remediation doesn't touch their mechanisms, and `verify` passes their rows in the three engines on the head.

3. **R2c's one failure in Chromium was not reproduced.** In the batch run, R2c failed the _during_ row of reviewer-1 in Chromium once: the indicator still had its animation, at 24px against 624px. R2c can't reach that row's tabs. They are secondary tabs, whose `.indicator` is `position: absolute` in its own rule. The row passed in 8 further runs with R2c applied, and unmutated in 20 runs in Chromium, 12 in Firefox and 12 in WebKit ([transcript](checks/recheck-repeats.txt)). It also passed in `verify`'s three engines. That is one failure in 29 Chromium runs, which doesn't establish an unsound row. If it fails in CI, it is the first place to look: the _during_ row hides the container in the frame after the selection, while its motion runs.

4. **Code read against the findings.**
   - **reviewer-1:** `useTabBehavior` removes the custom state named after the ended or cancelled animation (`TabCore.ts`). The two states are named after their keyframes (`indicator-motion`, `indicator-motion-again`, in the tab's sheet). The build doesn't rename keyframes: `vite-custom-element-assets` runs Lightning CSS without CSS modules. A motion that starts while another runs still starts over: the row _"should move it again when the page selects another tab during the motion"_ passes in the three engines, and so does R1c's _during_ row with the fix in place.
   - **reviewer-2 / 531-Q2:** the ring's thickness, colour, offset, shape and `:focus-visible` condition don't change, and neither do T9's rows. The indicator's size, place and motion don't change: V1 to V4, V6's primary tabs and V7 are blob-identical.
   - **reviewer-3:** the `::-webkit-scrollbar` rule is deleted. `scrollbar-width` is in current Baseline, which is material-x's floor before 1.0.0 (`CONTRIBUTING.md`, _Language and platform_), and WebKit's styled scrollbar takes no block size with it (R3).
   - **reviewer-4:** `useTabsBehavior`'s comment names the engines that round, Chromium and WebKit, and says that Firefox keeps the fraction. The report says the same.
   - **reviewer-5:** #713's description names #714 and the images recorded again. The report's _Not done_ names #714, and its remediation section gives `verify`'s state on `d5c109b93` and leaves its own head's run to the coordinator. The run is the one above.

5. **The Material 3 tabs page.** Its _Primary tabs states_ figure (`specs-3`), _Focused (active destination)_, draws the active indicator visible below a focused, selected tab's ring, in light and dark. That agrees with 531-Q2 (a): the selected tab keeps its indicator while it has the ring. The figure's ring has rounded corners and stops above the indicator, so it doesn't overlap it. The token offset and the tab's rectangular shape are `RD-160`'s and the plan's (F4), and the owner chose (a) over (b), which moves the ring off its token. So the difference is the record's choice, not a defect of the images.

## #714

The proposal is one commit, `57798f256`, on `a2e74a2e4`, and adds the nine images. Its base, `material-x/tabs-1`, is one records-only commit ahead of it (`7d4a3ce9d`). Readings: [`checks/recheck-visual.txt`](checks/recheck-visual.txt).

- **Unchanged:** `tabs-primary-icons` (V1), `tabs-placement` (V2), `tabs-secondary-icons` (V3), `tabs-scrollable-panel` (V4), `tabs-primary-icons-rtl` (V6) and `tabs-placement-forced-colors` (V7) have the same blob as at `a6511baac`, which the feature proof approved.
- **Changed:** `link-tabs-section-bar` (V5), `link-tabs-section-bar-rtl` (V6) and `link-tabs-section-bar-forced-colors` (V8). In each, 483 pixels change, in rows 45 to 47, across 161 columns (x 122–282, or 717–877 in RTL): the selected tab's indicator band, and nothing else.
  - **V5 and V6:** the band is now `#4c662b`, the indicator's `primary` (`rgb(76, 102, 43)`, as the 531-Q2 rows read it), where the ring's `#576245` covered it before. The two end columns are blended, from the indicator's rounded top corners. The ring is drawn beside the indicator on the bottom edge (x 108 and 298) and on the other three sides.
  - **V8:** the band is now `#000000`, `CanvasText`, where it was the ring's `rgba(5, 0, 73, 0.8)` over the indicator (`#04003a`). The ring (`#37336d`) shows beside the indicator and on the other sides, and the divider is black in row 48.
- **The `baselines` pass**, launched on the proposal (#714, base `material-x/tabs-1`, recorded at `a2e74a2e4`), approved all nine images with no defect. It read them against rows V1 to V8, `RD-160` property 7, and the text of `m3-spec/pages/components/tabs.md`: its token tables, anatomy and measurements. It opened none of the page's figures. Its approval of V5, V6 and V8 is against the rows and the page's text. I opened `specs-3` and `specs-8` for those three (reading 5). The other six were approved by the feature proof, and this recheck confirms only that they are unchanged.
- **Against `verify`:** each of the nine is pixel-identical to the `chromium` job's capture on `7d4a3ce9d` (run 48906892159, artifact `screenshots`).

## Findings

None. reviewer-1 to reviewer-5 are fixed at `7d4a3ce9d`, each with the rows or the text above, and the recheck found nothing that regresses.

## Scope

**Covered:** the five findings against the remediation's source, rows and record; the mutations R1a–R3 in the three engines; the reviewer-1 rows repeated in the three engines; `verify` on the head; #714's nine images, through blob comparison, the `baselines` pass, the changed images' pixels, the page's states and active-indicator figures, and `verify`'s captures.

**Not covered:** the feature proof's mutations M1 to M19, which the remediation doesn't touch; the selected primary tab's indicator above the state layer, which `RD-160` rules not a defect, beyond the rows that pass; Firefox's and WebKit's accessibility trees; a screen reader; the Storybook page.

## Handoff

- **Reviewed:** `7d4a3ce9d`. `verify` run 48906892159: `chromium` failed on the nine visual rows only, and `firefox` and `webkit` passed.
- **#713:** the five findings are fixed, and no new finding.
- **#714:** approved: six images unchanged, and V5, V6's section bar and V8 drawn as 531-Q2 (a) asks.
- **Next:** #714 merges into `material-x/tabs-1`, and `verify` must pass on the new head before #713 is accepted.
