# Date pickers, unit 1: `mx-modal-date-picker` — implementation report

By the implementer, on the coordinator's task for #936, by unit 1 of the [plan](date-pickers-plan.md#work), against [`repo:RD-217`](../decisions/RD-217.md) and [`repo:RD-218`](../decisions/RD-218.md). The element, its rows with their witnesses, its documentation and the site's page are here. The field and the range dialog are units 2 and 3.

**Status: implemented** by #1178, and [repaired](#the-repair-after-the-feature-proof) after its [feature proof](../reviews/date-pickers-1/feature-proof-claude.md). After the [second feature proof](../reviews/date-pickers-1/feature-proof-2-claude.md), the [months stand at fixed places](#the-months-at-fixed-places). After the [third](../reviews/date-pickers-1/feature-proof-3-claude.md), [one rule ends every scroll](#one-end-for-every-scroll), with [one known limit in WebKit](#a-picker-that-webkit-moves-at-rest). After the [fourth](../reviews/date-pickers-1/feature-proof-4-claude.md), the owner kept the swipe. The repair stopped once by its rule, at [a direction that changes and changes back](#a-direction-that-changes-and-changes-back), and is now [done](#the-repair-that-keeps-the-swipe). Three rows then [stopped depending on a busy machine](#the-rows-on-a-busy-machine). Two ways in which a busy machine undoes a turn of the wheel are known limits now (#1293), and DP-15's row [repeats such a try](#the-rows-that-repeat-a-try). DP-64's rows [hold the picker's timer](#the-row-of-a-wheel-that-turns-the-months-back) instead. After the [fifth](../reviews/date-pickers-1/feature-proof-5-claude.md), [`main` is merged](#the-merge-of-main-and-the-row-of-a-wheel-downward) through #1359, and DP-65's wheel downward holds the timer too. After the [sixth](../reviews/date-pickers-1/feature-proof-6-claude.md), four texts are [true of the code](#the-texts-of-the-sixth-proof-and-another-merge-of-main), and `main` is merged through #1360.

## What there is

- **The element,** in `packages/material-x/src/date-picker/`: `modal-date-picker.ts`, the shared parts that it needs of prototype P2, its styles, its stories and its page `modal-date-picker.mdx`.
- **Core:** the types of an attribute's converter also take an object, so that a converter can read a date (`attribute.ts`, `useAttributes.ts`, `attribute-traits.ts`). Nothing changes at run time.
- **The rows,** in `packages/material-x/tests/date-picker/`, and the element's lines in the package's suites and lists.
- **The site's page** _Date pickers_, with its rows.

## What the plan didn't state

- **A page's write to an open dialog.** A write of another date replaces the selection in progress and the typed text. A write of the same date changes nothing (DP-38, DP-39). A write of `min`, `max` or `isDateDisabled` redraws in place. The typed text gets a new format only when the locale changes.
- **`value`, `min` and `max` are the element's own accessors,** and the shared trait holds `mode` and the two texts. The trait flattener refuses `super.min` in the component's class.
- **What P2 had and this unit leaves out:** the part `months`, which no record named; the branches for a range; and the link of the selection through the context, which unit 2 needs first. P2's three traits are one.
- **Two actions that don't fit** in one row stack by `flex-wrap: wrap-reverse`, so the confirm action is above and Tab still reaches the cancel action first (DP-36).
- **DP-46 has a row for a selected day too.** In the typed view, the witness changes nothing in Chromium and Firefox, and fails in WebKit. On a day, it fails in Chromium.
- **The fixture of the site's roadmap** took _Side sheets_ as its component without an element. It takes _FAB menu_ now, as #1164 does, because #937 gives the side sheets their element.
- **The site's icon font** lacked four icons that the picker draws in its own root: `arrow_drop_down`, `calendar_today`, `chevron_left` and `chevron_right`. The row CG4 found it. They are in the list of `src/fonts/icons.ts` now, and the recipe `fonts` wrote the font again. It left out `call_to_action`, which no page draws anymore.
- **The site's row CC9** reads the previous and the next link inside the page's navigation. The picker's month buttons, which the build writes into the page, have the same class names.
- **The titles of the stories** follow `repo:RD-258`, on the coordinator's word of 2026-12-26, before that record is on `main`.

## The witnesses

Each change below was made alone and restored, and the row that it names failed. In Chromium, unless the line says otherwise.

| Rows | Changes |
| --- | --- |
| DP-1, DP-3 to DP-5, DP-7, DP-9 to DP-12, DP-14 to DP-17 | 35 changes, one or more for each row |
| DP-20 to DP-22, DP-25, DP-31, DP-32, DP-35 to DP-41 | 18 changes, one or more for each row |
| DP-2 | `DateInput` also takes a `Date`: the typecheck reports the three unused `@ts-expect-error` lines |
| DP-46 | the default action of Enter is left: on a day in Chromium, in the text field in WebKit |
| DP-48 | the closing ends at once: Chromium. The transition alone, without the animation: Firefox and WebKit |
| DP-49, DP-50 | no reaction to a disconnection, a closing at each move, the state written before the opening, another color of the scrim |
| DP-51 | a media query in place of the container: Firefox and WebKit |

**Two changes fail nothing in Chromium,** as the plan's table expects of them: DP-48's transition alone, and DP-51's media query. That is why those rows need the other engines.

**The Enter key** (DP-47): without the hint in the template, the row fails in Chromium.

**A calendar that `Temporal` refuses** (DP-56): without the other calendar, the picker throws a `RangeError`. With it in the grid alone, the headline says 24 and the grid 23. Both fail in Chromium.

## The floor in Firefox

**It is 153 and not 139, as `RD-217` property 8 says since its amendment of 2026-12-26.** The calendar reads the first day of the week from `Intl.Locale`'s `getWeekInfo()`, which MDN's browser-compat-data gives to Firefox from 153, and `Temporal` from 139. This unit found it, and the architect ruled that the picker gets no fallback. No Firefox before 153 was tried. Firefox 159 and WebKit 27.2 have the method.

## Size

