# The date pickers — plan

**Planned 2026-12-22 by the architect, on `material-x/date-pickers-1`,** for #936, a member of epic #420, on the coordinator's task. Read at `main` `a016182f9`. The decisions are [`repo:RD-217`](../decisions/RD-217.md), a date is a `Temporal` value, and [`repo:RD-218`](../decisions/RD-218.md), the elements. This plan restates none of their properties. The labels `DP-…` are local to this plan. **The owner answered the four questions on 2026-12-22** ([_The owner's answers_](#the-owners-answers)), and a prototype comes before production.

## What a page and its users see

- **A date field,** `mx-docked-date-picker`. The user types a date, or presses the field or its calendar icon and picks a day in a calendar below it. It works in a form as a text field does.
- **A date dialog,** `mx-modal-date-picker`, which the page opens. The user swipes through months, picks a year from a grid, or presses the edit icon and types the date.
- **A range dialog,** `mx-modal-date-range-picker`. The user presses the first and the last day in months that scroll, over the whole window on a phone, or types both dates.
- **Dates are `Temporal.PlainDate`,** and a `Date` isn't accepted. The day that the user presses is the day that the page and the server get, in every time zone.
- **The calendar is the language's:** the names, the digits, the order of day and month, the first day of the week, and the Persian or Buddhist calendar where the language uses it.
- **The browser floor is Safari 27.3,** Chrome 144 and Firefox 139. In an earlier browser the pickers don't work, and the rest of the package does.

```html
<mx-docked-date-picker
  name="departure"
  min="2026-01-01"
  pickerlabel="Choose a date"
>
  <span slot="label">Departure</span>
  <span slot="cancel">Cancel</span>
  <span slot="confirm">OK</span>
</mx-docked-date-picker>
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
9. **The page's own differences.** The redline draws the docked container 460 high and the token says 456: the token applies (`RD-90` property 1). The range figure draws _Save_ at the top and _OK_ at the bottom, which do the same: `RD-218` property 13 draws the first. The guidelines open the docked calendar on a press of the field, and the accessibility tab makes the icon its only entry point: `RD-218` property 9 takes the press for the pointer and the icon for the keyboard.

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

A day's press target is 48 (`RD-95`) where the drawn state layer is 40. The dialogs' fade is `mx-dialog`'s and the popover's entry is the search view's or the menu's, which P1 compares. Under `prefers-reduced-motion: reduce`, a step between months takes no time (`RD-148`). In forced colours, the container, the selected day, today and the range each keep an edge or a system colour that tells them apart.

## Design

### Files

- `src/date-picker/` has `docked-date-picker.ts`, `modal-date-picker.ts` and `modal-date-range-picker.ts`, each an entry in `files.json`, `react.ts` and `package.json`, with a trait module, a template and styles.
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
| DP-18 | `RD-218` 9 | A press on the field opens and keeps focus. Tab to it doesn't open. The icon moves focus into the calendar | Open on focus |
| DP-19 | `RD-218` 9 | After each close from inside the docked calendar, focus is on the calendar icon. After focus left the element, it stays where it went | Leave the return to the browser |
| DP-20 | `RD-218` 9 | The dialogs' `cancel`, `change` and `close`, their order, and a prevented `cancel` | Close without `cancel`, or fire `change` after `close` |
| DP-21 | `RD-218` 9 | Confirm in the input view with a wrong date stays open, focuses the field, and announces the `error` text. A correct date then closes | Close, or keep the error |
| DP-22 | `RD-218` 9 | The switch keeps the selection both ways, and the next opening starts from `mode` | Clear the selection |
| DP-23 | `RD-218` 13 | The range's presses: forward, backward, the same day, and a third press | Swap the ends of a backward press |
| DP-24 | `RD-218` 13 | The range's indicator joins the days between the ends, and is cut at the row's edges, in both directions (visual contract) | Remove the cut |
| DP-25 | `RD-218` 14 | Today follows the day on which the picker opens | Read it once, at the upgrade |
| DP-26 | `RD-218` 12 | The lists' roles, names, keys and the marked current month and year. The calendar returns with the chosen one | Remove the mark |

**Visual contracts and visual rows:** each part's tokens against the three sets, in light and dark; the states of the page's figure, for an unselected, today's, selected and in-range day and for a year; the docked calendar with a month of four, five and six weeks; its lists; both dialogs in both modes; the range in both layouts; right-to-left; and forced colours.

**The skills** `test-component` and `test-visual-contract` govern the files.

## Work

After #900's units 1 to 7, #682 and #883, as the coordinator ordered, and after P1's evaluation. Each unit has its own branch, pull request and feature proof, because focus, popovers, scrolling and forms differ between engines.

1. **The docked picker,** with `RD-217` properties 1 to 6, core's wider types, the shared month grid, the locale's formats and the typed date.
2. **The one-date dialog,** with the scroll container of months, the grid of years and the input view.
3. **The range dialog,** with the vertical months and the two fields.

Each unit adds its MDX page, which states the floor and the `tsconfig` library, shows the conversion from a `Date` with its time zone, and lists the texts that the page gives. The docked picker's page also says that a change of the picker's own `lang` shows at once, and that after a change of an ancestor's the field keeps the old format until its calendar opens. Each updates `architecture.md`'s list of categories. The first also adds the date's exception to the paragraph on controlled components, and `RD-125`'s list of exceptions gets `RD-218` property 5.

**Size:** the unit reports each entry's Brotli size. The architect sets the ceilings from P1's reading. No estimate is given, because nothing comparable is in the package.

## Safari

- **The gate isn't affected.** `verify` runs Playwright's engines, which all have `Temporal` (reading 2).
- **The scheduled run in Safari itself** will show these components' rows red until GitHub's `macos-26` image has Safari 27.3. #787 and #869 wait for the same image. When the first unit merges, the architect adds its files to the finding that explains that run's failures, so nobody triages them again.
- **The release waits for one passing run,** by `RD-217` property 7.

## Stopping boundary

This plan ends with the owner's answers and P1's task. No production unit starts from it before the amendment that follows P1. An implementer stops and reports if an engine can't meet a property of `RD-218`, if a part needs a node added from script, or if a change to the text field's core changes `mx-text-field`.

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

## The owner's answers

On 2026-12-22, given with Mx Architect Explainer and relayed by the coordinator. Each is the recommended option:

- **Q1 (a):** three elements.
- **Q2 (a):** the nearest `lang`, for the date and the time pickers.
- **Q3 (a):** the docked picker draws its own lists.
- **Q4 (a):** the picker makes the chosen date its value, for the date and the time pickers.
- **Beside the questions:** the two date dialogs have the same exception to `RD-90` property 3 as the time dialog, so each has its own `<dialog>`. The time pickers' value is a `Temporal.PlainTime`, and `RD-217` now covers it.

No question is open. P1's own points are the owner's to judge when he tries it.

## Not read

- No real Safari, phone or screen reader: the probes ran in Playwright's three engines and Node.
- No page was tried in React.
- The probes read mechanisms on plain elements, and not a picker.
