# PR #557 — feature proof of material-x in forced colors (#240 r1, `repo:RD-123` properties 1 to 10)

**Files read at:** `e40026037`, the head of PR #557 (`material-x/forced-colors-1`), in worktree g, clean. The unit's source change is fifteen sheets, from the merge base `6be37e8a5` to `e40026037`, all inside `@media (forced-colors: active)`.

**Subject:**

- #240 at revision 1, read with `.scripts/finding.ts 240 r1`: the contract and its witnesses 1 to 10;
- [`repo:RD-123`](../../decisions/RD-123.md) at `e40026037`, properties 1 to 10. Property 11 (#546, #525) and property 12 (`accessibility.md`) are outside this unit;
- [the plan](../../forced-colors-1/forced-colors-plan.md) and [the implementer's report](../../forced-colors-1/forced-colors-report.md), with `checks/rows-at-base.txt` and the survey at the head;
- the baselines proposal, PR #558.

Evidence: [`checks/readings.txt`](checks/readings.txt), [`checks/mutations.txt`](checks/mutations.txt), and the probes in [`probes/`](probes/). The browsers are Playwright's Chromium 158 and Firefox 159, headless, on Linux. WebKit has no forced-colors emulation.

**Verdict: findings. Nothing is accepted.** The rules do what `RD-123` properties 3 to 9 ask, in Chromium and Firefox. `verify` fails on the head, the baselines proposal has none of the unit's images, and one deviation from property 2 reaches content that the rules don't color.

- reviewer-1 (A): in a selected or checked part, slotted content keeps the page's own colors under forced colors;
- reviewer-2 (B): the baselines proposal leaves out the 24 forced-colors images, so `verify` can't pass and the images can't be inspected;
- reviewer-3 (B): no row reads a selected `mx-option`'s content, or a disabled selected option;
- reviewer-4 (B): the indeterminate checkbox's pixel row doesn't catch the backplate in Firefox;
- reviewer-5 (C): three of the report's claims don't hold at the head;
- reviewer-6 (C, for the architect): #240's witness rule "fails at the base, except where it says otherwise" doesn't fit 37 of the rows.

## `verify` and the baselines run

**`verify`**, run [47544832609](https://github.com/ausginer/material-x/actions/runs/47544832609) on `e40026037`, the full run, **failed** ([readings](checks/readings.txt) §3):

- `chromium` failed: 25 of 8348 rows. 24 are every row of `forced-colors.visual.browser.test.ts`, with _No existing reference screenshot found._ The 25th is `navigation-bar.visual.browser.test.ts`'s forced-colors row, whose new image is in #558 and shows `RD-123` property 4. Every other row passed, `forced-colors.spec.browser.test.ts`'s 127 included.
- `firefox` passed. `forced-colors.spec.browser.test.ts` passed its 127 rows, and every affected file passed. The skipped file is `axe.browser.test.ts`, which runs in Chromium only.
- `webkit` passed. `forced-colors.spec.browser.test.ts` skips its 127 rows there by design (`describe.skipIf(server.browser === 'webkit')`), and every other affected file passed.

So the Firefox and WebKit verdicts are read, and the Chromium job fails on the visual rows alone: reviewer-2.

**The baselines run**, [47544876199](https://github.com/ausginer/material-x/actions/runs/47544876199), wrote all 24 forced-colors images and proposed two other images as PR #558 (reviewer-2).

## Readings

1. **The affected files, unmutated, in Chromium:** the eleven test directories of the changed elements, `forced-colors.spec.browser.test.ts` and `axe.browser.test.ts`: 52 files, 3193 passed, 1 skipped. `forced-colors.spec.browser.test.ts` alone: 127 of 127 in each of five whole-file runs. Visual rows are CI's.
2. **The mutations**, one engine at a time ([transcript](checks/mutations.txt), [script](probes/mutate.ts.txt)): 34, each removing one declaration of the fifteen sheets, each run against the whole row file in Chromium and in Firefox. In WebKit the file skips all its rows, so a mutation there tests nothing.

   **Caught in both engines, by the same rows:**
   - property 3: the button family's edge, the disabled edge color, the FAB's edge and its disabled color, the card, the menu's surface, the contained loading indicator;
   - property 4: the checked button's fill, the disabled checked button, the selected list item's fill and content, the navigation indicator, the selected option's fill, the checked checkbox, the disabled checked checkbox;
   - property 5: the disabled menu item, which also reaches the disabled option;
   - property 6: the filled and the outlined field's dashed edge, the checkbox's dashed edge;
   - property 7: the active option's outline;
   - property 8: the arrow and the disabled arrow;
   - property 9: the edges of the lifted item and of the drop zone.

   **Caught in one engine and not in the other:** the checkbox mark's `forced-color-adjust: none`. Chromium fails both pixel rows, and Firefox only the checked one: reviewer-4.

   **Survived in both engines:**
   - `forced-color-adjust: none` on the checked button's `.host`, the selected list item's slots, the selected navigation item's icon and label, and the selected option's slots. The spec rows read computed colors, which don't show the backplate. Only the visual rows can show it, and they have no baselines (reviewer-2);
   - the selected option's `HighlightText` content, and the disabled selected option's fill (reviewer-3);
   - the disabled list item's `GrayText` content, and the disabled field's and outlined field's `GrayText` edge. `RD-123` property 5 asks for them, and #240's witness 4 names only the menu item and the option;
   - the lifted item's `background-color: Canvas`. Both engines force the lifted item's background to `Canvas` without it, so under emulation the mutation is equivalent.

   **Read from the implementer's record and not repeated:** the witness run of the fifteen sheets at `9a0357551` ([transcript](../../forced-colors-1/checks/rows-at-base.txt)). Its count is the report's: 174 of 254 fail. The 80 that pass are, per engine, 30 container box rows, 6 field box rows, 3 no-edge rows and the unchecked checkbox's edge row (reviewer-6).

3. **Slotted author colors** ([probe](probes/slotted-colors.probe.ts.txt), [readings](checks/readings.txt) §1), the same in Chromium and Firefox: reviewer-1.
4. **A flaky row?** In one Chromium mutation run, the drop-zone row failed although the mutation doesn't touch it. It passed in the other 33 mutation runs, 6 runs of the sortable rows alone and the 5 whole-file runs, and in CI. It isn't reproduced, and it isn't a finding.
5. **Sizes** ([readings](checks/readings.txt) §6): each element row's change equals the report's. `complete` grows by 499 B at `e40026037`, not 633 B (reviewer-5).

## The implementer's claims

- **One deviation, `forced-color-adjust: none` for Chromium's backplate:** present on the five parts the report lists. The backplate is real in both engines: without the mark's `none`, the checked box paints 0 pixels in Chromium and 72 in Firefox, against 314 and 315. Three of the parts reach content that the rules don't color: reviewer-1. No ruling of the architect on the deviation is in `RD-123` or #240. [`findings.md`](../../../.agents/docs/findings.md#writers) asks for one before the review, and the plan's stopping boundary names this case: _an engine draws a system color that a row reads as something else_.
- **Filled, elevated and outlined cards look the same:** confirmed in the survey at the head, cells 80 to 82. It follows from `RD-123` property 3 as written: filled and elevated cards take a 1px `CanvasText` edge, and the outlined card's 1px outline is forced to `CanvasText`. It is not a defect. Whether the outlined card should differ is the architect's question, and nothing in #240 asks for it.
- **The error edge is dashed, five field forms:** confirmed. The rows pass in both engines, and the dashed declarations' mutations fail them. The five forms are rest, focused, disabled, error and error with focus. Rest and disabled differ by color alone, which property 6 allows. The patch for `accessibility.md` says _four forms_, which counts the same states without rest.
- **127 rows, 174 of 254 failing at the base:** confirmed from the transcript, and 127 pass at the head in Chromium locally and in CI's Firefox.
- **+633 B brotli:** true of the tree the report measured. At the reviewed head it is +499 B (reviewer-5).

## Baselines

**The `baselines` pass of `repo:RD-112` was not run.** No agent type `baselines` exists in this session or in worktree g: `.claude/agents/baselines.md` exists only on `repo/baseline-review-1`, which isn't merged (#535). **The inspection is pending.**

**The proposal, PR #558** (base `material-x/forced-colors-1`, recorded commit `e40026037`, head `d7261d674`), holds two images and none of the 24 forced-colors images (reviewer-2). I viewed both images, against `e40026037`'s:

- `navigation-bar-forced-colors-chromium-linux.png`: 1620 pixels differ, all within the selected item. The new image draws the selected item's indicator as a `Highlight` fill under a `HighlightText` icon, as `RD-123` property 4 asks. No defect.
- `split-button-sizes-chromium-linux.png`: a row that doesn't emulate forced colors. 5 pixels differ, by at most 9 of 255 in a channel, scattered along edges. No rule of the unit applies without the preference, and the same row failed by four edge pixels on unchanged code before (#552). It is #552's noise, not this unit's change. But #240's witness 1 says that the proposal changes no image of a row that doesn't emulate forced colors, and this proposal does.

The error form can't be inspected: its images aren't in the proposal.

## Findings

### reviewer-1 (A) — slotted content keeps the page's colors in a selected or checked part

- **Current behavior.** Under forced colors, `forced-color-adjust: none` is set on a checked button's `.host`, a selected list item's slots, a selected navigation item's icon and horizontal label, and a selected option's slots. The property inherits into the slotted light-DOM content. Content that has its own color keeps the page's color instead of the user's:
  - a `<span style="color: rgb(200, 0, 0)">` in a selected `mx-list-button-item`'s default or support slot, in a checked `mx-switch-button`'s label, in a selected horizontal `mx-navigation-item`'s label, and in a selected `mx-option`, computes `rgb(200, 0, 0)`, `forced-color-adjust: none`, in Chromium and in Firefox;
  - the same span in an unselected item or an unchecked button computes `rgb(0, 0, 0)` (`CanvasText`), `forced-color-adjust: auto`.

  The rules color the slot elements and `::slotted(*)`, but not their descendants or the nested elements' shadow content. A trailing `mx-checkbox` in a selected list item is one such element.

- **Why it is a problem.** `RD-123` property 2: _"`forced-color-adjust: none` is set only on a part that the rule draws entirely in system colors, so the user's colors still reach everything else."_ These parts hold content that the rule doesn't draw. Its _Rejected_ list refuses `none` on the host because _"the user's text colors would no longer reach the slotted content"_, and this is that outcome for every selected or checked element. A contrast-theme user sees the page's colors on a `Highlight` fill, with no contrast guaranteed.
- **Evidence.** [Probe](probes/slotted-colors.probe.ts.txt), [readings](checks/readings.txt) §1. The avatars and media of a list item are put back to `auto`, and nothing else is.
- **Required property.** `RD-123` property 2 as written: the user's forced colors reach every slotted descendant that the rule doesn't draw in system colors. This must also hold where the content sits on a fill, and the content must stay visible there (property 4).
- **Route.** The architect. The backplate makes property 2 and property 4 pull against each other for slotted text. Whether `none` may reach slotted content, and how far, is a contract call, and the deviation has no ruling yet.

### reviewer-2 (B) — the baselines proposal leaves out the unit's 24 images, so `verify` can't pass

- **Current behavior.** `tests/forced-colors.visual.browser.test.ts` sits at the root of `tests/`, so its images go to `tests/__screenshots__/forced-colors.visual.browser.test.ts/`. `baselines.yml` collects with the pathspec `'packages/*/tests/**/__screenshots__/**'`, and that pathspec doesn't match a `__screenshots__` folder directly under `tests/`. The record step wrote the 24 images, its 24 rows passed with `--update`, and the collect step listed only the split button's and the navigation bar's images. Reproduced in a scratch repository ([readings](checks/readings.txt) §4). The workflow's refusal pattern, `packages/[^/]+/tests/([^/]+/)*__screenshots__/…`, does accept the path.
- **Why it is a problem.**
  - `verify` fails on the head with 24 _No existing reference screenshot found._ Merging #558 doesn't change that, and a new `record-baselines` run proposes the same two files.
  - #240's witness 9 (the owner reviews the images after `repo:RD-112`'s inspection) can't be met, and the error form can't be seen.
  - The backplate's mechanism on four parts is witnessed only by these images (Readings 2).
  - The report and the pull request say the images await `record-baselines`, which can't deliver them.
- **Evidence.** [Run 47544876199](https://github.com/ausginer/material-x/actions/runs/47544876199)'s record and collect steps, [run 47544832609](https://github.com/ausginer/material-x/actions/runs/47544832609)'s `chromium` job, PR #558's file list.
- **Required property.** The unit's proposal holds every image that its visual rows write, and `verify` passes on the head.
- **Route.** The coordinator and the architect. The workflow's pathspec is `.github/`, and a unit that changes `.github/` can't take `record-baselines` (`handoff.md`). The file's place is the implementer's. Which to change is not this review's call.

### reviewer-3 (B) — no row reads a selected option's content, or a disabled selected option

- **Current behavior.** The open-select rows read a selected `mx-option`'s `background-color` and outline, and not its content color. No row mounts a selected disabled option. With `--_item-label-color: HighlightText` removed, or with the disabled selected option's `background-color: GrayText` removed, all 127 rows pass in Chromium and in Firefox.
- **Why it is a problem.** #240's witness 3: _"for each selected state that it lists, … the container or indicator is `Highlight` and its content `HighlightText`, and a disabled selected one is `GrayText` with `Canvas` content."_ `RD-123` property 4 lists `mx-option` when selected. The rule exists, but no row would fail without it.
- **Evidence.** [Mutations](checks/mutations.txt) M4-option-content and M4-option-disabled-selected.
- **Required property.** A row that fails without the selected option's `HighlightText` content, and one that fails without the disabled selected option's `GrayText` fill and `Canvas` content, in each engine that emulates forced colors.

### reviewer-4 (B) — the indeterminate checkbox's pixel row doesn't catch the backplate in Firefox

- **Current behavior.** _should paint the indeterminate box_ counts non-white pixels and asks for more than 81. Without the mark's `forced-color-adjust: none`, the indeterminate box paints 108 pixels in Firefox, against 306 at the head, and the row passes. In Chromium it paints 0, and the row fails. The row's comment says that _Chromium_ paints the backplate. Firefox loses about two thirds of the box too: the checked box drops from 315 to 72 pixels.
- **Why it is a problem.** The row catches the mutation in one engine and not in the other, and neither the row nor the contract says why. The comment states the defect as Chromium's alone, but it is visible in Firefox.
- **Evidence.** [Probe](probes/checkbox-paint.probe.ts.txt), [readings](checks/readings.txt) §2, [mutations](checks/mutations.txt) M4-checkbox-mark-adjust.
- **Required property.** The pixel rows fail without the mark's `forced-color-adjust: none` for the checked and the indeterminate box in both engines, and their comment states what the engines do.

### reviewer-5 (C) — three of the report's claims don't hold at the head

- **The image count:** _"20 images"_ in the report, and _"adds 20 new images"_ in the pull request. The file has 24 rows and writes 24 images (the record step's _24 tests_, and `verify`'s 24 failures).
- **The existing images:** _"No existing visual row changes (`RF-133` row 1), since no rule applies without the preference."_ `navigation-bar-forced-colors-chromium-linux.png` changes, as property 4 asks. The image does emulate forced colors, so witness 1 holds for it, but the sentence doesn't.
- **The size:** _"The whole bundle grows by 633 B"_ is measured on the tree before the merge of `0ea880bbf`. At `e40026037` the same fifteen sheets add 499 B to `complete`, and every element row is as reported.
- **Why it matters.** The report is the record that the acceptance reads.
- **Required property.** The report states the count, the images that change and the size at the head that the pull request proposes.

### reviewer-6 (C, for the architect) — the witness rule on failing at the base doesn't fit 37 rows

- **Current behavior.** #240's _Required property_ says that each spec row _"fails at `9a0357551`'s styles in each engine it runs in, except where it says otherwise"_. It names only the no-edge rows as an exception. Per engine, 36 box rows (30 containers, 6 error fields) and the unchecked checkbox's edge row also pass at the base. They can't fail there: the base doesn't move a box, and the engines already force the unchecked box's border to `CanvasText`.
- **Why it matters.** Read literally, 37 rows per engine don't meet the witness rule. They are regression rows for _"the element's box is the same"_ and for _"an unchecked box keeps its `CanvasText` edge"_, which state what already holds.
- **Required property.** #240's text and the rows agree on which rows fail at the base. This is a wording question for the architect, not a defect of the rows.

## Scope

- **Covered:** properties 1 to 10 against the fifteen sheets and the two test files. CI's three engines. The local Chromium runs and the mutations in Chromium and Firefox. The slotted-color and checkbox probes in both engines. The two images of #558. The sizes at the head.
- **Not covered:**
  - the 24 forced-colors images, which no proposal holds;
  - the `baselines` pass;
  - WebKit, Safari, Windows and a real contrast theme;
  - property 1's pixels for every non-forced row, beyond #558's file list and `verify`'s run;
  - property 11 and property 12;
  - the four `forced-color-adjust` parts other than the checkbox's, whose rendering only the missing images show;
  - the dark palette's images. The survey at the head has one in Chromium, and the visual rows use the light palette.