Brotli, by the package's size rows, with `main` at `58ebc6642` merged: `date-picker/modal-date-picker` is 20,005 B, and P2's was 19.56 kB. It was 19,777 B before #1144 and #1155 came in with `main`. About 12.4 kB of it is `mx-text-field`, measured alone. `complete` is 66,197 B.

## Checks

- **material-x,** the whole suite in Chromium and Node: 11,585 rows pass and 26 are skipped. **core,** in Chromium: 626 pass. That run was before DP-56 and before #1150 came in with `main`. After DP-56, the picker's own five files pass, 172 rows.
- **The site,** all its rows in Chromium: 1056 of 1063 pass, on a loaded machine. The seven that fail are waits of 1 s, 30 s or 120 s that ran out on the pages of Search, the buttons, the extended FAB and Home. Four of them share one reading. The six in `components.node.test.ts` passed in the run before. The load isn't proven to be the cause, so `verify` on CI decides.
- **Firefox and WebKit** ran only DP-46, DP-48 and DP-51. In WebKit, one row of DP-48 failed once, because a slow machine took longer for a press than the fade lasts. The rows now slow the fade down, and pass in Chromium and WebKit.
- **By a script with pictures, in Chromium:** each story, and the documentation page.
- **Visual rows:** 22, seen here as pictures and then deleted. Their baselines are CI's to record.

## The repair of the axe rows

`verify` at `aee73fc10` (run 52013804975) failed the row _open, with the text field_ of `tests/axe.browser.test.ts`: `label-content-name-mismatch` at the switch button, whose name is _Show the calendar_. **The name is right, and the row was wrong in two ways.** Nothing under `src` changes, and no exception is listed.

