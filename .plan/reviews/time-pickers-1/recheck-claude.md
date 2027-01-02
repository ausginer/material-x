# `mx-time-picker` — recheck of the repair

**Files were read at:** `d6d0fa38f` (`material-x/time-pickers-1`, slot `k`, clean, equal to `origin`), the head of [#1403](https://github.com/ausginer/material-x/pull/1403). **Diff reviewed:** `f4b7d07e2`, the merge of `main`, to `d6d0fa38f`. **Images read at:** `32bcad0cb`, the head of [#1405](https://github.com/ausginer/material-x/pull/1405), recorded from `d6d0fa38f`.

**Governing records:** the [feature proof](feature-proof-claude.md) at `d57aad95c`, [`repo:RD-219`](../../decisions/RD-219.md), the [plan](../../time-pickers-1/time-pickers-plan.md), and [_After the feature proof_](../../time-pickers-1/implementation-report.md#after-the-feature-proof) in the implementer's report.

**Verdict on the unit: accepted, on one condition.** The two blocking findings are repaired, and nothing new blocks. `verify` has to pass on the head that has the images of #1405: it fails at `d6d0fa38f` only because those six images are missing.

**Verdict on the images: I approve all six.** The `baselines` pass approved five and held `time-picker-focused-hour`. I don't confirm that hold ([_The images_](#the-images)).

## The six findings

| Id | Result | Evidence |
| --- | --- | --- |
| `reviewer-1`, the colon | Repaired with Roboto, and with each font that I read whose digits are as high as its capitals | Within 0.5px in each picker of the six images, and in the three engines. What is left is `reviewer-7` |
| `reviewer-2`, a write of the same `mode` | Repaired | T6's four new rows pass in the three engines and fail without the repair. Such a write leaves a half-typed number and the focus alone |
| `reviewer-3`, the disabled picker's row | Repaired | The row now fails in WebKit too when AM and PM stay enabled |
| `reviewer-4`, right-to-left text | The row is there. **The plan still has none,** which is the architect's | The new row fails in each engine when the fields follow the text's direction, and when the whole picker is left to right |
| `reviewer-5`, three sentences | Repaired | `error` draws the error colors in `input`, and also in a typing that Enter opened in `scroll`, so _while they are typed_ is right |
| `reviewer-6`, three comments | Repaired | Read against the code |

## New findings

| Id | Tier | Blocks | Claim |
| --- | --- | --- | --- |
| `reviewer-7` | A | No | In a font with old-style digits, the colon is 5px above the middle of the digits |
| `reviewer-8` | C | No | `useMode`'s JSDoc doesn't say what `change` must leave alone when the mode stays the same |
| `reviewer-9` | A | Not this unit | In `mx-modal-time-picker`, a write of `mode="dial"` during a drag of the dial ends the drag |

### `reviewer-7` (A) — in a font with old-style digits, the colon is 5px above the middle of the digits

- **Contract.** `reviewer-1` asked that the middle of the two dots is the middle of the digits' height. The comment at `fields.styles.css:29` says that the digits reach the height of a capital letter.
- **Current behavior.** That holds for lining digits. Old-style digits, which some fonts have by default, are as high as an `x`, and some go below the baseline.
- **Evidence.** The middle of the dots less that of the digits of 11:11, in Chromium ([readings](checks/recheck-readings.txt), 2). Firefox and WebKit agree within 0.5px.

  | Font             | Before the repair | Now |
  | ---------------- | ----------------: | --: |
  | Raleway          |                 1 |  -5 |
  | Playfair Display |                 1 |  -5 |

- **Why it is a problem.** A page that sets one of these fonts as Material's typeface sees the colon too high, and saw it almost right before the repair. It doesn't block, because Material's own font and most others are right.
- **Required property.** Either the dots are in the middle of the digits in such a font too, or the limit is accepted and the comment says which digits it is true of. Which one is the architect's.

### `reviewer-8` (C) — `useMode`'s JSDoc doesn't say what `change` must leave alone when the mode stays the same

- **Current behavior.** `useMode.ts:20` says that `change` also runs for the mode that the picker is in. It doesn't say what follows for the caller. The implementer's report does: the modal picker's `change` _"must do nothing visible then"_. The same rare case is also in the first paragraph and in the comment in the function.
- **Why it is a problem.** The next caller reads when the call comes and not what it may break. `reviewer-9` is that mistake.
- **Required property.** The caller's condition is in `@param change`.

### `reviewer-9` (A) — in `mx-modal-time-picker`, a write of `mode="dial"` during a drag of the dial ends the drag

- **Where.** On `material-x/time-pickers-2`, once it merges this branch. It isn't in this unit, and it belongs to that unit's work and proof.
- **Current behavior.** `useTimeDialog`'s `change` calls `dial.endDrag()` at each call. After a write of the `mode` that the picker is in, the hand no longer follows the finger. At the release of the hour, the dial doesn't go on to the minute.
- **Evidence.** Read in Chromium on a scratch merge of the two branches ([readings](checks/recheck-readings.txt), 3). A drag from 02:30 on to 04:30 stays at 02:30 after the write. With `useMode` skipping an equal value, the same drag reaches 04:30 and goes on to the minute.
- **Required property.** A write of the mode that the picker is in changes nothing that the user sees while no switch is in force.
- **Nothing else there shows.** In an open dialog at rest, an equal write of `dial`, `scroll` or `input` changes no attribute of the shadow tree, and the size, the focus and the time stay. The 170 rows of the modal picker's files pass on the merge.

## The colon with other fonts and with enlarged text

- **19 fonts, typed, in the three engines.** 16 are within 1.5px, but for Bitstream Charter in WebKit, at 2px. Without the repair they were 5 to 7px low. The other three are the two of `reviewer-7` and Liberation Mono.
- **Liberation Mono gives no reading.** Its colon is 34px wide in the column of 16px, and the minute covers half of it. The repair didn't cause this: the column's width is Material's.
- **Enlarged to 130% and 200%, typed:** within 0.5px with Roboto, and within 1.5px with four other fonts.
- **Enlarged, scrolled:** the dots are 5.5px above the middle of what is drawn at 130%, and 9px at 200%. The enlarged numbers are cut there, which is #1348. After it the numbers keep their size. No row reads this state, so it is read again when #1348 is on the branch.

## The images

I viewed the six images and measured the colon in each picker of each. The `baselines` pass read each against Material's time pickers and scroll fields pages.

| Image | The pass | My verdict |
| --- | --- | --- |
| `time-picker-scroll` | Approve | Approve |
| `time-picker-input` | Approve | Approve |
| `time-picker-error` | Approve | Approve |
| `time-picker-disabled` | Approve | Approve |
| `time-picker-forced-colors` | Approve | Approve |
| `time-picker-focused-hour` | **Hold:** the ring touches the colon | Approve |

**Why I don't confirm the hold.** The ring ends 5px outside the field and the dots begin 4px outside it, so the ring covers one pixel of the dots' edge. Both numbers are Material's: the figure with the sizes, `specs-14`, has the same 4px. The feature proof judged this contact the same way, and the repair moved the dots only up. The pass names no sentence that it breaks. The owner sees it in the image.

**The pass's scope.** It read no page of icon buttons or text fields, so the button's icon and the support text are judged against the time pickers page alone. It notes that the message stands 16px from the field's edge, as in a text field, and that Material's figure draws it almost at the edge without a number. The implementer's report names that choice.

## Comments

The `comments` agent read whole: `useMode.ts`, `time-picker.ts`, `createTimeFields.ts`, `fields.styles.css`, `tokens.ts`, `enlarged-text.fixtures.ts`, `time-picker.fixtures.ts` and `time-picker-enlarged.browser.test.ts`. It read `tests/browser.ts`, `time-picker.browser.test.ts` and `time-picker.spec.browser.test.ts` around the changes. Its growth report:

```text
packages/material-x/src/time-picker/time-picker.ts | TimePicker | 697 -> 741 words (+44) | no growth on main before it
packages/material-x/src/time-picker/hooks/useMode.ts | useMode | 79 -> 108 words (+29) | no growth on main before it
```

It has three findings. Two are `reviewer-8`. I don't report the third, that a form's author does nothing with _"In `scroll`, Enter submits nothing"_: the sentence tells him that such a form needs another way to submit.

**No condition is lost.** The old texts of `TimePicker` and `useMode` had these for the caller, and the new ones have each: Enter submits while typed and after `change`, the picker counts as one text field in both modes, a write of `mode` ends the switch, `error` is the consumer's alone, and `change` isn't called at the start.

## Engines and mutations

**The affected files,** one engine at a time ([runs](checks/recheck-runs.txt)): 27 files in Chromium pass, and so do those of them that run in WebKit. In Firefox one row of the scroll field failed and passes when its file runs alone.

**Mutations that I ran in the three engines,** each caught in each: no padding below the colon, half of it, an equal write of `mode` skipped, AM and PM left enabled, the fields in the text's direction, and the whole picker left to right. T27's row for the colon runs in Chromium alone and catches the first two there. None is read from the implementer's record alone.

**`verify` fails at this head,** in [run 53241854855](https://github.com/ausginer/material-x/actions/runs/53241854855), in the six visual rows alone, each because it has no reference image.

## For others

- **The architect:** `reviewer-7`, the plan's missing row of `reviewer-4`, and the open point of `mode = null` without an attribute, which this recheck leaves out.
- **#1404 has an eighth row:** _Many quick keys, should follow a turn back in the middle of its way_, in `scroll-field-scrolling.browser.test.ts`, read 51 for 48 in Firefox under load. It came with `main`, and isn't this unit's.

## Not covered

- The whole suite in Firefox and WebKit, which the merge queue runs, and the other files that call `capture`, whose change only moves the reading of the PNG into `readPng`.
- `reviewer-9` in Firefox and WebKit.
- A real phone, Safari and a screen reader.
