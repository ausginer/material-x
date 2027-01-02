# A press beside the value, and the value of a higher field: recheck (#1357, #1370, #1374)

By the reviewer, on the coordinator's task, 2027-01-02. It follows the [feature proof](feature-proof-claude.md) at `37d4968cd`.

**Verdict at `dfb7b9486`: the unit is not accepted.** proof-1, proof-2 and proof-3 are settled. Two new findings block: a field with a scrollbar (proof-5), and a first line of one character (proof-6), which the repair made worse. proof-7 and proof-8 don't block.

- **Read at** `dfb7b9486`, the head of `material-x/higher-text-field-1` and of #1381, against `37d4968cd`.
- **Contracts:** [#1357](https://github.com/ausginer/material-x/issues/1357) r3, [#1370](https://github.com/ausginer/material-x/issues/1370) r3 and [#1374](https://github.com/ausginer/material-x/issues/1374) r0. #1370 was at r2 when the recheck began. The [report](../../higher-text-field-1/implementation-report.md) is the implementer's.
- **Scope:** the repair, the new rows, and states of the field that the implementer's scan doesn't have.
- **Not covered:** real Safari, a real phone, Windows and macOS, a vertical writing mode, a scrollbar with a width in Firefox, and one of WebKit's own.

## Findings

### With a scrollbar that takes up width, a press after a line puts the caret at the end of the value (proof-5, tier A, blocks)

- **Finding:** in a scrolled `mx-multiline-text-field`, a press after any line, or on the trailing icon, puts the caret at the end of the whole value and not at the end of that line.
- **Current behavior** ([real presses](checks/recheck-lines.txt), [scan](checks/recheck-scan.txt)), for 14 lines in a field 120px high, scrolled by 48px:

  | The press after           | Native `textarea` | The field, Chromium |
  | ------------------------- | ----------------: | ------------------: |
  | The first line that shows |                20 |             **101** |
  | The second                |                27 |             **101** |
  | The third                 |                34 |             **101** |

  The value has 101 characters. A press before a line is right. In a right-to-left field the fault is at the left edge, where the scrollbar is.

- **Engines:** read in Chromium with its own scrollbar of 15px, with real presses. In WebKit, read with a scrollbar of 15px that the probe styles, and with presses that it dispatches. Not read in Firefox, which showed no such scrollbar here.
- **Why no row and no scan shows it:** Playwright starts Chromium with `--hide-scrollbars`. The probe's run took that argument away.
- **Why it happens:** the hook asks the browser 1px inside the control's edge, and the scrollbar is there. No answer is taken, and the end of the value is what is left.
- **Before the repair:** with the hook of `37d4968cd`, the caret went to the start of the value in Chromium. So the unit had the fault already, and the first proof missed it.
- **Why it is a problem:** scrollbars have a width in Chrome on Windows and Linux, and on macOS where a person sets them to show always. A person who presses after a line of a long message is thrown to its end, and the field scrolls there.
- **Property violated:** #1370 property 1, _"beside a line: [...] to its end after a press after it"_.
- **Required property:** the place after a press beside a line is the same with a scrollbar that takes up width, in both directions of the text. A row reads it with such a scrollbar.

### Below a first line of one character, a press before the second line puts the caret at the end of the value (proof-6, tier A, blocks until it is repaired or accepted)

- **Finding:** the repair takes no answer of the browser that can't be on the pressed line, and refuses true ones too. This happens in a field of usual width, when the first line holds one character because a word longer than a line follows it.
- **Current behavior** ([readings](checks/recheck-lines.txt)), in a field 300px wide, after a press before the second line:

  | The value | Native | Chromium | Firefox | WebKit |
  | --- | --: | --: | --: | --: |
  | `漢` and 60 letters | 1 | **61** | **61** | **61** |
  | `-` and 60 letters | 1 | **61** | **61** | **61** |
  | `漢`, 18 wide letters and a short word | 1 | **21** | **21** | **21** |
  | `见https://example.com/` and 50 letters | 1 | **71** | as native | **71** |

- **Before the repair,** Chromium was right in each of these. The other two weren't read there.
- **The contract:** revision 3 of #1370 accepts another place only in a field _"so narrow that a line has room for one character only"_. This field has room for more than 20. The cause is the one that Amendment 3 describes, and its harm is the same: the caret is at a wrong place, and nothing is selected.
- **Property violated:** #1370 property 1, _"to the start of that line after a press before it"_.
- **Required property:** the caret goes to the start of that line, or the contract names the case by what causes it and not by the field's width. That is the architect's to rule on.

### In Firefox, a press before a line that begins with a tab puts the caret after the tab (proof-7, tier A, doesn't block)

- **Current behavior** ([readings](checks/recheck-lines.txt)): for `ab⏎⇥cd⏎⇥ef`, a press before the second line gives 4 and a native field gives 3. Chromium and WebKit are right, and so is a line that begins with spaces.
- **Property violated:** #1370 property 1, as above.
- **Why it doesn't block,** in my judgment: the caret is one character away, on the pressed line, and a tab gets into such a field only by pasting. The architect may accept it in the contract, or the repair of proof-5 may cover it.

### Three comments (proof-8, tier C, doesn't block)

The agent `comments` found them, and I confirmed each in the code.

- **`usePressBesideText.ts`, lines 111 and 112:** _"In an `email` or a `number`, a press at each of these places does the same, because a script can't choose the caret's place there."_ The old text said that the caret goes to the end, and the new one doesn't. After the first paragraph, which gives a place for each press, _"does the same"_ can be read as the places described there, and that is false.
- **`usePressBesideText.ts`, lines 74 and 75:** _"The middle can be outside the window or under an element of the page, where the height of the press isn't."_ After a press on an icon, an element of the page that covers the whole control covers the second point too. The fallback to the end of the value exists for that, and no comment says so any more.
- **`field-higher.browser.test.ts`, lines 2 to 4:** the value of a field that its own content makes higher _"stays beside its prefix"_. The new row with a prefix of 40px reads that it doesn't, as #1357 r3 accepts.

**Required property:** each sentence is true of the code and of the rows at its place.

## The findings of the feature proof

- **proof-1, repaired.** The caret is right beside an empty last line, beside an empty line between two, and below the text, in the three engines.
- **proof-2, repaired.** It is right on each pixel beside the line and on the icons, with line heights of 16, 25.5 and 27.2px here, and of 20, 30 and 40px in the implementer's scan.
- **proof-3, settled** by revision 3 of #1357. The two new rows are its witness, filled and outlined, and both fail in the three engines without `align-self: start`.
- **proof-4, corrected.** Its two sentences are gone, and proof-8 has what came in their place.
- **The implementer's third case,** a line that the control's top cuts, is right with the text's own zoom, a `zoom` of 0.7 and 1.3, and a scale of 0.6.

## States that the implementer's scan doesn't have

Read in `mx-multiline-text-field`, filled, and outlined in Chromium. Right in the three engines, apart from the findings above: right-to-left fields, scrolled too; a prefix with a suffix; a field in a container of the type `size` and `inline-size`, and one that is such a container itself; centered text and an indent; wrapped text, a word longer than the line, Chinese, Thai, Arabic and emoji; a box 96px high in `lead`; a field 72px high.

**Seen, and not findings:**

- **One pixel at the border of two lines** can count for the other line, with a zoom, a scale or a line height that isn't a whole number. With a line of 16px, the first pixel of an empty last line gives the line above, in Firefox and WebKit.
- **At a soft line break after a space,** the caret can be before the space where the native field has it after the space. It is so where the text runs against the field's direction or is aligned to its end.

## The comments pass

The agent read `usePressBesideText.ts` and `input.styles.css` whole, and the changes of `field-higher.browser.test.ts` and `field-press.browser.test.ts`. Its growth report:

```text
packages/material-x/src/core/utils/usePressBesideText.ts | usePressBesideText | 186 -> 181 words (-5) | no growth on main before it
```

I don't adopt its fourth candidate, on _"A line that the control's edge cuts comes into view whole, as the caret brings it there anyway"_: the next comment says that the browser is asked at the middle of the line, which is the reason.

## Runs

**The affected files, unmutated:** the folders `text-field`, `search` and `date-picker`, and the 24 other files that import a text field or a search view, behavior and spec rows.

| Engine   | Passed | Skipped | Failed |
| -------- | -----: | ------: | -----: |
| Chromium |   4215 |       7 |      0 |
| Firefox  |   3770 |     452 |      0 |
| WebKit   |   3518 |     703 |      1 |

- **The failure isn't the unit's:** a row of `mx-scroll-field` that counts the steps of a scroll animation. That component doesn't use the hook, and its file passes when it runs alone in WebKit.
- **`verify` passed on this head,** in Chromium, its visual rows included. The unit has no baselines proposal, and no inspection is owed.

**Mutations repeated in the three engines** ([rows that fail](checks/recheck-mutations.txt)):

| Mutation                                    | Chromium | Firefox | WebKit |
| ------------------------------------------- | -------: | ------: | -----: |
| No `align-self: start`                      |       10 |       8 |      8 |
| No check of the browser's answer            |        0 |      23 |     10 |
| The check without its clause on empty lines |       75 |      59 |     59 |
| No question at the middle of the line       |       12 |       8 |      9 |
| No second question                          |        4 |       4 |      4 |
| No scroll of a cut line into view           |        1 |       1 |      1 |
| No factor of the CSS `zoom`                 |        1 |       1 |      1 |

The zero in Chromium is right, because its answer is the end below the text. The counts are the implementer's, and the third row is mine. **None is read from his record alone.** The mutations of the feature proof weren't repeated, because the repair doesn't change their mechanisms.

**Probes:** [lines](probes/recheck-lines.browser.test.ts.txt) and [scan](probes/recheck-scan.browser.test.ts.txt). Each runs as a file in `packages/material-x/tests/text-field/`.

## Next

The implementer repairs proof-5. The architect rules on proof-6, and on proof-7 if it isn't repaired. A recheck reads the repair in the three engines, and proof-5 with a scrollbar that takes up width.
