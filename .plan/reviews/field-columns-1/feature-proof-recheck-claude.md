# The two rows of the text fields and the select: the recheck of the parts

The reviewer's limited recheck of pull request #825. It reads `material-x/field-columns-1` at **`46ed0e4fcc881b245dac7d5d64efd421d24624af`**, and the change `c26921334..46ed0e4fc`, against the [feature proof](feature-proof-claude.md), the architect's [ruling](../../field-columns-1/parts-ruling.md) and #784 r3.

**Verdict: the source and the rows are accepted at this head.** #784's six properties are met in Chromium, Firefox and WebKit, and `proof-1` is closed. **The report and the description have one condition that isn't true,** `recheck-1`. There are three findings, all tier C, and none blocks.

## What had to hold

| What | State | What it rests on |
| --- | --- | --- |
| Property 6 | Met | In my [probe](probes/recheck-parts.browser.test.ts.txt), in both directions of text, at 300px, at 200px and sized by the content, with eight pairs of texts, no case differs in any engine. At `c26921334`, each box and each of a page's paddings on a text field did |
| Properties 1 to 5 | Met, as the proof read them | Of 18240 elements, none has another size or another place of a part than at `c26921334`. Typing, the pixels of the first row and Chromium's accessibility tree are the same too |
| #805's select menu | Stays | Against `634b369b1`, the select's source differs only by this unit's lines. The select's and the menu's files pass in the three engines |
| The report and the description | True, but for `recheck-1` | Both state the ruling's five changes, and the numbers that I read again agree. The description no longer says that it is stacked, and its first paragraph has the condition |

**The implementer's design has the property.** The outer columns keep the row's padding when a page hides a part. With the ruling's probe as the source, the four rows about a hidden counter fail in each engine, as the report says.

**A long counter takes fewer lines when a page hides the supporting text,** because it has the row to itself. It still ends at its place, and it did the same before the unit.

## The 77 rows and the 108

**No row was lost: the two runs were of different files.** Three files of the site match the two names:

| File                                       | Rows |
| ------------------------------------------ | ---- |
| `tests/rows/snapshot-fixture.node.test.ts` | 45   |
| `tests/rows/snapshot.node.test.ts`         | 63   |
| `tests/snapshot.node.test.ts`              | 32   |

The first two have 108 rows, and the first and the third have 77. No other pair gives either number. At this head, all 140 rows pass.

## Findings

### recheck-1, tier C: a counter alone has more room beside other parts than the texts say

**Contract.** The ruling asks that the report and the description name each change with its condition. Both say that a supporting text or a counter alone has more room in a text field with a suffix or a trailing icon, and so does the ruling's own table.

**Current behavior,** with one long text alone in a text field 300px wide. The three engines agree within 0.6px ([readings](checks/recheck-readings.txt), section 2):

| Text                     | Beside                      | Before | Now   |
| ------------------------ | --------------------------- | ------ | ----- |
| Supporting text, its end | A suffix or a trailing icon | 247px  | 273px |
| Supporting text, its end | A leading icon or a prefix  | 273px  | 273px |
| Counter, its start       | A suffix or a trailing icon | 32px   | 32px  |
| Counter, its start       | A leading icon              | 68px   | 32px  |
| Counter, its start       | A prefix                    | 66px   | 32px  |

**Why it is a problem.** For a counter, the condition names the two cases without a change, and leaves out the two with one. Amendment 3 of #784 says the same, so the architect's record has it too.

**Required property.** The report and the description give the condition of each of the two texts.

### recheck-2, tier C: the texts don't say what `text-align` does in the select

**Contract.** As above. The ruling's table, the report and the description say that the box of the select's `support` is the whole row, and that a page that gives it a `text-align` sees the difference.

**Current behavior.** In a select 300px wide with _Supporting text_ and `text-align: end` on the part, the text ends at 194px. It ended at 176px before. The row's padding starts at 284px. With `center`, the text is from 61 to 149px, so its middle is at 105px and not at 150px. The part is a grid of two columns, and the text is in the first.

**Why it is a problem.** The only number given is that the box ends at 300px. A reader takes from it that the text aligns to the row, and it doesn't. No property of #784 speaks of this.

**Required property.** The account says where an aligned text stands. Whether it should align to the whole row is the architect's to say.

### recheck-3, tier C: no row reads the parts' padding in right-to-left text

**Contract.** Property 6 speaks of the inline start and the inline end.

**Evidence.** With `padding-left` and `padding-right` on the two parts, no row fails in any engine (P7), `field-rtl.spec.browser.test.ts` included. The source is right: my probe reads both directions.

**Why it is a problem.** The place of a field's two texts in right-to-left text can break, and no row would show it. The rows that #784 r3 names are all met, so this isn't a gap against the contract.

**Required property.** A row fails when a text of the second row loses its padding in right-to-left text.

## Mutations

Sixteen ran in the three engines, and none was read from the implementer's record alone ([readings](checks/recheck-mutations.txt)).

| Mutation | Failing rows in each engine |
| --- | --- |
| M0, the source without the unit | 62, and 58 in Firefox |
| M1, `--_input-column-size: auto` beside a text | 25 |
| M2, the two middle columns are `1fr` | 8 |
| M3, `contain: inline-size` on `.texts` | 14 |
| M4, the three parts without their padding | 4 |
| M7, the counter without its gap | 4 |
| P0, the two sheets without property 6 | 24 |
| P1, the select's padding on its slot | 4 |
| P2, the select's padding as a margin | 6 |
| P3, the ruling's probe as the source | 4 |
| P4, the supporting text's padding on its slot | 8 |
| P5, the counter's padding on its slot | 8 |
| P6, the two parts in the middle columns, without padding | 20 |
| P7, physical padding on the two parts | 0, `recheck-3` |
| P8, the select's part keeps the four columns | 1 |
| P9, the first column has no width | 0 |

- **M0 to M4 and M7 are the proof's,** fitted to the new columns. P0 to P3 repeat the implementer's four, with the same counts, and P4 to P9 are added.
- **M0 differs in Firefox** in the four rows about a hidden counter. The old columns left 16.5px after the text in Chromium and WebKit, and the rows ask for 16px. With P0, which keeps the unit's two rows, they pass in each engine.
- **P9 breaks no property.** The first column matters only to a long counter beside a hidden supporting text, and the counter still keeps its own padding.
- **The select's part alone without its padding** fails none of 832 behavior and contract rows in Chromium. The visual rows have that text in six selects and allow no changed pixel, so by reading they fail. I didn't run them.
- **Read from the proof and not repeated:** M5, M6 and M9, because this change doesn't touch what they remove, and M8, which puts the two texts in the field's own columns and was written for the old sheet.

## Scope

- **`verify`:** run [50062087209](https://github.com/ausginer/material-x/actions/runs/50062087209) is a full run on the head, merged into `634b369b1`, and passes. The affected files pass in its `firefox` and `webkit` jobs. Both skip `axe.browser.test.ts` whole, and WebKit skips `forced-colors.spec.browser.test.ts`.
- **Run in Chromium, unmutated:** the 29 files of the text fields, the select, the menu and the field's styles, without the visual ones: 2159 pass, 7 are skipped. Other slots ran tests at the same time.
- **Baselines: none to inspect.** There is no proposal, and the visual rows pass in CI's Chromium with the committed images.
- **Not covered:** Safari, and the accessibility trees of Firefox and WebKit. I didn't repeat the report's count of 2005 rows, or its probe of 7200 fields.

## Next

`main` has moved to `44c00a71a`. A trial merge has no conflict. The architect's wording of the two conditions comes before the implementer's change of the report and the description.
