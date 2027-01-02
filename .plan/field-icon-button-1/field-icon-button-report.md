# An icon button in a field: the report (#1400)

The unit follows [its plan](field-icon-button-plan.md) and [#1400](https://github.com/ausginer/material-x/issues/1400) at revision 1, on `material-x/higher-text-field-1` at `cbfb0121e`.

## What changed

- **`core/styles/field/field.styles.css`** has the one rule of the slots `lead` and `trail` for the three elements. Each slot has a hidden line of its own, as high as the band and the first line with their paddings, and centers its content in it.
- **The two old rules are out:** the text fields' with its hidden line `.lines::after`, and the select's.
- **`.lines` is `.band` now,** because one line is left in it. It is private, and no test reads it.
- **`usePressBesideText`** takes a press on a slot's own empty room for a press on the field, and only one on the slot's content for a press beside the line.

## Witnesses

| Rows | Property |
| --- | --- |
| `tests/text-field/field-icon-button.browser.test.ts` | #1400, and property 1 of #1370 in the column of an icon |
| `tests/text-field/field-enlarged.browser.test.ts`, three rows changed and one new | A box of 20px has its middle where an icon has it. The rows on a box that moves no other part have a box of 72px, because one of 40px makes no field higher now. The new one reads that the select's arrow stays in place beside such a box |

**Without the repair,** on the sheets and the hook of `cbfb0121e`, 60 rows of the two files fail in Chromium:

- **38 of the 40 rows with an icon button.** The other two are the select's at 200%, where a button was right already.
- **The 6 rows with a box of 20px.**
- **The 14 rows that read a field's height with a box of 72px.** The field was 104px high and not 72px. They ask for more than property 2, which a field of 104px meets too.
- **The 2 rows on the select's arrow.**

The rows on an icon, on the value's place and on the press pass both ways.

**Mutations,** each in Chromium:

| Mutation | What fails |
| --- | --- |
| The slot without its hidden line | 78 rows, the 40 with an icon button among them |
| The slots in the shared rows `b` and `a`, as the select's was | 6 rows: the leading icon moves by 8px beside a trailing box of 72px, and so does the select's arrow beside a leading one |
| The hook without its condition | 8 rows: a press above an icon in `trail`, and one below an icon in `lead` |

## Checks

| Files | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| Behavior rows of `text-field`, `select` and `search-view-press` | Pass, in the run below | 1025 pass, 170 skipped | 1027 pass, 168 skipped |
| Spec rows of `text-field` and `select` | Pass, in the run below | 722 pass | 722 pass |
| Behavior rows of `text-field`, `select`, `search`, `date-picker` and `axe` | 1916 pass, 10 skipped |  |  |
| Spec rows of `text-field`, `select`, `search` and `date-picker` | 918 pass |  |  |

The row on the select's arrow came after these runs. Its file passes with it in the three engines.

The typecheck and lint pass, and the legacy scan finds nothing. The visual rows run only in CI, and the sizes weren't read.

## With the repair of #1381

`material-x/higher-text-field-1` is merged in at `dfb7b9486`, without a conflict. `usePressBesideText` has both changes: that branch's search for the caret, and this unit's condition that a press on a slot's own room isn't beside the line. Read at the merge, `f8b225f8a`:

- **The scan of each pixel** of that branch, with an `mx-icon-button` in `lead` or `trail` and an icon in the other slot ([readings](checks/scan-button.txt), [probe](probes/scan-button.browser.test.ts.txt)), finds each place right in the three engines, and a press on the button leaves the caret alone. The one difference is at the exact lower edge of a scaled field, as in that branch's own scan.
- **The behavior and spec rows** of `text-field`, `select`, `search` and `date-picker`, and `axe`, one engine after another:

  | Engine   | Passed | Skipped | Failed |
  | -------- | -----: | ------: | -----: |
  | Chromium |   2903 |      14 |      0 |
  | Firefox  |   2497 |     420 |      0 |
  | WebKit   |   2488 |     429 |      0 |

- **A field with room for one character in a line,** which that branch gives up, is read beside a native `textarea` ([readings](checks/narrow.txt), [probe](probes/narrow.browser.test.ts.txt)). Revision 3 of #1370 accepts it.

## After the feature proof

The plan's [list](field-icon-button-plan.md#after-the-feature-proof) after the [feature proof](../reviews/field-icon-button-1/feature-proof-claude.md), at revision 2 of #1400, in `ce0e08a10`.

- **button-1 is repaired.** The grid has a new row `h` between the value's row and the flexible row `r`. It is as high as the slots' content needs beyond the rows above it. The slots end at `h`, and every other part keeps its rows. So a field whose height the page fixes gives the content its room too, and its supporting text stays below the container. The rules are those of the plan's trial, so its [readings](checks/fixed-height.txt) are this sheet's, and weren't read again.
- **button-2 has a row,** and the pull request's description names the change.
- **button-3 is repaired.** The comment on the slots says what holds the content at each height, and which parts stay in place: the label, the value and the other slot. The comments of the grid name the new row.

**The two new rows** are in `field-icon-button.browser.test.ts`, each for the three elements, both styles and each slot:

- A box of 72px at `block-size: 56px` is inside its container, and the supporting text is below it.
- Two icon buttons in one slot stand side by side where an icon stands, and the field is as high as with an icon.

**A row on a multiline field that scrolls isn't added,** because four rows of `field-press.browser.test.ts` fail when the container grows by its lines.

**Mutations** ([rows that fail](checks/mutations-fixed-height.txt)):

| Mutation | Chromium | Firefox | WebKit | What fails |
| --- | --: | --: | --: | --- |
| The slots end at the flexible row, as at `ae0695ecf` | 10 | 10 | 10 | The new row on a fixed height, alone |
| The slots as a block and not in a row | 110 | 87 | 87 | The rows on an icon's and a button's place, and the new row on two buttons, among others |
| The flexible row with a smallest height of its content | 4 | 4 | 4 | The rows on a press in a scrolled multiline field |

**The behavior and spec rows** of `text-field`, `select`, `search` and `date-picker`, and `axe`, one engine after another:

| Engine   | Passed | Skipped | Failed |
| -------- | -----: | ------: | -----: |
| Chromium |   2923 |      14 |      0 |
| Firefox  |   2517 |     420 |      0 |
| WebKit   |   2508 |     429 |      0 |

The typecheck and lint pass. The visual rows run only in CI, and no image should change: the new row has no height in a field without content in the slots, and with an icon the field is as high as before.

### A prefix or a suffix higher than the container

Read beside the unit, with a box of 72px in `prefix` and in `suffix`, in the three engines ([readings](checks/fixed-height-affix.txt), [probe](probes/fixed-height-affix.browser.test.ts.txt)):

- **It isn't cut, and it is outside the container.** At a height of 40 to 100px that the page fixes, its lower part is drawn below the container, over the supporting text. In a field at its own height, or 200px high, it is inside.
- **The repair doesn't hold it,** because a prefix and a suffix still end at the flexible row.
- **`main` has it too,** in the same 32 of 48 cases. So it isn't this unit's, and it isn't repaired here.
- **A small change would hold it.** In a trial, a prefix and a suffix that end at the row `h` are inside in each case, and a field without them doesn't change. The rows weren't run with the trial.

## Limits

- **Where a button stands in the direction of the text is unchanged.** Its box is as far from the field's edge as an icon's, so its own icon is 8px further in than an icon without a button.
- **In a field with room for one character in a line,** a press beside a line can put the caret at another place, as [#1370](https://github.com/ausginer/material-x/issues/1370) allows since its revision 3.
