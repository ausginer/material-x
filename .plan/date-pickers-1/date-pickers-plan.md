# The date pickers — plan

**Planned 2026-12-22 by the architect, on `material-x/date-pickers-1`,** for #936, a member of epic #420, on the coordinator's task. Read at `main` `a016182f9`. The decisions are [`repo:RD-217`](../decisions/RD-217.md), a date is a `Temporal` value, and [`repo:RD-218`](../decisions/RD-218.md), the elements. This plan restates none of their properties. The labels `DP-…` are local to this plan. **The owner answered the four questions on 2026-12-22** ([_The owner's answers_](#the-owners-answers)), and a prototype comes before production.

**Amended 2026-12-25 by the architect,** on the owner's evaluation of P1 ([record](prototype-p1.md#the-owners-evaluation)) and `RD-218`'s amendment of that day. The field is now `mx-date-picker`, whose calendar opens in the modal dialog in small windows. [P2](#prototype-p2) is the next task, the rows DP-18 and DP-19 change, DP-27 to DP-33 are new, and the one-date dialog is now the first unit.

**Amended again 2026-12-25 by the architect,** on the owner's evaluation of P2 ([record](prototype-p2.md#the-owners-evaluation)), which he accepts as a whole, and `RD-218`'s second amendment of that day. **The plan is ready for production,** which waits for #682 and #883 ([_Work_](#work)). The rows DP-34 to DP-42 are new and DP-31 changes. One question is open, [Q5](#q5--does-the-keyboards-enter-key-say-done-in-a-date-dialog), and production doesn't wait for it.

**Amended a third time 2026-12-25 by the architect,** on the owner's three rules for Enter in a form ([`repo:RD-251`](https://github.com/ausginer/material-x/blob/material-x/enter-submit-2/.plan/decisions/RD-251.md)) and `RD-218`'s third amendment of that day. The rows DP-43 to DP-46 are new, DP-41 changes, and unit 2 uses the hook of #1135's unit.

**Amended a fourth time 2026-12-26 by the architect,** on the owner's answer to Q5: (a), with two limits of his ([_The owner's answers_](#the-owners-answers)). #1148's unit gives the text fields the attribute ([`repo:RD-253`](https://github.com/ausginer/material-x/blob/a5f720f9d74c219f47830e94a36ea6d0332c62d6/.plan/decisions/RD-253.md)), and `RD-218`'s amendment of that day has the property. The row DP-47 is new, and unit 1 waits for #1148. No question is open.

## What a page and its users see

- **A date field,** `mx-date-picker`. It works in a form as a text field does.
  - **On a phone,** a press on the field or its icon opens the calendar in a dialog, and no keyboard rises. The dialog's edit icon leads to typing. On a phone on its side the header stands beside the calendar, and the whole month is in view.
  - **In a larger window with a mouse,** a press opens the calendar below the field, and the user can type at the same time.
  - **In a larger window by touch,** a press on the field is for typing, and the icon opens the calendar.
  - The page can choose with `layout="docked"` or `layout="modal"`.
- **A date dialog,** `mx-modal-date-picker`, which the page opens. The user swipes through months, picks a year from a grid, or presses the edit icon and types the date.
- **A range dialog,** `mx-modal-date-range-picker`. The user presses the first and the last day in months that scroll, over the whole window on a phone, or types both dates.
- **Dates are `Temporal.PlainDate`,** and a `Date` isn't accepted. The day that the user presses is the day that the page and the server get, in every time zone.
- **The calendar is the language's:** the names, the digits, the order of day and month, the first day of the week, and the Persian or Buddhist calendar where the language uses it.
- **The browser floor is Safari 27.3,** Chrome 144 and Firefox 139. In an earlier browser the pickers don't work, and the rest of the package does.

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

## Tokens and literals

**Sets:** `md.comp.date-picker.docked` for the docked calendar and its lists; `md.comp.date-picker.modal` for the two dialogs' calendars, the range's indicator and the years; `md.comp.date-input.modal` for the input view. The docked field draws `md.comp.outlined-text-field`, as `mx-text-field` does. The nested `mx-text-field`, `mx-button` and `mx-icon-button` draw their own sets. The `surface-tint-layer` colours and the `opcaity` tokens are deprecated and not read.

**Literals from the page's redlines,** which no token gives. Each is stated in its row with `repo:RD-86` property 2's provenance:

| Part | Values |
| --- | --- |
| Docked calendar | paddings 20, 30, 16, 8 and 12 as its redline places them, 12 at the sides; actions 36 high, 16 apart; a 24 check icon in a list's row |
| Modal header | paddings 16, 36 and 12; headline 40 high; edit icon's target 48 |
| Modal calendar | month button 40 high; previous and next 48; day cells 48; actions 40 high; gaps of 8 |
| Years | three columns, 288 high, a divider above the actions |
| Input view | 24 at the sides; one field, or two side by side for a range |
| Scrim | `mx-dialog`'s |

A day takes presses in its whole cell, 48 by 48 where the drawn state layer is 40, and lower in a low window (`RD-218` property 17). The dialogs' fade is `mx-dialog`'s and the docked calendar's entry is the menu's (`RD-218` property 9). Under `prefers-reduced-motion: reduce`, a step between months takes no time (`RD-148`). In forced colours, the container, the selected day, today and the range each keep an edge or a system colour that tells them apart.

## Design

### Files

- `src/date-picker/` has `date-picker.ts`, `modal-date-picker.ts` and `modal-date-range-picker.ts`, each an entry in `files.json`, `react.ts` and `package.json`, with a trait module, a template and styles.
- **Shared, and not public:** the month's template part, included with `<!--#include "path"-->` (`RD-208`), and hooks in `src/date-picker/hooks/` (`RD-205`): the month grid with its keys and focus, the elements that move in a scroll container, the locale's formats, and the reading of a typed date. The names are the implementer's.
- **`Temporal`'s converter** for the attributes is material-x's, and core's types widen for it (`RD-217` property 6).
- `useRovingTabindex` isn't used: its items are on one axis, and the grid's next day may be in a month that has no element yet.

### What the owner's review changes here

The production code starts after #900's units 1 to 7, so it is written to `RD-203` to `RD-209` from its first line: `useFocusVisible`, no `internals` of another element, hooks in files, no alias, `observedAttributes` with `useAttributes`, included parts and `just lint`.

### Shared with the time pickers (#939)

**Updated 2026-12-22,** after the time pickers' plan followed this one. Read at `086df7ec3` on `material-x/time-pickers-1`, with its decision `repo:RD-219`. This section held the first draft of that plan, which differed in the language, the texts of the actions, the dialog's answer and `mode`.

**The two families agree** on `Temporal` values (`RD-217`), the nearest `lang` and the changes of it that they follow, the slots `confirm` and `cancel`, the attributes `inputlabel` and `pickerlabel`, the value that OK changes with `change`, a `mode` that the user's switch doesn't write, a `<dialog>` of their own, and the name `mx-modal-…-picker`. **One thing differs:** the time dialog sets `returnValue` to `confirm` at OK, so that a page tells an OK on an unchanged time from a dismissal. In the date dialogs, the host's `cancel` event tells the two apart.

What both could share in code is the dialog with its header, its switch and its actions. The family that is implemented second extracts it, when it has two users.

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
| DP-4 | `RD-217` 5 | Each entry and `complete` import in Node with `globalThis.Temporal` deleted (Node row) | Read `Temporal` in a module's body |
| DP-5 | `RD-218` 2 | A pressed day followed by Escape, the cancel action or a press outside leaves the value and fires no `change` | Write the value on the press |
| DP-6 | `RD-218` 2, 4 | The form submits the ISO date. A reset returns to the attribute. A restored form has the user's date | Submit the field's text |
| DP-7 | `RD-218` 3 | A disabled day takes focus, is announced as disabled, and neither a press nor Enter selects it. A range may contain it | Skip the day in the keys, or select it |
| DP-8 | `RD-218` 4 | Typed _30 February_ gives `null` with `text` as typed, and `change` once. A typed date after `max` gives that date. No `error` and no invalid state is set by the element | Give `null` for a date outside the bounds, or set the state |
| DP-9 | `RD-218` 5 | The month's name follows an ancestor's `lang` across a shadow root, and the element's own `lang` before it. A change of its own `lang` shows at once in the docked field and in an open calendar, and an ancestor's at the next opening | Read the element's own alone, or only at an opening |
| DP-10 | `RD-218` 5 | `fa` draws the Persian month, `fa-u-ca-gregory` the Gregorian one, and the Hebrew calendar's year of 13 months lists 13 | Draw 12 months, or the ISO calendar |
| DP-11 | `RD-218` 5 | The week starts on Sunday in `en-US`, on Monday in `de` and on Saturday in `fa` | Fix the first day |
| DP-12 | `RD-218` 6 | Each form of its list gives the same date, in `en-US`, `en-GB` and `fa` | Read one order, one separator, or ASCII digits alone |
| DP-13 | `RD-218` 7 | The hint is `MM/DD/YYYY` in `en-US` and `TT.MM.JJJJ` in `de`, and slotted text replaces it | Remove the hint |
| DP-14 | `RD-218` 10 | Five presses on _next_ without a wait end five months on, in both directions | Compute the target from the scroll position |
| DP-15 | `RD-218` 10 | A scroll by the wheel changes the month, its name and the day that has the tab stop. The other elements aren't in the accessibility tree | Leave them exposed |
| DP-16 | `RD-218` 11 | Each key of its list, from the last day of a month, in left-to-right and right-to-left. PageDown from 31 January ends on 28 February | Remove a key's case, or ignore the direction |
| DP-17 | `RD-218` 11 | The grid's roles, names, `aria-selected` and `aria-current`, and no axe finding | Remove each |
| DP-18 | `RD-218` 9 | In a window of 900 by 700: a mouse press on the field and on its label opens the docked calendar and keeps focus in the field. A touch on either opens nothing, and closes a calendar that the icon opened. The icon opens it by both, with focus in the calendar. Tab to the field doesn't open | Open on focus, or read the pointer from `click` |
| DP-19 | `RD-218` 9 | After each close from inside the docked calendar and from the field's dialog, focus is on the calendar icon. After focus left the element, it stays where it went | Leave the return to the browser |
| DP-20 | `RD-218` 9 | The dialogs' `cancel`, `change` and `close`, their order, and a prevented `cancel` | Close without `cancel`, or fire `change` after `close` |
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
| DP-37 | `RD-218` 17 | An open dialog keeps its view, its month and its selection from 412 by 780 to 871 by 361 and back, and no event fires | Draw the selected date's month at each change |
| DP-38 | `RD-217` 9 | A write of the date that the picker already has leaves alone a half-typed text, an unreadable text, a selection in progress, the caret and the focus, and no event fires. In the field and in both dialogs | The setter without the comparison |
| DP-39 | `RD-217` 9 | A write of another date replaces the user's, also when the page wrote the same date before | Compare with the page's last write |
| DP-40 | `RD-217` 10 | ISO text written to `value`, `min`, `max`, `start` and `end` gives the `PlainDate`, and a text that isn't a date gives `null` and doesn't throw. The declarations take a string and give `Temporal.PlainDate \| null` (declaration row) | Set the text as it is |
| DP-41 | `RD-218` 4 | An Enter with `isComposing`, and one with `keyCode` 229, reads no text in the field, submits nothing, and confirms nothing in a dialog's text field | Read `key` alone |
| DP-42 | `RD-218` 4 | A date that the user typed in a prerendered field before the script ran is the field's text and value after the upgrade | Build the field from its attribute |
| DP-43 | `RD-218` 4 | In a form with an `mx-button`, a typed date and Enter with no calendar open: `change`, and then one `submit` by the button, whose form data has the typed date in ISO. A second Enter submits again and fires no `change`. The same in a field that is modal, with the date typed by the keyboard | Leave the hook out, or read the text after the submission |
| DP-44 | `RD-218` 9 | In the same form, with the docked calendar opened by a mouse press on the field: the first Enter fires `change`, closes the calendar, leaves the focus in the field and submits nothing. The second submits once. The same with a text that isn't a date | Leave the first key's default |
| DP-45 | `RD-218` 9 | Enter on a day of the docked calendar, on a day of the field's dialog and in its text field makes the date the field's and submits nothing, and the calendar stays closed | Leave the key's default, which presses the calendar icon |
| DP-46 | `RD-218` 9 | `mx-modal-date-picker` inside a form and outside it, opened by a script while a native text field of that form has the focus: Enter in the dialog's text field is _OK_, the focus returns to the form's text field, and the form isn't submitted | Leave the key's default |
| DP-47 | `RD-218` 9 | In the input view of the one-date dialog, and in both text fields of the range dialog, the native field has `enterkeyhint="done"`. The native field of `mx-date-picker` has none | Leave the hint out of a dialog, or set it on the field |

**Visual contracts and visual rows:** each part's tokens against the three sets, in light and dark; the states of the page's figure, for an unselected, today's, selected and in-range day and for a year; the docked calendar with a month of four, five and six weeks; its lists; both dialogs in both modes; the one-date dialog with its header beside the calendar; the range in both layouts; right-to-left; and forced colours.

**The skills** `test-component` and `test-visual-contract` govern the files.

## Work

**Production starts when #682 and #883 are on `main`,** as the coordinator ordered. #900 is there. Each unit has its own branch, pull request and feature proof, because focus, popovers, scrolling and forms differ between engines. The units go one after the other, in this order:

1. **The one-date dialog,** `mx-modal-date-picker`, with `RD-217` properties 1 to 6, 9 and 10, core's wider types, the shared month grid, the locale's formats, the typed date, the scroll container of months, the grid of years, the input view and the low window. **It comes first because the field is built from it.** Its rows: DP-1 to DP-5, DP-7, DP-9 to DP-12, DP-14 to DP-17, DP-20 to DP-22, DP-25, DP-31, DP-32, DP-35 to DP-41, DP-46 and DP-47. **It starts after #1148's unit is on `main`,** which passes `enterkeyhint` to the text field's native field.
2. **The field,** `mx-date-picker`, with the docked calendar, its lists, the form and `layout`. Its rows: DP-6, DP-8, DP-13, DP-18, DP-19, DP-26 to DP-30, DP-33, DP-34 and DP-42 to DP-45. **It starts after #1135's unit is on `main`,** which gives core the hook for Enter.
3. **The range dialog,** with the vertical months and the two fields. Its rows: DP-23 and DP-24.

**A row of unit 1 whose property another element has too is owed again in that element's unit, for that element,** where the element has code of its own for it. DP-1 to DP-5, DP-7, DP-9, DP-16, DP-17, DP-25 and DP-38 to DP-41 are such rows for both later units, DP-32 for the field, DP-47 for both, and DP-20 to DP-22, DP-35, DP-36 and DP-46 for the range.

**The owner looks at the keyboard's Enter key on his Android phone,** in Firefox and in Brave, when unit 1's dialog can be tried. Nobody has seen the key yet, and an emulator has no such keyboard. The coordinator's entry for his check of unit 1 has these steps:

- **In the dialog,** press the edit icon. The key shows a tick or the word _Done_, and a press on it is _OK_.
- **The same with the phone on its side,** where the keyboard covers _OK_.
- **In a field in the page,** the key looks as in any other text field.

**The branch.** Unit 1 continues on `material-x/date-pickers-1`, which has this plan's first version. It merges `main` and takes `.plan/` from `proto/date-pickers-1`: this directory, `RD-217` and `RD-218`. The prototype's code isn't merged. It is a source to take from, and `proto/date-pickers-1` stays.

**What the prototype's code doesn't meet,** besides the rows:

- **It is older than #900.** `main` includes a shared template by `<!--#include "path"-->` (`RD-208`) where P2 uses `definePart`, and has `RD-203` to `RD-209` in force. The repository's lint reports most of it.
- **The field opens its dialog with a selection in progress** through a map that `useDateDialog` exports (P2's `dateDialogs`). The need stands, and it isn't public. The implementer finds the way that `RD-203` and `RD-204` allow, and returns to the architect if there is none.
- **Left out of both prototypes:** visual rows, forced colors, the documentation, the date after a page is restored (DP-6), an edit before the upgrade (DP-42), and `RD-217` properties 9 and 10.
- **The range draws at most six months,** so a full-screen window higher than about 1650px has empty room at its end. The unit gives it months for a window of 2200px, or reports what they cost.

Each unit adds its MDX page, which states the floor and the `tsconfig` library, shows the conversion from a `Date` with its time zone, and lists the texts that the page gives. Each page also has `RD-217` property 9's two React forms and its note on server rendering, and says that the texts of the actions are short, because longer ones stand one above the other. The field's page also:

- lists the texts that show in small windows only;
- says that a change of the picker's own `lang` shows at once, and that after a change of an ancestor's the field keeps the old format until its calendar opens;
- says what empties a text that isn't a date: the form's reset and the `clear` action, and not `value = null`;
- names `RD-218`'s known limits.

Each updates `architecture.md`'s list of categories. The field's page says what Enter does in a form, with a calendar open and without one. The first also adds the date's exception to the paragraph on controlled components, and `RD-125`'s list of exceptions gets `RD-218` property 5.

**Size:** the unit reports each entry's Brotli size beside P2's (reading 20). There is no ceiling before the package's first publication (`repo:RD-24`).

## Safari

- **The gate isn't affected.** `verify` runs Playwright's engines, which all have `Temporal` (reading 2).
- **The scheduled run in Safari itself** will show these components' rows red until GitHub's `macos-26` image has Safari 27.3. #787 and #869 wait for the same image. When the first unit merges, the architect adds its files to the finding that explains that run's failures, so nobody triages them again.
- **The release waits for one passing run,** by `RD-217` property 7.

## Stopping boundary

The plan is ready for production, and no unit starts before #682 and #883 are on `main`. An implementer stops and reports if an engine can't meet a property of `RD-218`, if a part needs a node added from script, or if a change to the text field's core changes `mx-text-field`.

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

He accepted P2 on 2026-12-25, with no change. Since 2026-12-25 the docked field of Q1 is `mx-date-picker`, and its calendar can open in the one-date dialog. There are still three elements.

## Not read

- No real Safari or screen reader, and no on-screen keyboard in a probe: the probes ran in Playwright's three engines and Node. The owner tried P1 and P2 on his Android phone, and nobody tried a tablet.
- A page with `interactive-widget=resizes-content` with a real keyboard. The probe makes the window lower itself.
- No page was tried in React.
- The probes read mechanisms on plain elements, and not a picker.
