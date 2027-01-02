# The date field and the range dialog — plan of units 2 and 3

**Planned 2027-01-01 by the architect, on `material-x/date-pickers-2`,** for #936, a member of epic #420, on the coordinator's task, from `main` at `6f0d77d17`. The decisions are [`repo:RD-217`](../decisions/RD-217.md), a date is a `Temporal` value, and [`repo:RD-218`](../decisions/RD-218.md), the elements, with its twentieth amendment. This plan restates their properties only where a unit needs the short form.

**Unit 1, the dialog for one date (`mx-modal-date-picker`), is on `main`** (#1178). Its [plan](../date-pickers-1/date-pickers-plan.md) is the record of that unit. You need it for the rows that this plan links, and for nothing else: its repairs, its questions and its _Work_ are history. The labels `DP-…` go on from it.

## What you build, in which order, and what each waits for

| Unit | What a user of the package can do after it | Waits for |
| --- | --- | --- |
| 3. The range dialog, `mx-modal-date-range-picker` | Ask for a first and a last date in a dialog | **Nothing.** It can start now |
| 2. The field, `mx-date-picker`, with its docked calendar | Put a date field into a form, as a text field | #1357, #1370 and #1374 (one unit, in progress), and then #1300, on `main` |

- **Unit 3 can go before unit 2 and beside it.** Neither uses the other. The numbers are the older plan's, and not an order.
- **Unit 2 waits because it draws a text field.** #1300 deletes the outline with a gap and puts the label inside ([`repo:RD-295`](https://github.com/ausginer/material-x/blob/45eafb0ee9a09b6b4ef96fd44856751d2c77f398/.plan/decisions/RD-295.md)), and #1370 gives the text fields a hook for a press beside the text, which the field needs. Built before them, the field would be drawn twice and have a press of its own.
- **Unit 3 doesn't wait for #1300.** Its two fields are `mx-text-field` elements, so they get the new look with no code of the range's. Only the images with its input view change. Whichever of the two merges second records them again.
- **What both change:** `useDateDialog`, `useMonthGrid`, `useDate`, `getDateLocale`, the month's styles and the lists of the package and the site. If they run beside each other, the second one to merge merges `main` and adapts. To run one after the other, unit 3 first, costs least, because unit 2 waits anyway.
- **The time pickers (#939), in progress, add to the same lists,** and to nothing else of these units.

**Two faults of the one-date dialog are in code that both units share:** a held Enter in its text field, and its day numbers in enlarged text (DP-77 and DP-78). They are #1382 and #1383. **Unit 3 repairs both, for the one-date dialog and the range alike,** and its pull request closes them. Read each with `.scripts/finding.sh` before you start, because its body is the contract of the repair.

**Branches.** Each unit has its own branch from `main`, its own pull request and its own feature proof. This branch has this plan: the first unit to start goes on on it, and the other one reads the plan here until it is on `main`. Each pull request opens with the label `record-baselines`, because each has visual rows.

## The owner's limits

- **No further repairs of the scroll of the months** (#1293, `RD-218`'s known limits). Don't change how the one-date dialog's months scroll, and don't add a rule to `useScrollPool` for a busy machine. What unit 3 adds to the vertical form leaves the horizontal one as it is.
- **`Temporal` only.** No `Date` in the API, and no polyfill.
- **He accepted the prototype P2** as a whole, on his phone. Where this plan and `RD-218` say nothing, the behavior is P2's.

## What a page and its users see

**A date field.** It is an outlined text field with a calendar icon.

- **On a phone,** a press on the field or its icon opens the calendar in the dialog of unit 1, and no keyboard rises. The dialog's edit icon leads to typing.
- **In a larger window with a mouse,** a press anywhere in the field's box opens the calendar below it, and the user can type at the same time. By touch, a press on the field is for typing, and the icon opens the calendar.
- **The page chooses** with `layout="docked"` or `layout="modal"`. Without the attribute, the window's size decides.
- **In a form** it submits the ISO date, and Enter submits the form once the calendar is closed.

```html
<mx-date-picker
  name="departure"
  min="2026-01-01"
  pickerlabel="Choose a date"
  inputlabel="Type the date"
>
  <span slot="label">Departure</span>
  <span slot="empty">No date</span>
  <span slot="error">Enter a date that you can choose</span>
  <span slot="cancel">Cancel</span>
  <span slot="confirm">OK</span>
</mx-date-picker>
```

**A range dialog.** The page opens it with `showModal()`. The user presses the first and the last day in months that scroll downward, or types both dates. It fills the window, or is as wide as the one-date dialog with `layout="basic"`. `start` and `end` are the dates, and one `change` tells of both.

```html
<mx-modal-date-range-picker
  start="2026-08-17"
  end="2026-08-23"
  pickerlabel="Show the calendar"
  inputlabel="Type the dates"
  closelabel="Close"
>
  <span slot="label">Select your stay</span>
  <span slot="empty">No dates</span>
  <span slot="start">Arrival</span>
  <span slot="end">Departure</span>
  <span slot="error">Enter a date that you can choose</span>
  <span slot="cancel">Cancel</span>
  <span slot="confirm">Save</span>
</mx-modal-date-range-picker>
```

## The code that you start from

**On `main`, in `packages/material-x/src/date-picker/`.** All of it is written for one date in a dialog:

| File | What it does today | What unit 3 needs of it | What unit 2 needs of it |
| --- | --- | --- | --- |
| `CalendarState.ts` | The selected date, the day with the tab stop, the reach of the calendar | A first and a last date | Nothing |
| `hooks/useDate.ts` | Holds the date of the attribute `value`, until the user or a script changes it | The same for `start` and `end` | A form reset, which returns to the attribute |
| `hooks/useMonthGrid.ts` | The days, their names and states, the keys, the press. It leaves the cells beside the month empty. Enter on the selected day confirms | The marks of the days between the ends, a title over each month, and no confirmation by Enter | The days beside the month, drawn and not pressed, and Shift+M |
| `hooks/useScrollPool.ts` | The few elements that move in a scroll container. `horizontal` has the snapping and the rules for the end of a scroll. Without it, a list stops anywhere | The vertical form, for months | Nothing, or the vertical form for the lists |
| `hooks/useYearList.ts` | The dialog's years, in three columns | Used as it is | Nothing. The docked lists are others |
| `hooks/useDateDialog.ts` | The dialog: its value, its three views, its header and its actions | Two dates, two fields, no toolbar with a month | The link of [_The field opens its dialog_](#the-field-opens-its-dialog) |
| `hooks/useDateInput.ts` | The text field of the input view | Two of them, where the last date can't be before the first | Nothing. The field has its own native control |
| `hooks/useItemRipple.ts`, `hooks/useLowLayout.ts` | The ripple of a day or a year; the header beside the calendar in a low window | The first. The range has no low layout | The first |
| `getDateLocale.ts` | The formats of a language, and the reading of a typed date | A range's headline | The names of the months, long and short |
| `date-picker-like.ts` | The trait with `mode`, `pickerlabel` and `inputlabel` | The same, and `layout` and `closelabel` | `pickerlabel`, `inputlabel` and `layout`, without `mode` |
| `ISODate.ts`, `getLanguage.ts` | ISO text to a date, for an attribute and for a property; the nearest `lang` | As they are | As they are |
| `month.tpl.html`, `styles/` | One month; the modal and input sets, a day's states | A title; the tokens `range-selection.*` | The docked set |

`value`, `min` and `max` are accessors of the element itself, and not of the trait, because a page writes a date or its text and reads a date.

**The prototype's code,** at `origin/proto/date-pickers-1` (`0de3726af`), has both elements: `date-picker.ts`, `modal-date-range-picker.ts`, `range.styles.css`, `docked.styles.css` and `hooks/useOptionList.ts`. **It doesn't build on `main`.** Take its behavior and its values, and write the code to `RD-203` to `RD-209`. Know these gaps in it:

- The field's constructor has about 600 lines. It becomes hooks for the text, the docked calendar, the lists and the layout (`RD-205`).
- The field copies the text field's older sheets and the outline with a gap. Both are gone after #1300.
- It opens the calendar on a press on the native control or its label alone, and the rest of the box does nothing.
- It acts on the `keydown` of each Enter, also an input method's, and leaves its default.
- It has no state `open`, no description from a tooltip, no restored date and no edit before the upgrade.
- The range draws six months at most, so a full-screen window higher than about 1650px has empty room at its end.

**Settled helpers on `main`:** `useDialogLayer`, `useDialogEvents` and `core/styles/dialog-layer` for a dialog, `useChildContext`, `useImplicitSubmission`, `useValueRestore`, `readEdit`, `useTextFieldARIA` and `useHasSlottedPolyfill` for the field. `usePressBesideText` comes with #1370. `focusDialog` isn't used, because a picker focuses a day or its text field.

## Unit 3: the range dialog

### The approach

- **It shares the dialog's hook with the one-date dialog,** and each difference is in the part where it arises: the grid, the input view, the header. P2 had one hook with a branch for the range at each step. Which of them become parameters and which become hooks of their own is yours.
- **Its months use the vertical form of `useScrollPool`,** with a title over each. They stop where the user leaves them and have no rule for the end of a scroll. So the one-date dialog's rows about that, DP-62 to DP-66 and DP-69 to DP-76, have nothing to read here.
- **The row of weekdays over the months is for the eye.** Each month's grid keeps its own column headers for assistive technology, as P2 has it.
- **`start` after `end` from a page is invalid usage.** Write no check for it.

### Measures

From the page's [redline](../../m3-spec/pages/components/date-pickers.md#modal-date-picker-measurements) and the tokens `md.comp.date-picker.modal.range-selection.*`. P2's `range.styles.css` has them. Each literal that no token gives has a spec row with `repo:RD-86` property 2's provenance. A month is 48 for its title and 48 for each of six weeks, so each month is as high as any other.

### Its rows

Each is new for this element, and fails under its witness.

| Id | Property | Row | Witness |
| --- | --- | --- | --- |
| DP-23 | `RD-218` 13 | The range's presses: forward, backward, the same day, and a third press | Swap the ends of a backward press |
| DP-24 | `RD-218` 13 | The range's indicator joins the days between the ends, and is cut at the row's edges, in both directions (visual contract) | Remove the cut |
| DP-79 | `RD-218` 10 | The user turns the wheel by a part of a month and stops: half a second later the months are where the wheel left them. The days of each month in view take a press and are in the accessibility tree. At the `scroll` event at which no element draws the tab stop's day any more, a day that is in view then has the tab stop, and the focus if that day had it. Any other scroll moves neither. However many `scroll` events a turn of the wheel sends, the row passes _(amended 2027-01-02, on proof-1: the row asked for a day in view once the scroll has ended)_ | Use the rule or the snapping of the one-date dialog's months; hide each month but one; take the same day of the month at the top also when it is above the view; move the focus at each scroll |
| DP-80 | `RD-218` 10 | In a full-screen window of 412 by 2200, the months reach the end of the calendar, at the opening and after a scroll by ten years | Draw six months |
| DP-81 | `RD-218` 13 | In the input view, a last date before the first one keeps the dialog open at the confirm action, shows the last date's field in error and focuses it. Corrected, both dates are the value | Read each field alone, or swap the two |
| DP-82 | `RD-218` 13 | `full-screen`, also without the attribute: the close icon, named by `closelabel`, and the confirm action are in the header, and there is no cancel action. `basic`: both actions are at the bottom, and there is no close icon (spec row). The close icon asks to close as Escape does | Draw the second pair of actions, or close without `cancel` |
| DP-83 | `RD-218` 2, 13 | A confirmation that changes both dates, or one of them, fires one `change`, and one that changes neither fires none. A selection with a first date alone can't be confirmed | One event for each date |
| DP-77 | `RD-218` 21 | _In the one-date dialog and in the range dialog:_ Enter is pressed in the dialog's text field and held for six key events: the dialog closes once, and the page's button opens it at most once more. Enter pressed on the page's button with `mode="input"` and held opens the dialog once, and no `close` fires. For the one-date dialog it is #1382 | Confirm at each `keypress` |
| DP-78 | `RD-218` 22 | _In the one-date dialog and in the range dialog,_ with every text at 130% and 200%: each number's middle is at most 2px from the middle of its cell, a press on the number's middle selects that day, and the texts of the header are inside the dialog and not over each other. The one-date dialog's month has six weeks. For that dialog it is #1383. The row needs Chromium, the only engine whose protocol enlarges text, as the rows of #1347 do | Let the line of a number grow its row, as it is on `main` |

**Owed again for the range.** These rows are in [the first plan's table](../date-pickers-1/date-pickers-plan.md#required-properties-and-their-rows), and their tests for the one-date dialog are in `tests/date-picker/modal-date-picker*.test.ts`. They are owed where the range has code of its own, or reads them through another path: DP-1 to DP-5, DP-7, DP-9, DP-16, DP-17, DP-20 to DP-22, DP-25, DP-35, DP-36, DP-38 to DP-41, DP-46 to DP-50, DP-58 to DP-60, DP-67 and DP-68. Read `start` and `end` where a row says `value`. Three differ here:

- **DP-16:** Enter and Space select and never confirm. Shift+Y opens the years, as in the one-date dialog.
- **DP-35:** in `basic` alone. A full-screen dialog doesn't move.
- **DP-67:** after the page hid the picker and showed it again, the months that were in view are in view, and not the first ones. No month has a place of its own to return to.

**Visual rows:** both layouts with a range over two months, the same in right-to-left, one day as a range, the input view and its error, and forced colors, in which the two ends, the days between them and today each differ.

### The repair after the feature proof

**Written 2027-01-02 by the architect,** on the [feature proof](../reviews/date-pickers-2/feature-proof-claude.md) of #1393 at `514b9ad00` and on the owner's answers of 2027-01-01 on the images of #1394. [`RD-218`](../decisions/RD-218.md)'s twenty-first amendment has the properties. **One implementer's session does all of it, on this branch and in #1393.**

**The rulings:**

| Finding | Ruling |
| --- | --- |
| proof-1, the row | It blocks. The picker is right, and the row asks for more than its property. DP-79 has the new text |
| proof-1, the question | **Meant.** A scroll leaves the focus on its day while an element draws it, and the next arrow key goes back to that day (`RD-218` property 10). Nothing changes in the picker |
| proof-2 | **It blocks, and the unit repairs it in both dialogs,** with the button for the years of `mx-modal-date-picker`. The property's first sentence holds, and the second one was an incomplete list. #1393 says that it implements property 21 for both dialogs, so it isn't a finding of its own |
| proof-3 | The unit adds both rows, DP-96 and DP-97. A row can show the scrollbar: `tabs.spec.browser.test.ts` has one for the tabs' bar |
| proof-4 | The unit repairs the row and the report. The value stays 56px |
| proof-5 | The unit repairs the three comments, and each other text that says the same |
| proof-6 | The contract was wrong and the picker is right. Property 9 now names the switch |

**The owner's answers, with the values** ([reading of the figures](checks/figures.txt), which are drawn at 2px for each dp):

1. **The texts of the full-screen header stay at 64px.** The spec row for the header's height reads it already. In a window of 360px, a range over two years ends with an ellipsis, as property 22 allows.
2. **A month's title starts at 36px** from the calendar's start edge, and not at 24px. Both figures that show the range selector have it there, and neither states the number. The figures show the full-screen layout's header and the basic layout's actions in one drawing, so the value holds in both layouts.
3. **The full-screen years go down to the window's end,** in each window in which the months do, which is up to about 2360px. By the rule of `useScrollPool`, a list of that height needs 45 rows, 135 options, and has 8 rows now. The count in the template is yours, and so is another way that draws each row down to the end.
4. **The line over the basic dialog's actions** is the one that the list of years draws there today, in `divider.color`. Its thickness is the token `md.comp.divider.thickness`, as `mx-side-sheet` takes it. The header's line and the years' line have a literal `1px`: they take the token too, so that the three are one. The line is inside the calendar's height, so the dialog stays 572px high and keeps its top edge.

**The rows.** Each fails under its witness.

| Id | Property | Row | Witness |
| --- | --- | --- | --- |
| DP-92 | `RD-218` 21 | _In both dialogs, from the calendar and from the input view:_ Enter is pressed on the switch and held for six key events: the view changes once. After the release, a press changes it back. _In the one-date dialog:_ the same on the button with the month's name opens the years once, and on the next button goes on by six months | Leave the repeats their default; take it from every button of the dialog |
| DP-93 | `RD-218` 13 | In both layouts and both directions, a title's text starts 36px from the calendar's start edge (spec row) | The title's place of before, 24px |
| DP-94 | `RD-218` 13 | Full-screen, in windows of 412 by 780 and 412 by 2200: the list of years ends at the window's end with no line, and the drawn rows reach that end at the opening, after a scroll by ten rows, and after one by a part of a row. At the end of the list, the last year is in view. In `basic`, the list ends over the actions at its line | The height of before, 384px; the 24 options of before |
| DP-95 | `RD-218` 13 | In `basic`, a line of the tokens' color and thickness is between the months and the actions, as wide as the dialog, also in a low window, and the dialog is as high as without it. `full-screen` and the input view have none (spec row) | Leave the line out; add its thickness to the dialog's height |
| DP-96 | `RD-218` 10 | After scrolls by one month and by ten years, each drawn title has the text of its own grid's name | Draw each title once |
| DP-97 | `RD-218` 10 | With a sheet that gives the list a scrollbar that takes room, the list's `clientWidth` is its whole width. It needs WebKit, the only engine of the gate that draws such a scrollbar in a shadow tree, as the row of the tabs' bar says. That bar scrolls sideways: if WebKit draws none in this list, the report says that no row can show it | Leave out `scrollbar-width: none` |

**The work, in this order:**

1. **proof-2,** in `usePickerDialog` and `useDateDialog`, with DP-92. The repeats of a held key lose their default on the two buttons that change the view. A [probe](checks/held-button.txt) shows that the button is then pressed once, and again at the next press.
2. **proof-1:** change the row of DP-79 to its new text. Read the picker at the `scroll` event that takes the day's element, or scroll in a way that sends one event. Don't wait longer, and don't repeat the act until it passes. Run the row in WebKit at least 20 times, because it failed there in 7 of 19 tries, and say in the report how many passed.
3. **The owner's answers 2, 3 and 4,** with DP-93 to DP-95. The row _"in a list that ends at a divider"_ opens the full-screen dialog and reads the line that goes away, so it changes with them.
4. **proof-3:** DP-96 and DP-97.
5. **proof-4:** the spec row's `bar` and the report. The 56px are the token's 128 for the header without the 72 that the figure has under the bar: the small text's 20, a space of 8, the headline's 28 and a space of 16. The figure's own bar is 60, a space of 12 over the close button's 48, and its header is 132. The token applies (`repo:RD-90` property 1), so the bar is 4px lower, and the close button's target, in its middle, is 4px under the edge and not 12.
6. **proof-5:** the JSDoc of `layout`, `range.styles.css`, the documentation page and the description of #1393 say that the basic dialog is as large as the one-date dialog. It is as wide. `DateInputOptions.select` says what the texts of one field and of two give. `PickerDialogElements.calendar` says again what its element must be for each dialog.
7. **The report:** what changed, the witnesses, the sizes, and the status of the amendment in `RD-218`, as `documentation.md` §6 says.

**The images are recorded after this work.** #1394 shows the state before it and isn't merged. Every image of the range dialog with its months or its years changes. An image of `mx-modal-date-picker` that changes beyond what #1394 already shows is a defect.

**Where it ends:** the seven points, pushed on this branch, with the affected files passing in Chromium and DP-79 and DP-97 in WebKit. The recheck is the reviewer's. Nothing changes in how the months of either dialog scroll.

## Unit 2: the field

### The approach

- **Its text is a native `<input>` in the field's shadow root,** as `mx-text-field` has it, so its category is _native control_. It shares the text fields' sheets, their tokens module and the hooks named above. Whether it also extends `TextFieldCore` is yours: its value is a date and not a text, and `mx-text-field` must not change for it.
- **Every rule of `RD-295` holds,** and `RD-218` property 20 says what the calendar icon and the open calendar add.
- **The docked calendar is a popover in the shadow tree.** It shows one month, changes it in place, and draws the days beside the month. It doesn't scroll, so nothing of #1293 reaches it.
- **The lists of months and years are listboxes of the field's own,** from the `menu.*` tokens of `md.comp.date-picker.docked`, which the owner allowed.
- **The dialog is `mx-modal-date-picker`,** used as it is. Its slots get the page's texts from the field's slots, and the closed one of the two calendars gets other slot names, because one slot of a page's text can go to one place only.

### The field opens its dialog

`RD-218` property 16 has an open docked calendar go on in the dialog, with its selection in progress, and no public member gives one to the dialog. **It is a typed `ChildContext` of the dialog's,** with one action that opens the dialog with a selection and a day (`repo:RD-204` properties 6, 7 and 10). The field knows its dialog from its template, so it asks the link directly and needs no `useChildren`. The token is in a module that isn't an entry. **Unit 2 adds it:** nothing of it is on `main`.

### Traps

- **The pointer is the one of `pointerdown`.** In WebKit, the `click` of a tap says `mouse`, and a click that a label passes on says nothing ([reading](../date-pickers-1/checks/after-p1-press.txt)).
- **#1370's hook listens on the host and prevents the default of a `mousedown`.** The docked calendar and the dialog are inside the host, and a press on an empty part of either takes no focus by itself. Without a limit, the hook would move the focus to the text and close the calendar. The hook takes an `area` for this.
- **A press outside a popover closes it before the `click`.** So a press on the field while its calendar is open closes the calendar and opens another one, and a press on the icon must not open it again.
- **`showModal()` throws while another popover opens or closes.** The field opens its dialog after `hidePopover()` has returned, and not in the calendar's `beforetoggle`.
- **The browser returns the focus inside the close, before the dialog's `close` event.** So a state `open` that ends at that event ends too late for a tooltip (DP-52).
- **A popover that leaves the document fires no `beforetoggle`** (DP-54).
- **After a press on a day closed the calendar, Chromium leaves the focus in the closed calendar** ([reading](../date-pickers-1/checks/popover.txt)). The element moves it itself.
- **The height of the calendar is 460 with six weeks.** With no room below or above, it goes beside the field (DP-30). Write the places as `mx-menu`'s sheet does, which has them only while the menu is open. In WebKit, a closed element with `position-try-fallbacks`, `anchor()` or `anchor-size()` keeps the page from drawing anything until every image and font has loaded (#858).
- **The label is placed by `:placeholder-shown` before the upgrade,** so a prerendered field needs the empty placeholder that `mx-text-field` has (#819).

### Measures

From the docked [redline](../../m3-spec/pages/components/date-pickers.md#docked-date-picker-measurements) and `md.comp.date-picker.docked`: paddings of 20, 30, 16, 8 and 12 as the redline places them, and 12 at the sides; actions 36 high and 16 apart; a check icon of 24 in a row of a list. The redline draws the container 460 high and the token says 456: the token applies (`RD-90` property 1). Long actions don't fit in the 336px of one row ([reading](../date-pickers-1/checks/after-p2-actions-chromium.txt)), and then stand one above the other. P2's `docked.styles.css` has the values. Its end padding is 4px, for the older text field, whose icon stood 12px from the edge. `RD-218` property 20 has 16.

### Its rows

Each fails under its witness.

| Id | Property | Row | Witness |
| --- | --- | --- | --- |
| DP-6 | `RD-218` 2, 4 | The form submits the ISO date. A reset returns to the attribute. A restored form has the user's date | Submit the field's text |
| DP-8 | `RD-218` 4 | Typed _30 February_ gives `null` with `text` as typed, and `change` once. A typed date after `max` gives that date. No `error` and no invalid state is set by the element | Give `null` for a date outside the bounds, or set the state |
| DP-13 | `RD-218` 7 | The hint is `MM/DD/YYYY` in `en-US` and `TT.MM.JJJJ` in `de`, and slotted text replaces it. An empty slot that a wrapper forwards into `support` doesn't | Remove the hint, or leave it to the slot's own fallback |
| DP-18 | `RD-218` 9 | In a window of 900 by 700: a mouse press on the field and on its label opens the docked calendar and keeps focus in the field. A touch on either opens nothing, and closes a calendar that the icon opened. The icon opens it by both, with focus in the calendar. Tab to the field doesn't open | Open on focus, or read the pointer from `click` |
| DP-19 | `RD-218` 9 | After each close from inside the docked calendar and from the field's dialog, focus is on the calendar icon. After focus left the element, it stays where it went | Leave the return to the browser |
| DP-26 | `RD-218` 12 | The lists' roles, names, keys and the marked current month and year. The calendar returns with the chosen one | Remove the mark |
| DP-27 | `RD-218` 9 | In a window of 412 by 780: a mouse press and a touch on the field, and the icon, open the dialog with focus on a day. The field has `inputmode="none"` before any press, and doesn't have it at 900 by 700. A date typed by the keyboard after Tab is the value | Set it at the press, or make the field read-only |
| DP-28 | `RD-218` 16 | `auto` is docked at 600 by 480, and modal at 599 by 800 and 600 by 479. `docked` is docked at 360 by 480, and modal at 359 by 800 and 360 by 479. `modal` is modal at 1200 by 800 | Ignore the height, or let `docked` force it |
| DP-29 | `RD-218` 16 | From 900 by 700 to 412 by 780 with a day selected and not confirmed: the dialog shows that month and that day, focus is on it, and no event fires. Back at 900 by 700 it is still the dialog. _OK_ gives the day, and the next opening is docked. A half-typed text is read, with one `change` | Close the calendar at the change, or follow the window in both directions |
| DP-30 | `RD-218` 9 | A docked calendar of six weeks is wholly inside the window with the field near its top, near its bottom and in its middle. It covers the field's box only in a window with no room at its sides | Remove the places beside the field |
| DP-33 | `RD-218` 8, 9 | The docked calendar and then the dialog show the page's `confirm` and `cancel`, and so does the docked calendar after it. The dialog's name is `pickerlabel`. _OK_ in it fires the field's `change` once, and no `cancel` or `close` reaches the page. A dismissal leaves a text that isn't a date | Leave the slots with one calendar, or write the value at each close |
| DP-34 | `RD-218` 16 | A touch on the field at 1024 by 800, and then a window of 1024 by 440: the field has no `inputmode`, and a second touch opens nothing. A mouse press then opens the dialog. When the focus leaves the text instead, the field has `inputmode="none"` | Follow the window while the user types |
| DP-42 | `RD-218` 4 | A date that the user typed in a prerendered field before the script ran is the field's text and value after the upgrade | Build the field from its attribute |
| DP-43 | `RD-218` 4 | In a form with an `mx-button`, a typed date and Enter with no calendar open: `change`, and then one `submit` by the button, whose form data has the typed date in ISO. A second Enter submits again and fires no `change`. The same in a field that is modal, with the date typed by the keyboard | Leave the hook out, or read the text after the submission |
| DP-44 | `RD-218` 9 | In the same form, with the docked calendar opened by a mouse press on the field: the first Enter fires `change`, closes the calendar, leaves the focus in the field and submits nothing. The second submits once. The same with a text that isn't a date | Leave the first key's default |
| DP-45 | `RD-218` 9 | Enter on a day of the docked calendar, on a day of the field's dialog and in its text field makes the date the field's and submits nothing, and the calendar stays closed | Leave the key's default, which presses the calendar icon |
| DP-52 | `RD-218` 9 | The field has the state `open` while its docked calendar is open and while its dialog is, and not after each close. With an `mx-tooltip` around the field, no tooltip shows while either is open, and after Escape in each it shows as it does around `mx-select` | End the state at the dialog's `close` event, or start it after the focus has moved |
| DP-53 | `RD-218` 4 | The native field's description is the hint, or the `support` slot's text, and then the text of an `mx-tooltip` around the field. The host's `aria-describedby` gives the page's text alone, and after its removal the others are back | Leave out the tooltip's value, or write the page's list beside the own one |
| DP-54 | `RD-218` 9 | A field is removed with its docked calendar open and a day selected: no event fires. Connected again, the icon has `aria-expanded="false"`, the field has no state `open`, and one press on the icon opens the calendar with the value's day | Set them at the calendar's `beforetoggle` alone |
| DP-55 | `RD-218` 8 | The `clear` action has no box without content in the slot, also when a wrapper forwards an empty slot into it, and has one with content | Count each assigned node |
| DP-84 | `RD-218` 20 | The field's outline, corners, label, value, supporting text, error and disabled state have the computed values of an outlined `mx-text-field` beside it with the same attributes, at rest, hovered, focused and with a value (visual contract). The glyph of the calendar icon ends 16px from the field's edge, in both directions (spec row) | Give the field a sheet of its own; place the button's box at 16px |
| DP-85 | `RD-218` 20 | The focus goes from the text to the calendar icon, then into the docked calendar, and in a small window into the dialog: the ring and the focused layer are drawn with the focus in the text alone, and the label is raised with each (spec row) | Draw the ring by `:focus-within`, or lower the label of an empty field when the focus leaves the text |
| DP-86 | `RD-218` 9, 20 | At 900 by 700, a mouse press opens the calendar at each of these points: the text, the label, 2px inside each of the outline's four edges, and the space between the text and the icon. At 412 by 780, a tap on each opens the dialog. A press on the supporting text opens neither. After a press beside a date, nothing is selected, and a typed character is added to the date and doesn't replace it | Listen on the native control and its label alone; leave out the hook for a press beside the text |
| DP-87 | `RD-218` 20 | A mouse press on an empty part of the docked calendar, and one on an empty part of the dialog's header, leave it open, and the focus isn't in the field's text | Let the hook take each press on the host |
| DP-88 | `RD-218` 9 | With the calendar open by a press, a second mouse press on the text leaves a calendar open with the focus in the text, and a press on the icon closes it and doesn't open it again | Toggle at the `click` without what was open at the press |
| DP-89 | `RD-218` 21 | Enter is held for six key events: on a day of the docked calendar that is selected, on its confirm action, on a day of the field's dialog, and in the dialog's text field. Each time the date is the field's, `change` fires once, and no calendar is open at the end. With the docked calendar open and the focus in the text, in a form, the held Enter closes the calendar and submits nothing. After the release, Enter submits once | Act at each repeat; end the key at the one event that confirmed |
| DP-90 | `RD-218` 4 | A disabled field and a read-only one: a press on each part of the box opens nothing, in both window sizes, the icon is disabled, and the date submits for the read-only one alone | Look at `disabled` alone |
| DP-91 | `RD-218` 20, 22 | The field is stretched by a neighbor in its row with a longer supporting text: its value, its label and the icon keep one line, as #1357 has it. With every text at 200%, the label doesn't cover the value, and the icon and the value are whole. Each number of the docked calendar holds DP-78. The enlarged part needs Chromium | Use sheets that lack either repair |

**Owed again for the field.** In [the first plan's table](../date-pickers-1/date-pickers-plan.md#required-properties-and-their-rows), as for unit 3: DP-1 to DP-5, DP-7, DP-9, DP-16, DP-17, DP-25, DP-32, DP-38 to DP-41, DP-47, DP-58, DP-59 and DP-68. Two differ here:

- **DP-9:** a change of the field's own `lang` shows at once in the text and in an open calendar.
- **DP-16:** Shift+M opens the months and Shift+Y the years.

**Visual rows:** the field at rest, focused, with a date, in error and disabled; the docked calendar with a month of four, five and six weeks, and each of its lists; the field with its dialog open; right-to-left; and forced colors, in which the calendar's edge, the selected day and today each differ.

## For both units

### Engines

The rows name no engine but where one alone has what they need (`repo:RD-248`). You run the unit's rows and their witnesses in Chromium, and the pull request's `verify` does the same. The feature proof runs the unit's files in Chromium, Firefox and WebKit. These witnesses fail elsewhere and not in Chromium, so run them there: DP-18's `click` in WebKit, and DP-48 in Firefox and WebKit. DP-60 has no reading in WebKit, which doesn't emulate forced colors.

A date row sets the element's `lang` and doesn't depend on the machine's language, time zone or day. A row about today replaces `Temporal.Now.plainDateISO`. The skills `test-component` and `test-visual-contract` govern the files.

### Rules that merged while unit 1 was built

- **JSDoc:** it says first what the thing is for, then an example, then the caller's conditions (`repo:RD-260`). The examples are type-checked, and a name that an example doesn't declare needs `given <name>: <type>` on its fence. The unit's review reads the comments with the `comments` agent (`repo:RD-286`).
- **A key that the page cancels does nothing** in the component (#1310). The order of the component's listeners and the page's is `repo:RD-281`'s.
- **A fading dialog leaves in every browser,** by the layer's hook. A closing docked calendar leaves at once in Firefox and Safari, as the menus do (#916).

### The lists that take each element

- **The package:** `files.json`, `package.json`, `react.ts`, `preflight-restore.css` and the README's _Components_.
- **Suites, for each element:** `axe`, `traits-baseline` with its snapshot, `private-properties`, `default-keywords`, `reduced-motion`, `core/hidden`, `forwarded-slots`, and the token packages in `support/visual-contracts.node.ts` with their row. `support/fonts/README.md` when an icon is new.
- **For the field also:** `focusable.fixtures.ts`, `core/traits/focus-forwarding`, `core/utils/useFocusVisible`, `core/utils/useARIAReferences`, `fieldset-disabled`, `form-state-restore`, `entered-value`, `validatable`, `aria-own-value`, `slotted-content`, `custom-states-collected`, `tooltip/tooltip-description`, `first-paint`, `press-target` and `forced-colors`.

Search the suites for `mx-modal-date-picker` and, for the field, for `mx-text-field`. This list can be incomplete.

### The documentation pages

Each unit writes its element's MDX page, as `modal-date-picker.mdx` is written: the browsers, the `tsconfig` library, the conversion from a `Date`, the texts that the page gives, `RD-217` property 9's two React forms, and the known limits of `RD-218` that reach the element. The titles of the stories are _Selection/Date picker/Modal range_ and _Selection/Date picker/Field_ (`repo:RD-258` property 3).

- **The range's page** also says that the dialog fills the window by default, and when a page sets `basic`.
- **The field's page** also says which texts show in small windows only, that an ancestor's new `lang` shows once the calendar opens, what empties a text that isn't a date (the form's reset and the `clear` action, and not `value = null`), and what Enter does with a calendar open and without one.

### The site's page

The page `components/date-pickers` exists, with the one-date dialog as its subject.

- **Unit 3** adds the range dialog to `src/components/elements.ts`, `components-entry.ts`, `OPENED_BY_SCRIPT` in `pages.ts` and the texts in `src/components/content/date-pickers.ts`.
- **Unit 2** makes the field the page's subject, because most visitors look for it and it is drawn without a script. The page then has _Variants_ and no _Show_, so the unit takes it out of the rows for _Show_ in `tests/rows/components.node.test.ts`, and adds `md.comp.date-picker.docked`.
- **Trap:** the site's build writes each element's root into the page. What the field draws there is in the page's language, and never the date of the build.

### Size

Report each new entry's size in Brotli, and what it adds to `complete`. In P2, the field had 22.45 kB and the range 19.68. The one-date dialog has 21.03 on `main`. There is no ceiling before the package's first publication (`repo:RD-24`).

### Stopping boundary

Stop and report if an engine can't meet a property of `RD-218`, if a part needs a node added from script, if `mx-text-field` or the one-date dialog would change in a way that this plan doesn't name, or if `useDialogLayer` doesn't do what the range needs. **Anything that would change how the one-date dialog's months scroll is the owner's.**

## Texts for the project's documents

They go to `main` in a pull request of their own, which the owner merges. `main` has none of them.

**Unit 1 owes, for `mx-modal-date-picker`:**

- **`.agents/docs/architecture.md` §Components:** the element in the list of native containers; what its opening focuses, a day or the text field, and not the first control; `value` in point 1 of what the user makes, and its open state and view in point 3; and _"date pickers"_ in the list of what the package contains.
- **`.agents/docs/accessibility.md`:** a section _Date pickers_. _Fulfilled:_ the grid's roles, names and keys, and its one tab stop; disabled days that are announced; the dialog's name, its focus and its return; reduced motion; forced colors. _Missing, `[Docs]`:_ the page gives every text, the error's too.

**Units 2 and 3 will owe** the field in the list of native controls, with the exception for its own lists, and the range dialog beside the one-date dialog in each place above.

## Readings of 2027-01-01

1. **Material's page and the three date sets** haven't changed since the first plan, but for the markup of a few tables. The text fields' set is new.
2. **A held key** ([probe](probes/held-keys.ts), [output](checks/held-keys.txt)), on `main`'s one-date dialog, the same in the three engines. Enter held in the dialog's text field closes the dialog and opens it again in a loop, because the page's button and the text field take the repeats in turn. Held on the selected day or on the confirm action, it opens once more and stays. In a form, `mx-text-field` submits at each repeat, as a native field does.
3. **Enlarged text** ([probe](probes/enlarged-text.ts), [output](checks/enlarged-text.txt)), in Chromium. At 130% a number stands 7px below the middle of its cell. At 200% it is 24px, so each press on a number's middle hits the day a week later, and the numbers of the last two weeks of August 2025 are cut. The header's small text starts 4px above the dialog and is 6px into the headline.

## Not read

- No screen reader, no real Safari and no real phone.
- Enlarged text on an Android phone. The probe sets `text-size-adjust`, as #1347's rows do.
- What #1370's hook is when it merges. It was read in the working copy of its unit.
- A range of several years, and what more than six months cost.
