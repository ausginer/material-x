# Date pickers, unit 1: `mx-modal-date-picker` — implementation report

By the implementer, on the coordinator's task for #936, by unit 1 of the [plan](date-pickers-plan.md#work), against [`repo:RD-217`](../decisions/RD-217.md) and [`repo:RD-218`](../decisions/RD-218.md). The element, its rows with their witnesses, its documentation and the site's page are here. The field and the range dialog are units 2 and 3.

**Status: implemented** by #1178, and [repaired](#the-repair-after-the-feature-proof) after its [feature proof](../reviews/date-pickers-1/feature-proof-claude.md). A [second repair](#the-month-in-a-calendar-of-a-new-size) followed. A new feature proof is owed.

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
| proof-9 | The month that the scroll goes to is shown at once. The [second repair](#the-month-in-a-calendar-of-a-new-size) has the whole rule | DP-37 |
| Focus ring | The edge in forced colors is drawn only without the ring | DP-60, at 320 by 180 |

**What the plan didn't state:**

- **A size that changes with no scroll running** can also need the month placed. The [second repair](#the-month-in-a-calendar-of-a-new-size) has the rule.
- **A window change that leaves the calendar's size alone** lets the scroll run on, to its right month.
- **The first day of the week also follows the region of a tag** whose region `Intl` drops when it resolves the locale.

**The witnesses** ([readings](checks/repair-1-mutations.txt)): 26 changes, each made alone and restored, and each fails a row that it names. One, a new size that ends only a button's scroll, fails in Firefox alone, as the readings of the two steps say. The change of the snapshot's message has no mutation: the same file passes in the three engines.

**The runs:** the whole suite of material-x in Chromium and Node, 11,680 rows pass and 26 are skipped. The picker's five files and `traits-baseline` pass in Chromium (203), Firefox (201, 2 skipped) and WebKit (198, 5 skipped). The site's rows of the roadmap and the components, 267, pass in Chromium. The rest of the site's suite, core's suite, `docs-build` and `docs-smoke` didn't run again.

**Size,** Brotli: `date-picker/modal-date-picker` is 20,119 B, and it was 20,005 B. `complete` is 66,436 B, with what came in with `main`.

**The images** changed, all but `low-input-stacked`.

## The month in a calendar of a new size

By the implementer, 2026-12-28, by the plan's [section of that name](date-pickers-plan.md#the-month-in-a-calendar-of-a-new-size), with #1190 merged.

**The first repair placed the month at every new size of the calendar, and that had two faults.** `docs-smoke` found that a closed picker threw an uncaught `TypeError` each time it joined a page, in all six stories. The rows passed in spite of it, and `docs-smoke` hadn't run here. The architect found that a new height alone took the user's swipe back.

**What `useScrollPool` does now,** by `RD-218` property 17:

- **A new width** places the month always, also during a swipe. Without it, Firefox can show another month when the window's height and width change in two steps ([readings](checks/repair-1-two-step-turn.txt)).
- **A new height alone** places it only while a scroll of a button or a key runs.
- **A calendar that isn't drawn** places nothing, and nothing reads the state of an opening.

**The rows:** DP-37 has the swipe, in Chromium alone, because it needs touch. DP-61 is new: a closed picker that joins the page twice, with its own listener for the window's `error`, and a turn in the years, in the input view and while the dialog is closed.

**The witnesses** ([readings](checks/repair-2-mutations.txt)): five changes, each made alone in the three engines and restored. Each fails a row:

| Change | Fails in |
| --- | --- |
| No month placed at any new size | The three engines |
| The month placed at every new size | Chromium, the swipe |
| A new width places it only while a scroll of a button runs | Chromium, the swipe, and Firefox, the turn in two steps |
| A new height places nothing during a scroll of a button | Firefox, the turns upright |
| The month placed in a calendar that isn't drawn | The three engines, DP-61 |

DP-61's rows of a turn while the calendar isn't drawn fail under none of them, because each return to the calendar and each opening places the month itself.

**The runs,** with `main` merged at `282a3b3f0`: the picker's five files and `traits-baseline` pass in Chromium (209 rows), Firefox (205, 4 skipped) and WebKit (202, 7 skipped). In Chromium, the package's shared suites that take the picker, and the buttons' own, pass (2,621). `docs-build` passes, and `docs-smoke` passes all 427 pages. The whole suite of material-x and the site's rows didn't run again.

**Size,** Brotli: `date-picker/modal-date-picker` is 20,176 B, and it was 20,119 B. `complete` is 66,382 B, with what came in with `main`.

**The images** are recorded again on this head, with #1190's repair of the disabled icon button.

## Not checked

- A screen reader, a page in React, and a phone. The owner tried prototype P2 on his phone, and not this code.
- The package's rows in Firefox and WebKit, other than the picker's own and `traits-baseline`.

## A finding to file

**`mx-icon-button` with `color="standard"` draws a gray container when it is disabled.** Material's token set `md.comp.icon-button.standard` has a disabled icon color and opacity, and no container. It shows on the buttons for the previous and the next month at the ends of the bounds. This unit doesn't change it. **#1190 repaired it,** and it is merged.
