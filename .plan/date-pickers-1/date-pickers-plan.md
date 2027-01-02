# The date pickers — plan

**Planned 2026-12-22 by the architect, on `material-x/date-pickers-1`,** for #936, a member of epic #420, on the coordinator's task. Read at `main` `a016182f9`. The decisions are [`repo:RD-217`](../decisions/RD-217.md), a date is a `Temporal` value, and [`repo:RD-218`](../decisions/RD-218.md), the elements. This plan restates none of their properties. The labels `DP-…` are local to this plan. **The owner answered the four questions on 2026-12-22** ([_The owner's answers_](#the-owners-answers)), and a prototype comes before production.

**Amended 2026-12-25 by the architect,** on the owner's evaluation of P1 ([record](prototype-p1.md#the-owners-evaluation)) and `RD-218`'s amendment of that day. The field is now `mx-date-picker`, whose calendar opens in the modal dialog in small windows. [P2](#prototype-p2) is the next task, the rows DP-18 and DP-19 change, DP-27 to DP-33 are new, and the one-date dialog is now the first unit.

**Amended again 2026-12-25 by the architect,** on the owner's evaluation of P2 ([record](prototype-p2.md#the-owners-evaluation)), which he accepts as a whole, and `RD-218`'s second amendment of that day. **The plan is ready for production,** which waits for #682 and #883 ([_Work_](#work)). The rows DP-34 to DP-42 are new and DP-31 changes. One question is open, [Q5](#q5--does-the-keyboards-enter-key-say-done-in-a-date-dialog), and production doesn't wait for it.

**Amended a third time 2026-12-25 by the architect,** on the owner's three rules for Enter in a form ([`repo:RD-251`](https://github.com/ausginer/material-x/blob/material-x/enter-submit-2/.plan/decisions/RD-251.md)) and `RD-218`'s third amendment of that day. The rows DP-43 to DP-46 are new, DP-41 changes, and unit 2 uses the hook of #1135's unit.

**Amended a fourth time 2026-12-26 by the architect,** on the owner's answer to Q5: (a), with two limits of his ([_The owner's answers_](#the-owners-answers)). #1148's unit gives the text fields the attribute ([`repo:RD-253`](https://github.com/ausginer/material-x/blob/a5f720f9d74c219f47830e94a36ea6d0332c62d6/.plan/decisions/RD-253.md)), and `RD-218`'s amendment of that day has the property. The row DP-47 is new, and unit 1 waits for #1148. No question is open.

**Amended a fifth time 2026-12-26 by the architect,** on the coordinator's task to bring the plan up to `main`, with `main` at `e07b9e516` merged into the branch. [_What `main` changed_](#what-main-changed-by-2026-12-26) lists it, with what the plan said before. The owner's choices stand. **Unit 1 waits for #1155 alone, and unit 2 for unit 1 and #1144.** The dialogs now fade out in every browser, the rows DP-48 to DP-55 are new, and each unit writes the site's page. No question is open.

**Amended a sixth time 2026-12-26 by the architect,** on the coordinator's task, with `RD-218`'s sixth amendment. The row DP-56 is new, in unit 1, for a language tag whose calendar `Temporal` doesn't have (reading 23).

**Amended a seventh time 2026-12-28 by the architect,** on the coordinator's task, on the [feature proof](../reviews/date-pickers-1/feature-proof-claude.md) of unit 1 and on #1195's reading of the focus ring, with `RD-218`'s seventh amendment. [_The repair of unit 1_](#the-repair-of-unit-1) answers each finding and is the implementer's next task. The rows DP-57 to DP-60 are new, DP-11, DP-37 and DP-49 change, and the table of literals is corrected. No question is open.

**Amended an eighth time 2026-12-28 by the architect,** on the coordinator's task, on the implementer's repair at `bfdb4259f`, with `RD-218`'s eighth amendment. [_The month in a calendar of a new size_](#the-month-in-a-calendar-of-a-new-size) is the implementer's next task, before the new feature proof. The row DP-61 is new, and DP-37 changes. No question is open.

**Amended a ninth time 2026-12-28 by the architect,** on the coordinator's task, on the [second feature proof](../reviews/date-pickers-1/feature-proof-2-claude.md) of unit 1, with `RD-218`'s ninth amendment. [_The months at fixed places_](#the-months-at-fixed-places) answers its five findings and is the implementer's next task. It replaces the rule of [_The month in a calendar of a new size_](#the-month-in-a-calendar-of-a-new-size). The rows DP-62 to DP-64 are new, and DP-37 changes. No question is open.

**Amended a tenth time 2026-12-28 by the architect,** on the coordinator's task, on the [third feature proof](../reviews/date-pickers-1/feature-proof-3-claude.md) of unit 1, with `RD-218`'s tenth amendment. [_One end for every scroll_](#one-end-for-every-scroll) answers its four findings and is the implementer's next task. The distance of 360px stays. The rows DP-65 to DP-68 are new. No question is open.

**Amended an eleventh time 2026-12-28 by the architect,** on the coordinator's task, on the implementer's stop at `5b105b163`, with `RD-218`'s eleventh amendment. [_A picker that WebKit moves at rest_](#a-picker-that-webkit-moves-at-rest) decides the case as a known limit, replaces the stopping rule, and lists what is left of the unit. The row DP-69 is new. No question is open.

**Amended a twelfth time 2026-12-28 by the architect,** on the coordinator's task, on the [fourth feature proof](../reviews/date-pickers-1/feature-proof-4-claude.md) of unit 1, with `RD-218`'s twelfth amendment. The stopping rule applied, so the unit waits for the owner. [_What moves the months at rest_](#what-moves-the-months-at-rest) answers the seven findings and corrects the eleventh amendment: the cause in WebKit is the picker's own sheet. The row DP-70 is new, and DP-67's witness changes. **One question is open:** [Q6](#q6--does-the-calendar-keep-the-swipe-between-months).

**Amended a thirteenth time 2026-12-28 by the architect,** on the coordinator's task, on the owner's answer to Q6, with `RD-218`'s thirteenth amendment: the calendar keeps its swipe. [_The repair that keeps the swipe_](#the-repair-that-keeps-the-swipe) is the implementer's next task, with the new stopping rule. If the scroll fails again, the owner proposes the virtualizer, and [a section](#the-virtualizer-if-the-scroll-fails-again) says what the calendar would need of it. The rows DP-71 to DP-74 are new. No question is open.

**Amended a fourteenth time 2026-12-29 by the architect,** on the coordinator's task, on the implementer's stop at `f380c8f0c` and the owner's answer to it, with `RD-218`'s fourteenth amendment. [_A month that jumps at rest_](#a-month-that-jumps-at-rest) decides the case and is the implementer's next task, with what is left of [the repair](#the-repair-that-keeps-the-swipe). The rows DP-75 and DP-76 are new. No question is open.

**Amended a fifteenth time 2026-12-29 by the architect,** on the coordinator's task, on the implementer's question on March 1900, with `RD-218`'s fifteenth amendment. [_A far month after a wheel_](#a-far-month-after-a-wheel) answers it: the known limit covers the case, its text was too narrow, and the code doesn't change. No row is new and no question is open.

**Amended a sixteenth time 2026-12-30 by the architect,** on the coordinator's task, on the implementer's notes at `d106c8dde`, with `RD-218`'s sixteenth amendment. [_The implementer's notes on the repair_](#the-implementers-notes-on-the-repair) answers them and is the implementer's next task. DP-63, DP-67, DP-68, DP-71 and DP-72 change. No question is open.

**Amended a seventeenth time 2026-12-30 by the architect,** on the coordinator's task, on the implementer's readings at `f08bcdcf4`, with `RD-218`'s seventeenth amendment. [_The rows on a busy machine_](#the-rows-on-a-busy-machine) answers them: a wheel that the page hears of late is a known limit, and M8 is DP-63's witness. **One question is open:** [Q7](#q7--does-a-turn-of-the-wheel-that-the-browser-undoes-stop-the-unit).

**Amended an eighteenth time 2026-12-30 by the architect,** on the coordinator's task, on the owner's answer to Q7: (b), a known limit, with `RD-218`'s eighteenth amendment. [_A wheel that the browser undoes_](#a-wheel-that-the-browser-undoes) says what holds in place of the stopping rule, and has the implementer's final list, which begins with a merge of `main`. #1293 registers what is looked at later. The header had no line for the sixteenth and seventeenth amendments, and has them now. No row is new and no question is open.

**Amended a nineteenth time 2027-01-01 by the architect,** on the coordinator's task, on the owner's answer to proof-26 of the [fifth feature proof](../reviews/date-pickers-1/feature-proof-5-claude.md) and on the implementer's repair of proof-27 at `1a3b07136`, with `RD-218`'s nineteenth amendment. [_A calendar that stays between two months_](#a-calendar-that-stays-between-two-months) has the rulings, what the implementer owes with the merge of `main`, and what the recheck reads. DP-64 and DP-65 change. No question is open.

**Amended a twentieth time 2027-01-01 by the architect,** on the coordinator's task, with `RD-218`'s twentieth amendment. Unit 1 is on `main` (#1178), so **this file is its record. Units 2 and 3 have [a plan of their own](../date-pickers-2/date-pickers-2-plan.md),** which replaces what this file says of them: their order and what they wait for, their rows DP-6, DP-8, DP-13, DP-18, DP-19, DP-23, DP-24, DP-26 to DP-30, DP-33, DP-34, DP-42 to DP-45 and DP-52 to DP-55, the traps, the prototype's code, the lists, the site's page and the texts for the project's documents. The field no longer draws `md.comp.outlined-text-field` with an outline that opens a gap. Nothing below is changed.

## What a page and its users see

- **A date field,** `mx-date-picker`. It works in a form as a text field does.
  - **On a phone,** a press on the field or its icon opens the calendar in a dialog, and no keyboard rises. The dialog's edit icon leads to typing. On a phone on its side the header stands beside the calendar, and the whole month is in view.
  - **In a larger window with a mouse,** a press opens the calendar below the field, and the user can type at the same time.
  - **In a larger window by touch,** a press on the field is for typing, and the icon opens the calendar.
  - The page can choose with `layout="docked"` or `layout="modal"`.
- **A date dialog,** `mx-modal-date-picker`, which the page opens. The user swipes through months, picks a year from a grid, or presses the edit icon and types the date.
- **A range dialog,** `mx-modal-date-range-picker`. The user presses the first and the last day in months that scroll, over the whole window on a phone, or types both dates.
- **A dialog fades out when it closes,** in every browser. In the prototypes it vanished at once in Firefox and Safari.
- **Dates are `Temporal.PlainDate`,** and a `Date` isn't accepted. The day that the user presses is the day that the page and the server get, in every time zone.
- **The calendar is the language's:** the names, the digits, the order of day and month, the first day of the week, and the Persian or Buddhist calendar where the language uses it.
- **The browser floor is Safari 27.3,** Chrome 144 and Firefox 153. In an earlier browser the pickers don't work, and the rest of the package does.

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

```js
picker.value = Temporal.Now.plainDateISO().add({ days: 7 });
picker.isDateDisabled = (date) => date.dayOfWeek > 5;
picker.addEventListener('change', () => {
  const nights = picker.value?.until(returnDate).days;
});
```

## Inputs

#936 and #420; the owner's requirement in #936's task; the spec copy's `components/date-pickers` page at its release `2026-11-19_06-20-01`, with its images; the sets `md.comp.date-picker.docked`, `md.comp.date-picker.modal` and `md.comp.date-input.modal` at the store's release `2026-12-01_23-50-07`; `repo:RD-12`, `RD-20`, `RD-36`, `RD-37`, `RD-52`, `RD-55`, `RD-72`, `RD-81`, `RD-90`, `RD-91`, `RD-95`, `RD-113`, `RD-125`, `RD-129`, `RD-148`, `RD-151`, `RD-194` and `RD-210`; `RD-203` to `RD-209` on `material-x/owner-review-1` at `ece26da81`; `drag:DRD-82`; the sources of the text fields, the select, the menu, the dialog and the search view.

## Readings

1. **`Temporal` in browsers.** MDN's browser-compat-data 8.1.14 gives Chrome and Edge 144, Firefox 139 and Safari 27.3, which was released 2026-12-14, on macOS and iOS. So it is in `RD-20`'s floor, which is each browser's current stable release. Node has it from 26.0.0.
2. **`Temporal` in the tests' engines** ([probe](probes/temporal.ts), [output](checks/temporal.txt)): Playwright's Chromium 158, Firefox 159 and WebKit 27.2 have it, and give the same dates. An invalid date throws a `RangeError` in each, with a message that differs. The Persian, Islamic, Buddhist and Hebrew calendars work. Formatting the names of a month's 42 days takes less than 0.5ms in each.
3. **Typed dates** ([probe](probes/text-entry.ts), [output](checks/text-entry.txt)), in Node: the order of `formatToParts` with `Temporal`'s `overflow: 'reject'` reads each form that Material's accessibility tab lists, in the calendars whose dates are digits alone. It refuses 30 February. The Hebrew, Japanese, Chinese and Islamic calendars add names or an era.
4. **Weeks and months** (the same probe): six rows of seven hold every month of seven calendars over 50 years, for each first day of the week. A year has 12 or 13 months.
5. **The format's hint** ([probe](probes/format-hint.ts), [output](checks/format-hint.txt)): `Intl.DisplayNames` with `dateTimeField` gives the first letters, the same in the three engines for 20 languages except an accent in Greek.
6. **A scroll container over every month** ([probe](probes/scroller.ts), [output](checks/scroller.txt)): a few elements that move give every month, with no empty frame, in the three engines and both directions. Two things to know:
   - With mandatory snapping, a jump must move the elements first, or the container returns to where it was.
   - **Five quick smooth steps of the horizontal container end two or three months on, and not five,** because it snaps only to a month that has an element. The vertical container, without snapping, ends five on. DP-14 is the row for it.
7. **The docked calendar as a popover** ([probe](probes/popover.ts), [output](checks/popover.txt)): a press on the field opens it with focus in the field, typing keeps it open, and Escape and a press outside close it, in the three engines. After a press on a day closed it, focus was on the calendar icon in Firefox and WebKit, and still in the closed calendar in Chromium. So the element moves focus itself.
8. **TypeScript.** The repository's compilers have `lib.esnext.temporal.d.ts`, and `Intl.DateTimeFormat` takes a `PlainDate` by it.
9. **The page's own differences.** The redline draws the docked container 460 high and the token says 456: the token applies (`RD-90` property 1). The range figure draws _Save_ at the top and _OK_ at the bottom, which do the same: `RD-218` property 13 draws the first. The guidelines open the docked calendar on a press of the field, and the accessibility tab makes the icon its only entry point: `RD-218` property 9 takes the press for the mouse, and the icon for touch and the keyboard.
10. **The pointer of a press** ([probe](probes/after-p1/press.ts), [output](checks/after-p1-press.txt)): `pointerdown` says `touch` for a tap in the three engines. **In WebKit the `click` of the same tap says `mouse`,** and the click that a label passes to its input says nothing. So the pointer is read from `pointerdown`. A field with `inputmode="none"` takes the text of a hardware keyboard in the three.
11. **The room for the docked calendar** ([probe](probes/after-p1/docked-room.ts), [output](checks/after-p1-docked-room.txt)): it is 460px high with six weeks. With no room below or above, P1's calendar moves over the field, so the user doesn't see what they type: a field in the middle of a window 700px high is wholly covered. With a position beside the field it is uncovered, in the three engines.
12. **The dialog in a low window** ([probe](probes/after-p1/low-window.ts), [output](checks/after-p1-low-window.txt)): `RD-218` property 17's layout, as styles over P1's dialog, fits from 293px of height with the header beside and from 452px with it above, in the three engines, in English, German and Persian. The years and the input view weren't read in it.
13. **The dialog inside the field** ([probe](probes/after-p1/nested.ts), [output](checks/after-p1-nested.txt)): the page's texts, the value, the bounds, the rule for disabled days, the language and the return of focus work, and no event of the dialog reaches the host. The texts reach the open calendar because the slots of the other one get another name. Twenty fields with their dialogs take 159 to 220ms to make in Chromium, 416 to 601 in Firefox and 83 to 139 in WebKit, against 120 to 136, 279 to 393 and 39 to 45 without them. The modules weren't minified and the machine was shared, so these numbers only compare.
14. **The size** ([probe](probes/after-p1/size.ts), [output](checks/after-p1-size.txt)): the field is 17.86 kB in Brotli as P1 built it and 21.62 kB with the dialog. A page that uses both elements loads the dialog once.
15. **A disabled day's color** (the probe of reading 11): with a dark system scheme and a light theme it is white at 38% on `rgb(232, 233, 222)`, in the three engines, because `currentColor` in `color` is the inherited color.
16. **Enter on Android's keyboard** ([probe](probes/after-p2/enter-key.ts), [output](checks/after-p2-enter-key.txt)): Firefox goes to the next field only from an `<input>` with a form owner, so not from one in a shadow root. [P2's record](prototype-p2.md#enter-in-firefox-for-android) has the sources and the decision.
17. **A window that gets lower while the user types** ([probe](probes/after-p2/keyboard-window.ts), [output](checks/after-p2-keyboard-window-chromium.txt)): P2's field sets `inputmode="none"` on the text in progress, and a second touch opens the dialog, in the three engines. No keyboard was there. The probe changed the window's height.
18. **Long actions** ([probe](probes/after-p2/actions.ts), [output](checks/after-p2-actions-chromium.txt)): beside the calendar, German and Russian texts stand one above the other, and both are inside the dialog from 280px of height, with the confirm action above too. In the docked calendar, _Löschen_, _Abbrechen_ and _Übernehmen_ need 316 to 320 of its 336px, so longer texts don't fit in one row there.
19. **The range picker's input view** (the same probe) is in the middle of the window in P2. At 412 by 780, _OK_ ends at 530.
20. **The size with P2** ([record](prototype-p2.md#readings)): the field is 22.45 kB in Brotli, the one-date dialog 19.56 and the range dialog 19.68.
21. **The low layout after a change of the window** ([probe](probes/after-main/window-size.ts), [output](checks/after-main-window-size.txt)), on 2026-12-26. P2 finds the low layout by an `@media` in the shadow tree's stylesheet. When no picker is in the page while the window changes, **WebKit draws a new picker, and one that is connected again, in the layout of the old window,** and Firefox the one that is connected again. The bottom sheet has the same reading for a width (`repo:RD-197` property 11). A class that the script sets from a `MediaQueryList`, read at each opening and followed while the element is connected, is right in every case in the three engines. So is a picker that is in the page when the window changes, with either form.
22. **The first day of the week in browsers,** on 2026-12-26, from a question of the implementer. MDN's browser-compat-data 8.1.14 gives `getWeekInfo()` of `Intl.Locale` to Chrome and Edge from 130, Safari from 17 and Firefox from 153, on desktop and mobile. So only in Firefox does it come later than `Temporal`, and the date pickers' floor there is 153 (`RD-217` property 8). The current Firefox is 162. From 139 to 152 the call would throw a `TypeError`, by the data and the code: nobody ran such a Firefox. The time pickers' prototype, at `271bc8f3d`, doesn't call it, and Firefox has what it calls from 139.
23. **A language tag whose calendar `Temporal` doesn't have** ([probe](probes/after-main/calendar-tags.ts), [output](checks/after-main-calendar-tags.txt)), on 2026-12-26. In Chromium 158, `Intl.DateTimeFormat` keeps the calendars `islamic` and `islamic-rgsa` of a tag such as `ar-SA-u-ca-islamic`, and `withCalendar()` throws a `RangeError` for both. They are the only ones: each calendar of `Intl.supportedValuesOf()` works in the three engines. Firefox 159 and WebKit 27.2 resolve `islamic` to `islamic-tbla` and `islamic-rgsa` to the language's own calendar. With `islamic-tbla` as the format's `calendar`, `Intl` and `Temporal` give the same day in the three, and the tag's digits stay. `RD-218` property 5 has the rule, and DP-56 is its row. **The time pickers and the scroll field can't meet it:** what they ask of `Intl` works with these tags in the three, and a `Temporal.PlainTime` has no calendar. The picker itself wasn't run with such a tag.

## Tokens and literals

**Sets:** `md.comp.date-picker.docked` for the docked calendar and its lists; `md.comp.date-picker.modal` for the two dialogs' calendars, the range's indicator and the years; `md.comp.date-input.modal` for the input view. The docked field draws `md.comp.outlined-text-field`, as `mx-text-field` does. The nested `mx-text-field`, `mx-button` and `mx-icon-button` draw their own sets. The `surface-tint-layer` colours and the `opcaity` tokens are deprecated and not read.

**Literals from the page's redlines,** which no token gives. Each is stated in its row with `repo:RD-86` property 2's provenance:

| Part | Values |
| --- | --- |
| Docked calendar | paddings 20, 30, 16, 8 and 12 as its redline places them, 12 at the sides; actions 36 high, 16 apart; a 24 check icon in a list's row |
| Modal header | 24 at the start; 16 above the small text, whose line is 20 by its token; headline 40 high, with 12 below it. The edit icon's target is 48 wide, 12 from the end |
| Modal calendar | month button 40 high, 12 from the start; previous and next 48 apart from center to center, the target of _next_ 12 from the end; day cells 48; actions 40 high, 8 apart, with 8 above them and 12 below and at the end |
| Years | three columns, as high as the calendar, which is 336 with days of 48 (`RD-218` property 17); a divider above the actions |
| Input view | 24 at the sides; one field, or two side by side for a range |
| Scrim | `mx-dialog`'s |

**Where the picker differs from the figures:** the figure's small text is 16 high with 36 below it, and the token's line of 20 leaves 32. The figure has 4 above and below the month's row and 288 for the years, and `RD-218` property 17's heights leave the 4 out and give the years the calendar's height. In a low window, the header's and the calendar's values at the sides are other ones, because the header stands beside the calendar.

A day takes presses in its whole cell, 48 by 48 where the drawn state layer is 40, and lower in a low window (`RD-218` property 17). The dialogs' fade is `mx-dialog`'s, in both directions, with the scrim's of `core/styles/dialog-layer`, and the docked calendar's entry is the menu's (`RD-218` property 9). Under `prefers-reduced-motion: reduce`, a step between months takes no time (`RD-148`). In forced colours, the container, the selected day, today and the range each keep an edge or a system colour that tells them apart, and the container's edge gives way to the browser's focus ring (`RD-218` property 18).

## Design

### Files

- `src/date-picker/` has `date-picker.ts`, `modal-date-picker.ts` and `modal-date-range-picker.ts`, each an entry in `files.json`, `react.ts` and `package.json`, with a trait module, a template and styles.
- **Shared, and not public:** the month's template part, included with `<!--#include "path"-->` (`RD-208`), and hooks in `src/date-picker/hooks/` (`RD-205`): the month grid with its keys and focus, the elements that move in a scroll container, the locale's formats, and the reading of a typed date. The names are the implementer's.
- **`Temporal`'s converter** for the attributes is material-x's, and core's types widen for it (`RD-217` property 6).
- `useRovingTabindex` isn't used: its items are on one axis, and the grid's next day may be in a month that has no element yet.
- **From `main`, used as they are:** `useDialogLayer`, `useDialogEvents` and the layer's styles (`core/styles/dialog-layer`) for the two dialogs; `useImplicitSubmission` (#1144) for the field; and what the text field uses for its state after a page is restored, for a text typed before the upgrade, for its slots and for its description. `focusDialog` isn't used, because a picker focuses a day or its text field.

### Traps in the shared parts

- **The layer needs the `<dialog>` to have a `display` and a fixed position in every state,** because the closed dialog is still drawn during the fade. P2's styles give it a `display` only while it is open, and end it with a transition of `display` and `overlay`, which Firefox and WebKit don't run.
- **The content stays as it was until the fade has ended.** Code that resets the view or the selection at `close` would show in it. The next opening draws them.
- **`showModal()` throws while another popover opens or closes.** The field opens its dialog from its docked calendar, so it does that after `hidePopover()` has returned, and not in the calendar's `beforetoggle`.
- **The browser returns the focus inside the close, before the dialog's `close` event.** So a field that ends its state `open` at that event ends it too late (`RD-218` property 9).
- **A popover that leaves the document fires no `beforetoggle`.** `mx-select` reads its own at the disconnection for that reason.
- **The low layout doesn't come from an `@media` in the shadow tree** (reading 21). The size of a day may still come from `100dvh`, which follows the window in every case.

### The field gives its dialog a selection in progress

`RD-218` property 16 needs it, and no public member has it. P2 used a map that `useDateDialog` exports. **Settled 2026-12-26:** it is a typed `ChildContext` of the dialog's, with one action that opens the dialog with a selection and a day (`repo:RD-204` properties 6, 7 and 10). The field knows its dialog from its template, so it asks the link directly, as `mx-sortable-list` asks an item for its handle, and needs no `useChildren`. The token is in a module that isn't an entry.

### What the owner's review changes here

#900 is on `main`, so the code is written to `RD-203` to `RD-209` from its first line, and `just lint` checks most of it:

- **`RD-203`:** the field's root delegates focus, so the field has the state `focus-visible` and documents it. The dialogs' roots don't.
- **`RD-204`:** no `internals` of another element, and the link above.
- **`RD-205`:** hooks in files, each with its state. P2's constructor of the field has about 600 lines, and becomes hooks for the text, the docked calendar, the dialog and the layout.
- **`RD-206`:** an element of the template has one name, its private field.
- **`RD-207`:** a change of the host's own `lang` comes through `observedAttributes` and `useAttributes`, and `lang` is documented with `@attr`. P2's two `MutationObserver`s go.
- **`RD-208`:** `month.tpl.html` and the notched outline are included with `<!--#include "path"-->`.

### Shared with the time pickers (#939)

**Read again 2026-12-26,** at `271bc8f3d` on `proto/time-pickers-1`, with its decision `repo:RD-219`, whose production hasn't started.

**The two families agree** on `Temporal` values (`RD-217`), the nearest `lang` and the changes of it that they follow, the slots `confirm` and `cancel`, the attributes `inputlabel` and `pickerlabel`, the value that OK changes with `change`, a `mode` that the user's switch doesn't write, a `<dialog>` of their own, and the name `mx-modal-…-picker`. **One thing differs:** the time dialog sets `returnValue` to `confirm` at OK, so that a page tells an OK on an unchanged time from a dismissal. In the date dialogs, the host's `cancel` event tells the two apart.

What both could share in code is the dialog with its header, its switch and its actions. The family that is implemented second extracts it, when it has two users. The dialog's layer, its events and Enter's submission are shared already, on `main` or in #1144.

## Prototype P1

**The prototype comes first,** because the owner judges these by using them: three new interactions, a new kind of value in the API, and a calendar that scrolls. It is an [architecture prototype](../../.agents/docs/agent-workflow.md#architecture-prototypes), **for an implementer,** in an isolated worktree that the coordinator assigns, on a branch of its own from this one. It changes nothing on `main`, so it needn't wait for #900, #682 or #883.

**Build** the three elements at the source paths above, from the store's sets, with these Storybook stories:

1. a form with the docked picker, bounds, weekends disabled, and an error that the page sets from `value` and `text`, with the submitted text shown;
2. the one-date dialog, opened by a button, with controls for `mode`;
3. the range dialog, with controls for `mode` and `layout`;
4. the three with a control for the language: `en-US`, `de`, `ru`, `ja`, `ar-EG`, `fa` and `th`, in the language's direction.

The launch command is the package's Storybook recipe. The code may leave out the visual rows, forced colours, the documentation pages and restoration after a page is restored.

**Read each assumption** in Chromium, Firefox and WebKit, one engine at a time, and report it as an observation with its engine, or as not read:

- **A1, the steps:** five quick presses on _next_ end five months on, and a press during a swipe doesn't lose a month (reading 6).
- **A2, focus in a scroll container:** Arrow keys and PageDown move focus into a month that had no element, and focus is never lost to the document's body.
- **A3, the screen reader's tree:** one month's grid is in the accessibility tree at a time, with its names and states. In the range dialog, all the visible months are.
- **A4, the field and the calendar:** the presses, keys and closes of `RD-218` property 9, and where focus is after each.
- **A5, touch,** on an emulated phone at least: a press on the docked field raises the on-screen keyboard. Report whether the calendar stays in view above it. If it doesn't, the owner chooses whether a touch on the field opens the calendar.
- **A6, size and time:** the Brotli size of each entry and of `complete`, and the time to open each picker the first time.
- **A7, a form in React:** `value` as a `Temporal.PlainDate` property in React 19, and what a server render writes. Two cases to read: JSX with `value="2025-08-17"`, which may set the property to a string, and a component that makes a new and equal `PlainDate` at each render, which may write over the date that the user chose.

**The owner looks at,** besides the whole: whether a press on a day in the docked calendar should choose it at once without _OK_, the names of the previous and next buttons, the range dialog without the figure's second pair of actions, and the disabled _OK_.

**Stop there.** The architect amends `RD-218` and this plan after the owner's evaluation.

**Evaluated on 2026-12-25** ([record](prototype-p1.md#the-owners-evaluation)).

## Prototype P2

**A second step comes before production,** because the owner's one change is about a phone, and no emulator has its keyboard. It is a prototype as P1 is, **for an implementer,** on `proto/date-pickers-1` in the worktree that has P1. It changes P1's code and nothing else on the branch.

**Build,** by `RD-218` as amended on 2026-12-25:

1. the field as `mx-date-picker`, with `mx-modal-date-picker` in its template, `layout`, and the presses of property 9;
2. the change of an open docked calendar into the dialog (property 16);
3. the low dialog (property 17), with the years and the input view in it;
4. the docked calendar's places, with the menu's entry alone, and the disabled day's color (properties 9 and 3).

**Stories:** the form of P1 with a control for `layout`, three such fields in one form with a text field before and after them, and the one-date dialog. Each prints the window's size, the pointer of the last press and whether the calendar is docked or modal, because the owner reads them out from his phone. The return gives each story's own address, without Storybook's interface, which leaves a phone on its side no room.

**Read** in Chromium, Firefox and WebKit, one engine at a time, and report as P1 did:

- **B1, the presses** of property 9, by a real mouse and by touch, on the field, its label and the icon, in windows of 412 by 780, 900 by 700 and 871 by 361, and where focus is after each close.
- **B2, the change** from docked to modal with a selection in progress, with a half-typed text, and with the lists of months and of years open.
- **B3, the low dialog** in the windows of reading 12, in its three views, with long texts for the actions, such as German ones, and in a language that is written from right to left.
- **B4, size and time** as A6, for the field with its dialog.

**The owner tries on his phone,** and an emulator can't answer:

- **Upright:** a tap on the field opens the dialog and no keyboard rises, also when _next_ on the keyboard leads to the field. After the edit icon, the text field and _OK_ are in view above the keyboard.
- **On its side:** days that are 44px high in Firefox and 35px in Brave are easy enough to hit. The input view can be used with the keyboard open.
- **On a tablet or a desktop with a touch screen, if he has one:** a tap on the field types, and the icon puts the keyboard away and opens the calendar.
- **On the desktop:** the calendar beside the field, where neither below nor above has room.

**Leave out** tests, visual rows, documentation and what `RD-217` properties 9 and 10 add. **Stop there.** The architect amends the records after the owner's answer.

**Evaluated on 2026-12-25** ([record](prototype-p2.md#the-owners-evaluation)).

## Required properties and their rows

Behaviour rows, unless the last column names another layer. Each row fails under its witness. A date row sets the element's `lang` and doesn't depend on the machine's language, time zone or day. A row about today replaces `Temporal.Now.plainDateISO`.

| Id | Property | Row | Witness |
| --- | --- | --- | --- |
| DP-1 | `RD-217` 1, 3 | A pressed day gives a `PlainDate` with the ISO calendar, also with `lang="fa"` and after a value in another calendar | Return the drawn calendar's date |
| DP-2 | `RD-217` 1 | The declarations refuse a `Date` for each date property (declaration row) | Widen a property's type |
| DP-3 | `RD-217` 2 | `value`, `min` and `max` attributes read ISO text, and `2025-02-30` reads as `null` | Read with the overflow constrained, or let it throw |
| DP-4 | `RD-217` 5 | In a page whose `globalThis.Temporal` is deleted before the import, each entry's module runs without an error and defines its element. The row is in a file of its own | Read `Temporal` in a module's body |
| DP-5 | `RD-218` 2 | A pressed day followed by Escape, the cancel action or a press outside leaves the value and fires no `change` | Write the value on the press |
| DP-6 | `RD-218` 2, 4 | The form submits the ISO date. A reset returns to the attribute. A restored form has the user's date | Submit the field's text |
| DP-7 | `RD-218` 3 | A disabled day takes focus, is announced as disabled, and neither a press nor Enter selects it. A range may contain it | Skip the day in the keys, or select it |
| DP-8 | `RD-218` 4 | Typed _30 February_ gives `null` with `text` as typed, and `change` once. A typed date after `max` gives that date. No `error` and no invalid state is set by the element | Give `null` for a date outside the bounds, or set the state |
| DP-9 | `RD-218` 5 | The month's name follows an ancestor's `lang` across a shadow root, and the element's own `lang` before it. A change of its own `lang` shows at once in the docked field and in an open calendar, and an ancestor's at the next opening | Read the element's own alone, or only at an opening |
| DP-10 | `RD-218` 5 | `fa` draws the Persian month, `fa-u-ca-gregory` the Gregorian one, and the Hebrew calendar's year of 13 months lists 13 | Draw 12 months, or the ISO calendar |
| DP-11 | `RD-218` 5 | The week starts on Sunday in `en-US`, on Monday in `de` and on Saturday in `fa`. A tag's own first day comes before it: Monday in `en-US-u-fw-mon` and Sunday in `de-u-fw-sun` | Fix the first day, or read it from a tag that lost the part `-u-fw-` |
| DP-12 | `RD-218` 6 | Each form of its list gives the same date, in `en-US`, `en-GB` and `fa` | Read one order, one separator, or ASCII digits alone |
| DP-13 | `RD-218` 7 | The hint is `MM/DD/YYYY` in `en-US` and `TT.MM.JJJJ` in `de`, and slotted text replaces it. An empty slot that a wrapper forwards into `support` doesn't | Remove the hint, or leave it to the slot's own fallback |
| DP-14 | `RD-218` 10 | Five presses on _next_ without a wait end five months on, in both directions | Compute the target from the scroll position |
| DP-15 | `RD-218` 10 | A scroll by the wheel changes the month, its name and the day that has the tab stop. The other elements aren't in the accessibility tree | Leave them exposed |
| DP-16 | `RD-218` 11 | Each key of its list, from the last day of a month, in left-to-right and right-to-left. PageDown from 31 January ends on 28 February | Remove a key's case, or ignore the direction |
| DP-17 | `RD-218` 11 | The grid's roles, names, `aria-selected` and `aria-current`, and no axe finding | Remove each |
| DP-18 | `RD-218` 9 | In a window of 900 by 700: a mouse press on the field and on its label opens the docked calendar and keeps focus in the field. A touch on either opens nothing, and closes a calendar that the icon opened. The icon opens it by both, with focus in the calendar. Tab to the field doesn't open | Open on focus, or read the pointer from `click` |
| DP-19 | `RD-218` 9 | After each close from inside the docked calendar and from the field's dialog, focus is on the calendar icon. After focus left the element, it stays where it went | Leave the return to the browser |
| DP-20 | `RD-218` 9 | The dialogs' `cancel`, `change` and `close`, their order, and a prevented `cancel`, for Escape, the cancel action, a press on the scrim and `requestClose()`. `open` is `false` when `close` fires | Close without `cancel`, or fire `change` after `close` |
| DP-21 | `RD-218` 9 | Confirm in the input view with a wrong date stays open, focuses the field, and announces the `error` text. A correct date then closes | Close, or keep the error |
| DP-22 | `RD-218` 9 | The switch keeps the selection both ways, and the next opening starts from `mode` | Clear the selection |
| DP-23 | `RD-218` 13 | The range's presses: forward, backward, the same day, and a third press | Swap the ends of a backward press |
| DP-24 | `RD-218` 13 | The range's indicator joins the days between the ends, and is cut at the row's edges, in both directions (visual contract) | Remove the cut |
| DP-25 | `RD-218` 14 | Today follows the day on which the picker opens | Read it once, at the upgrade |
| DP-26 | `RD-218` 12 | The lists' roles, names, keys and the marked current month and year. The calendar returns with the chosen one | Remove the mark |
| DP-27 | `RD-218` 9 | In a window of 412 by 780: a mouse press and a touch on the field, and the icon, open the dialog with focus on a day. The field has `inputmode="none"` before any press, and doesn't have it at 900 by 700. A date typed by the keyboard after Tab is the value | Set it at the press, or make the field read-only |
| DP-28 | `RD-218` 16 | `auto` is docked at 600 by 480, and modal at 599 by 800 and 600 by 479. `docked` is docked at 360 by 480, and modal at 359 by 800 and 360 by 479. `modal` is modal at 1200 by 800 | Ignore the height, or let `docked` force it |
| DP-29 | `RD-218` 16 | From 900 by 700 to 412 by 780 with a day selected and not confirmed: the dialog shows that month and that day, focus is on it, and no event fires. Back at 900 by 700 it is still the dialog. _OK_ gives the day, and the next opening is docked. A half-typed text is read, with one `change` | Close the calendar at the change, or follow the window in both directions |
| DP-30 | `RD-218` 9 | A docked calendar of six weeks is wholly inside the window with the field near its top, near its bottom and in its middle. It covers the field's box only in a window with no room at its sides | Remove the places beside the field |
| DP-31 | `RD-218` 17 | In `mx-modal-date-picker`, with a month of six weeks, at 871 by 361, 865 by 303, 640 by 293, 568 by 320 and 375 by 553: every day and both actions are inside the window, and the dialog doesn't scroll. So it is at 560 by 280 and 360 by 452. The years and the input view with an error are inside too. At 900 by 700 a day is 48 by 48 and the header is above (spec row) | Give the days one height, or keep the header above |
| DP-32 | `RD-218` 3 | A disabled day's color is 38% of the enabled day's, for an ordinary day and for today, in an element whose inherited color is another (spec row) | Mix from `currentColor` |
| DP-33 | `RD-218` 8, 9 | The docked calendar and then the dialog show the page's `confirm` and `cancel`, and so does the docked calendar after it. The dialog's name is `pickerlabel`. _OK_ in it fires the field's `change` once, and no `cancel` or `close` reaches the page. A dismissal leaves a text that isn't a date | Leave the slots with one calendar, or write the value at each close |
| DP-34 | `RD-218` 16 | A touch on the field at 1024 by 800, and then a window of 1024 by 440: the field has no `inputmode`, and a second touch opens nothing. A mouse press then opens the dialog. When the focus leaves the text instead, the field has `inputmode="none"` | Follow the window while the user types |
| DP-35 | `RD-218` 9 | At 412 by 780 and 900 by 700, the dialog's top edge is the same in the calendar and the input view, for the one-date dialog and for the range in `basic` | Center the input view |
| DP-36 | `RD-218` 9 | At 871 by 361 with two texts that don't fit in 224px: both actions are inside the dialog, the confirm action is above the cancel action, and Tab reaches the cancel action first. Two short texts stand side by side, the confirm action at the end | Keep the actions in one row, or put the cancel action above |
| DP-37 | `RD-218` 17 | An open dialog keeps its view, its month and its selection from 412 by 780 to 871 by 361 and back, and no event fires. **A new size changes no scroll:** when the window turns during the scroll that a press on _next_ started, in both directions of the turn, in one step and in two, the calendar ends at the month that the button named, and no frame shows a month other than that one and the one before it. **A swipe goes on too:** at 871 by 361, a finger moves the months by less than half a month, the window gets 331 high or turns upright, the finger moves on past the half and leaves, and the next month is shown and named | Draw the selected date's month at each change; make a month's place depend on the calendar's width; place the month at a new size during the user's own scroll |
| DP-38 | `RD-217` 9 | A write of the date that the picker already has leaves alone a half-typed text, an unreadable text, a selection in progress, the caret and the focus, and no event fires. In the field and in both dialogs | The setter without the comparison |
| DP-39 | `RD-217` 9 | A write of another date replaces the user's, also when the page wrote the same date before | Compare with the page's last write |
| DP-40 | `RD-217` 10 | ISO text written to `value`, `min`, `max`, `start` and `end` gives the `PlainDate`, and a text that isn't a date gives `null` and doesn't throw. The declarations take a string and give `Temporal.PlainDate \| null` (declaration row) | Set the text as it is |
| DP-41 | `RD-218` 4 | An Enter that only ends a word of an input method, with `isComposing` or with `keyCode` 229 and no `keypress`, reads no text in the field, submits nothing, and confirms nothing in a dialog's text field | Act on the `keydown` and read `key` alone |
| DP-42 | `RD-218` 4 | A date that the user typed in a prerendered field before the script ran is the field's text and value after the upgrade | Build the field from its attribute |
| DP-43 | `RD-218` 4 | In a form with an `mx-button`, a typed date and Enter with no calendar open: `change`, and then one `submit` by the button, whose form data has the typed date in ISO. A second Enter submits again and fires no `change`. The same in a field that is modal, with the date typed by the keyboard | Leave the hook out, or read the text after the submission |
| DP-44 | `RD-218` 9 | In the same form, with the docked calendar opened by a mouse press on the field: the first Enter fires `change`, closes the calendar, leaves the focus in the field and submits nothing. The second submits once. The same with a text that isn't a date | Leave the first key's default |
| DP-45 | `RD-218` 9 | Enter on a day of the docked calendar, on a day of the field's dialog and in its text field makes the date the field's and submits nothing, and the calendar stays closed | Leave the key's default, which presses the calendar icon |
| DP-46 | `RD-218` 9 | `mx-modal-date-picker` inside a form and outside it, opened by a script while a native text field of that form has the focus: Enter in the dialog's text field is _OK_, the focus returns to the form's text field, and the form isn't submitted | Leave the key's default |
| DP-47 | `RD-218` 9 | In the input view of the one-date dialog, and in both text fields of the range dialog, the native field has `enterkeyhint="done"`. The native field of `mx-date-picker` has none | Leave the hint out of a dialog, or set it on the field |
| DP-48 | `RD-218` 9 | After `close()`, Escape, the confirm action and a press on the scrim, the dialog and its scrim are drawn in frames with an opacity between 0 and 1. In those frames `open` is `false`, `close` has fired, a press reaches the page, and nothing in the dialog has the focus. After them the dialog has no box. An `mx-snackbar` that was opened over the dialog is drawn over it in those frames | End the dialog's drawing with a transition of `display` and `overlay` alone |
| DP-49 | `RD-218` 9 | An open dialog with a day selected, or an element around it, is removed: `open` is `false`, the dialog has no box, and the host fires one `close` and no `cancel` or `change`. Connected again, it is closed, and it opens with the value's day. After a `moveBefore()` that keeps the dialog shown, it is open with its selection, and nothing fires. The row learns whether the browser keeps the dialog shown from an element of the page with the picker's structure, a popover in a shadow root with a modal `<dialog>` in it, and not from a popover of the page | Leave out what the layer's hook does at a disconnection |
| DP-50 | `RD-218` 9 | `showModal()` in the `beforetoggle` of another popover throws an `InvalidStateError` and the dialog is closed, and in its `toggle` it opens. `--md-sys-color-scrim` on the host colors the scrim | Draw the dialog's state before the layer shows, or give the scrim the `<dialog>`'s backdrop |
| DP-51 | `RD-218` 17 | A dialog is opened at 412 by 780, closed and removed, and the window becomes 871 by 361: a new dialog, and the first one connected again, each open with the header beside the calendar. The same from 871 by 361 to 412 by 780, with the header above (spec row) | Find the low layout by an `@media` in the shadow tree |
| DP-52 | `RD-218` 9 | The field has the state `open` while its docked calendar is open and while its dialog is, and not after each close. With an `mx-tooltip` around the field, no tooltip shows while either is open, and after Escape in each it shows as it does around `mx-select` | End the state at the dialog's `close` event, or start it after the focus has moved |
| DP-53 | `RD-218` 4 | The native field's description is the hint, or the `support` slot's text, and then the text of an `mx-tooltip` around the field. The host's `aria-describedby` gives the page's text alone, and after its removal the others are back | Leave out the tooltip's value, or write the page's list beside the own one |
| DP-54 | `RD-218` 9 | A field is removed with its docked calendar open and a day selected: no event fires. Connected again, the icon has `aria-expanded="false"`, the field has no state `open`, and one press on the icon opens the calendar with the value's day | Set them at the calendar's `beforetoggle` alone |
| DP-55 | `RD-218` 8 | The `clear` action has no box without content in the slot, also when a wrapper forwards an empty slot into it, and has one with content | Count each assigned node |
| DP-56 | `RD-218` 5 | With `lang="ar-SA-u-ca-islamic-nu-latn"`, and with `islamic-rgsa` in its place, and the value `2025-08-17`: the picker opens and nothing throws. The number of the marked day is the day in the headline, and for `islamic` it is 23. The next day, pressed and confirmed, gives `2025-08-18` | Leave out the other calendar, or give it to the grid alone and leave the formats with the tag's |
| DP-57 | `RD-218` 10, `repo:RD-95` | In the one-date dialog, a press 3px inside each end of the 48 wide target of _previous_ shows the previous month, and the same on _next_ shows the next. The center of _next_ is that of the last column of days, and the center of _previous_ that of the column before it: with the header above and beside, and in right-to-left. With the header above, the center of the switch is 36px from the dialog's end edge in the calendar and in the input view (spec row for the places) | Place the buttons' boxes of 40 side by side |
| DP-58 | `RD-218` 9, 11 | In an open dialog with 5 August selected, a write of `min`, of `max` or of `isDateDisabled` disables that day. The day stays selected and is announced as disabled, the headline names it, the confirm action is disabled, and Enter on the day neither confirms nor closes. If the confirm action had the focus, the month's button has it. After a write that enables the day again, the confirm action gives it. A dialog that opens with a value outside its bounds has the confirm action disabled too, until another day is selected | Disable the confirm action only without a selection, let Enter on the selected day confirm without a look at the bounds, or drop the selection |
| DP-59 | `RD-218` 3, 9 | Without `min` and `max`, 15 January 1850 and 20 June 2150 are each typed, and then the switch is pressed: the calendar shows that month with the day selected and with the tab stop, the list of years has the year, and the confirm action gives the date | Widen the calendar by the value alone |
| DP-60 | `RD-218` 18 | In forced colors, at 320 by 180, where Tab stops at the dialog itself: with that focus the native dialog's `outline-style` is `auto`, and without it the edge is drawn, 1px and `solid` (spec row) | Draw the edge whatever has the focus |
| DP-61 | `RD-218` 17 | A picker that joins the page and stays closed for some frames, and then joins it a second time, raises no uncaught error: the row listens to the window's `error` itself. A window that turns while the years or the input view is shown, and while the dialog is closed, has the right month in its place at the return to the calendar and at the next opening | Place the month in a calendar that isn't drawn |
| DP-62 | `RD-218` 10, 17 | With a dialog 341.5px and 319.9167px wide, by `::part(impl)`, in both directions: the calendar opens on the selected month, in August 2025 and in November 2099. It is still there after half a second with no input, in its place and named by the header, and a press on _next_ shows the next month | Make a month's place depend on the calendar's width: by `clientWidth`, 341.5px fails for both dates, and 319.9167px for 2099 |
| DP-63 | `RD-218` 17 | A window that turns one frame and five frames after a finger has left the months at 0.6 of a month, and after a wheel of 0.8 of a month, in both directions of the text and of the turn: the calendar ends in its place at the month before the scroll or the one after it, and no other month passes. The finger stands still for at least 100ms before it leaves, so that the browser goes on without a fling: a fling is a fast swipe, which a known limit of `RD-218` lets go on over more than one month. The finger needs Chromium's protocol | Make a month's place depend on the calendar's width, and place the month at each new width |
| DP-64 | `RD-218` 10 | A wheel that turns downward over the days right after a press on _next_, and 100ms after it: the calendar ends in its place at the month that the button named. A finger that rests on the months for 300ms during that scroll and leaves: it ends in its place at one of the two months. A wheel that turns the months back during that scroll, and the same turn with Shift: the calendar ends in its place at a month that the wheel turned back to. In these turns, the picker's time of standing still doesn't run until the header names such a month, because a busy machine can undo the turn by then, as `RD-218`'s known limits say | Wait for `scrollend` alone; let every wheel take the scroll over, which fails for the wheel right after the press: left to right in 4 of 4 tries, right to left in 1 of 4. For the wheel that turns back: let it keep the button's month, or let no wheel take the scroll over, and for Shift let no wheel with Shift do so |
| DP-65 | `RD-218` 10 | The row turns the container's snapping off itself, so it needs no moment of a browser's. A wheel across by 3px, by 0.4 and by 0.7 of a month, in both directions of the text: the calendar ends less than 1px from its place, at the month before the scroll or the one after it, which the header names. With the snapping on, a wheel of 0.4 and a wheel downward 2 and 5 frames later end so too, in several tries. A try in which the wheel downward stops the picker's own scroll before its first step is `RD-218`'s known limit, and the row doesn't count it | Watch only a scroll that a button or a key started, which fails in every engine; count 0.01 of a month as being in place, which fails the 3px |
| DP-66 | `RD-218` 10, 11 | The page writes a date in March 2027, and one frame later the row moves the container back by a month. Shift+PageDown from 17 August 2025, and the row then moves the container back to the old place. Each time the calendar ends at the new date's month, in its place and named by the header, in both directions of the text, and after the key 17 August 2026 has the focus. In Chromium, the same date written 1 and 5 frames after a wheel of 0.4 and after a fast swipe stays shown too | Forget the month once it is placed, which fails in every engine; leave the focus where the redrawn days put it |
| DP-67 | `RD-218` 17 | The page gives the host of an open picker `display: none` and takes it away 300ms later: at rest, during the scroll of _next_, and right after a wheel of 0.4 of a month. The month is in its place and the header names it: August, September, and one of the two. A date that the page writes while the picker is hidden is shown in its place too | Place no month at the return: with _next_ it fails in every engine. At rest the percentages keep the month, so that case no longer fails in WebKit. The date fails under another change: a jump forgets its month once it is placed |
| DP-68 | `RD-218` 19 | A mouse press on a day draws a wave inside its circle that starts at the press, and it fades after the release, also when the press selected the day. The same on a year and on the button for the years, in their shapes. A press on a disabled day draws none, and neither does a swipe that starts on a day, in a try where the browser takes it for a scroll less than 150ms after the touch's `pointerdown`, by the page's own times. The row repeats a try in which the browser took longer, as DP-37 repeats a scroll that ended at its first frame. The finger needs Chromium's protocol | Draw the wave on a disabled day; let the selection's redraw remove it; start it at the `pointerdown` of a touch |
| DP-69 | `RD-218` 10 | The calendar has been at rest for half a second, and the row scrolls the container on by a month with `scrollBy()`, smoothly, in both directions of the text. A second later the next month is in its place, and the header names it | Let the month at rest hold until a wheel or a finger, which fails in every engine |
| DP-70 | `RD-218` 10, 17 | In an element with `zoom: 1.25` and in one with `zoom: 0.8`, in both directions of the text: the shown month is as wide as its calendar, each of its days is inside the calendar, and no day of the month beside it is over them. The row needs WebKit, because the other engines are right with the fault too | Size the month by `100cqi` |
| DP-71 | `RD-218` 10, 17 | The calendar has been at rest for half a second, in both directions of the text. Then an element around the picker goes from `block` to `grid`, from `block` to `contents`, and to `flex` and back two frames later; the host goes from `contents` to `block`; and the page hides the host and shows it again in one task, with a read of the layout between the two. After each, the month is in its place and the header names it, and then a press on _next_ shows the next month. The row needs WebKit | Size the month and the track by `100cqi`, and leave the months where a jump at rest puts them. Each of the two keeps the month here alone, so neither fails the row by itself: DP-70 fails under the first, and DP-72 and DP-75 under the second |
| DP-72 | `RD-218` 17 | At rest, `dir` changes on the host, on an element around it and on `<html>`, from each direction to the other: the month is in its place and the header names it. After the change, a wheel across by 0.8 of a month shows the next month, and a press on _next_ scrolls to it and doesn't jump. `dir` that changes and changes back 300ms later leaves the month too. A direction that changes once, 40ms after a wheel across by 0.8 of a month, ends that scroll in its place at August or September, and the header names it | Leave the months where a jump at rest puts them, which fails in every engine. Compare no directions during a scroll, which fails the wheel after the change, and the change during a wheel, in Chromium. Start a scroll from rest with the direction of the one before, which fails the first month. Leave the direction of the scroll stale after a change at rest, which fails the press on _next_ |
| DP-73 | `RD-218` 10 | The user presses _next_ and holds the months between two places with a finger. A second finger comes down on the header, and the first one leaves. The calendar goes on to one of the two months while the second finger still rests, and is there after it has left. In both directions of the text. The row needs Chromium's protocol | Count each finger on the screen |
| DP-74 | `RD-218` 17 | During the scroll of _next_, an element around the picker gets `content-visibility: hidden` for 300ms, and in another try for 1.5s: the calendar ends in its place at the month that the button named. After a wheel of 0.4 of a month it ends at one of the two months. A date that the page writes while the calendar is hidden so at rest is shown in its place. In both directions of the text | End the watch over the scroll while the months have no size, and start it with nothing afterwards. The row then fails in Chromium, and still passes in WebKit |
| DP-75 | `RD-218` 10, 17 | The calendar has been at rest for half a second, in both directions of the text. `dir` changes on an element around the picker and changes back in the same task, with a read of the months' scroll position between the two, and in another try on the host. The month is in its place, the header names it, and no frame until then shows another month. The same a second time, and then a press on _next_ shows the next month. After a wheel across by 0.8 of a month has come to rest at the next month, the same act leaves that one | Leave the months where a jump at rest puts them, which fails in every engine |
| DP-76 | `RD-218` 10 | The calendar has been at rest for half a second, and the page is busy for 150ms in the event of a wheel across by 0.8 of a month. The calendar ends in its place at the next month. In both directions of the text | Take back a jump also after a wheel, which fails in Chromium and Firefox, and passes in WebKit |

**Engines** (`repo:RD-248`). The rows name no engine but where one alone has what they need, as Chromium's `moveBefore()` in DP-49. DP-56 passes without the rule in Firefox and WebKit, so its witnesses fail in Chromium alone. The implementer runs the unit's rows and their witnesses in Chromium, and the pull request's `verify` does the same. The feature proof runs the unit's files in Chromium, Firefox and WebKit. **DP-60 has no reading in WebKit,** which doesn't emulate forced colors. **Some witnesses fail in another engine and not in Chromium,** so the implementer runs them there: those of DP-70 and DP-71 in WebKit, DP-75's in Firefox and WebKit too, DP-18's `click` in WebKit, DP-48 in Firefox and WebKit, and DP-51 in WebKit, and for a dialog that is connected again in Firefox too.

**Visual contracts and visual rows:** each part's tokens against the three sets, in light and dark; the states of the page's figure, for an unselected, today's, selected and in-range day and for a year; the docked calendar with a month of four, five and six weeks; its lists; both dialogs in both modes; the one-date dialog with its header beside the calendar; the range in both layouts; right-to-left; and forced colours.

**The skills** `test-component` and `test-visual-contract` govern the files.

## Work

**The production is three units,** each with its own branch, pull request and feature proof, because focus, popovers, scrolling and forms differ between engines. They go one after the other:

| Unit | What a user of the package can do after it | Waits for |
| --- | --- | --- |
| 1. The one-date dialog | Open a dialog that asks for one date, from any page and in any window. A field that shows the date is still the page's own | #1155 |
| 2. The field | Put a date field into a form, as a text field | Unit 1 and #1144 |
| 3. The range dialog | Ask for a first and a last date | Unit 1. It can go before unit 2 if the owner wants it |

1. **The one-date dialog,** `mx-modal-date-picker`, with `RD-217` properties 1 to 6, 9 and 10, core's wider types, the shared month grid, the locale's formats, the typed date, the scroll container of months, the grid of years, the input view, the low window and the layer. **It comes first because the field is built from it.** Its rows: DP-1 to DP-5, DP-7, DP-9 to DP-12, DP-14 to DP-17, DP-20 to DP-22, DP-25, DP-31, DP-32, DP-35 to DP-41, DP-46 to DP-51 and DP-56 to DP-74. **It starts after #1155 is on `main`** (#1148's unit), which passes `enterkeyhint` to the text field's native field. It needs nothing of #1144, because a dialog submits no form.
2. **The field,** `mx-date-picker`, with the docked calendar, its lists, the form and `layout`. Its rows: DP-6, DP-8, DP-13, DP-18, DP-19, DP-26 to DP-30, DP-33, DP-34, DP-42 to DP-45 and DP-52 to DP-55. **It starts after #1144 is on `main`** (#1135's unit), which gives core the hook for Enter. DP-13 and DP-55 need #1138's reading of a forwarded slot. If that isn't on `main` when the unit starts, the unit returns those two cases and doesn't write its own.
3. **The range dialog,** with the vertical months and the two fields. Its rows: DP-23 and DP-24.

**A row of unit 1 whose property another element has too is owed again in that element's unit, for that element,** where the element has code of its own for it. DP-1 to DP-5, DP-7, DP-9, DP-16, DP-17, DP-25 and DP-38 to DP-41 are such rows for both later units, DP-32 for the field, DP-47, DP-58, DP-59 and DP-68 for both, and DP-20 to DP-22, DP-35, DP-36, DP-46, DP-48 to DP-50, DP-60 and DP-67 for the range. DP-51 is unit 1's alone, because the range has no low layout, and `layout` of the field reads its window by script.

**The owner looks at the keyboard's Enter key on his Android phone,** in Firefox and in Brave, when unit 1's dialog can be tried. Nobody has seen the key yet, and an emulator has no such keyboard. The coordinator's entry for his check of unit 1 has these steps:

- **In the dialog,** press the edit icon. The key shows a tick or the word _Done_, and a press on it is _OK_.
- **The same with the phone on its side,** where the keyboard covers _OK_.
- **In a field in the page,** the key looks as in any other text field.
- **In Firefox,** close the dialog by _Cancel_ and by a press outside. It fades out, where P2's vanished.

**The branch.** Unit 1 goes on on `material-x/date-pickers-1`. On 2026-12-26 it took `proto/date-pickers-1` whole, with the prototype's code, and then `main`. **Its package doesn't build there until the unit's first step** ([below](#the-prototypes-code-on-main)). Unit 1's pull request has only `mx-modal-date-picker` and what it uses: the unit takes the field, the range dialog and their lines in the package's lists out again. The later units take them from `proto/date-pickers-1`, which stays as it is, and start their branches from `main`.

### The repair of unit 1

One implementer does all of it on `material-x/date-pickers-1`, after he has merged `main`, where `RD-172.md` alone conflicts and both paragraphs stay. The [feature proof](../reviews/date-pickers-1/feature-proof-claude.md) has each fault with its reading. It isn't accepted before these are repaired:

| Finding | Answer | Row |
| --- | --- | --- |
| proof-1, the targets of _previous_ and _next_ overlap | **The drawing changes, and the literal stays.** The two buttons stand over the last two columns of days, and the switch moves with _next_, so that the two icons still stand in one line. Material's figure has all three there | DP-57 |
| proof-2, a selected day that the page disables is confirmed | **It stays selected, and can't be confirmed,** by the confirm action or by Enter (`RD-218` properties 9 and 11) | DP-58 |
| proof-3, a typed date outside 1900 to 2100 isn't in the calendar | **It widens the calendar,** as a value does (property 3). The dates that are thousands of years away are a known limit ([probe](probes/after-proof/far-years.ts), [output](checks/after-proof-far-years.txt)), and nothing is written for them | DP-59 |
| proof-4, the row for `moveBefore()` fails in Firefox | The element is right. The row takes its expectation from an element with the picker's structure | DP-49 |
| proof-5, the row for reduced motion fails in Firefox | The row accepts less than 1px between the month and its container, as the fixture `scrolled` does, and still reads in the task of the press, so a smooth scroll fails it | The row _should change the month at once under reduced motion_ |
| proof-6, the snapshot of the attributes has the engine's words | The snapshot has the error's class, `TypeError`, and not its message, for every element of the suite. It is then the same file in the three engines. The picker still checks no type | `traits-baseline` |
| proof-7, most literals have no row | **Each value of the table above that the unit draws has a spec row,** with `repo:RD-86` property 2's provenance: the rows _Modal header_, _Modal calendar_, _Years_ and _Input view_, the last for one field. A value that differs from the figure cites the property that gives it | Spec rows |
| proof-8, the tag's own first day of the week is ignored | **The tag's own comes first** (property 5) | DP-11 |
| proof-9, a window that turns during a scroll runs through other years | **The month that the scroll goes to is shown at once** (property 17) | DP-37 |
| The focus ring in forced colors, from #1052 | **The ring replaces the edge** (property 18). At `cd8c05edf` the edge stays, and the focus changes no pixel in Firefox in four windows and in Chromium at 320 by 180 ([reading](https://github.com/ausginer/material-x/blob/main/.plan/observations-14/checks/focus-ring.txt)). In a window that the dialog fills, the ring can still be outside the window. That is #1195, whose unit comes after this one | DP-60 |

- **The images of #1179.** proof-1 changes each image with the header above, and each of the calendar with the header beside. `low-input-stacked` doesn't change. The gray circle of a disabled button (#1185) isn't this unit's: #1190 has its repair, so the images are recorded with it if it is on `main` by then.
- **The implementer runs in Firefox** DP-49, the row for reduced motion and DP-60, and **in WebKit** `traits-baseline`, because those are where they failed, or where Tab always stops at the dialog.
- **The element's documentation** says that a selected date that the page disables can't be confirmed, that a tag can name the first day of the week, and the known limit of property 3.

### The month in a calendar of a new size

**Replaced on 2026-12-28** by [_The months at fixed places_](#the-months-at-fixed-places). Only what it says of a closed picker still holds.

The repair at `bfdb4259f` places the month at every new size of the calendar, where the answer to proof-9 asked for it only during a scroll of a button. **The implementer is right that the answer was too narrow:** a new width needs the month placed in every case. **Every new size is too wide,** in two cases:

- **A new height alone takes the user's swipe back.** The calendar's height follows the window's only where the days are lower than 48px: in a window lower than 392px with the header beside, and lower than 564px with it above. So a phone on its side has the fault, and an upright one of 564px or more doesn't. There, a finger that has moved the months by 0.4 of a month when the height changes and goes on to 0.7 ends in the old month in Chromium, and so does a turn of the wheel in WebKit ([probe](probes/repair-2/height.browser.test.ts.txt), [output](checks/repair-2-height.txt)). An address bar can change the height so. No reading is from a phone.
- **A closed picker throws an uncaught error each time it joins a page,** in the three engines, because an observer also reports the size of a calendar that isn't drawn, 0 by 0, and before the first opening there are no months ([probe](probes/repair-2/closed.browser.test.ts.txt), [output](checks/repair-2-closed.txt)). It is what `docs-smoke` found. The component's rows pass in spite of it.

**What the implementer owes,** on `material-x/date-pickers-1`:

1. **`RD-218` property 17 as amended.** The month is placed at a new width of the calendar, and at a new height only while a scroll of a button or a key runs. While the calendar has no size, nothing is placed, and nothing reads the state of an opening. A rule of this form passes the probes and the picker's rows in the three engines. The width alone doesn't: in Firefox it fails DP-37's turn upright in two steps.
2. **The rows DP-37 and DP-61,** with their witnesses. The swipe of DP-37 needs touch through Chromium's protocol, as in the probe, so that part runs in Chromium alone. In the rows of a turn in two steps, the witness for the new width fails in Firefox alone.
3. **DP-37 and DP-61 in the three engines,** and `docs-build` with `docs-smoke`, which didn't run after the first repair.
4. **The report:** its sentences on each new size and on a window that changes during a swipe, and its size.

### The months at fixed places

The answer to the [second feature proof](../reviews/date-pickers-1/feature-proof-2-claude.md), and the implementer's next task. **proof-10 and proof-11 have one cause:** a month's place was its index times the calendar's width, so each error or change of the width was multiplied by about 1,500. The three repairs treated what followed from it. **proof-12 has another:** Chromium ends the scroll of a button without a `scrollend` when a wheel turns downward over the months, and the snapping stays off.

**The approach.** Two months start 360px apart in every window (`RD-218` property 10). The position then belongs to the browser and to the one function that starts a scroll, and the calendar's size has no part in it, so nothing watches the size. The reasons and what was rejected are in `RD-218`. The browser's snapping stays: it isn't the cause.

| Finding | Answer | Row |
| --- | --- | --- |
| proof-10, the months run at a width with a fraction | **The fixed distance** | DP-62 |
| proof-11, a turn after a swipe ends years away | **The fixed distance.** A new size changes no scroll (property 17) | DP-37, DP-63 |
| proof-12, a wheel after _next_ leaves the calendar between two months | **A scroll that stands still off its month goes on to it,** and only a wheel that can scroll the months is the user's own scroll of them (property 10) | DP-64 |
| proof-13, `input-error` draws a press that fades | **The row confirms with Enter in the text field.** Then nothing is pressed or hovered, and there is no fade to wait for | The image `input-error` |
| proof-14, no reliable row for a new height during the scroll of a button | **The property that it asks a row for is gone.** A new height is right to change nothing. DP-37's new witness, a place that depends on the calendar's size, fails in every engine | DP-37 |

**The readings,** with a provisional form of it ([form](probes/repair-3/form.patch.txt), [probe](probes/repair-3/form.browser.test.ts.txt), [output](checks/repair-3-form.txt)):

- **No case is bad:** 184 in Chromium, 124 in Firefox and 124 in WebKit, and 18 dates of 1900, 2060 and 2099 in each. The same probe finds each fault of the proof in the code of `d667c5075`.
- **Both parts of the answer to proof-12 are needed.** Without the time of standing still, no try gets the snapping back, and nearly all stand between two months. With every wheel as the user's own, a wheel right after _next_ can take the calendar back to the old month.
- **At a real page zoom** of 50 to 500% in Chromium, the month is in its place, also at 341.5 and 307.2px ([output](checks/repair-3-zoom.txt)).
- **The picker's present rows** fail in three places, and each row is what changes ([output](checks/repair-3-rows.txt)): DP-37's turns during a scroll, in the three engines; its turn upright during a swipe, in Chromium; and in Firefox the spec row of the window of 560 by 280. There Firefox puts a far month 0.03px beside its place, by its own rounding, and the row has no tolerance.
- **The images at rest don't change.** The rows of a focus ring differed here, with the unchanged code too, and `input-error` once, which is proof-13 ([output](checks/repair-3-images.txt)).

**What the implementer owes,** on `material-x/date-pickers-1`:

1. **`RD-218` properties 10 and 17 as amended.** The code that places a month at a new size goes. An opening and a return to the calendar still place it.
2. **The distance of 360px** is needed in the sheet and in the script, as the 52px of a row of years is. No row of its own is needed for the two: with 361 in the sheet, 47 of the 52 rows of the calendar's file fail. A comment at each names the other.
3. **The rows** DP-37 as changed, and DP-62 to DP-64, with their witnesses. DP-61 stays, and its witnesses are run again, because the second mechanism that hid one of them is gone.
4. **The spec row of the smallest windows** accepts less than 0.1px at the window's edge.
5. **The image `input-error`** by Enter, and recorded again. The other 21 stay approved if they don't change.
6. **The images with a focus ring,** which are the four focused days and the years. Five runs of the unchanged code on this machine differed in 6 or 10 pixels at the ring's smoothed edge, in four of them. Nobody has read whether CI does the same, and the cause isn't known. Compare two CI runs of the same head. If they differ, the rows are made stable before the images are accepted.
7. **The picker's files in the three engines,** because the faults differ between them, and `docs-build` with `docs-smoke`.
8. **The report:** its section on the month in a calendar of a new size no longer describes the code. And the size.

A new feature proof follows. **It stops and returns** if a turn, a width or a scroll ends off its month with the fixed distance: then the approach is wrong, and no condition is added for the case.

### One end for every scroll

The answer to the [third feature proof](../reviews/date-pickers-1/feature-proof-3-claude.md), and the implementer's next task. All four findings are accepted.

**The stopping rule of the [section above](#the-months-at-fixed-places) applied, and this is what it leads to.** The rule was right to stop the unit, and it named the wrong part. The proof finds no fault of the fixed distance: no turn and no width ended off its month. What was wrong is the other half of the ninth amendment, which watched only the picker's own scrolls and trusted the browser with the user's. So the distance stays, and that half is replaced and gets no further condition.

**Can the approach close the class?** For the first promise, yes, and by its form and not by a list of cases: a drawn calendar whose months stand still off their place goes on to a month, whatever left them there. For the second one, which month it is, the promise is narrower: the month that a button, a key or the page named, and after the user's own scroll one near it. `RD-218`'s known limits name what a user can still see on the way.

| Finding | Answer | Row |
| --- | --- | --- |
| proof-15, a wheel downward leaves the calendar between two months | **Repaired by the one rule** (property 10) | DP-65 |
| proof-16, a date that is shown while the browser ends a scroll is lost | **Repaired by the same rule:** the month that was named last holds for a jump too, until the months stand still there | DP-66 |
| proof-17, a picker that the page hides stays between two months | **Repaired, and wider than the finding** (property 17). The probe finds more in the present code: in WebKit a calendar at rest comes back at the month before, and in every engine a date that the page writes meanwhile comes back at a wrong place. So this isn't a limit to record | DP-67 |
| proof-18, a pressed day has no ripple | **It gets the package's ripple** (property 19), and so do a year and the button for the years. The plan left it out by mistake | DP-68, and the image `day-pressed` |

**The readings,** with a provisional form of it ([form](probes/repair-4/form.patch.txt), [output](checks/repair-4-ends.txt)). Its probes are the review's three and [ends](probes/repair-4/ends.browser.test.ts.txt), [hidden](probes/repair-4/hidden.browser.test.ts.txt) and [rows](probes/repair-4/rows.browser.test.ts.txt):

- **proof-15 and proof-16:** none of the review's cases is bad. Of its wide probe's 220 cases, 79 are bad in the present code, and with the rule only the two of the hidden picker were, before property 17's sentence was tried.
- **The whole form,** in 106 cases in Chromium and 70 each in Firefox and WebKit: each try ends in its place at the month that the header names. Two of six fast swipes of one kind each ended a month further than the probe allowed. Firefox is 0.1px off once, by its rounding.
- **The cases of the ninth amendment** still pass in Chromium, 184 of 184, and so do four of the picker's six files in the three engines, with no row changed.
- **The tolerance matters.** The present code counts 0.01 of a month as being in place, which is 3.6px. With it, 5 of 80 tries stay 1px off.
- **With the snapping off until a jump has come to rest,** more than the two neighboring months were in view in 1 of 48 tries. With the snapping on, they were in 23 of 48.
- **Not read:** a real trackpad, a real phone and Safari. No ripple was tried in a day.

**What the implementer owes,** on `material-x/date-pickers-1`:

1. **Merge `main` first.** Besides `RD-172.md`, the lists that name each element conflict after #1164: `traits-baseline.json` and its row, the rows for axe, `hidden` and reduced motion, the two files of the visual contracts, and the site's `pages.ts` with its row. Both elements stay in each. #1164 also changed what dialogs share, so the picker's files run again after the merge.
2. **`RD-218` properties 10 and 17 as amended,** with the rows DP-65 to DP-67 and their witnesses. The code that follows only the picker's own scroll goes. The list of years doesn't snap and keeps its place, so property 10's rule isn't for it.
3. **Property 19,** with DP-68. Two traps: a press that selects a day writes the days' content again, which would remove an element inside the day; and the elements of the days show other dates after a turn, so a wave must not go on in another day. The template needs no ripple for each day. The ripple's shared hook knows one place of the press for each host today. If it changes for this, its own rows and those of its other users run too.
4. **The comments of the scroll code,** which say that a container that isn't drawn _"is scrolled again when it is drawn"_ and that the snapping is off only during a scroll that code started.
5. **The images:** `day-pressed` changes and is recorded and inspected again. The other 21 stay approved if they don't change.
6. **The report** and the size. The picker's files run in Chromium, and DP-67 in WebKit too, because its case at rest fails only there.

A new feature proof follows. It also repeats the witnesses of DP-37 and DP-61 to DP-64, which the third one left out. **It stops and returns** if the months of a drawn calendar, with no finger on them, stand still off their place for more than a second, or if a month that a button, a key or the page named is lost without a scroll of the user's. Then the one rule has failed. The next step is `RD-218`'s rejected snapping by the element alone, and no condition is added.

### A picker that WebKit moves at rest

_(Corrected on 2026-12-28 by the [section below](#what-moves-the-months-at-rest): the cause isn't WebKit's scroll alone, and the case isn't a limit that has to stay. What follows is what was known at `5b105b163`.)_

The answer to the implementer's stop ([report](implementation-report.md#one-end-for-every-scroll), [readings](checks/repair-5-hide.txt)), and the implementer's next task. **He was right to stop:** a month that the page named was lost without a scroll of the user's.

**The decision: it is a known limit, and the code stays as it is at `5b105b163`.** `RD-218`'s known limits say what a page does to meet it and what a user sees.

**Can the approach still close the class?** The class has two halves, and the answer differs:

- **A calendar that stays between two months: closed.** This case too ends at a month, in its place and named by the header.
- **A shown month that is lost: closed only until the months have come to rest,** and in the other ways to hide a picker that were read. At rest, WebKit moves the months without a sign, and the picker can't tell that from a user's scroll. No form of this approach closes it without a loss elsewhere, so `RD-218` no longer promises it.

**The readings** ([probe](probes/repair-5/limits.browser.test.ts.txt), [output](checks/repair-5-limits.txt)), which decide it:

- **What the user is left with, in WebKit:** July in place of August, and June after the second time. The headline still names 17 August, _next_ goes on from the shown month, and _OK_ gives 17 August. It is the same when the page hides its whole body. Chromium and Firefox keep the month.
- **Snapping by the element alone,** the tenth amendment's next step, is worse here: with the snapping off, WebKit shows January 1900. The implementer's inference holds.
- **The month at rest that holds longer** ends the case right in WebKit, and takes back a scroll at rest that is neither a wheel nor a finger, in the three engines.

**What the implementer owes,** on `material-x/date-pickers-1`:

1. **DP-69** with its witness. No row is owed for the limit.
2. **The page of the element** names the limit beside its others: a page that hides an open picker and shows it again in one task reads no layout between the two.
3. **What his report lists as owed:** the witnesses of DP-65 to DP-68, and of DP-37 and DP-61 to DP-64 over the new code, the size, the site's rows, `docs-build` and `docs-smoke`, the legacy scan and the images. DP-67's case at rest runs in WebKit too.
4. **The report's section,** which still says that the unit stopped.

A new feature proof follows. **The stopping rule is now this one, and it replaces the tenth amendment's.** The unit stops and returns if one of these happens with no finger on the months:

- a drawn calendar stands still off its month's place for more than a second;
- a month that a button, a key or the page named is lost before the months have come to rest at it, without a scroll of the user's;
- the months leave their place at rest without a scroll of the user's, in another way than the known limit's.

**Then the unit goes to the owner and not to another repair of the scroll:** the question is whether a swipe between months is worth its cost, because a calendar that changes its month in place, by its buttons and keys, has no scroll to lose.

### What moves the months at rest

The answer to the [fourth feature proof](../reviews/date-pickers-1/feature-proof-4-claude.md). All seven findings are accepted. The stopping rule sent the unit to the owner with [Q6](#q6--does-the-calendar-keep-the-swipe-between-months). _(Dated 2026-12-28, later: he answered (a), and [the next section](#the-repair-that-keeps-the-swipe) is the task.)_

**The premise of the eleventh amendment was wrong.** It said that WebKit moves the months at rest and that no form of the approach closes it. On a plain page, WebKit keeps a snapped month through a page zoom, a change of an ancestor's `display` and a hiding in one task ([output](checks/repair-7-place.txt)). The picker's sheet makes the difference: it sizes the months and their track by container units, `100cqi`. With percentages in their place, WebKit keeps the month in every one of those cases ([output](checks/repair-7-picker.txt), part 2). How the units lead WebKit to another month wasn't traced.

| Finding | Answer |
| --- | --- |
| proof-19, a page zoom in WebKit; proof-20, an ancestor's `display` in WebKit; and the known limit, a picker hidden and shown in one task | **One cause: the container units.** Three lines of the sheet end all three |
| proof-21, a change of `dir` | The engine's: a plain page has it too, in Firefox and WebKit. Without the container units, Chromium keeps the month. For the other two the code can compare the direction at a scroll. _(Corrected 2026-12-28: a second [reading](checks/repair-8-rows.txt), part 2, loses the month in Chromium too, so the comparison is for the three engines. Why the two readings differ wasn't traced.)_ |
| proof-22, a second finger | The code counts every finger on the screen. It has to count those on the months |
| proof-23, `content-visibility: hidden` during a scroll | The rule for the end of a scroll stops while the months have no size, and nothing starts it again. It can wait on |
| proof-24, a CSS `zoom` in WebKit | **The same container units. It is this unit's, whatever the owner answers,** because #1178 brings the code. Row DP-70 |
| proof-25, the records | Accepted. `RD-218`'s limit and this plan are corrected, and DP-67's witness too. **The element's page** loses its item on hiding an open picker, whichever option the owner chooses, in the commit that ends the case |

**The readings,** with a provisional form of all of it ([form](probes/repair-7/form.patch.txt)), which isn't in the source:

- **None of 74 kinds of case is bad** in the three engines, 4 tries each: the acts of the proof at rest and during _next_, with page zooms of 0.8 to 1.5 in WebKit ([probe](probes/repair-7/picker.mjs.txt), [output](checks/repair-7-picker.txt), part 3).
- **The review's own probes and the picker's rows** ([output](checks/repair-7-rows.txt)): the seven files pass in the three engines with no row changed. In the probe of 220 kinds of scroll in Chromium, one fast swipe of the user's ended three months further than the probe allows, in its place.
- **Not read:** Safari itself, a zoom by a pinch, a real phone, and the images.

**proof-24 beyond the picker.** The [reading](checks/repair-7-units.txt) that the review asks for is done, and both elements have the fault in WebKit under a CSS `zoom`: `mx-linear-progress-indicator` draws a wrong progress, and `mx-carousel` fades its labels at a wrong width. They are on `main`, so they are a finding of their own, [#1236](https://github.com/ausginer/material-x/issues/1236), and not this unit's. A page zoom of the user's doesn't cause it.

**The range dialog isn't in question.** Material scrolls its months downward, and a list that doesn't snap kept its place in each case, in the three engines ([output](checks/repair-7-place.txt)). Unit 3 sizes nothing by container units either.

**What each answer to Q6 makes of this unit.** The architect amends `RD-218` properties 10 and 17 and this plan after the answer, and gives the rows then:

- **(a)** The form above, written anew, with DP-70 and a row for each of proof-19 to proof-23. The `display` of an ancestor stands for the page zoom, which has the same cause and needs the engine's own protocol. The witnesses of the rows on the scroll run again. The 22 images stay approved if they don't change.
- **(b)** The scroll container of the months goes, with its rows (DP-37's scrolls, DP-62 to DP-67 and DP-69), and the calendar shows one month as the docked one does. The list of years keeps the container.
- **(c)** As (b), and then a swipe on `draggable`, as `repo:RD-210` has it, with a prototype for the owner's phone and rows of its own.

### The repair that keeps the swipe

_(Dated 2026-12-29: the implementer merged `main`, point 1, and stopped by this section's rule. [A later section](#a-month-that-jumps-at-rest) decides his case. Points 2 to 7 are still owed, and it says what changes in them.)_

The implementer's next task, on the owner's answer to [Q6](#q6--does-the-calendar-keep-the-swipe-between-months). It ends each case of the fourth proof, and none stays as a limit.

| Finding | What ends it | Row |
| --- | --- | --- |
| proof-19, a page zoom in WebKit | **The months are sized by percentages** (`RD-218` property 10) | DP-71 stands for it, because the cause is the same. A page zoom needs WebKit's own protocol, so the feature proof reads it with its probe |
| proof-20, an ancestor's `display` in WebKit, and the eleventh amendment's known limit | The same | DP-71 |
| proof-21, a change of `dir` | **A new direction places the month again** (property 17) | DP-72 |
| proof-22, a second finger | **Only the fingers on the months count** (property 10) | DP-73 |
| proof-23, `content-visibility: hidden` | **The watch over a scroll goes on** until the months have a size again (property 17) | DP-74 |
| proof-24, a CSS `zoom` in WebKit | The percentages | DP-70 |

**The readings,** with the provisional [form](probes/repair-7/form.patch.txt) of the last section:

- **The rows as a probe** ([probe](probes/repair-8/rows.browser.test.ts.txt), [output](checks/repair-8-rows.txt)): each case passes in the three engines. With one part of the form taken out again, its rows fail, in the engines that the witnesses name.
- **`dir` during the scroll of _next_, and behind the years,** ends right without the new part too, so DP-72 doesn't ask for it.
- **The images** ([output](checks/repair-8-images.txt)): the 22 rows draw the same with the form and without it, on this machine.
- **The fast swipe that went three months on isn't new** ([probe](probes/repair-8/fling.browser.test.ts.txt), [output](checks/repair-8-fling.txt)). The code of `d0b64e3ec` does it too: 5 of 480 swipes went two to four months on, all in one kind of try, and with the form 1 of 480 went two on. Each ends in its place, and the header names the month. It is the user's own scroll, so it is a known limit in `RD-218` and no case for the stopping rule. Nothing is written for it.
- **Not read:** Safari itself, a zoom by a pinch, a real phone and a real trackpad.

**What the implementer owes,** on `material-x/date-pickers-1`:

1. **Merge `main` first.** #1157, the FAB menu, conflicts in four files:
   - **`visual-contracts.node.ts` and its row:** both elements stay.
   - **The site's `roadmap.node.test.ts`:** take `main`'s text whole. #1157 merged first and built the row RM5, so this branch's form of it goes.
   - **`site-roadmap-plan.md`:** take `main`'s sentence, _"**Implemented** by #1157."_ The report's paragraph on RM5 says so too.
   - **One number is wrong without a conflict.** In the site's row CC1, both sides raised the count of components with a page from 31 to 32. With both it is 33.
   - `traits-baseline.json` needs the new traits of each side for the other's elements. #1223 changed how a dialog's layer opens and moves the focus, so the picker's files run again.
2. **`RD-218` properties 10 and 17 as amended.** The form shows that it can be done in a few lines, and isn't the code to copy: it was written for the readings. No other rule is added to the scroll.
3. **The rows DP-70 to DP-74** with their witnesses, those of DP-70 and DP-71 in WebKit. The other rows on the scroll don't change, and their witnesses run again over the new code: DP-37, DP-61 to DP-67 and DP-69.
4. **The element's page** loses its item on an open picker that the page hides and shows again in one task. Nothing takes its place.
5. **The suites.** The picker's seven behavior and spec files in Chromium, the shared suites that list it, the site's rows of the components and the roadmap, the typecheck of material-x and the site, `docs-build` with `docs-smoke`, and the legacy scan.
6. **The images.** None of the 22 of #1179 is expected to change, and none may change without an inspection. They are recorded again on the new head. A file that is the same stays approved. A file that differs is named in the report with what differs, and the review inspects it. The two in forced colors differed once in the smoothing of their icons, with no known cause.
7. **The report,** with the size, and `RD-218`'s status: the thirteenth amendment's sentence gets _"**Implemented in part** by #1178, for `mx-modal-date-picker`."_

**A new feature proof follows,** with the picker's files in the three engines. It repeats the fourth proof's probes, the page zoom in WebKit included, the witnesses of DP-70 to DP-74, and those of the rows on the scroll.

**The stopping rule, which replaces the eleventh amendment's.** The unit stops and returns if the calendar loses its month without the user in one more way. That is so if one of these happens with no finger on the months, and in a way that no row of this plan has:

- the months leave their place at rest, or show another month, without a scroll of the user's;
- a month that a button, a key or the page named is lost before the months have come to rest at it, without a scroll of the user's;
- a drawn calendar stands still off its month's place for more than a second.

**Then the browser's scroll isn't repaired again,** also when the cause is known and the repair is small. No row and no condition is added, and nothing of the virtualizer starts. The unit goes to the owner, with the virtualizer as his proposed way.

**What doesn't stop the unit:** a row of this plan that fails, because it names a case that is known, and its code is then repaired; a known limit of `RD-218`, such as the fast swipe; and a finding on another part of the picker.

_(Dated 2026-12-29: the owner made one exception to this rule, for the case of [the next section](#a-month-that-jumps-at-rest). The rule itself didn't change.)_ _(Dated 2026-12-30: the owner's answer to Q7 replaces the rule by [what holds now](#what-holds-in-place-of-the-stopping-rule).)_

### A month that jumps at rest

The answer to the implementer's [stop](implementation-report.md#a-direction-that-changes-and-changes-back), and his next task. **He was right to stop.** The page changes `dir`, reads the layout and changes `dir` back, all in one task, and the calendar at rest goes from August to July.

**The owner's answer of 2026-12-28,** given with Mx Architect Explainer and relayed by the coordinator: the unit goes on with the browser's scroll, and nothing of the virtualizer starts. Before the case becomes a known limit, the architect tries one snap target at rest in the real picker, and if that fails, a fallback: the shown month is placed again after a jump that no wheel and no finger explains. **This attempt is an exception to the [stopping rule](#the-repair-that-keeps-the-swipe),** which would have ended the repair here. It holds for this case alone.

**The decision: the fallback** (`RD-218` property 10). The readings were made in the picker, in Playwright's three engines, with provisional forms that aren't in the source:

|  | Three targets, as now | One target at rest | The fallback |
| --- | --- | --- | --- |
| `dir` there and back in one task, at rest, also around a hiding | The month is lost | It stays | It stays |
| The page's other acts at rest that were read | It stays | It stays | It stays |
| One wheel at rest, by 240px or more | The month changes | **It doesn't, in 53 of 54 tries** | It changes |
| A finger by 0.6 of a month, in Chromium | It changes | It changes | It changes |
| A smooth `scrollBy()` at rest | It changes | It doesn't | It changes |
| An instant one, by a month | It changes | It doesn't | It doesn't |

- **One target fails in the picker,** and the plain page didn't show it, because several wheels came one after another there and the later ones moved the months. A mouse wheel that is turned by one step would do nothing. The likely reason: the browser chooses where a wheel ends before the page hears of the wheel. It wasn't traced.
- **The fallback was read against more** ([forms](checks/repair-10-forms.txt), part 2): after a pressed day, after a wheel, behind the years, at the first month, and with a busy page. The month stayed in each, and no frame showed another one.
- **Chromium has the case too.** The implementer's probe and the owner's plain page don't find it there, and these probes do, in most kinds of try. After a wheel or a press on _next_ has come to rest, Chromium keeps the month. Why the probes differ wasn't traced.
- **The picker's rows** pass in the three engines with no row changed, and so do the fourth proof's `place-4` and `more-4` ([rows](checks/repair-10-rows.txt)). Three tries of `repair-8`'s probe failed in WebKit by the probe's own mistake, which point 3 below names.
- **On a page that was busy for 150 or 400ms,** no wheel was lost in 288 tries. One was in an earlier run, under a mutation that doesn't concern the wheel. If a user meets it, he turns the wheel again.
- **`dir` there and back in the same task as a press on _next_** ends right, at September. The calendar runs through the months from January 1900 on the way, for up to 1.7 seconds. The form without the fallback does the same. It isn't repaired, because the page and the user would have to act in one task.
- **Not read:** Safari itself, a real phone, a screen reader, the images, and a page zoom with this form.

**DP-69 stays as it is.** Its scroll is smooth, and the fallback leaves it. So a scroll that comes without a wheel or a finger still changes the month, which one target would have ended.

**An assistive technology that scrolls so** changes the month if its scroll moves in steps, and doesn't if it jumps by more than half a month. That is a known limit of `RD-218`. It isn't a loss of a way to another month: the two buttons are named by their months, and PageUp and PageDown work from a day. Nobody has read how a screen reader scrolls here.

**What the implementer owes,** on `material-x/date-pickers-1`. The [repair's list](#the-repair-that-keeps-the-swipe) holds, with these changes:

1. **`main`:** merge it again only if it has moved in a file of this unit.
2. **`RD-218` properties 10 and 17 as amended by the thirteenth and the fourteenth.** Your [form](probes/repair-9/form.patch.txt) is a right start, and [this one](probes/repair-10/form.patch.txt) adds the fallback to it in about 15 lines. Neither is the code to copy.
   - **The comparison of the two directions stays,** beside the fallback. Without it, `dir` that changes during a wheel ends in March 1975 in Chromium and in July in WebKit.
   - **Your difference at the first month is accepted.** If the code keeps it, DP-72 gets a try for it: `min` makes August the first month, `dir` changes at rest, and a wheel across by 0.8 of a month then shows September.
   - **The list of years** doesn't snap, and the fallback isn't for it.
3. **The rows DP-70 to DP-76** with their witnesses. For DP-72's _"scrolls to it and doesn't jump"_, look for a position between the two months. Don't count frames: WebKit often ends a smooth scroll within four, also with nothing changed.
4. **The witnesses of the other rows on the scroll,** run again over the new code: DP-37, DP-61 to DP-67 and DP-69.
5. **Points 4 to 7 of that list,** as they are: the element's page, the suites, the images, and the report with the size. `RD-218`'s thirteenth and fourteenth amendments both get their status sentence.

**A new feature proof follows,** as that section says. It also reads the page zoom in WebKit and the review's wide probe of scrolls with the fallback, which I didn't.

**The stopping rule holds again from here, with its text as it was.** DP-75 and DP-76 are rows of this plan now, so a failure of theirs is repaired. A month that is lost in one more way stops the unit, and it goes to the owner.

#### A far month after a wheel

The answer to the implementer's question of 2026-12-29. The user turns the wheel across, and 40ms later the page changes `dir`, reads the scroll position and changes `dir` back, in one task. In Chromium, the calendar then sometimes ends in March 1900. He read it in 6 of 24 tries with the committed source, in 3 with the [form](probes/repair-10/form.patch.txt) and in 9 with his code.

**The decision: it is the known limit, and nothing is written for it.** The limit named this act of the page, and its text said _"another near month"_, which was wrong for Chromium. The readings of the fourteenth amendment had five tries in each direction and missed it. `RD-218` says it as it is now.

**The readings** at `ded2daaee` in Chromium ([probe](probes/repair-11/direction-during-a-wheel.browser.test.ts.txt), [output](checks/repair-11-direction-during-a-wheel.txt)), with the page's act 40ms after a wheel of 0.8 of a month:

| The page's act | Tries | Another month than September |
| --- | --- | --- |
| `dir` there and back in one task, with a read between | 32 | **16, each December 2100** |
| The same without the read | 16 | none |
| `dir` back in the next task, one frame later, or 100ms later | 48 | none |
| `dir` once | 16 | none |

- **What the positions show,** in each try that the output lists: after the first change and the read, the months stand at the calendar's first month, and the change back leaves them there. The next scroll event finds them at the last month. From there some tries come back to September and the others stay. Why the implementer's tries ended in 1900 and these in 2100 wasn't traced.
- **It isn't a case of the [stopping rule](#the-repair-that-keeps-the-swipe),** whose first two points are about a loss _"without a scroll of the user's"_. Here the user's wheel is under way. The calendar also stands in a month's place, so the third point doesn't apply.
- **Why it isn't repaired:** the page has to do an act that no known page does, and within the fraction of a second in which the user's scroll runs. What a page may really do, a direction that changes once, holds. A repair would be one more condition on the user's own scroll: a distance above which a scroll event is no longer his. The [repair's list](#the-repair-that-keeps-the-swipe) adds no other rule to this scroll, and the owner's exception was for a loss at rest alone. Such a condition wasn't tried.

**What the implementer does:** he changes no code and adds no row for it. His report names the case with his three numbers, and links this section. The task above goes on as it is.

### The implementer's notes on the repair

The answer to the three notes in the implementer's [report](implementation-report.md#the-repair-that-keeps-the-swipe) at `d106c8dde`, and his next task. I read his readings and the code of the rows and the ripple, and the logs of #1178's `verify` runs. I ran nothing in a browser.

**1. DP-71 fails only under two changes. Accepted, and the row's witness is now the pair.** In WebKit ([readings](checks/repair-12-mutations.txt), N1, N2 and N8), `100cqi` alone fails DP-70 and not DP-71, a jump at rest left where it is fails DP-72 and DP-75 and not DP-71, and both together fail DP-71 in 10 of 10.

- **Each part keeps DP-71's month by itself.** The percentages keep the place. The rule for a jump at rest also puts back a month that the container units lose, because that loss is a jump at rest.
- **Both parts stay,** because each has its own row that fails without it: DP-70 for the percentages, and DP-72 and DP-75 for the rule. DP-71 keeps its cases, and the feature proof's page zoom in WebKit reads the percentages too.
- **DP-67's witness had the same mistake.** A return that places no month no longer fails at rest in WebKit, because the percentages keep the month there. It still fails with _next_, in every engine, and its text says so now.

**2. The directions are compared only during a scroll. Accepted.** `RD-218` property 17 asks two things when the direction changes: no month moves at rest, and a scroll that is under way ends at once. The code gives the first to property 10's rule for a jump and the second to the comparison. That is simpler than the trial, which compared the directions at rest too.

- **No case at rest is lost.** Away from the first month, a new direction moves the months by more than half a month: from the month at index _k_, the position goes from _k_ widths to −_k_ widths, or the browser clamps it to the start. So a scroll event finds a jump. At the first month, the position is 0 in both directions and nothing moves, and the next scroll starts with the present direction, which DP-72's try of the first month holds.
- **The rows hold it,** each with its witness (N2, N3, N7 and N9 of the readings).
- **The earlier decision holds.** [The section on a jump at rest](#a-month-that-jumps-at-rest) said _"The comparison of the two directions stays, beside the fallback,"_ and it stays, for the scroll under way, which is why it was kept.
- **One case of property 17 had no row:** a direction that changes once during the user's wheel. It is the comparison's whole case now, and without the comparison that section read March 1975 in Chromium. DP-72 gets the try. The direction that changes and changes back during a wheel stays the known limit.

**3. DP-63, DP-64 and DP-68 fail now and then in Chromium on a busy machine. They are owed before the merge, and no issue is opened.** They are this unit's rows and not `main`'s. In the merge queue, a failure of theirs would stop pull requests that have nothing to do with the picker. In the `chromium` job of #1178's last four finished `verify` runs, from `d0b64e3ec` to `e362ac793`, only the visual rows failed, and their images aren't recorded yet. #1272 and #1277 are the scroll field's, and share no code with the picker.

- **DP-68's swipe is timed by the row, not by the picker.** The ripple waits 150ms after a touch's `pointerdown` (`TOUCH_DELAY_MS`) before it starts a wave, and a `pointercancel` in that time draws none. The row sends the touch's start and each move as a command of its own. On a busy machine the browser can then take the swipe for a scroll later than 150ms after the `pointerdown`. A real finger that rests on a day so long starts the wave too, as in each control of the package. `RD-218` property 19 said that a swipe draws none, without that condition, and its sixteenth amendment adds it. This cause comes from the code and the row: nobody has read the times in a failing try.
- **DP-63's finger leaves while it moves, so the browser goes on with a fling.** The row moves it 216px in eight frames and lifts it at once. The fling's length depends on when the moves arrive, which a busy machine changes. A fling that passes a month is `RD-218`'s known limit of a fast swipe. Both failures that the report names fit it: October passed, and the calendar ended in November at `167716a6f`. The row's case is a turn during the browser's own scroll after the finger, and the snap alone gives that scroll. So the finger stands still before it leaves.
- **DP-64's cause isn't known.** With this code its row failed in 0 of 60 runs alone and once in each of two runs with other files, and with the source of `167716a6f` in 10 of 60. The report doesn't say at which month it ended.

**What the implementer owes,** on `material-x/date-pickers-1`, before the visual baselines and the new feature proof:

1. **DP-68 as amended, after a reading of its cause.** In failing tries of the row as it is now, read in the page the time from the touch's `pointerdown` to its `pointercancel`. If a failing try took less than 150ms, the cause is another one: change no row, and report it to me with the reading. Otherwise, write the row as amended. Its witness is the same.
2. **DP-63 as amended.** The witnesses M8 and M9 run again over the finger's tries, and still fail them. _(Dated 2026-12-30: M9 can't fail a finger that stands still. M8 is their witness, as [the next section](#the-rows-on-a-busy-machine) says.)_
3. **A reading of DP-64's cause.** Run the scroll file with the picker's other files on the busy machine until the row _"should leave the button's scroll for a wheel that turns the months back"_ fails three times, or for ten runs. For each failing try, record the month at the end, the months that passed, and how far the button's scroll had come when the first event of the wheel reached the page.
   - **If the picker ended as property 10 says, and the row's expectation is what failed,** for example because the wheel came after the button's scroll had come to rest: the row repeats such a try, as DP-37 repeats one, and the report says so. This needs no answer from me.
   - **If the picker took the user's wheel back, ended off its place or passed another month:** report it to me with the reading, and change no code.
   - **If the row doesn't fail in ten runs:** the report says so, and the row stays.
4. **DP-72's try of a direction during a wheel,** with the witness that compares no directions during a scroll, in Chromium.
5. **The runs.** Each amended row passes 20 of 20 runs alone in Chromium on a machine whose load is at least three times its number of cores. Then the picker's behavior and spec files run once in Chromium. Start a run only while `.scripts/coordinator.sh status memory` shows `anon` under about 11 GB.
6. **The report,** with the readings of points 1 and 3, and the push.

**The stopping rule holds, with its text as it was.** None of these cases is one: each comes with the user's finger or wheel, or concerns a wave.

### The rows on a busy machine

The answer to the implementer's [readings](implementation-report.md#the-rows-on-a-busy-machine) at `f08bcdcf4`. I read his [readings](checks/repair-13-rows.txt), the probes of DP-15 and DP-64 in [repair-13](probes/repair-13/), and `useScrollPool.ts`. I ran two probes of my own in Chromium ([busy](probes/repair-14/snap-busy.browser.test.ts.txt), [snapping](probes/repair-14/snap-on.browser.test.ts.txt), [output](checks/repair-14-snap.txt)).

**1. DP-64: not a case of the stopping rule. It is a known limit, and the row repeats such a try.**

- **The case is DP-64's own,** a row of this plan, with the user's wheel in it. At the end, the months stand at the month that the button named, in its place, and the header names it. None of the rule's three points applies.
- **The cause is the one rule of property 10, which the readings show.** The browser's smooth scroll to September stalls 3 and 57px short, with no `scrollend`, and the page hears no scroll event for 200ms. The picker then sends the months on by a smooth scroll of its own. In run 6 it does so at 563.5ms, the wheel's own time is 569.5ms, and the page hears of the wheel at 595.7ms, with the wheel already applied. The wheel's event drops the named month, but the browser goes on with the scroll that the picker started.
- **Why nothing is repaired:** the page can't take account of a wheel that it hasn't heard of. Two ways would cover more:
  - The wheel's event could end the picker's own scroll by an instant scroll to where the months are. A browser that animates a wheel's step, as Chromium and Firefox do on a desktop, would then cut the user's step short too, in DP-64's usual case, which passes now.
  - A longer time of standing still moves the race, which a busier machine reaches again, and it delays the end of every scroll that something stopped.

  Each is one more rule on the browser's scroll, which the [repair's list](#the-repair-that-keeps-the-swipe) excludes. Neither was tried. The end is a right state, so the property is narrower: `RD-218`'s seventeenth amendment makes it a known limit.

- **The row** repeats a try in which the page heard of the wheel 200ms or more after the last scroll event before it, up to nine times, and the report says how many tries were repeated. Its witness doesn't change. _(Dated 2027-01-01: the row repeats no try any more, by [a later ruling](#a-calendar-that-stays-between-two-months).)_

**2. DP-15: I can't tell without its cause, so it goes to the owner as [Q7](#q7--does-a-turn-of-the-wheel-that-the-browser-undoes-stop-the-unit).** Nothing is written for it before his answer.

- **The browser moved the months back.** The probe wraps the scroller's `scrollTo()`, which is the picker's only way to move the months: it focuses a day with `preventScroll` and never sets `scrollLeft`. In run 8, the scroll event at 236.9ms found September, and the `scrollend` at 281.2ms found August, with no call in between.
- **My probes don't find it.** In 144 tries, with the picker and on a plain page that snaps, the page was busy for up to 300ms in the wheel's event, in the first scroll event or while the wheel arrived. On the plain page, the elements were moved as the pool moves them, or snapping was turned on at the end of the busy time, as `settle()` does. No try went back. The implementer's failures came in runs of the eight files at a load of 26 to 51 on 12 cores. Mine ran at a load of about 25 to 37.
- **Why it isn't decided here.** By its effect it is the case that the rule names: the months went back without the user. But it came right after the user's own wheel, and the rule's first two points speak of a loss _"without a scroll of the user's"_. [The ruling on a far month](#a-far-month-after-a-wheel) used those words for a loss during the user's wheel, which needed a page act that no page does. This one needs only a busy machine and one turn of the wheel.

**3. M8 is the witness of DP-63's finger tries. Accepted.** A finger that stands still before it leaves leaves the snap alone after it, so a month that is placed at once at each new size is August or September, which the row allows. M9 keeps its witness in DP-37's swipe, which fails it in 4 of 4 rows. DP-63's wheel failed it once in two runs, so it isn't named as M9's witness.

**What waits for Q7:** everything of the implementer's. _(Dated 2026-12-30: the owner answered (b). [The next section](#a-wheel-that-the-browser-undoes) has the final list, which replaces the one of (b) below.)_

- **(a), the unit stops:** nothing more on this branch, until the owner names the way.
- **(b), a known limit:** `RD-218` gets the limit, and then the implementer:
  1. DP-64 as amended in point 1 above.
  2. DP-15 repeats a try in which the months went back by one month with no call of the picker's own `scrollTo()`, up to nine times, and the report says how many tries were repeated.
  3. The runs: each amended row passes 20 of 20 runs alone in Chromium on a machine whose load is at least three times its number of cores, and the picker's eight behavior and spec files then run once in Chromium. Start a run only while `.scripts/coordinator.sh status memory` shows `anon` under about 11 GB.
  4. The report, and the push. Then the visual baselines and the new feature proof follow, as [the last list](#the-implementers-notes-on-the-repair) says.
- **(c), the cause first:** a probe in the runs of the picker's eight files on the busy machine, which records when the class `free` changes and every scroll event around the wheel. Q7 is then asked again with the cause.

### A wheel that the browser undoes

The owner's answer to [Q7](#q7--does-a-turn-of-the-wheel-that-the-browser-undoes-stop-the-unit), of 2026-12-30: **(b), a known limit.** In his words, what stops is only the attempts to repair the scroll. The component goes on with the limit for now, and what can be done about it is looked at later.

- **`RD-218`'s eighteenth amendment has the limit.** It also says that his answer replaces the limit that he set with his answer to Q6.
- **#1293 registers what is looked at later:** this limit and the seventeenth amendment's, the two ways in which a busy machine undoes a turn of the wheel. Each ends at a month, in its place, with its name, so the finding is one subject. Its size isn't known, because the cause of this one isn't.

#### What holds in place of the stopping rule

The rule of [_The repair that keeps the swipe_](#the-repair-that-keeps-the-swipe) stopped the unit at one more way of losing the month, and sent it to the owner. From his answer, the attempts to repair the scroll stop, and the unit doesn't:

- **No code of the picker changes for a way in which the calendar loses its month or a scroll of the user's,** whatever its cause and however small its repair. Nothing is added to the months' scroll, neither a rule, a condition, a time nor a listener, and nothing of the virtualizer starts.
- **Such a case doesn't stop the unit.** The implementer or the feature proof that finds it reports it with its reading. The architect adds it to `RD-218`'s known limits and amends #1293, and the unit goes on.
- **A case whose end is wrong goes to the owner as a question,** and the rest of the unit goes on meanwhile. Its end is wrong if the selected date or what _OK_ gives changes, or if the months stand still off a month's place for more than a second. Each limit that he accepted ends at a month, in its place, with its name, and this is my reading of an answer that spoke of such a case. _(Dated 2027-01-01: proof-26 was such a case, and the owner accepted it. It is the one limit that doesn't end at a month. Another way to such an end still goes to him.)_
- **A row of this plan that fails in the case that it names is answered as before.** The code is repaired when a change of the unit broke what the row asks, and the row when its own expectation is what failed. A failure that comes only on a busy machine, with the code as it is, is a case of the first point. A finding on another part of the picker is answered as before.

#### What the implementer owes

On `material-x/date-pickers-1`, from `426e495f4`. **The list is final,** and replaces the list of (b) in [_The rows on a busy machine_](#the-rows-on-a-busy-machine). No code of the picker changes in it.

1. **Merge `main` first.** At `cef71505a` it has five commits that the branch hasn't, and `git merge-tree` finds no conflict with `426e495f4`. What they bring to the picker:
   - **#1259 changes the shared `useDialogLayer`,** which `mx-modal-date-picker` uses. The layer now waits for the CSS transitions of the component's closing alone, and neither waits for another animation in it nor finishes one (`repo:RD-159` property 6, its bullet of 2026-12-29). The picker's ripples are animations of the Web Animations API, so a closing no longer waits for a ripple, as for the one of _OK_. **The dialog's rows of its closing and its layer run again in Chromium:** DP-20 and DP-48 to DP-50. `RD-159` names #944's rows on the hook as the bullet's witnesses for each component that uses it, so the picker owes no row for it.
   - **#1218 changes `useChildren`,** which no source of the picker and none of the elements that it imports uses. #1236, #1263 and #1248 change no file that the picker's sources import. The site's rows run again after the merge, in point 4.
2. **DP-64 as amended** in point 1 of [_The rows on a busy machine_](#the-rows-on-a-busy-machine): the row repeats a try in which the page heard of the wheel 200ms or more after the last scroll event before it, up to nine times. _(Dated 2027-01-01: the row repeats no try any more, by [a later ruling](#a-calendar-that-stays-between-two-months).)_
3. **DP-15 repeats a try** in which the months went back by one month with no call of the picker's own `scrollTo()`, up to nine times. Its witness doesn't change.
4. **The runs, after the merge.** Each amended row passes 20 of 20 runs alone in Chromium on a machine whose load is at least three times its number of cores. Then, once in Chromium: the picker's eight behavior and spec files, and the shared suites that list it. Then the typecheck of material-x and the site, the site's rows of the components and the roadmap, `docs-build` with `docs-smoke`, and the legacy scan. Start a browser run only while `.scripts/coordinator.sh status memory` shows `anon` under about 11 GB.
5. **The report, and the push.** The report names the merge, the readings of points 2 and 3 with how many tries each row repeated, and the runs. `RD-218`'s eighteenth amendment implements nothing, so it gets no status sentence. #1178's description says `Refs #1293` beside what it says of #936, because the readings of #1293 merge with this unit and its repair doesn't.

**Then the visual baselines and the new feature proof follow,** as [the list of the implementer's notes](#the-implementers-notes-on-the-repair) says. The proof reads `RD-218`'s known limits as limits, and treats a new way of losing the month as [what holds now](#what-holds-in-place-of-the-stopping-rule) says.

### A calendar that stays between two months

The answer to proof-26 to proof-28 of the [fifth feature proof](../reviews/date-pickers-1/feature-proof-5-claude.md), at `1a3b07136`. I read the proof's [readings](../reviews/date-pickers-1/checks/runs-5.txt), the implementer's [readings](checks/repair-16-wheel-back.txt) and his rows, and `useScrollPool.ts`. I ran nothing.

| Finding | Ruling |
| --- | --- |
| proof-26, a wheel downward leaves the calendar between two months | **A known limit,** by the owner's answer (a) of 2026-12-31. No repair now |
| proof-27, a row of DP-64 that fails in WebKit | **Repaired in the row.** The picker's own part of it is a second known limit |
| proof-28, #1178's description | **Accepted.** The implementer corrects it with the merge of `main` |

**1. The second known limit is one of its own.** The seventeenth amendment's limit is a wheel that the page hears of only after the picker has sent the months on. In the implementer's five tries, the picker had sent nothing on before the page heard of the wheel, and it took the wheel back afterwards. So the older limit doesn't cover them. They end at a month, in its place and with its name, so no question goes to the owner ([the rule](#what-holds-in-place-of-the-stopping-rule)).

**2. DP-64's rows hold the picker's time of standing still. Accepted,** in place of the repeated try.

- **What the rows are for** is that a wheel takes over the scroll of the button. That doesn't depend on the 200ms, and the three witnesses still fail the rows.
- **A repeated try can't do it.** At a load of 56 to 91, 3 of 10 rows in WebKit had ten late tries in a row.
- **What no row shows now** is what the picker does with a wheel that comes late. That is #1293, whose witnesses let the picker's time run.

**3. DP-65 owes the same care.** Two of its tries failed in Chromium in one of the proof's two whole runs, at a load of 74. They are the act of proof-26. The proof didn't trace them, so the cause is probable and not shown. In the merge queue, such a failure would stop pull requests that have nothing to do with the picker.

- **Required:** in the tries of a wheel across and one downward, the known limit doesn't fail the row, and every other end off a month still does.
- **The way that I recommend** is DP-64's: the picker's time of standing still doesn't run until the page has heard of the wheel downward. Chromium stops a scroll before it tells the page of the wheel, so the picker's own scroll then always starts after the stop. A repeated try could run out, as DP-64's did. The implementer may choose another way that meets the property.

**4. DP-15 keeps its repeated try.** In its limit the browser moves the months back, and no time of the picker's is in it. **One thing isn't read:** the picker can also take back a wheel that turns at rest, as WebKit's traces show. That try has a `scrollTo()` of the picker's own, so the row doesn't repeat it, and it would fail.

**Where a repair of proof-26 could start, for #1293:** the picker takes months that didn't move since it sent them on for months at the nearest place that the browser can reach. A scroll that was stopped before its first step looks the same. Nobody has looked for a sign that tells the two apart.

**What the implementer owes,** on `material-x/date-pickers-1`. No code of the picker changes, but for what the merge needs:

1. **Merge `main`.** At `3761ac9fd`, `git merge-tree` finds conflicts in two files, `packages/material-x/package.json` and `tests/traits-baseline.browser.test.ts`. Of what `main` changes, the picker uses the text field (its `type`, and `sync` in `TextFieldCore.ts`), the press of a button by Space (`press.ts`) and the ripple.
2. **DP-65** as point 3 says. Its witness, a watch over the scrolls that code started alone, still fails it.
3. **A reading of DP-15 in WebKit,** in 20 runs alone. If the picker takes a wheel back there, the row gets DP-64's way beside its repeated try. Otherwise it stays.
4. **The runs.** DP-65 passes 20 of 20 runs in Chromium, in two files side by side as the proof ran its probe. The load for this point and for point 3 is at least three times the number of cores. Then, once in Chromium after the merge: the picker's eight behavior and spec files and the shared suites that list it. Then the typecheck of material-x and of the site, the site's rows of the components and the roadmap, `docs-build` with `docs-smoke`, and the legacy scan.
5. **#1178's description:** the `main` that is merged, the state of the images, and #1293's four known limits in place of two. The sentence that each scroll ends at a month names the exception.
6. **The report,** with its status line, and the push.

**What the recheck reads before the closure.** It reads the head that has all of this, and not `1a3b07136`, because the merge changes what the picker runs on:

1. **The rows that changed since `86def4f64`:** DP-64's three, DP-65's and, if it changed, DP-15's, each with its witnesses, in the three engines. DP-64's were never run in Firefox as they are now. Each runs in ten runs more on a busy machine, in the three engines.
2. **That the picker's own code is the one of `86def4f64`,** but for what the merge needed. The fifth proof's readings of the scroll then stand, and none of its probes and no other mutation runs again.
3. **The merge:** how the two conflicts were resolved, and the picker's eight files with the shared suites once in the three engines. The fifth proof ran them before `main` changed the text field and the button.
4. **The images:** #1179 is recorded from `86def4f64`. If the recording of the new head changes an image, the inspection covers that image.
5. **The records:** `RD-218`'s nineteenth amendment, `RD-125` property 2, #1293, and #1178's description against proof-28.
6. **`verify` on that head,** with its jobs `firefox` and `webkit`, which didn't run for the fifth proof.

**The four limits of #1293 aren't findings of the recheck.** A new way in which a scroll ends off a month still goes to the owner.

### The virtualizer, if the scroll fails again

The [brief](../virtualizer-1/virtualizer-brief.md) of the virtualizer (#1208), read against this case on the owner's word. No code of it exists.

**What the calendar would need of it:**

- **The month is known by its key, and the position follows from it** (the brief's properties 2 and 3). After a page zoom, a change of the boxes around the picker, a new direction or a hiding, the virtualizer puts the same month in its place again. The brief has right-to-left, page zoom and a list that isn't drawn (10 and 11). It doesn't name a direction that changes while the list is open, or `content-visibility`.
- **Every scroll comes to rest at a month,** also a swipe, and whatever stopped it. **The brief doesn't have this.** Its property 7 ends a scroll that code started. A list that snaps to its rows isn't in it.
- **A few elements of the template that it reuses, and one of them in the accessibility tree.** Its property 1 allows the first, and the second stays the picker's.

**It wouldn't remove the cause by itself.** Its list still scrolls in the browser (property 8), so a browser can still move the months. And it draws nothing: a picker's sheet with the same `100cqi` would probably lead WebKit to the wrong month there too. A page isn't told whether a scroll at rest was the user's, and the virtualizer isn't either. **What it would give** is one place that holds the month and is built, tested and debugged for that, in place of a rule inside one component. To remove the cause, the months would have to move without a scroll of the browser's, and then the wheel and the trackpad are the project's own code too.

**What follows for the owner:**

- **The brief says that the pickers _"aren't a reason for the package, nor its model"_,** and that leaving them as they are is an acceptable result. If this unit takes that way, both sentences change, and lists that snap become a part of the design.
- **The pickers would wait for it.** The brief puts probes, a design and a prototype before the first version. Unit 1 would wait for that, and so would unit 2, whose field opens this dialog. Unit 3 has months that scroll downward and don't snap, and nothing was found against them.

Neither is a question now. The brief isn't changed for a case that may not come.

### The prototype's code on `main`

**Sources that no longer build,** read on 2026-12-26 after the merge. They are named here and not repaired. `just build-lib` of `packages/material-x` stops at them, and `just typecheck` has the errors of the first two rows and no others:

| Source | What `main` no longer has |
| --- | --- |
| `date-picker.ts`, `modal-date-picker.ts`, `modal-date-range-picker.ts`, `hooks/useMonthGrid.ts` | `@ydinjs/core/parts.js` with `withParts` and `definePart` |
| `date-picker.ts` | `core/animations/notched-outline/notched-outline.ts`, which is a template now |
| `date-picker.tpl.html`, `modal-date-picker.tpl.html`, `modal-date-range-picker.tpl.html` | The placeholders `<!--#month-->` and `<!--#notched-outline-->` |

`oxlint` reports 22 more errors in `src/date-picker/`, by the rules that check `RD-204` to `RD-207`. The changes in `packages/core` and the lines in the package's lists build. In a worktree that built core before the merge, an old `packages/core/parts.js` hides the first errors until core is built again.

**What else the prototype's code doesn't meet,** besides the rows:

- **`RD-203` to `RD-209`** ([above](#what-the-owners-review-changes-here)), and the [link](#the-field-gives-its-dialog-a-selection-in-progress) to the dialog.
- **The dialog's events.** P2 passes on each `cancel` and `close` that reaches the `<dialog>`, also one that bubbles from an element inside it. `useDialogEvents` passes on the dialog's own.
- **Enter.** P2 acts on the `keydown` of each Enter, also an input method's, and leaves its default.
- **Its closing, its low layout** and the missing state `open`, as [the traps](#traps-in-the-shared-parts) say.
- **Left out of both prototypes:** visual rows, forced colors, the documentation, the date after a page is restored (DP-6), an edit before the upgrade (DP-42), and `RD-217` properties 9 and 10. The description, the site's page and `requestClose()` came after them.
- **The range draws at most six months,** so a full-screen window higher than about 1650px has empty room at its end. The unit gives it months for a window of 2200px, or reports what they cost.

Each unit adds its MDX page, which states the floor and the `tsconfig` library, shows the conversion from a `Date` with its time zone, and lists the texts that the page gives. Each page also has `RD-217` property 9's two React forms and its note on server rendering, and says that the texts of the actions are short, because longer ones stand one above the other. The field's page also:

- lists the texts that show in small windows only;
- says that a change of the picker's own `lang` shows at once, and that after a change of an ancestor's the field keeps the old format until its calendar opens;
- says what empties a text that isn't a date: the form's reset and the `clear` action, and not `value = null`;
- names `RD-218`'s known limits.

Each dialog's page also says the layer's two limits (DP-50), and that a page which needs the focus back closes the dialog before it removes it. `lang`, the states and `requestClose()` are in the JSDoc.

The field's page says what Enter does in a form, with a calendar open and without one.

### The site's page

The first unit writes the page of _Date pickers_, `components/date-pickers`, because a component with an element has a page (`repo:RD-172`). The plan had missed it.

- **Unit 1,** in `packages/site`: the entry in `src/components/elements.ts` and the import in `components-entry.ts`; `mx-modal-date-picker` in `OPENED_BY_SCRIPT` of `pages.ts`; and `src/components/content/date-pickers.ts`, with the dialog as the subject, a `value`, the texts of the slots, the token sets `md.comp.date-picker.modal` and `md.comp.date-input.modal`, and the notes on accessibility. The page's icon is in `icons.ts` already. The playground needs no code for it: _Show_ calls `showModal()`, and the dialog's own two actions close it.
- **Its rows,** in `tests/rows/components.node.test.ts`: one page more, the page among those without _Variants_ and among those with _Show_, and `CC13`'s opening and closing, by the cancel and the confirm action (`repo:RD-172` property 7 as amended 2026-12-26). In `tests/rows/roadmap.node.test.ts`, the fixture's row reads _Date pickers: planned_, and takes a component that has no element yet.
- **Unit 2** makes the field the page's subject, because it is what most visitors look for and it is drawn without a script. The page then has _Variants_ and no _Show_, so the unit takes the dialog out of the rows for _Show_ again, and adds `md.comp.date-picker.docked` and the field's notes. **Unit 3** adds the range dialog to the page's elements and texts.
- **Trap:** the site's build writes each element's root into the page. What the field draws there is in the page's language, from its `lang`, and never the date of the build.

### The lists that take the elements

- **The package:** `files.json`, `package.json`, `react.ts`, `preflight-restore.css` and the README's _Components_. P2 has the lines of the first four for all three elements.
- **Suites, for each element:** `axe`, `traits-baseline` with its snapshot, `private-properties`, `default-keywords`, `reduced-motion`, `core/hidden`, `forwarded-slots` when #1138 is on `main`, and the token packages in `support/visual-contracts.node.ts` with their row. `support/fonts/README.md` when an icon is new.
- **For the field also:** `focusable.fixtures.ts`, `core/traits/focus-forwarding`, `core/utils/useFocusVisible`, `core/utils/useARIAReferences`, `fieldset-disabled`, `form-state-restore`, `entered-value`, `validatable`, `aria-own-value`, `slotted-content`, `custom-states-collected`, `tooltip/tooltip-description`, `first-paint`, `press-target` and `forced-colors`.

Each suite's own list says whether an element belongs there, so this list can be incomplete.

**The titles of the stories** follow `repo:RD-258` property 3, one title for each story file: _Selection/Date picker/Modal_ in unit 1, _Selection/Date picker/Field_ in unit 2 and _Selection/Date picker/Modal range_ in unit 3. Each `LinkTo` names a story. _(Added 2026-12-26.)_

### Texts for the project's documents

They go to `main` in a documentation unit of its own after each merge, and not in the units' pull requests ([one pull request per unit](../../.agents/docs/agent-workflow.md#one-branch-and-one-pull-request-per-unit)). The plan had them in the units.

- **`architecture.md` §Components:** the two dialogs in the list of native containers, with the selected day or the text field as what an opening focuses (`RD-218` property 9), and among the components with the layer; `mx-date-picker` in the list of native controls, with its dialog in its shadow tree; the date in point 1 of what the user makes, and the three elements in point 3; and _"date pickers"_ in the list of what the package contains.
- **`accessibility.md`,** a section _Date pickers_. _Fulfilled:_ the grid's roles, names, keys and one tab stop; disabled days that are announced; the dialog's name, focus and its return; the field's description with its format; reduced motion and forced colors. _Missing, `[Docs]`:_ the page gives every text, and the error's.
- **`RD-125`,** property 2: the nearest `lang` as an exception (`RD-218` property 5). **`RD-90`,** property 3: the two dialogs' own `<dialog>` and the field's lists (`RD-218` properties 1 and 12). The architect writes both.

**Each pull request opens with the label `record-baselines`,** because each has visual rows.

**Size:** the unit reports each entry's Brotli size beside P2's (reading 20). The layer adds to the dialogs, and it wasn't measured here. There is no ceiling before the package's first publication (`repo:RD-24`).

## Safari

**Read again 2026-12-26, and it holds.**

- **`Temporal` is in Safari 27.3,** on macOS and iOS, the current release since 2026-12-14, by MDN's browser-compat-data 8.1.14. So Safari's users have it on the versions that the package supports, and nobody needs a polyfill.
- **The gate isn't affected.** `verify` runs Playwright's engines, which all have `Temporal` (reading 2).
- **The scheduled run in Safari itself** will show these components' rows red until GitHub's `macos-26` image has Safari 27.3. The image of 2026-12-15, the newest on 2026-12-26, still has 27.2. #787 and #869 wait for the same image. When the first unit merges, the architect adds its files to the finding that explains that run's failures, so nobody triages them again.
- **The release waits for one passing run,** by `RD-217` property 7. No merge waits for it.

## Stopping boundary

The plan is ready for production, and each unit starts when what the table in [_Work_](#work) names is on `main`. An implementer stops and reports if an engine can't meet a property of `RD-218`, if a part needs a node added from script, if a change to the text field's core changes `mx-text-field`, or if `useDialogLayer` doesn't do what a picker needs. The side sheets' unit (#937) and #944 change that hook too.

## What `main` changed by 2026-12-26

By the architect, with `main` at `e07b9e516` merged into the branch. The merge had no conflict. Each property, trap, row and unit was read against what had merged. What isn't listed asks nothing of the pickers.

| What merged | For the pickers |
| --- | --- |
| The bottom sheets (#1097), with `useDialogLayer`, `useDialogEvents` and the layer's styles; [`RD-159`](../decisions/RD-159.md) property 6; #944 property 4 | `RD-218` property 9: the dialogs fade out in every browser from the first unit. DP-48 to DP-50, [the traps](#traps-in-the-shared-parts) |
| `RD-197` property 11 and its reading of the window's width | Reading 21, `RD-218` properties 16 and 17, DP-51 |
| The owner's review (#900): `RD-203` to `RD-209`, [`RD-230`](../decisions/RD-230.md) | [What it changes here](#what-the-owners-review-changes-here). The plan had read the decisions on a branch, and their merged text asks nothing else. The link to the dialog is settled |
| [`RD-226`](../decisions/RD-226.md) and [`RD-228`](../decisions/RD-228.md) | The categories don't change. The date is `RD-228` property 1's, so the exception that the plan wanted in `architecture.md` isn't one |
| [`RD-155`](../decisions/RD-155.md) property 18 and [`RD-223`](../decisions/RD-223.md) | The field's state `open` and a tooltip's text: DP-52 and DP-53 |
| [`RD-248`](../decisions/RD-248.md), the engines | The paragraph _Engines_ after the rows |
| The site's component pages ([`RD-172`](../decisions/RD-172.md), `RD-195`) | **Work that the plan missed:** [the site's page](#the-sites-page) and `RD-172`'s amendment |
| [One pull request per unit](../../.agents/docs/agent-workflow.md#one-branch-and-one-pull-request-per-unit) | [The documents' texts](#texts-for-the-projects-documents) leave the units |
| Material's page and the three token sets | Nothing: neither changed since the plan |

### The open pull requests

Read on 2026-12-26.

| Pull request | For the pickers |
| --- | --- |
| #1155, `enterkeyhint` (`RD-253`), at `9d5474607` | **Unit 1 waits for it.** The text fields pass the attribute as `RD-218` property 9 needs. The field in a page offers no `enterkeyhint`, and can get one later without a break |
| #1144, Enter in a form (`RD-251`), at `1c4f8190c` | **Unit 2 waits for it.** `useImplicitSubmission` acts on the `keypress` of Enter, after every listener, and leaves alone one whose default was prevented, which is what property 9 needs with a calendar open. Its amendment of 2026-12-26 says which key press counts, and `RD-218` property 4 follows it |
| #1146, American spelling | No wait. Its check reads the site's files, each MDX page and story, core's sources and the elements' JSDoc, and `lint` then fails on a British word. P2's sources have none. New text of the units is American, as this plan's new text is |
| #1138, a slot that is forwarded empty | No wait for unit 1. DP-13 and DP-55 of unit 2 use it |
| #1150, an `mx-dialog` that is moved or removed | No wait, and no shared file. Its hook is for a dialog without a layer |
| #1157, `mx-fab-menu` | No wait since 2026-12-26. The pickers use nothing of it |
| #937, the side sheets, and #938, the carousel, without a pull request | No wait. #937 changes `useDialogLayer` for its standard form, and the pickers use what is there |
| #944, `mx-dialog` in the layer, not started | No wait. After unit 1, its property 4 holds for the one-date dialog |

**#1157, #937, #938 and the pickers add to the same lists** of the package, its suites and the site, above all `files.json`, `package.json`, `react.ts`, `preflight-restore.css`, the traits' snapshot and the number of the site's pages. Whichever merges second merges `main` and adds its lines. #937 also changes the same item of `RD-172`.

**What the plan said before the fifth amendment:** production waited for #682 and #883, the prototype's code wasn't merged, and the implementer was to find the way for the selection in progress or return. DP-4 was a Node row for each entry and `complete`, which can't run, because Node doesn't evaluate a module that defines a custom element. DP-13, DP-20 and DP-41 were shorter. Each unit changed `architecture.md`, and the first added the date's exception to its paragraph on controlled components. Reading 21, the traps, the engines, the lists, the site's page and this section didn't exist.

**What the plan said before the eighteenth amendment:** Q7 was open, and the stopping rule of [_The repair that keeps the swipe_](#the-repair-that-keeps-the-swipe) sent one more way of losing the month to the owner. The section [_A wheel that the browser undoes_](#a-wheel-that-the-browser-undoes) didn't exist, and the header had no line for the sixteenth and seventeenth amendments.

**What the plan said before the sixteenth amendment:** DP-63's finger left while it moved. DP-67's witness said of a return that places no month: _"at rest it fails in WebKit, and with *next* in every engine"_. DP-68 ended _"and neither does a swipe that starts on a day"_. DP-71's witness was _"Size the month and the track by `100cqi`"_. DP-72 had no direction that changes during a wheel, and its witness was _"Leave the months where they stand when the direction changes, which fails in every engine"_. The section [_The implementer's notes on the repair_](#the-implementers-notes-on-the-repair) didn't exist.

**What the plan said before the fifteenth amendment:** the section [_A far month after a wheel_](#a-far-month-after-a-wheel) didn't exist.

**What the plan said before the thirteenth amendment:** DP-71 to DP-74 didn't exist, and unit 1's rows ended at DP-70. The paragraph _Engines_ named three witnesses that fail in another engine, without DP-70's and DP-71's. The stopping rule was that of [_A picker that WebKit moves at rest_](#a-picker-that-webkit-moves-at-rest), which stands there as it was written, and Q6 was open.

**What the plan said before the twelfth amendment:** DP-70 didn't exist. DP-67's witness said of a return that places no month: _"at rest it fails in WebKit, and with *next* and the date in every engine"_. [_A picker that WebKit moves at rest_](#a-picker-that-webkit-moves-at-rest) stands as it was written, with a note.

**What the plan said before the eleventh amendment:** DP-69 didn't exist. The stopping rule was: _"**It stops and returns** if the months of a drawn calendar, with no finger on them, stand still off their place for more than a second, or if a month that a button, a key or the page named is lost without a scroll of the user's. Then the one rule has failed. The next step is `RD-218`'s rejected snapping by the element alone, and no condition is added."_ It stands in its section as it was written.

**What the plan said before the tenth amendment:** DP-65 to DP-68 didn't exist. The next task was [_The months at fixed places_](#the-months-at-fixed-places), whose stopping rule was: _"**It stops and returns** if a turn, a width or a scroll ends off its month with the fixed distance: then the approach is wrong, and no condition is added for the case."_

**What the plan said before the ninth amendment:** in DP-37, a window that turned during the scroll of a button showed that month alone from the first frame of the new size, and one that turned upright during a swipe showed the month that the header named at once. DP-62 to DP-64 didn't exist.

**What the plan said before the eighth amendment:** DP-37 had a window that changes during the scroll of a button, in one step, and nothing of a swipe. DP-61 didn't exist.

**What the plan said before the seventh amendment:** the years were 288 high, and _previous_ and _next_ were 48 without a place. The header had _"paddings 16, 36 and 12"_, and the calendar _"gaps of 8"_. DP-11 had the three languages alone, DP-37 a window that changes at rest, and DP-49 didn't say where its expectation for `moveBefore()` comes from.

## The owner's questions

### Q1 — Are the date pickers three elements?

- **(a) Three: the docked field, the one-date dialog and the range dialog. Recommended.** Each has only the attributes that mean something in it. Material's _modal input_ is the dialogs' second view.
- **(b) Two:** the range is an attribute of the dialog. `value` is then a date or a pair of dates, by an attribute, and the types can't tell which.
- **(c) One element** with attributes for the place and the range.

### Q2 — Which language does a picker use?

- **(a) The nearest `lang`: its own, else its closest ancestor's, else the browser's. Recommended.** The months are in the page's language with nothing to write. It is an exception to your rule that a component reads nothing outside itself (`RD-125`), for that one attribute.
- **(b) Its own `lang`, else the browser's.** It keeps the rule. A page that forgets the attribute shows English months in a German page to a user with an English browser, and its developer doesn't see it. The answer is for the time pickers too.

### Q3 — May the docked picker draw its own lists of months and years?

- **(a) Yes. Recommended.** Material draws them inside the calendar's container and gives them tokens in the date picker's set, and 201 years need a list that reuses its rows. It is an exception to your rule that a component is built from the package's elements (`RD-90` property 3).
- **(b) No, they are `mx-menu`,** which opens over the calendar with the menu's look, and holds a limited number of years.

### Q4 — Who changes the date when the user presses OK?

- **(a) The picker does, and `value` is the new date when `change` fires. Recommended.** A date is typed as a text is, so all three pickers work as the text field and the slider do.
- **(b) In the dialogs, the page does.** `change` carries the chosen `Temporal.PlainDate`, and the page sets `value`, as with `mx-select`. It keeps the rule of controlled components for the dialogs, and the docked field and the dialogs then differ. The answer is for the time pickers' dialog too.

### Q5 — Does the keyboard's Enter key say _done_ in a date dialog?

**Asked on 2026-12-25 and answered on 2026-12-26: (a).** The options stand here as they were asked. On a phone on its side, the keyboard covers _OK_, and Enter confirms the date. Today the key looks as in any other text field, so nothing says that it confirms.

- **(a) Yes. Recommended.** `mx-text-field` and `mx-multiline-text-field` get the attribute `enterkeyhint`, which reaches the native field as `inputmode` does, and the dialogs' text fields set `done`. The key then has a tick or the word _Done_, as the keyboard draws it. **The cost:** one more public attribute on two elements, a few lines, a row and a line of documentation, in a small unit of its own before unit 1. Any page can then name its key, such as _search_, which it can't today. By the browsers' sources, Firefox and Chromium still send Enter with it. It wasn't tried on a phone.
- **(b) No.** Enter confirms all the same, and the user finds it out.

### Q6 — Does the calendar keep the swipe between months?

**Asked on 2026-12-28 and answered that day: (a), with another limit.** If the calendar loses its month without the user once more, the owner proposes the virtualizer (#1208) in place of (c), because the project can debug its own system. The browser's scroll isn't repaired again then, and the unit comes back to him. Nothing of the virtualizer starts before his word. The question and its options stand here as they were asked.

Today the months of the one-date dialog lie side by side, and the browser scrolls them. That gives the swipe that you tried in P1 and P2, and Material's page asks for it: _"To navigate across months, swipe horizontally"_. It has cost four rounds of review. In each, the calendar ended at a wrong month or between two months in some new case. The last round found five, and the plan's rule says to ask you before another repair.

**What goes wrong today, and how much:** a user of Safari who enlarges the page while the calendar is open sees September in place of August. The calendar's header names the month, and the date that was chosen stays. Someone who doesn't look at the header could press a day of the wrong month, and the headline then shows it before _OK_. The other cases are rarer: a page that changes its layout around the open calendar, or its direction, and a second finger on the screen.

**What is new since the rule was written:** the cause in Safari is known. Three lines of our own style sheet lead Safari to the wrong month, and without them it keeps the right one. A trial repair ends all five cases in the three engines.

- **(a) Keep the swipe as it is, and repair the five cases. Recommended,** with a limit: if the next review finds one more way in which the calendar loses its month without the user, the swipe is rebuilt as (c), and the browser's scroll isn't repaired again.
  - **For users:** the swipe follows the finger as everywhere on the phone, and a trackpad and a wheel turned sideways work too. No case of the review is left as a limit. A few small ones that you have in the record stay, such as fingers that rest on a trackpad with the calendar between two months.
  - **Settles:** proof-19 to proof-24. **Stays:** the risk that a browser moves the months in a way that nobody has tried.
  - **Cost:** the smallest. This unit gets a few lines, about six rows and one more review. Unit 2 changes nothing, because the field uses this dialog.
- **(b) No swipe. The month changes in place,** by the two buttons, the keys and the list of years, as the calendar below the field already does.
  - **For users:** on a phone, each month is a press on a small arrow, and Material's gesture is missing. Nothing slides.
  - **Settles:** proof-19 to proof-24 for good, and the limits of the scroll, because there is no scroll that could be lost.
  - **Cost:** this unit's calendar is partly written again, about nine of its rows change or go, and it needs a whole review. Unit 2 can share the code with its own calendar. A swipe can be added later.
- **(c) The month changes in place, and a swipe is added with our own `@ydinjs/drag`,** as in the bottom sheet.
  - **For users:** a finger moves the month and leaves it at the next one. A trackpad and a wheel don't. A trial on plain boxes kept its month in every case above, in the three engines. How it feels on a phone, nobody has tried.
  - **Settles:** the same as (b). The calendar below the field could get the swipe too.
  - **Cost:** the largest. All of (b), then the gesture with a prototype for your phone and its own rows and review. The dialog gets at most about 1.9 kB larger, from 20.9 kB.

**Why (a):** the reason for the question was that the browser loses the month and we can't prevent it. That was wrong. (b) takes away what Material asks for and what you accepted, and (c) costs more and is worse on a trackpad. The limit in (a) keeps this from going on for another four rounds.

**What your answer doesn't change:** in the range dialog (unit 3) the months scroll downward, as Material has it. That list doesn't snap to a month, and it kept its place in every case that was read. proof-24, the lost column of days on an enlarged part of a page in Safari, is repaired in this unit with each option.

### Q7 — Does a turn of the wheel that the browser undoes stop the unit?

**Asked on 2026-12-30 and answered that day: (b).** The question and its options stand here as they were asked. [_A wheel that the browser undoes_](#a-wheel-that-the-browser-undoes) has what follows from the answer.

On a busy machine, the calendar sometimes undoes a turn of the wheel. In Chromium, a wheel moved the months from August to September, and the header named September. About 45 milliseconds later the months were back at August, and the header named August again. It happened in 2 of 10 runs of the picker's tests, on a machine that was running two to four times as much work as it has processor cores.

**Neither the user nor our code moved the months back.** The recording shows no scroll by the picker, so the browser did it. Why, isn't known. Two probes of mine kept the page busy for up to 300 milliseconds around a turn of the wheel, in 144 tries, with the picker and on a plain page. None went back.

**Why I ask you:** your rule for this unit says that if the calendar loses its month in one more way, the browser's scroll isn't repaired again and the unit comes to you. This case can be read either way. The months went back without the user, which is what the rule names. But it came right after the user's own wheel, and the rule's words are about a loss without a scroll of the user's.

**What the user sees:** the turn of the wheel has no effect. The calendar shows the month that it showed before, in its place and with its name, and the chosen date and _OK_ are as they were. He turns the wheel again.

- **(a) The unit stops, as the rule says.** Nothing is repaired, and you choose the way, such as the virtualizer (#1208). The virtualizer would still let the browser scroll the months, so it wouldn't end this case by itself.
- **(b) A known limit. Recommended.** The record says that on a busy machine a turn of the wheel can now and then be undone, and that the user turns it again. No code changes. The test repeats such a try, and the unit goes on to its review.
- **(c) Find the cause first.** A probe in the full runs of the picker's tests, about an hour on the busy machine. Then this question comes back with the cause, and nothing is repaired before your answer.

**Why (b):** the calendar ends in a right state. The case came only on a machine loaded far beyond normal, and no direct probe finds it. (a) wouldn't remove it. (c) would change the answer only if the cause were in our own code, and none of the probes points there.

**What else was decided meanwhile, with no question:** a second case on the busy machine has a known cause. The picker sends the months on to the month that a button named, just before the page hears of the user's wheel, and the wheel is then lost in the same way. That one is a known limit of the record. It comes from our own rule, which the user's wheel can't reach in time, and it is no case of your rule.

## The owner's answers

On 2026-12-22, given with Mx Architect Explainer and relayed by the coordinator. Each is the recommended option:

- **Q1 (a):** three elements.
- **Q2 (a):** the nearest `lang`, for the date and the time pickers.
- **Q3 (a):** the docked picker draws its own lists.
- **Q4 (a):** the picker makes the chosen date its value, for the date and the time pickers.
- **Beside the questions:** the two date dialogs have the same exception to `RD-90` property 3 as the time dialog, so each has its own `<dialog>`. The time pickers' value is a `Temporal.PlainTime`, and `RD-217` now covers it.

**On 2026-12-26,** given with Mx Architect Explainer and relayed by the coordinator:

- **Q5 (a):** `enterkeyhint` on both text fields reaches the native field, in a unit of its own before the pickers (#1148), and the pickers' dialogs set `done` on their text fields. He approved two limits:
  - The multiline field gets the attribute too, and its page says that Enter still adds a line unless the page handles the key.
  - The pickers set `done` only in their dialogs, where Enter is _OK_. The date and time fields in a page set no hint of their own, because Enter there submits the form.

**On 2026-12-28,** relayed by the coordinator:

- **Q6 (a):** the calendar keeps the swipe, and the cases of the fourth proof are repaired. He changed the option's limit: if something goes wrong again, he proposes the virtualizer (#1208) and not (c), because the system itself can then be debugged. The virtualizer has no hurry and starts on his word.
- **On the implementer's stop at `f380c8f0c`,** given with Mx Architect Explainer: the unit goes on with the browser's scroll. One snap target at rest is tried in the picker, then a jump that is taken back, and only then is the case a known limit. The attempt is an exception to the stopping rule. [_A month that jumps at rest_](#a-month-that-jumps-at-rest) has the result.

**On 2026-12-30,** relayed by the coordinator:

- **Q7 (b):** a known limit. In his words, what stops is only the attempts to repair the scroll. The component goes on with the limit for now, and what can be done about it is looked at later.

**On 2026-12-31,** relayed by the coordinator:

- **proof-26 of the fifth feature proof, (a):** the calendar that stays between two months is a known limit, and isn't repaired now. #1293 has it, with the other ways in which a busy machine spoils a turn of the wheel.

He accepted P2 on 2026-12-25, with no change. Since 2026-12-25 the docked field of Q1 is `mx-date-picker`, and its calendar can open in the one-date dialog. There are still three elements.

## Not read

- No real Safari or screen reader, and no on-screen keyboard in a probe: the probes ran in Playwright's three engines and Node. The owner tried P1 and P2 on his Android phone, and nobody tried a tablet.
- A page with `interactive-widget=resizes-content` with a real keyboard. The probe makes the window lower itself.
- No page was tried in React.
- The probes read mechanisms on plain elements, and not a picker.
