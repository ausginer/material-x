# Feature proof 6: the modal date picker after its last repair and the merge of `main` (#936, #1178)

A recheck by the reviewer, 2027-01-01, on the coordinator's task. **Files were read at `c5ac874fb`.** The [fifth proof](feature-proof-5-claude.md) read `1a3b07136`. The scope is the six points of the plan's [_What the recheck reads before the closure_](../../date-pickers-1/date-pickers-plan.md#a-calendar-that-stays-between-two-months), and the unit's comments, which no earlier proof gave to the `comments` pass.

**No fault in what the picker does, and no new way in which a scroll ends off a month.** Four findings are about texts: two in published JSDoc (tier B) and two in internal comments (tier C).

- **The rows that changed hold** in the three engines, also on a busy machine.
- **The merge is right,** and `verify` passes on this head in the three engines.
- **The images stand.** The two that differ on the development machine match on GitHub's runner, so nothing is recorded again.

## The six points

| Point | Result |
| --- | --- |
| 1. The rows that changed since `86def4f64` | **Hold.** DP-64's three and DP-65's 16 pass 10 of 10 runs under load in each engine, and their witnesses fail them. DP-15 didn't change |
| 2. The picker's own code | **The same.** `src/date-picker/` has no difference from `86def4f64`, so the fifth proof's readings of the scroll stand |
| 3. The merge | **Right.** See [below](#the-merge) |
| 4. The images | **Unchanged.** The 22 files are those of #1179 (`d40c4db96`), and the visual file's 22 rows pass in `verify`. No pass ran again |
| 5. The records | **Right.** See [below](#the-records) |
| 6. `verify` | **Passes,** with `firefox`, `webkit`, `site-firefox` and `site-webkit`: the full run 53079327166, which I started by hand. The pull request's own run 53075979204 passes too |

## Findings

### The JSDoc of `useRipple` says that a component calls it once

**proof-29, tier C.** The last repair wrote it.

- **The sentence:** _"A component that reacts to a press calls it once, in its constructor"_ (`core/animations/ripple/ripple.ts`, lines 187 to 189).
- **The code:** the date picker calls it three times on one host: for the button of the years (`useDateDialog.ts`, line 375), and through `useItemRipple` for the days (`useMonthGrid.ts`) and for the years (`useYearList.ts`).
- **Why it is a problem:** a maintainer who reads it takes a second call on a host for a mistake, and this unit depends on one.
- **Required property:** the JSDoc is true of each component that calls it.

### The published JSDoc says that the confirm action is disabled, also where it isn't

**proof-30, tier B.** It is older than the last repair.

- **The sentence:** _"The confirm action is disabled while `min`, `max` or `isDateDisabled` excludes the selected date, also when it is the present `value`"_ (`modal-date-picker.ts`, line 57). The element's page says the same of a picker that opens with such a `value` (`modal-date-picker.mdx`, line 173).
- **Current behavior:** that is so with the calendar and the years in view. In the view of the text field the button is enabled, and a press keeps the dialog open and shows the slot `error`. `drawHeader()` in `useDateDialog.ts` asks `view !== 'input'`.
- **Evidence:** a [probe](probes/confirm-6.browser.test.ts.txt) opens the picker with an excluded `value`. With `mode="input"` the button isn't disabled ([readings](checks/runs-6.txt), part 5).
- **Why it is a problem:** a page that gives `mode="input"` and trusts the sentence leaves out the slot `error`, and its user then presses an action that gives no reason for staying open. The behavior itself is the contract's, and the page's line 197 has it.
- **Required property:** the JSDoc and the page say in which views the action is disabled.

### The JSDoc of core's converter types still calls each value a primitive

**proof-31, tier B.** It is older than the last repair.

- **The sentences** in `packages/core/src/attribute.ts`: _"The primitive value represented by the attribute"_ (lines 18 and 30), _"Generic attribute converter tuple for a primitive value type"_ (line 37) and _"The primitive value represented by the converter"_ (line 45).
- **The code:** this unit widened `T` there to `AttributeValue`, which is a primitive or an object. The picker's own converter gives a `Temporal.PlainDate`.
- **Why it is a problem:** these texts are published, and they deny what the unit added.
- **Required property:** they say what `T` can be.

### Three internal comments of the picker say more than the code does

**proof-32, tier C.** They are older than the last repair.

- **`useScrollPool.ts`, lines 31 and 32:** _"A smooth one draws it before it returns if the row is next to the shown one."_ A smooth `scrollTo()` draws nothing, and `shown` is the target at once. After a second quick step, the row next to the shown one may have no element yet, as lines 66 and 67 of the same file say.
- **`useDateDialog.ts`, line 230:** _"A smooth scroll draws only the months beside the shown one."_ It is the same mistake. The code below it asks `pool.has(row)`, which is right.
- **`useLowLayout.ts`, lines 4 and 5:** _"The windows that the month doesn't fit in below the header."_ The query is a height under 564px, and the sheet makes the days lower, down to 32px. So the month fits below the header from 452px on.
- **Required property:** each is true of the code.

## The rows that changed

- **Under load:** 10 of 10 runs pass in each engine, 190 rows in Chromium and in Firefox and 180 in WebKit. The run and 18 busy loops shared 6 of the 12 cores, at a machine load of 24 to 78.
- **The hold doesn't empty DP-65's row.** With a watch over the scrolls that code started alone, 1 of its 16 tries failed in Firefox in my first run. So I compared it with the row as it was at `8ba2ce593`, in three runs each: 14, 12 and 10 fail now, and 16, 11 and 4 failed then. The number depends on the load and not on the amendment.
- **`scrollend` alone isn't a steady witness of these 16.** The implementer read 14 failures in Chromium, and I read 0, 0 and 4. DP-65's other 12 rows and DP-64's rows of a wheel downward fail it. The plan names the other change as the row's witness, so nothing is owed.

**Mutations repeated in the three engines** ([results](checks/runs-6.txt), part 3). The numbers are failed rows of DP-64 and DP-65, and a dash means none.

| Change                                     | Chromium | Firefox | WebKit |
| ------------------------------------------ | -------: | ------: | -----: |
| Only a scroll that code started is watched |       30 |      16 |     27 |
| 3.6px counts as in place                   |        4 |       4 |      4 |
| `scrollend` alone ends a scroll            |        3 |      12 |      – |
| Every wheel takes the scroll over          |        1 |       – |      – |
| No wheel takes it over                     |        3 |       3 |      2 |
| No wheel with Shift does                   |        1 |       1 |      – |

- **Where there is a dash,** the fifth proof has one too. WebKit skips the row with Shift.
- **Read from the records and not repeated,** by point 2: every other mutation of the [fifth proof](feature-proof-5-claude.md#runs).

## The merge

**Unmutated, after the merge,** one engine after another. No row fails ([readings](checks/runs-6.txt), part 1).

| Files | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| The picker's eight behavior and spec files, and the five shared suites | 1,121 | 904, 217 skipped | 900, 221 skipped |

- **The two conflicts of the plan:** `files` in `package.json` has `core` and `date-picker`, and `traits-baseline` has `main`'s comment. I compared both merges of `main` with Git's own result. Only the two files, `RD-159` and the site's icon font with its list differ.
- **`traits-baseline`'s snapshot:** the picker has the two traits that are new on `main`, and the scroll field has the picker's. `lang` is gone from it because `main`'s row leaves `lang` out for every element.
- **The site's icon font** has `main`'s icons and the picker's four. Its rows and the two changed rows of the components pass in `verify`.
- **`useRipple`'s JSDoc:** I listed the conditions of `main`'s text before I read the new one. None is lost: the component's own `.ripple` element, the box that sizes the wave and places it, no wave for a press or a `click` outside the area, the end of the wave at a release outside it, and the hover drawn from the same area.

## The records

- **`RD-218`'s nineteenth amendment** has both limits with the numbers of the readings. Property 10 points to them, and property 5 names the write of the page to an open calendar, as the code does.
- **`RD-125` property 2** names the picker's read of an ancestor's `lang`, with the same four moments.
- **#1293** has the four ways, and its third witness is the fifth proof's pair of probes. It says that the picker's tests hold the 200ms during a wheel that turns the button's scroll back. DP-65's rows now hold them too, which came after the text.
- **#1178's description** answers proof-28: it names the merge through #1359, the state of the images, and the exception to _each scroll ends at a month_. What it says of this recheck, of Firefox and WebKit and of the two images that `verify` decides is now answered.

## The `comments` pass

It read the whole unit, from `123f97c75` to `c5ac874fb`, and gave six points. I confirmed five in the code, which are proof-29 to proof-32.

**The other one isn't a finding.** It holds that three sentences of `useScrollPool`'s JSDoc give its caller nothing to do. They tell the caller that it needs no call of its own after a hiding, a new direction or a stopped scroll.

- **Files that it read whole:** `packages/core/src/attribute.ts`, every source file of `src/date-picker/`, and `modal-date-picker.fixtures.ts`. **In part:** `ripple.ts`, `attribute-traits.ts`, `useAttributes.ts`, `dialog.ts` and the picker's other nine test files. **As a diff only:** `input-chip.ts`, `ListInteractiveItemCore.ts`, `react.ts`, `preflight-restore.css`, the shared tests and the site's files.
- **Its growth report:**

  ```text
  packages/material-x/src/core/animations/ripple/ripple.ts | useRipple | 72 -> 154 words (+82) | growths in a row on main before it: 2, from 24 words
  packages/core/src/attribute.ts | NullablePrimitive | 31 -> 30 words (-1) | no growth on main before it
  ```

## Not read

- The fifth proof's probes and its other mutations, by point 2.
- The four limits of #1293, which aren't findings here. No run of mine met a calendar between two months, and the rows hold the picker's timer where one could come.
- Safari itself, a phone, a real trackpad, a screen reader and a page in React.
