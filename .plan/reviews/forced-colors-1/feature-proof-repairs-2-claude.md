# PR #557: feature proof of the second repairs (#240 r5, `repo:RD-123`, `repo:RD-127`)

**Files read at:** `1e371e9e7`, the head of PR #557 (`material-x/forced-colors-1`), in slot g on 2026-12-05. The second repairs run from `79c8abcc3`: `58d1a647b`, the architect's [ruling](../../forced-colors-1/forced-colors-plan.md) on my reviewer-3, and `1e371e9e7`, the implementer's repairs. I wrote each mutation into slot g's sources and restored it from `HEAD` after its run, and the tree is clean. Browsers: Playwright's Chromium 158 and Firefox 159, one at a time. WebKit doesn't emulate forced colors, and the row file skips its rows there.

**Subject:**

- #240 at revision 5, read with `.scripts/finding.ts 240 r5`. Amendment 5 gives witness 11 an image row for each of the four kinds of element. Also `RD-123` properties 1 to 11, and `RD-127` as amended;
- the plan's _Ruling on the repairs' feature proof: images in the other parts_;
- the [report](../../forced-colors-1/forced-colors-report.md)'s _The repairs' feature proof_, with `checks/repairs-2-witnesses.txt` and `probes/repairs-2-witnesses.sh`;
- [my feature proof of the repairs](feature-proof-repairs-claude.md) at `3a9a61497`, findings reviewer-1 to reviewer-4;
- the baselines proposal, PR #558, at `5028e0059`.

Evidence: [`checks/repairs-2-1e371e9e7.txt`](checks/repairs-2-1e371e9e7.txt), with [`probes/repairs-2-mutations.sh`](probes/repairs-2-mutations.sh), [`probes/disabled-field-content-2.probe.ts.txt`](probes/disabled-field-content-2.probe.ts.txt) and [`probes/png-colors.mjs.txt`](probes/png-colors.mjs.txt).

**Verdict: the four earlier findings are repaired. Two new findings:**

- reviewer-1 (B): no spec row fails without the disabled field's `GrayText` edge, filled or outlined, in either engine;
- reviewer-2 (C): the fonts README says that only one file loads `keyboard-arrow-down.ttf`.

Everything else that the implementer claims holds in Chromium and Firefox. I approve #558's 26 images. `verify` fails only on the 26 visual rows whose images #558 holds.

## `verify`

