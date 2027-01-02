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

## Limits

- **Where a button stands in the direction of the text is unchanged.** Its box is as far from the field's edge as an icon's, so its own icon is 8px further in than an icon without a button.
- **In a field with room for one character in a line,** a press beside a line can put the caret at another place, as [#1370](https://github.com/ausginer/material-x/issues/1370) allows since its revision 3.
