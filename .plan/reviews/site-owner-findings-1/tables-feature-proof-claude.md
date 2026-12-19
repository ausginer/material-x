# #879 (Closes #851), a component page's tables: feature proof

**Files read at `d84cb1cec`**, the head of `repo/site-tables-1` and of #879, in slot e. Written by the reviewer on 2026-12-19, on the coordinator's task.

**Governing records:** [#851](https://github.com/ausginer/material-x/issues/851) r1, read with `node .scripts/finding.ts 851 r1`, with decisions at `a8df1c0ad`. No decision states #851's properties. `RD-190` to `RD-192` govern the plan's other points, and none of them covers the tables. The [plan](../../site-owner-findings-1/site-owner-findings-plan.md)'s _Unit 2's ruling_ and its reading [`tables-tags.txt`](../../site-owner-findings-1/checks/tables-tags.txt). Neither the plan nor `.plan/decisions/` changes between `a8df1c0ad` and the head. The implementer's [report](../../site-owner-findings-1/tables-report.md) and its [transcript](../../site-owner-findings-1/checks/tables-r1.txt).

**Verdict: accepted at `d84cb1cec`.** No finding.

- The four properties of #851 r1 hold in Chromium, Firefox and WebKit, on the witness's three pages and on all 27 component pages.
- The witness's four mutations each fail its rows in the three engines. A fifth mutation, of property 4's mechanism, fails property 4's rows in the three engines too.
- `verify` passed on this head.

## Scope

- **Read:** the diff `ac951dbd1..d84cb1cec`. Its source is `BreakableCode.astro`, `breaks.ts`, `[name].astro` and `components.styles.css` in `packages/site/src`, and its rows are `#851`'s describe in `components.node.test.ts`. Also #851 r1 and its Amendment 1, the plan's ruling, the report and its transcript, and the pull request's description.
- **From CI:** `verify` run [50526210212](https://github.com/ausginer/material-x/actions/runs/50526210212) on `d84cb1cec`. Every job passed, except `records` and `deploy`, which were skipped. In its `firefox` and `webkit` jobs, `components.node.test.ts` passes with 132 rows, `#851`'s 12 among them ([readings](checks/tables-probes.txt), at the end).
- **The affected files** are `components.node.test.ts`, which the unit changes, and the site's rows, because they load the component pages that it changes.
- **Ran locally** ([transcript](checks/tables-mutations.txt), [code](probes/tables-mutations.js.txt)):
  - **Chromium, unmutated.** The site's whole suite read 618 of 619 rows. The one failure was a 30-second timeout of a #838 row in `spec-page.node.test.ts`, which the unit doesn't change, and that file's #838 rows then passed alone, 9 of 9.
  - **`#851`'s rows unmutated in Firefox and WebKit,** 12 of 12 in each, as the baseline of the mutations.
  - **The five mutations below** in the three engines.
  - **The implementer's probe** [`tables-built.ts.txt`](../../site-owner-findings-1/probes/tables-built.ts.txt) on a clean build, in the three engines, which is the reading of all the component pages that #851 asks of the review. Also one probe of my own in the three engines, and a screenshot in Chromium ([readings](checks/tables-probes.txt), [screenshot](checks/tables-buttons-600-chromium.png)).
- **The machine was shared** with other slots' runs. No `#851` row timed out, and each failure of a mutation is an assertion of the row's reading.
- **Baselines:** no proposal is owed. The site has no baselines, the pull request has no label, and the unit changes no file of `material-x`. Nothing was inspected.
- **Not covered:** a screen reader's text, which the report also leaves unread; Safari; and copying by a selection that spans several cells.

## What had to hold

| What | Reading |
| --- | --- |
| Property 1: from 600px up, no table scrolls sideways | **Holds.** The probe reads no table that scrolls, of 57 on 27 pages, at 600px, 840px, 1024px, 1280px and 1920px, in each engine. Under 600px tables scroll inside their area: at 412px 20 in Chromium and 25 in Firefox and WebKit, by at most 36px and 48px, and at 360px 51 and 53, by at most 88px and 100px. No page is wider than its window at any of the seven widths. M1 and M4 fail the rows in the three engines. |
| Property 2: a line breaks only at a space, after a hyphen, after a dot of a token's name, or after a slash of an import path | **Holds.** The probe reads 0 breaks at another place at the seven widths, in each engine, of 1,165 to 10,735 breaks. M2 fails the rows at 600px and 840px in the three engines. At 1280px no cell needs a break that M2 allows, as the report says. |
| Property 3: the copied text has no added character | **Holds.** The probe reads 0 copies by selection that differ from the cell's text or the button's name, or that hold a soft hyphen or a zero-width character, in each engine. The row also presses a copy button of a broken name. M3 fails the rows at the three widths in the three engines. |
| Property 4: a copy button stays on the line of its name's last part | **Holds.** The probe reads 0 buttons off that line, of 683 to 1,150 broken names, in each engine. The screenshot shows each button after the name's last part at 600px. M5 fails the rows at the three widths in the three engines. |

**The witness** opens Buttons, Lists and Progress indicators at 600px, 840px and 1280px, and reads each table's width and its area's, the places where the lines of the cells break, the copied text and the copy buttons' lines, as #851 asks.

**Repeated in the three engines:** all five mutations, because each removes the mechanism of a property and line breaking is layout that engines implement differently.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| M1: `components.styles.css` as at `16b3ec282` | property 1, at the three widths | property 1, at the three widths; also properties 3 and 4 | the same as Firefox |
| M2: `overflow-wrap: anywhere` on the cells | property 2, at 600px and 840px | the same | the same |
| M3: a space in place of each `<wbr>` | property 3, at the three widths | the same | the same |
| M4: the elements' tags kept on one line | property 1, at 600px and 840px, on Progress indicators | the same | the same |
| M5: the copy button's span without `white-space: nowrap` | property 4, at the three widths | the same | the same |

**Read from the implementer's record (Chromium, at `3d6ae7ec3`):** M1 to M4 fail the rows that this table names in Chromium. My Chromium runs at `d84cb1cec` agree. The commits after `3d6ae7ec3` change only records.

**Why M1 fails more rows in Firefox and WebKit.** Properties 3 and 4 each have a row that asks for a broken name: a press on a broken name's copy button, and some names that break at each width. With M1's `white-space: nowrap` on the cells, no name breaks in Firefox and WebKit, and those two rows fail with `expected null not to be null` and `expected 0 to be greater than 0`. Chromium breaks a line at a `<wbr>` inside `white-space: nowrap`, and Firefox and WebKit don't: a 60px `<code>` with three `<wbr>` is 54px high in Chromium and one line, 16px or 18px, in the others (_tables-wbr-nowrap.ts_). So the row of the mutation's property fails in each engine, and the difference is the guard rows', which the engines' handling of `<wbr>` explains. It isn't a finding.

**Read, no finding:**

- The copy button is now inside the name's `<code>`. A selection of the cell copies the name alone in the three engines (property 3's row and the probe), and no style of the site sets a background or padding on `code`, so nothing else draws differently.
- The line with the copy button is taller than the name's other lines, because the button is 32px high (screenshot). #851 doesn't ask for even lines.
- #838's property 3 on the spec pages: the unit changes only `components.styles.css` and the component pages' template, and `spec-page.node.test.ts` passes in CI's three engines.

## Findings

None. The pass found no defect in the unit at `d84cb1cec`.

## Next

The unit is ready for the architect's acceptance of #851 and for merging. No obligation stays open.