Run [47570425687](https://github.com/ausginer/material-x/actions/runs/47570425687) on `1e371e9e7` (`pull_request`) **failed**, in `chromium` alone ([transcript](checks/repairs-2-1e371e9e7.txt) §1):

- `chromium` (145831993504): 26 of 9326 rows fail, all of them visual:
  - the 24 rows of `forced-colors.visual.browser.test.ts`;
  - the forced-colors rows of `navigation-bar` and `navigation-rail`.

  #558 holds all 26 images. This time the split button's _"sizes, closed and open"_ (#552) passed. The affected files pass: `forced-colors.spec.browser` (180), the browser and spec files of `tests/select` and `tests/text-field`, and `axe.browser` (119).

- `firefox` (145831993479): 192 files pass and 1 is skipped (`axe.browser`, which runs only in Chromium). The affected files pass, `forced-colors.spec.browser` with 180 rows.
- `webkit` (145831993546): 191 files pass and 2 are skipped. `forced-colors.spec.browser` skips its 180 rows by design. The select and text-field files pass.
- `docs` and `measurements` pass.

## Earlier findings

- **reviewer-1 (A): repaired for the content.** Under forced colors, each part of a disabled `mx-text-field`, `mx-multiline-text-field` and `mx-select`, filled and outlined, draws its content at opacity 1 and `GrayText`, and so does each assigned element. That holds in Chromium (96, 0, 0) and in Firefox (109, 109, 109): the label, the value, the lead and trail icons, the prefix, the suffix, the supporting text and the counter ([probe](probes/disabled-field-content-2.probe.ts.txt), §4). The six rows fail without the `opacity: 1` (F1) or the `GrayText` (F2), and when the block is back in the field sheet as at `58d1a647b` (F4), in both engines. #558's disabled column draws opaque `GrayText` (§5).
  - The edge, which this finding's _Required property_ also named, still has no spec row: reviewer-1 below.
  - The select has no `.prefix`, `.suffix`, `.counter` or `.trail` part, so its two rows read 4 of the 8 parts. The row drops a part it can't find, so a renamed part would pass unread. That was so before, and it isn't a finding.
  - One reading to note: if the computed color is read right after forced colors start, a disabled field's label reads `rgb(0, 0, 0)` in Chromium. That is the `color` transition on the label's slot, still running after `getAnimations()` is finished. Read after it ends, the label is `GrayText`, and the probe waits for it.
- **reviewer-2 (B): repaired.** The fixtures don't set Switch Icons any more, so their icons draw in the shared subset. That subset holds `check`, `check_small` and `check_indeterminate_small` (`tests/support/fonts/README.md`). The split buttons use the family of `keyboard-arrow-down.ttf`, which the file loads. Each FAB's `mx-icon` is in `slot="icon"`, and only the extended FABs have a label. In #558 I see the indeterminate boxes draw the dash, each split button draws its chevron (rotated when open), and the closed extended FAB draws its icon.
- **reviewer-3 (B): repaired as ruled.** The image row is a table of four: a checked `mx-switch-button`, a selected list item, a selected `mx-navigation-item`'s icon and a selected `mx-option`. Removing each element's own `auto` fails that element's row alone, in both engines (M8, Mb, Mn, Mo). With the unit's sixteen sheets put back as at `9a0357551`, the four rows pass in both engines and the six disabled-field rows fail (S0). That is what #240 r5's witness 11 and the general rule ask.
- **reviewer-4 (C): repaired.** The report's _Images_ names the rail's image and what it gains, and the new section names the five images that the repairs change.

## Mutations

### Repeated in Chromium and Firefox

The spec file, 180 rows, under each mutation ([script](probes/repairs-2-mutations.sh), [transcript](checks/repairs-2-1e371e9e7.txt) §2 and §3). Unmutated, all 180 rows pass in each engine. In both engines, each mutation fails the same rows.

| Mutation | Rows that fail, in each engine |
| --- | --- |
| F1, the disabled field's content `opacity: 1` | 6: the disabled-field rows |
| F2, its content `color: GrayText` | 6 |
| F4, the block back in the field sheet, as at `58d1a647b` | 6 |
| **F3, the filled disabled field's edge `border-block-end-color: GrayText`** | **0**: reviewer-1 |
| **F5, the outlined disabled field's `GrayText` in `--_notched-outline-border`** | **0**: reviewer-1 |
| M8, the list item's image `auto` | 1: its image row |
| Mb, the checked button's image `auto` | 1: its image row |
| Mn, the navigation item's image `auto` | 1: its image row |
| Mo, the option's image `auto` | 1: its image row |
| S0, the unit's sixteen sheets as at `9a0357551` | 124. The four image rows pass, and the six disabled-field rows fail |

F1, F2, F3, F5, M8, Mb, Mn and Mo each remove the mechanism of a required property. F4 is the defect's own cause, the order of the sheets.

### Read from the implementer's record

The implementer's [transcript](../../forced-colors-1/checks/repairs-2-witnesses.txt) has the same field and image mutations, with the same results in both engines, and the table above repeats them. The repairs don't change the earlier mutations' sheets (D1 to D4, M9 to M12, Mh, Mi, Ms, P1, P1o), so their results stand from [my record](feature-proof-repairs-claude.md#mutations) at `3a9a61497`.

## reviewer-1 (B): no row fails without a disabled field's `GrayText` edge

- **Current behavior.** At the head, a disabled field's edge is `GrayText` in both engines: the filled field's `border-bottom` and the outlined field's outline (§4). Two declarations draw it, and with either one removed, all 180 rows pass in Chromium and in Firefox:
  - F3 removes `border-block-end-color: GrayText` from the block that `1e371e9e7` moved into `disabled.styles.css`;
  - F5 removes the `GrayText` from `outlined.styles.css`'s `--_notched-outline-border`.

  Without them, in Chromium, each of the six disabled fields draws its edge in `rgb(0, 0, 0)`, which is `CanvasText`, the edge's color at rest (§4). The only check left is the `forced-colors-fields` and `-outlined` images, in Chromium only. Their disabled edges are `GrayText` (96, 0, 0) and their rest edges are (0, 0, 0) (§5).

- **Contract.**
  - `RD-123` property 5: _"every disabled element draws its content and its edges in `GrayText`"_.
  - My earlier reviewer-1's _Required property_, which this repair answers: _"Under forced colors, a disabled field's content and edges are `GrayText` at opacity 1, in each engine that emulates forced colors. A row fails without the rule that gives it."_
  - #240 r5's witness 4 names only the disabled `mx-menu-item` and `mx-option`. My first feature proof recorded these two mutations as surviving, and nobody ruled on them.
- **Why it is a problem.** The repaired rows read the content and not the edge. If either declaration goes, no row fails in Firefox. In Chromium, a contrast-theme user then sees a disabled field's edge in the same color as an enabled field's, and only an image catches it.
- **Evidence.** [Transcript](checks/repairs-2-1e371e9e7.txt) §2 and §3 (F3, F5), §4 (the edge with and without them), §5 (#558's pixels).
- **Required property.** Under forced colors, a row fails without the disabled field's `GrayText` edge, filled and outlined, in each engine that emulates forced colors.
- **Route.** The implementer, under the earlier reviewer-1's _Required property_. If that property is read as asking more than #240's witness 4, the architect decides whether the rows are owed.

## reviewer-2 (C): the fonts README names one loader of `keyboard-arrow-down.ttf`

- **Current behavior.** `tests/support/fonts/README.md` says of `keyboard-arrow-down.ttf`: _"Only `tests/axe.browser.test.ts` loads it"_. At the head, `button/split-button.visual.browser.test.ts` loads it too, which is already so on `main`, and `forced-colors/forced-colors.visual.browser.test.ts` now does as well (`git grep keyboard-arrow-down.ttf`).
- **Why it is a problem.** The README is where a test author reads which glyphs each image depends on before regenerating a font. My earlier reviewer-2 cited it. A regeneration that follows the README would miss two sets of images.
- **Required property.** The README names each file that loads each vendored font.
- **Route.** The implementer. The line was already wrong on `main`, and this unit adds one more loader.

## Baselines: PR #558

**The proposal:** base `material-x/forced-colors-1`, recorded commit `1e371e9e7`, head `5028e0059`, recorded by run 47570489295 on Chromium 158. It has 26 images: 24 new under `tests/forced-colors/`, and the navigation bar's and rail's forced-colors images, changed. It has no split-button image. These are the same 26 rows that fail in `verify`.

**The `baselines` pass.** I launched the `baselines` agent type from `main`'s definition. It inspected all 26 images against their rows, `RD-123`, the report and the M3 pages (`buttons.md`, `icon-buttons.md`, `switch.md`, `button-groups.md`, `split-button.md`, `extended-fab.md`, `fab-menu.md`, `checkbox.md`, `text-fields.md`, `menus.md`, `cards.md`, `lists.md`, `navigation-bar.md`, `navigation-rail.md`, `loading-indicator.md`), and approved all 26. No page covers forced colors. It made three observations on judgement alone, which I haven't confirmed and which no sentence of `RD-123` or the plan decides: a focused filled select's edge is thinner than a focused filled text field's; the open select's last active option's outline runs close to the list's edge; and an error box that is checked shows its error only in its dashed rim.

**My reading:**

- **Approve, viewed:**
  - the five images I held at `3a9a61497`. `forced-colors-checkboxes` draws a dash in the indeterminate boxes, and a dashed edge in the unchecked error box. `forced-colors-group-and-split` draws each split button's chevron. `forced-colors-fabs` draws each FAB's icon, the open extended FAB's label, and the closed extended FAB's icon. `forced-colors-fields` and `-outlined` draw the disabled column's label, supporting text, arrow and edge in opaque `GrayText` (96, 0, 0) (§5);
  - the switch buttons, the list items and the navigation items, whose `check` now draws in the shared subset.
- **Approve, viewed at `3a9a61497`, and unchanged here apart from the icons' font:** the buttons, the disabled buttons, the disabled switch buttons, the open select, the open menu, and the navigation bar's and rail's changed images.
- **Approve, on the agent's reading only:** the cards, the loading indicators, the sortable list and the eight focused-field images.

Neither finding changes an image. F3 or F5 would change `forced-colors-fields` and `-outlined`.

## Scope

- **Covered:**
  - the second repairs' source and test diff, line by line;
  - #240 r5's witness 11 and Amendment 5;
  - the affected files, unmutated, in Chromium: 9 files, 1110 passed and 1 skipped (§6);
  - the spec file in Chromium and Firefox, unmutated and under ten mutations each;
  - the disabled-field probe in both engines, and with F3 and F5 in Chromium;
  - #558's 26 images, through the agent, and eight of them viewed myself;
  - `verify` on the head;
  - the report's new section.
- **Not covered:**
  - the sizes, which I didn't re-measure. CI's `measurements` passed;
  - the visual rows locally under F3 and F5. I inferred their effect from the computed edge and #558's pixels;
  - WebKit, Safari, Windows and a real contrast theme;
  - a pixel comparison with CI's rendering;
  - the probe under F3 and F5 in Firefox, where the spec rows alone were run.

## Recheck at `b6f58588b` (2026-12-05)

**Files read at:** `b6f58588b`, on the coordinator's task. The commit is the implementer's repair of reviewer-1 and reviewer-2 above, from `c96958b17`. It changes the spec file, the fonts README and the report's _The second repairs' feature proof_, with the implementer's transcript and probe. No source changes. Evidence: [`checks/recheck-b6f58588b.txt`](checks/recheck-b6f58588b.txt).

**Verdict: both findings are repaired, and I have no further findings. #557 is accepted at `b6f58588b` with #558, once `verify` passes on the head that merges #558.** #558's 26 images, which I approved at `5028e0059`, stand: no source or visual fixture has changed since their recorded commit `1e371e9e7`.

- **reviewer-1 (B): repaired.** Six rows read a disabled field's edge under forced colors as `GrayText`: the filled field's `.notched-outline` bottom border, and the bottom border of each of the outlined field's three outline pieces, for `mx-text-field`, `mx-multiline-text-field` and `mx-select`. Unmutated, 186 rows pass in Chromium and in Firefox. F3 fails the three filled rows, and F5 the three outlined rows, in both engines (§2). With the unit's sixteen sheets as at `9a0357551`, the six new rows fail in both engines, as the general rule asks. The six content rows fail too, the four image rows pass, and 130 rows fail in all (§3). The implementer took these rows from the earlier reviewer-1's _Required property_ without the architect. They add to #240's witness 4 as the content rows do, and they assert what `RD-123` property 5 states, so no contract question is left open.
- **reviewer-2 (C): repaired.** The README names the three files that load `keyboard-arrow-down.ttf`, and the family each loads it as. Each name matches the file's `ARROW_FAMILY`: `Keyboard Arrow Down` in `axe.browser` and `forced-colors.visual`, and `Split Arrow` in `split-button.visual`.
- **The report's new section** matches the diff and my runs.

**`verify`:** run [47575233238](https://github.com/ausginer/material-x/actions/runs/47575233238) on `b6f58588b` **failed** in `chromium` alone, on 26 of 9332 rows (§1). They are the 24 rows of `forced-colors.visual` and the navigation bar's and rail's forced-colors rows, whose images #558 holds. #552's split-button row passed. In `chromium`, `firefox` and `webkit`, the affected files pass: `forced-colors.spec.browser` (186, skipped by design in WebKit) and the browser and spec files of `tests/select` and `tests/text-field`. `docs` and `measurements` pass.

**Mutations repeated in Chromium and Firefox:** none, F3 and F5. The rest are unchanged from above, because no source changed.

**Not covered:** the whole affected set locally, which CI ran on this head; and the rest of _Scope_ above.
