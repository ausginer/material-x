# Feature proof 7: the modal date picker after its repaired texts and three merges of `main` (#936, #1178)

A short recheck by the reviewer, 2027-01-01, on the coordinator's task. **Files were read at `f93b74e88`.** The [sixth proof](feature-proof-6-claude.md) read `c5ac874fb`. The scope is the repair of proof-29 to proof-32 (`c21cdbf38`) and the merges `8871b4813`, `c8f84948b` and `aed1d0890`.

**No findings. The unit is accepted at `f93b74e88`.**

- **The four repairs hold,** and change no code.
- **The merges are right.** The picker is whole, and the assist chip and the suggestion chip are gone.
- **The images didn't change.**
- **`verify` passes on this head** in Chromium, and the affected files pass here in Firefox and WebKit.

## The repaired texts

| Finding | Result |
| --- | --- |
| proof-29, `useRipple` | **Repaired.** _"Once for each part that has a ripple of its own"_ is true of the picker's three calls and of each other component's one. `isInArea` now names another ripple too, which the picker's calls need, because the listeners are on the host |
| proof-30, the confirm action | **Repaired** in the JSDoc and on the page. A [probe](probes/texts-7.browser.test.ts.txt) tries the three views, with a date excluded at the opening and while the picker is open. Each of the six tries does what the texts say, in the three engines |
| proof-31, core's converter types | **Repaired** in the four places. `AttributeValue` is a primitive or an object |
| proof-32, `scrollTo()` of `useScrollPool` | **Repaired.** Only an instant scroll calls `place()` before it returns |
| proof-32, `showDate()` of `useDateDialog` | **Repaired.** The condition below the comment asks `pool.has(row)`, as it says |
| proof-32, `useLowLayout` | **Repaired.** The sheet's `(100dvh - 228px) / 7` is 48px at a height of 564px |

**No condition for the caller is lost.** I listed those of the old texts first:

- **The picker:** the action refuses an excluded date, also the present `value`. The date stays selected, and can be confirmed once it is allowed again.
- **`useRipple`:** the call in the constructor, and the area's four conditions.
- **`scrollTo()`:** an instant scroll draws the row before it returns.
- **`ConverterOf`:** the narrowing is of types only.

## The merges

I compared each merge with Git's own result, and the unit's difference from `main` before the merges with the one after them ([readings](checks/runs-7.txt), part 2). **Of the unit's 83 files, only the snapshot and the icon font differ,** and both were written again.

| File | Result |
| --- | --- |
| `files.json`, `package.json`, `src/react.ts`, `reduced-motion.browser.test.ts`, the site's `elements.ts` | **Right.** Each is `main`'s file with the picker's lines and nothing else |
| `traits-baseline.json` | **Right.** I deleted it and its recipe wrote the same bytes. It has `main`'s 64 elements and the picker, each with `FilterChipLike` in place of `ChipLike` |
| The site's icon font | **Right.** `fonts.json` has `main`'s icons and the picker's four, and the font's 50 rows pass in `verify`'s job `site-chromium`. My own run of them ended at its limit of 5 minutes with no result |

- **The two chips:** no source, test or page has their tags or their classes, except the two documents in `.agents/docs/` that name them on `main` too.
- **The third merge** had no conflict, and Git's result is unchanged. It brings #1355's new sheets of the text field, which the picker uses, so I ran the picker's files again.
- **`main`** is contained whole at `55b8f56d5`, which was its head when I read.

## The images

**Confirmed from the diff.** The picker's 22 files are those of #1179 (`ee0fdcd7c`), byte for byte, and every other image is `main`'s. `verify` matches the 22 on GitHub's runner, also with #1355's sheets. So no image needs a new inspection, and the `baselines` pass didn't run.

## The runs

**Unmutated,** one engine after another. No row fails ([readings](checks/runs-7.txt), part 3).

| Files | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| The picker's eight behavior and spec files, and the five shared suites | pass in `verify`'s run 53095218670 on this head | 897, 213 skipped | 893, 217 skipped |

**No mutation was repeated.** The repair changes no code, and the merges change none of the picker's. The readings of the [sixth](feature-proof-6-claude.md#the-rows-that-changed) and the [fifth](feature-proof-5-claude.md#runs) proof stand.

**The typecheck, the JSDoc examples and the lint** are read from `verify`'s job `static` on this head. The implementer didn't run them over the third merge.

## The `comments` pass

It read the repair, from `bbbcf3bcf` to `c21cdbf38`. It found no false claim and no lost condition, and gave one point that it calls borderline.

**That point isn't a finding.** It holds that the picker's JSDoc splits by view how the confirm action refuses a date, and that the page does nothing different in any view. proof-30 asked for this split: a page that gives `mode="input"` learns from it that it needs the slot `error`.

- **Files that it read whole:** `attribute.ts`, `modal-date-picker.ts`, `useDateDialog.ts`, `useLowLayout.ts`, `useScrollPool.ts`, `useDateInput.ts`, `useYearList.ts` and `useItemRipple.ts`. **In part:** `ripple.ts`, `CalendarState.ts`, `useMonthGrid.ts`, the picker's `main.styles.css` and `input-chip.ts`.
- **Its growth report:**

  ```text
  packages/material-x/src/core/animations/ripple/ripple.ts | useRipple | 154 -> 167 words (+13) | growths in a row on main before it: 2, from 24 words
  packages/material-x/src/date-picker/modal-date-picker.ts | ModalDatePicker | 822 -> 849 words (+27) | no growth on main before it
  packages/material-x/src/date-picker/hooks/useScrollPool.ts | ScrollPool.scrollTo | 29 -> 41 words (+12) | no growth on main before it
  packages/core/src/attribute.ts | ConverterOf | 58 -> 67 words (+9) | no growth on main before it
  packages/core/src/attribute.ts | NullablePrimitive | 30 -> 34 words (+4) | no growth on main before it
  ```

## Not read

- Everything before `c21cdbf38`, which is accepted.
- What `main` brought, beyond its effect on the picker.
- The rest of the package's and the site's rows in Firefox and WebKit, which the merge queue runs.
- Safari itself, a phone, a screen reader and a page in React.