- **The font.** The page's test font has none of the dialog's icons, so each icon renders its own name, such as `calendar_today`, as text, and axe compares that text with the button's name. It is the split button's artifact from the [axe plan](../axe-checks-1/axe-checks-plan.md#readings). The date picker's rows now use `date-picker-icons.ttf`, which the visual rows already use.
- **The time of the reading.** The row read one frame after `showModal()`, when the dialog can still have `opacity: 0`, and axe leaves out what has no opacity. So the rows could pass without reading the dialog. Each row that changes its fixture, in every component, now ends the motion first, with `settleAnimations`. No other component's row reports anything new.

In Chromium, the whole file passes, 170 rows. With the wait and without the font, all four of the picker's rows fail. With both, another icon or a plain text in the switch button fails the row. The [readings](checks/axe-rows.txt) are saved.

The 22 images of #1179 don't change: no source, style, font file or visual row does.

## The repair after the feature proof

By the implementer, 2026-12-28, by the plan's [_The repair of unit 1_](date-pickers-plan.md#the-repair-of-unit-1), with `main` merged. Every row that the repair changed or added ran in the three engines.

| Finding | What changed | Row |
| --- | --- | --- |
| proof-1 | _Previous_ and _next_ stand over the last two columns of days, 48px apart, and the switch stands in line with _next_ | DP-57, in both directions and both layouts, and the spec rows |
| proof-2 | The confirm action is disabled while the selected day can't be chosen, and Enter does nothing on that day. The day stays selected. If the confirm action has the focus when it gets disabled, the focus moves to the button for the years | DP-58, by `min`, `max` and `isDateDisabled` |
| proof-3 | A typed date widens the calendar by the same function as a value | DP-59 |
| proof-4 | The row compares with a `<dialog>` of its own, in a popover in a shadow root | DP-49 |
| proof-5 | The row accepts less than 1px, and still reads in the task of the press | _should change the month at once under reduced motion_ |
| proof-6 | The snapshot has the error's class. Six lines changed, and no other | `traits-baseline` |
| proof-7 | Each value that the unit draws has a literal with its provenance | _measurements_ in the spec rows |
| proof-8 | The first day of the week is read from the page's tag, and no longer from the locale that `Intl` resolved it to | DP-11 |
| proof-9 | A turn changes no scroll, by the [months at fixed places](#the-months-at-fixed-places) | DP-37 |
| Focus ring | The edge in forced colors is drawn only without the ring | DP-60, at 320 by 180 |

**What the plan didn't state:**

- **The first day of the week also follows the region of a tag** whose region `Intl` drops when it resolves the locale.

**The witnesses** ([readings](checks/repair-1-mutations.txt)): 26 changes, each made alone and restored, and each fails a row that it names. One, a new size that ends only a button's scroll, fails in Firefox alone, as the readings of the two steps say. The change of the snapshot's message has no mutation: the same file passes in the three engines.

**The runs:** the whole suite of material-x in Chromium and Node, 11,680 rows pass and 26 are skipped. The picker's five files and `traits-baseline` pass in Chromium (203), Firefox (201, 2 skipped) and WebKit (198, 5 skipped). The site's rows of the roadmap and the components, 267, pass in Chromium. The rest of the site's suite, core's suite, `docs-build` and `docs-smoke` didn't run again.

**Size,** Brotli: `date-picker/modal-date-picker` is 20,119 B, and it was 20,005 B. `complete` is 66,436 B, with what came in with `main`.

**The images** changed, all but `low-input-stacked`.

## The months at fixed places

By the implementer, 2026-12-28, by the plan's [section of that name](date-pickers-plan.md#the-months-at-fixed-places), on the [second feature proof](../reviews/date-pickers-1/feature-proof-2-claude.md), with `main` at `994d493ea` merged. It replaces the second repair, which placed the month again at a new size of the calendar.

**What the code does now,** by `RD-218` properties 10 and 17:

- **Two months start 360px apart in every window,** in the sheet as `--_month-distance` and in the script as `MONTH_DISTANCE`. A comment at each names the other, and so does one at each of the 52px of a row of years. The code that watched the calendar's size is gone.
- **A scroll of a button or a key ends when it has stood still for 200ms.** Off its month, it goes on to it. No `scrollend` is read.
- **The user's own scroll takes it over:** a finger, a wheel that turns across, and a wheel with Shift. It then ends at the nearest month. While a finger holds the months, nothing moves them.

| Finding | Row | Result |
| --- | --- | --- |
| proof-10 | DP-62 | The month stays in its place at both widths, in both directions, for 2025 and 2099 |
| proof-11 | DP-37, DP-63 | Each turn ends at one of the two months, and no other passes |
| proof-12 | DP-64 | The scroll ends at the month that the button named |
| proof-13 | The image `input-error` | The row confirms with Enter. Three runs on this machine gave the same image |
| proof-14 | DP-37 | The row fails each time when a month's place depends on the calendar's width |

**No turn, width or scroll ended off its month,** so the plan's stopping rule didn't apply.

**What the plan didn't state:**

- **The time is 200ms and not the 100ms of the provisional form.** In Chromium, a wheel stops the scroll, and its event reached the page 114 and 135ms later in two readings. With 100ms, the picker sometimes took the scroll back before it heard of the wheel. `mx-scroll-field` has 200ms too (`repo:RD-225`). A wheel also starts the time again.
- **A wheel with Shift** has its movement in `deltaY` in the three engines. Chromium and Playwright's Firefox scroll the months by it, and Playwright's WebKit doesn't. So in that WebKit alone, a wheel with Shift takes the scroll over and moves nothing.
- **Rows beyond the plan's,** in DP-64's group: a wheel that turns the months back takes the button's scroll over, with and without Shift, and the months stay under a finger that rests.
- **The scroll rows are a file of their own,** `modal-date-picker-scroll.browser.test.ts`. They change the window's size in the frame itself, because `page.viewport()` takes frames.
- **The page of the element** has the limit of a dialog that the page makes wider than 360px.

**The images with a focus ring are stable now** ([readings](checks/repair-3-ring.txt)):

- **CI had the fault too.** Two runs of one head gave the same 22 images, but `day-disabled-focused` differed from the approved recording, and nothing that it draws had changed.
- **The likely cause:** Chromium smooths the ring's edge by the area that it draws again, and that area depends on when the focus adds the ring. More waiting doesn't help.
- **The rows** of the four focused days and of the years draw the month or the list in a layer of its own, which is always drawn whole. Each image is then the same in 18 of 18 runs here, 8 of them on a busy machine.
- **These five images change,** and `input-error` too, so all six need the inspection again. In the two that were compared, the pixels that were read differ by one level of a channel.

**The witnesses** ([readings](checks/repair-3-mutations.txt)), each change made and restored, in Chromium:

| Change | Rows that fail |
| --- | --- |
| A place by the calendar's width | DP-62, DP-37 and DP-63 |
| The code before this repair | DP-62, DP-63, the swipe of DP-37, and DP-64's wheel |
| The fixed distance, with the month placed at each new size | The swipe of DP-37, and DP-63 |
| `scrollend` alone | DP-64's wheel, 4 of 4 |
| Every wheel takes the scroll over | DP-64's wheel right after the press, 2 of 2 |
| No wheel takes it over, or none with Shift | The rows of a wheel that turns back |
| A resting finger counts as standing still | The row of a finger that holds the months |
| 361px in the sheet | 49 of 50 rows |
| A calendar that isn't drawn is placed | DP-61's row of the closed picker |
| A place by the width, and nothing placed at a return or at a later opening | DP-61's three rows of a turn |

- **DP-61's rows of a turn still fail under no single change.** With the fixed distance, a return that places nothing finds the month where it was, so the distance and the return each keep the property alone.
- **In Firefox and WebKit,** a place by the calendar's width fails 16 and 22 rows. `scrollend` alone fails nothing there, because only Chromium leaves it out.

**The runs:**

- **The picker's six behavior and spec files,** 249 rows: 249 pass in Chromium, 231 in Firefox (18 skipped) and 227 in WebKit (22 skipped).
- **Shared suites that take the picker,** in Chromium: 932 pass. **The site's rows** of the components and the roadmap: 276 pass.
- **`docs-build`** passes, and `docs-smoke` passes all 427 pages. The legacy scan has no finding.
- The whole suite of material-x, core's suite and the rest of the site's didn't run again.

**Size,** Brotli: `date-picker/modal-date-picker` is 20,172 B, and it was 20,176 B. `complete` is 66,942 B, with what came in with `main`.

## One end for every scroll

By the implementer, 2026-12-28, by the plan's [section of that name](date-pickers-plan.md#one-end-for-every-scroll), with `main` at `1e7e0e20a` merged. **It stopped by that section's rule,** because in WebKit a month that the page named is lost without a scroll of the user's. The [next section](#a-picker-that-webkit-moves-at-rest) has the decision and what was owed.

**The case** ([readings](checks/repair-5-hide.txt), [probe](probes/repair-5/hide.browser.test.ts.txt)). The calendar stands at rest at August 2025. In one task, the page hides the picker with `display: none`, reads its layout, shows it and reads the layout again. The header then names July 2025, and the calendar stands in July's place: 8 of 8 tries in WebKit.

- **No other case of the probe is bad:** without the reads, in two tasks, two frames apart, and each of the four during the scroll of _next_. Chromium and Firefox pass all of them.
- **Why:** WebKit gives the drawn calendar a position one month before. The code learns from a `ResizeObserver` that a calendar is drawn again. An observer compares the sizes at the frame's end, and both are the same, so nothing places the month. The scroll event then counts as the user's, because the month that was named last holds only until the months stand still there.
- **Who can meet it:** a page that measures its layout between the two changes. No real page was read.
- **No condition was added for it.** Three things for the decision, none of them tried:
  - The plan's next step, snapping by the element alone, looks unlikely to help. In the same case during the scroll of _next_, the snapping is off, and WebKit gives the position 0, which is January 1900. Only the month that is still named brings the calendar back.
  - If the month that was named last held until the user's own wheel or finger, the case would end right, as property 10's sentence on the month reads. A scroll by anything else, such as a screen reader, would then be taken back after 200ms.
  - It could be a known limit.

**What the code does:**

- **The rule** (`useScrollPool.ts`): 200ms after the last movement, months that are more than 0.5px off a month's place go on to the month that was named last, or else to the nearest. The code that followed only the picker's own scrolls is gone. The day that lost the focus on the way gets it back, unless the user moved the focus.
- **A calendar that is drawn again** gets its month placed. The list of years gets its last position back, because WebKit forgets that one too.
- **The ripple** (`useItemRipple.ts`): one ripple for the days, one for the years and one for their button. The first two stand in the content that scrolls, at the place of the press, so a wave never moves to another day. The wave has the color that the day had when it started.
- **The shared hook** `useRipple` takes a function in place of the element `pressArea`, and a second one that moves the ripple before a wave starts. The list items and the input chip pass the function.

**The rows:** DP-65 to DP-67 in the picker's scroll file, DP-68 in `modal-date-picker-ripple.browser.test.ts`, and the spec row of a day's hover and ripple.

**The runs:**

- **The picker's seven behavior and spec files,** in Chromium, Firefox and WebKit, one after another. All rows passed but four, which were wrong themselves: three still expected the flat pressed layer, and one compared a half pixel in Firefox and WebKit. They are repaired, and their two files pass in the three engines.
- **The other users of the ripple and the shared suites,** in Chromium: 5,842 rows pass and one failed, on two private properties that the picker didn't declare. It passes now. **After the merge alone,** the picker's files and the suites that conflicted passed, 988 rows.

## A picker that WebKit moves at rest

By the implementer, 2026-12-28, by the plan's [section of that name](date-pickers-plan.md#a-picker-that-webkit-moves-at-rest). The case is a known limit, and no scroll code changed. `main` is merged at `6e7add69e`, and then at `47bb695bf`, which changes a plan alone.

- **DP-69** is in the picker's scroll file. **The page of the element** has the limit.
- **No case of the stopping rule was met** in these runs.

**The witnesses** ([readings](checks/repair-6-mutations.txt)), each change made and restored, in Chromium, and also in Firefox and WebKit where the table says so:

| Change | Rows that fail |
| --- | --- |
| Only a scroll that code started is watched | DP-65's 12 without the snapping, in the three engines |
| 0.01 of a month counts as in place | DP-65's 3px |
| A jump forgets its month once it is placed | DP-66, in the three engines |
| The focus stays where the redrawn days put it, or is taken from where the user moved it | DP-66's rows of the focus |
| A return places no month | DP-67: during _next_ in the three engines, and at rest and after a wheel in WebKit alone |
| The month at rest holds until a wheel or a finger | DP-69, in the three engines |
| A place by the calendar's width | DP-37, DP-62 and DP-63 |
| The month is placed at each new size | DP-37 and DP-63 |
| `scrollend` alone ends a scroll | DP-64 to DP-66 |
| Every wheel takes the scroll over; none does; none with Shift | DP-64 |
| A resting finger counts as standing still | DP-64, and a swipe of DP-37 |
| A calendar that isn't drawn is placed | DP-61's closed picker, and swipes of DP-37 and DP-63 |
| A place by the width, and no placing at a return or a later opening | DP-61's three rows of a turn |
| 361px in the sheet | 103 of 104 |
| A wave on a disabled day; a wave that the selection removes; a wave at a touch's `pointerdown` | DP-68, each its own row |

- **DP-67's row of a date that the page writes meanwhile fails under no single change.** Without the placing, the one rule still brings the calendar to that date. The plan expected it to fail in every engine.
- **DP-61's rows of a turn** still need three changes at once, as before, because the fixed distance keeps the month too.

**The merge of `main`** had two conflicts, in `default-keywords.browser.test.ts` and `visual-contracts.node.ts`, where both elements stay. `traits-baseline.json` got five lines, the date picker's trait for the carousel's four elements and the carousel's for the picker. The count of components with a page, in CC1, is 32.

**The site's row RM5** is the one that #1157 built and merged first. This unit's own form of it left with the merge of `main` on 2026-12-28.

**The runs,** over the merged code unless the line says otherwise:

- **The picker's seven behavior and spec files,** 310 rows, one engine after another: all pass in Chromium, 282 in Firefox (28 skipped) and 278 in WebKit (32 skipped). They gave the same before the merge.
- **The shared suites that take the picker,** in Chromium, with the picker's files: 1,112 rows pass.
- **The site's rows** of the components, the roadmap and Home, in Chromium: 394 pass. The typecheck of material-x and of the site passes.
- **`docs-build`** passes, and `docs-smoke` passes all 450 pages. The legacy scan has no finding.
- The whole suite of material-x, core's suite and the rest of the site's didn't run here.

**Size,** Brotli: `date-picker/modal-date-picker` is 20,866 B, and it was 20,172 B before the one rule and the ripple. `complete` is 73,229 B, with the side sheets and the carousel from `main`.

**The images** ([readings](checks/repair-6-images.txt)). Three recordings, on three processors, gave the same 22 images. Against the last recording, three differ and need the inspection, and 19 are the same:

- **`day-pressed`,** as expected: the ripple lies over the hover layer, so the circle is darker.
- **`calendar-forced-colors` and `years-forced-colors`,** which the plan didn't expect. The dialog's edge differs by one level. Its cause is `position: relative` on the years' button, which its ripple needs. Some icons differ in their smoothing, as the arrow, which was gray at its edge and is in color now. Their shapes and places are the same. That part doesn't reproduce on this machine, so its cause isn't known.

## A direction that changes and changes back

By the implementer, 2026-12-28, by the plan's [repair that keeps the swipe](date-pickers-plan.md#the-repair-that-keeps-the-swipe). **It stopped by that section's rule:** the calendar loses its month at rest, without a scroll of the user's, in a way that no row has.

**The case.** The page changes `dir` on an element around an open picker, reads the layout, and changes `dir` back, all in one task. In Firefox and WebKit, the calendar then shows July in place of August. July is in its place, and the header names it. It happened in 6 of 6 tries in each of the two engines, in both directions, and in none of 6 in Chromium ([probe](probes/repair-9/direction.browser.test.ts.txt), [output](checks/repair-9-direction.txt)).

- **It isn't new, and the repair doesn't end it.** The source of `d0b64e3ec` has it, and so do the architect's trial and the form below. Percentages don't help here.
- **What the positions show:** at the first change, the browser puts the months one month off. At the change back, it mirrors that place. The scroll event comes after both, when the direction is the one from before, so a comparison of the two directions finds nothing. A scroll at rest that is neither a wheel nor a finger is then the user's by DP-69.
- **What DP-72 has** is a change back 300ms later. That keeps its month, and so do a change back one frame later and one without a read of the layout, in the three engines with the trial and with the form below. With the present source, a change back one frame later loses the month in WebKit.
- **Not read:** the selected date after the case, more than one such change, and a real Safari. No page that does this is known.

**What is on the branch:**

- **The merge of `main`** at `f22b69630`, point 1 of the plan. CC1 counts 33 components with a page. #1235 wasn't on `main`, so the site still lists 36.
- **No code of points 2 to 4.** The [form](probes/repair-9/form.patch.txt) of points 2 and 4's scroll code was written before the reading and is kept as a patch, without rows or witnesses. It differs from the trial in one place: with the first month at rest, a new direction moves nothing and gives no scroll event, so the trial would take the user's next scroll for the change. That was read in the code and not tried.

**The runs** over the merged code, in Chromium: the picker's seven behavior and spec files, the visual contracts' own rows, `traits-baseline`, the default keywords and axe, 620 rows, pass. The typecheck of material-x and of the site passes, and so do the site's rows of the components and the roadmap, 285. Points 3 to 7, the witnesses, the size, `docs-build`, `docs-smoke` and the images aren't done.

## The repair that keeps the swipe

By the implementer, 2026-12-29, by the plan's [repair](date-pickers-plan.md#the-repair-that-keeps-the-swipe) and its section on [a month that jumps at rest](date-pickers-plan.md#a-month-that-jumps-at-rest), with `main` at `413bec902` merged. **No case of the stopping rule was met.**

**What the code does now,** by `RD-218` properties 10 and 17:

- **The sizes of the months are percentages** (`main.styles.css`), so WebKit keeps the month when the page zooms or changes a box around the picker.
- **The scroll code knows when the months are at rest** (`useScrollPool.ts`): they have settled, and since then no wheel across, no finger and no code has scrolled them. A scroll event that then finds them more than half a month off places the shown month again, in the same frame.
- **A direction that changes at rest is such a jump,** so it needs no rule of its own. The comparison of the two directions is for a scroll that is under way, and ends it at the month that was named, or else at the shown one.
- **Only a finger on the months holds them,** and the watch over a scroll goes on while `content-visibility` hides them.
- **The page of the element** lost its item on an open picker that the page hides and shows again.

**It differs from the plan's trial** in the second and third point: the trial compared the directions first, also at rest. Here the months at rest keep their snapping through a turn, and a second turn right after the first is also taken back at once. A scroll from rest starts with the present direction, so the first month needs no exception.

**The rows** DP-70 to DP-76 are in `modal-date-picker-rest.browser.test.ts`, with the case of the first month in DP-72. What two files need is in the fixtures. **DP-72's "doesn't jump" reads the scroll events** and not a position between the two months: on a busy machine, WebKit draws a frame each 100 to 700ms, and in some tries it drew none between the two.

**The witnesses** ([readings](checks/repair-12-mutations.txt)), each change made and restored:

| Change | Rows that fail |
| --- | --- |
| The month and the track in `100cqi` | DP-70 in WebKit |
| The same, and a jump at rest stays where it is | DP-71 in WebKit, all 10 |
| A jump at rest stays where it is | DP-72 and DP-75, in the three engines |
| The directions aren't compared during a scroll | DP-72's wheel, in Chromium alone |
| A scroll from rest keeps the direction of the one before | DP-72's first month, in Chromium and WebKit |
| A turn at rest leaves the direction of the scroll stale | DP-72's press on _next_, which then jumps, in Chromium |
| Each finger on the screen counts | DP-73 |
| The watch ends while the months have no size | DP-74, in Chromium. WebKit passes, as the plan says |
| A jump is taken back also after a wheel | DP-76, in Chromium and Firefox |
| Those of DP-37, DP-61 to DP-67 and DP-69 | The rows that they name, in Chromium |

- **DP-71 fails under no single change,** where the plan expects it to fail under `100cqi` alone. The rule for a jump at rest also brings back the month that the container units lose. The two keep the property independently.
- **A return that places no month** fails DP-67 only during the scroll of _next_ now, also in WebKit. At rest, the percentages keep the month there.

**A far month after a wheel.** In Chromium, a page that changes `dir`, reads the scroll position and changes `dir` back in one task, 40ms after a wheel across by 0.8 of a month, can end the calendar in March 1900. Of 24 tries each, it was so in 6 with the source of `167716a6f`, in 3 with the plan's trial and in 9 with this code. The architect [ruled](date-pickers-plan.md#a-far-month-after-a-wheel) that it is `RD-218`'s known limit, and nothing is written for it.

**More cases,** 3 tries each ([probe](probes/repair-12/more.browser.test.ts.txt), [output](checks/repair-12-more.txt)): the plan's probe with four cases more, such as two turns 50ms apart, or a turn under `content-visibility` and then a wheel. No month was lost at rest in the three engines. One case has a reading of its own, because the probe reads it too early in Chromium: the turn there and back in the same task as a press on _next_ ends at September in 12 of 12 tries there, after about 1.6s ([probe](probes/repair-12/same-task.browser.test.ts.txt)). In that run, the far month after a wheel came in 6 of 6. The probes of repair-8, repair-9 and repair-10 pass over `ded2daaee`, but for three tries in WebKit, whose mistake the plan names.

**Rows that fail now and then on a busy machine.** Other sessions used this one. None of the three comes from this repair, and none was changed:

| Row | This code | The source of `167716a6f` |
| --- | --- | --- |
| DP-64, a wheel that turns the button's scroll back | 0 of 60 alone, and 1 row in each of 2 runs with other files | 10 of 60 |
| DP-68, a swipe that starts on a day draws no wave | 7 of 30 | 10 of 30 |
| DP-63, a turn 5 frames after a finger has left | 5 of 144: the swipe ends in September after another month has passed, October in the two tries that recorded it | 1 of 48: it ends in November |

DP-63's case is the known limit of a swipe that goes on. The cause of the other two wasn't traced. _(Dated 2026-12-30: it is [now](#the-rows-on-a-busy-machine).)_

**The runs:**

- **The picker's eight behavior and spec files and the shared suites that take it,** in Chromium: 1,245 rows pass, and two of the table above fail. The ripple's file then passed alone. The scroll's file, alone, failed DP-63's row once.
- **The two scroll files,** in Firefox 127 rows (26 skipped) and in WebKit 126 (27 skipped): all pass. The picker's other files didn't run there.
- **The site's rows** of the components and the roadmap: 296 pass. The typecheck of material-x and of the site passes. The legacy scan has no finding.
- **`docs-build`** passes, and `docs-smoke` passes all 454 pages.
- The whole suite of material-x, core's suite and the rest of the site's didn't run here. The visual rows didn't either: their images are recorded on the pushed head.

**Size,** Brotli: `date-picker/modal-date-picker` is 21,027 B, and it was 20,866 B before this repair and the merges of `main` since. `complete` is 75,201 B, with what came in with `main`.

## The rows on a busy machine

By the implementer, 2026-12-30, by the architect's [list](date-pickers-plan.md#the-implementers-notes-on-the-repair) at `f6a9d0f95`, all in Chromium. The [readings](checks/repair-13-rows.txt) have each number below, and the [probes](probes/repair-13/) are the rows with their recording. **Only rows changed, and no code of the picker.**

### DP-64: the picker takes the user's wheel back

**This is the case that the list sends back, so neither the row nor the code changed.** The row failed in 2 of its 20 tries, in ten runs of the picker's eight files. Both ended at September, the month of the button, after a wheel that had turned the months back.

|  | Run 4, right to left | Run 6, left to right |
| --- | --- | --- |
| How far the button's scroll had come at its last event before the wheel's | 303 of 360px | 357 of 360px |
| From that event until the page heard of the wheel | 214ms | 234ms |
| Where the months stood then | 21px before August | 33px after August |
| The months in view after the wheel | August, July, September | September |

- **What happens.** The months stand still for 200ms (`STILL_TIME`) before the page hears of the wheel, so the picker sends them on to September by a smooth scroll of its own. The wheel's event then drops the month that the button named, but it doesn't end that smooth scroll, which goes on to September.
- **What shows it.** In run 6, the picker's own `scrollTo()` came 32ms before the wheel's event. Run 4 didn't record those calls, so there it follows from the times. In the 18 tries that passed, the page heard of the wheel 82 to 188ms after the last scroll event, always under the 200ms.
- **It isn't the row's expectation that failed.** By property 10, a wheel that turns across takes over a scroll that is under way. The button's scroll hadn't come to rest at September in either try.
- **It is older than the last repair:** the source of `167716a6f` failed the row in 10 of 60. Whether those had this cause wasn't read.

### DP-15: a wheel at rest can lose its month

**This one isn't in the list.** The row _"should give the shown month its name and the tab stop after a scroll by the wheel"_ failed in 2 of the ten runs. A wheel by one month from rest reached September, the header named it, and the calendar then ended at August again. The second failure was recorded: the months went back by 360px between the wheel's scroll event and 45ms later, and the picker called no `scrollTo()`. So the browser moved them. Why wasn't traced. The row and the code are as they were.

### The rows that changed

- **DP-68, a swipe that starts on a day.** The architect's cause holds. In 60 tries of the row as it was, 3 drew a wave, and the `pointercancel` came 175 to 214ms after the `pointerdown` in them, by the events' times. The row now reads that time by the page's clock when the window hears of each event, and repeats a try of 150ms or more, up to nine times. The row's own commands took most of the time: it waited for the page to handle the touch's start before it sent the first move. Now it sends both at once, and the time was 1 to 47ms in 60 of 60 tries.
- **DP-63, a turn after a finger.** The finger stands still for 100ms before it leaves.
- **DP-72, a direction during a wheel.** The new try changes the direction 40ms after a wheel across by 0.8 of a month. The row already had one like it, a frame after a wheel of 0.4 of a month, which the list doesn't mention. Both stay.

**The witnesses:**

| Change | Rows that fail |
| --- | --- |
| The directions aren't compared during a scroll | DP-72's two tries of a wheel, in both directions |
| A touch starts the wave at its `pointerdown` | DP-68's swipe |
| M8, a place by the calendar's width | DP-63's finger, all 8 |
| M9, the month placed at each new size | **None of DP-63's finger.** DP-37's swipe, all 4 |

**M9 can't fail the finger's tries any more, against the list.** With the finger that moved until it left, M9 failed 0 to 2 of the 8 in each of three runs, and where the output names the reason, October had passed. That is the throw that the amended row excludes, and the row failed the same way without M9. With the finger that stands still, M9 failed none in four runs. Placed at once, the month is August or September, which the row allows. So M8 is the witness of the finger's tries. M9 has DP-37's swipe, and as an instant scroll it also failed DP-63's wheel once in two runs. The form of M9 in `repair-12-mutations.txt` isn't recorded, so I wrote it again, in two forms.

**The runs:**

- **Each amended row alone:** DP-63 passed 37 of 37 runs, DP-68 36 of 36 and DP-72 36 of 36. In 20 of each, the load was at least 36 on 12 cores at the start and at the end. The other sessions' load fell to 16 during these runs, so busy loops of my own held it up.
- **The picker's eight behavior and spec files,** once: 366 rows pass. DP-64 and DP-15 can still fail on a busy machine.
- The typecheck of material-x passes, and the legacy scan has no finding.

## The rows that repeat a try

By the implementer, 2026-12-30, by the architect's [final list](date-pickers-plan.md#what-the-implementer-owes) at `bf5182212`, all in Chromium. **Only rows changed, and no code of the picker.** The [readings](checks/repair-15-rows.txt) have each try. _(Dated 2026-12-31: DP-64's three rows don't repeat a try any more, by [the next section](#the-row-of-a-wheel-that-turns-the-months-back). DP-15's does.)_

**The merge:** `main` at `cef71505a` came in with no conflict (`815f6fb43`), and nothing in the picker needed a change for it.

| Row | What repeats a try, up to nine times | Tries in 20 runs | Repeated | Most in one row and run |
| --- | --- | --- | --- | --- |
| DP-64, a wheel that turns the button's scroll back, left to right | The page heard of the wheel 200ms or more after the last scroll event before it | 27 | 7 | 2 |
| The same, right to left | The same | 27 | 7 | 2 |
| DP-64, the same turn with Shift | The same | 22 | 2 | 1 |
| DP-15, a scroll by the wheel | The months went from September back to August, with no call of the picker's own `scrollTo()` | 25 | 5 | 2 |

- **Each row passed 20 of 20 runs alone.** The load was 41 to 76 for DP-64 and 37 to 48 for DP-15, on 12 cores. Four busy loops of my own held it up for DP-15 from the third run.
- **The row with Shift repeats a try too.** The list says _"the row"_. This one makes the same turn during the same scroll, so the same limit can fail it.
- **DP-15's case comes with the row alone, too:** in 5 of 25 tries, in 4 of the 20 runs. The architect's probes didn't find it in 144 tries, and the earlier failures came in runs of the eight files. So this row, alone at such a load, is a way to read the cause for #1293. I didn't trace it.
- **The rows still fail on a defect of the picker's.** A wheel that leaves the button's month in place fails DP-64's three rows in 3 of 3 runs. A picker that sends the months back itself fails DP-15's in 3 of 3, with no try repeated. The plan's witnesses of DP-64 and DP-15 are for their other rows, which didn't change, so I didn't run them again.

**The runs, after the merge:**

- **The picker's eight behavior and spec files, and the shared suites that list it,** once: 1,249 rows pass, and none was skipped. DP-20 and DP-48 to DP-50, the dialog's closing and its layer, are among them.
- **The site's rows** of the components and the roadmap: 299 pass. The typecheck of the site passes.
- **`docs-build`** passes, and `docs-smoke` passes all 454 pages.
- The typecheck of material-x passes, and the legacy scan of the unit's files has no finding.

**The images:** I expect none to change by the merge. Of what it brings, the picker uses only `useDialogLayer`, which now waits for less at a closing, and the visual rows draw open dialogs. I didn't record them.

## The row of a wheel that turns the months back

By the implementer, 2026-12-31, on proof-27 of the [fifth feature proof](../reviews/date-pickers-1/feature-proof-5-claude.md), at `631dd338a`. **Only DP-64's rows changed, and no code of the picker.** The [readings](checks/repair-16-wheel-back.txt) have each number, and the [probe](probes/repair-16/turned-back.browser.test.ts.txt) records a try.

**The row can fail in two ways on a busy machine.** Both come from the 200ms that the picker waits for a scroll event before it sends the months on.

- **The row ran out of tries.** It repeated a try in which the page heard of the wheel 200ms or more after the last scroll event, up to nine times. In WebKit, 51 of 80 tries were so late at a load of 9 to 59, and none of 80 at 6 to 9. At a load of 56 to 91, 3 of 10 rows failed after ten late tries. Their stack names the same place as the second failure of proof-27, the row's own check of the time.
- **The picker takes back a wheel that the page has heard of.** After the wheel's event, 200ms pass without a scroll event, or with only the first one. The months are still nearest to September, so the picker ends there. In 90 traced tries in WebKit, 5 ended so. In 4 of them it sent the months on from 17 to 154px before September, and in one it took the wheel's late move for a jump at rest. The end is a month, in its place, with its name.

**What isn't shown:** that the second way is the first failure of proof-27. Its stack starts as that of a failure at the months' end does, and its output has no more. In the 5 tries, the wheel was late too, so the old row would have repeated them.

**What changed:** the three rows, with the one with Shift, repeat no try. The picker's timer doesn't start until the header names a month that the wheel turned back to, and from then on the picker runs as usual. So the rows still show that a wheel takes over the button's scroll. They don't show what the picker does with a wheel that is late, which #1293 has. This replaces the repeat that the plan's [list](date-pickers-plan.md#what-the-implementer-owes) asks for. Vitest's fake timers can't do it, because Vitest moves them on while it sends a wheel.

| The rows now | Load | Result |
| --- | --- | --- |
| WebKit, both directions | 19 to 65 | 60 of 60 pass |
| WebKit, both directions, before a last change of the spy's return value | 35 to 51 | 80 of 80 pass |
| Chromium, the three rows, in 20 runs | 22 to 102 | 20 of 20 runs pass |
| Chromium, the whole scroll file, once | 68 at the start | 99 of 99 pass |

**The witnesses:** a wheel that keeps the button's month, and no wheel that takes over, each fail the three rows in Chromium and both in WebKit. No wheel with Shift that takes over fails the row with Shift alone.

The typecheck of material-x and the lint of the file pass, and the legacy scan has no finding.

## The merge of `main`, and the row of a wheel downward

By the implementer, 2027-01-01, by the plan's [list](date-pickers-plan.md#a-calendar-that-stays-between-two-months), from `8ba2ce593`. **No code of the picker changed:** `src/date-picker/` is the one of `86def4f64`. The [readings](checks/repair-17-merge.txt) have each run with its load, and the [probes](probes/repair-17/) are the rows with their recording.

**The merge** came in two steps, because `main` went on meanwhile: first through #1335 (`3761ac9fd`), then through #1359 (`123f97c75`). #1179 is merged into the branch too.

| What met | How it is resolved |
| --- | --- |
| `files` in material-x's `package.json` | `core` and `date-picker` are both there |
| `traits-baseline`'s comment on an error's message | `main`'s, and the branch's own, which said the same, is gone |
| `traits-baseline`'s snapshot, which Git merged without a conflict and wrongly | Written again. The picker gets the two traits that are new on `main`, and the scroll field gets the picker's. The picker's `lang` is no longer in it, because `main`'s row reads no `lang` |
| The site's icon font | The recipe `fonts` wrote it again: the icons of `main` with the picker's four. No other font file changed |
| `RD-159`'s amendments | Both are kept |
| CC1's number of components with a page | 34. Each side had written 33 |
| CC13's rows of the picker | They open the page at its new address, under `material-x/` |

**`useRipple`'s JSDoc** is built by `documentation.md` §5.4, which came with `main`. The growth report named it, because this unit had made it longer. Only the comment changed.

**DP-65's wheel across and one downward** holds the picker's time of standing still until the page has heard of the wheel downward, in the way of DP-64. Both use one function of the file, `holdStillTime()`.

| In Chromium, in two files side by side | Load | Result |
| --- | --- | --- |
| The row now, 20 runs | 37 to 73 | 20 of 20 pass, 640 tries |
| The row before, 4 runs | 56 to 59 | 4 of 4 pass |
| The row before, 6 runs with a recording | 68 to 73 | In 11 of 192 tries, the picker had sent the months on before the page heard of the wheel downward. All end at a month |
| The row now, 3 runs with a recording | 69 to 72 | In 0 of 96 |

- **What this shows, and what not.** The calendar that stays between two months didn't come in these runs, in either form of the row. So the 20 runs alone don't show that the row is better. The recording does: what the limit needs, a scroll of the picker's that the wheel downward can stop, still happens with the old row and not with the new one.
- **The witness still fails it.** With a watch over the scrolls that code started alone, all 16 tries fail, and so do DP-65's 12 other rows. With `scrollend` alone, 14 of the 16 fail.

**DP-15 stays as it is.** In WebKit, its row alone passed 20 of 20 runs at a load of 57 to 84, and no try was repeated. In 17 of them the picker sent the months on itself, and each ended at September. So it took no wheel back.

**The runs over the merged code,** in Chromium:

- **The picker's eight files and the five shared suites:** 1,120 of 1,121 rows passed at a load of 23 to 37. The other one was `traits-baseline`, which passes with its new snapshot.
- **The site's rows** of the components, the roadmap, the fonts and the color picker: 454 of 458 passed. The four others were CC1 and CC13 of the table above, and pass now. In the run of those alone, CC13's row that closes the bottom sheet by touch failed once. It had passed in the run before and passed in the run after, and this unit doesn't change the sheet.
- **The typecheck** of material-x and the site, their lint, the JSDoc examples and the check of the built declarations pass. The legacy scan has no finding.
- **`docs-build`** passes, and `docs-smoke` passes all 469 pages.
- **The picker's visual file** matches 20 of #1179's 22 images on this machine. `calendar-forced-colors` and `years-forced-colors` differ in the smoothing of the month button's text and of some icons, with the same shapes, places and colors. The same file wasn't run here before the merge, so this doesn't tell the merge from the machine, whose smoothing of these two has [differed from the runner's before](#a-picker-that-webkit-moves-at-rest). `verify` on the pushed head decides.

## The texts of the sixth proof, and another merge of `main`

By the implementer, 2027-01-01, on proof-29 to proof-32 of the [sixth feature proof](../reviews/date-pickers-1/feature-proof-6-claude.md), from `bbbcf3bcf`. I accept the four findings. **Only comments, JSDoc and the element's page changed for them, and no code.** The [readings](checks/repair-18-merge.txt) have each run.

| Finding | What the text says now |
| --- | --- |
| proof-29, `useRipple` | A component calls it once for each part that has a ripple of its own. `isInArea` is also for a component with another ripple beside the part |
| proof-30, the confirm action | With the calendar or the years in view it is disabled. With the text field in view it is enabled, keeps the dialog open and shows the slot `error`. The JSDoc and the page both say so |
| proof-31, core's converter types | `T` is a primitive or an object |
| proof-32, `scrollTo()` of `useScrollPool` | A smooth scroll draws rows only on its way, and `has` tells whether a row has an element |
| proof-32, `showDate()` of `useDateDialog` | The scroll is smooth only to a month that has an element, because the focus may go to its day next |
| proof-32, `useLowLayout` | The query is for the windows in which the days would be lower than 48px below the header |

**The merge** came in three steps, because `main` went on meanwhile: through #1329 (`e464a5256`), through #1343 (`3afb54109`), and through #1360 (`55b8f56d5`), which has #1355.

| What met | How it is resolved |
| --- | --- |
| The lists of the elements, in five files | The picker stays, and the assist chip and the suggestion chip are gone |
| `traits-baseline`'s snapshot | Written again with its recipe, and compared with both sides. It is `main`'s, with the picker and its trait |
| The site's icon font | The recipe `fonts` wrote it again: `main`'s icons with the picker's four |

Every other file of the unit has the same difference from `main` as before the first step.

**The images:** #1355 changes none of the picker's. The same two rows differ on this machine before and after it, by the same 772 and 658 pixels: `calendar-forced-colors` and `years-forced-colors`, in the smoothing of the month button's text and some icons. The sixth proof has both as matching on GitHub's runner. Nothing was recorded.

**The runs,** in Chromium, over the last merge unless the line says otherwise:

- **The picker's eight files and the shared files:** 1,492 of 1,493 rows pass. The other one, `package-entries`' row of the packed shape files, has a limit of 5s for an `npm pack` that took 8 to 10s at a load of 72 to 82. Its file passes as it is at a load of 15 to 20. This unit doesn't change that row.
- **`docs-build`** passes, and `docs-smoke` passes all 457 pages.
- **The site's rows** of the components, the home page, the fonts and the roadmap: 491 pass.
- **The root typecheck,** the lint and the format check pass over the second step. **They didn't run over the third,** whose changes to the packages are #1355's sheets, templates and tests, and the color picker's rows of #1360. `verify` runs them on the pushed head.

## Not checked

- The merged code in Firefox and WebKit. The sixth proof ran the picker's files and the shared suites there at `c5ac874fb`, with each row amended before it.
- A screen reader, a page in React, and a phone. The owner tried prototype P2 on his phone, and not this code.
- The package's rows in Firefox and WebKit, other than the picker's own and `traits-baseline`.

## A finding to file

**`mx-icon-button` with `color="standard"` draws a gray container when it is disabled.** Material's token set `md.comp.icon-button.standard` has a disabled icon color and opacity, and no container. It shows on the buttons for the previous and the next month at the ends of the bounds. This unit doesn't change it. **#1190 repaired it,** and it is merged.
