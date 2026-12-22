# `mx-time-picker` and `mx-modal-time-picker` — plan

**Status: decided as [`repo:RD-219`](../decisions/RD-219.md), with five questions open to the owner and a prototype checkpoint before the production design.** Written by the architect on 2026-12-22, on the coordinator's task for #939, a member of epic #420, on `material-x/time-pickers-1` from `main` at `a016182f9`. Where the decision and this plan differ, the decision governs. Size: large.

**What comes next:** the owner confirms the component in the web spec, as epic #420 says, and answers [the questions](#the-owners-questions). An implementer then builds [prototype P1](#prototype-p1) on this branch and stops, and the owner evaluates it. The architect amends `RD-219` and this plan, and the implementer builds the production elements. **Production starts after** units 1 to 7 of the owner's review (#900), the bottom sheets (#682) and the FAB menu (#883). P1 needs none of them, except as [its task](#prototype-p1) says.

## Readings

- **The page** [`components/time-pickers`](https://m3.material.io/components/time-pickers/specs), in the spec copy at release `2026-12-01_23-50-07`, with its images:
  - _Overview_ and _Guidelines_: three pickers. **Scroll** and **input** are in the page or modal, and **dial** is modal only. _"Whenever possible, place time pickers inline"_. _"Only use for selecting hours and minutes"_, and _"only use time pickers when any time can be chosen, down to the minute"_. The expressive update of October 2026 added the scroll picker and removed the label _Select time_.
  - _Toggling_: a keyboard icon goes to input, a clock icon back to the dial, and a swipe icon back to the scroll fields. _"An icon button must be present"_.
  - _24-hour time selection_: the picker _"should auto-adjust to 24-hour time settings"_, without the AM and PM buttons and with the inner dial.
  - _Behavior_: scroll values _"snap into place when released"_, and a tap on the value above or below goes to it. The dial opens on the hour, and goes to the minutes once the hour is chosen. **OK** confirms. **Cancel** and the scrim _"dismisses the changes and closes the modal"_. Errors are below the picker, with the invalid field in the error colours.
  - _Adaptive design_: scroll and input fields fill their container evenly. A dial picker swaps its orientation, or becomes another picker, and isn't cut off or scrolled.
  - _Accessibility_: targets of 48dp. Up and down move to the previous and the next option of a scroll field. On the dial, Right and Down go clockwise, and Left and Up counter-clockwise. Enter on a field moves to the dial, and Enter confirms. The first focus is on the hour. AM and PM are a radio group.
- **The store.** `md.comp.time-pickers` is the expressive set, 56 tokens and none deprecated. It gives no colour, type, shape or outline for the hour and minute fields, no error or disabled value, and no elevation. `md.comp.time-input` and `md.comp.time-picker` are the baseline sets, which `repo:RD-90` property 1 leaves out.
- **material-x at `a016182f9`:** `mx-slider` is a native range whose value is the user's (`RD-55`). `mx-dialog` (`RD-151`) opens, closes and reports as the time picker's dialog has to. The package ships no text of its own, and a page's attribute, such as `removelabel`, names a part. `repo:RD-197` makes `@ydinjs/drag` a required peer with the bottom sheet.
- **`Temporal`** exists in the three engines and in Node.js 26.13.1. Safari has it from 27.3 (the owner and the coordinator, 2026-12-22), and the macOS image of the scheduled Safari run doesn't have that version yet. Under Q2 (a) nothing here depends on it.
- **This unit's probe,** in Playwright's Chromium 158, Firefox 159 and WebKit 27.2: [`probes/platform.ts`](probes/platform.ts), output in [`checks/platform.txt`](checks/platform.txt). The three engines read the same, unless a bullet names one:
  - `Intl` gives each language's clock, its two periods, and the names of the hour, the minute and the period. English of the United States, Korean, Arabic and Hindi use 12 hours. British English, German, Russian and Japanese use 24;
  - a field of 61 rows with mandatory snapping, rewritten around its value at `scrollend`, keeps the value after a wheel, six quick wheels, a click on the next row and two quick arrow keys. WebKit fires one `scrollend` 9.5px before the row's place, and the rewrite ends at the right value;
  - **a field that is created in a closed dialog is wrong when the dialog opens:** it draws 02 with the value 7, because a scroll position can't be set without a box. Placing the field again after the opening repairs it. One that had a box before it was hidden is right when it is shown;
  - the first placing fires a `scrollend` with no user behind it, so `change` can't be that event alone;
  - a wheel that began on the page doesn't change the time when the pointer crosses the field. A wheel that begins on the field changes it. In Firefox, a wheel just after one of the page still scrolls the page;
  - a click on the field can focus the range over it, and `focus()` on the host reaches the hour. Tab goes to the hour, the minute and the period, and an arrow chooses the other period. Chromium's tree has two sliders, a radio group and two radios, and none of the rows.
- **Not read:** how far a fling goes on a phone, because headless Chromium gives the touch no inertia. Safari itself, a screen reader, and the drag of the dial.

## The elements

|  | `mx-time-picker` | `mx-modal-time-picker` |
| --- | --- | --- |
| Entry | `time-picker/time-picker` | `time-picker/modal-time-picker` |
| Category | Native control, with two inputs | Native container, a `<dialog>` |
| Attributes | `value`, `mode="scroll\|input"`, `hourcycle="auto\|h12\|h23"`, `inputlabel`, `pickerlabel`, `name`, `disabled`, `error` | `value`, `mode="dial\|scroll\|input"`, `hourcycle`, `orientation="auto\|vertical\|horizontal"`, `inputlabel`, `pickerlabel` |
| Read too | The nearest `lang`, and the host's `aria-label` and `aria-labelledby` | The nearest `lang`, and the host's `aria-label` |
| Properties | Each attribute's, and `Validatable`'s | Each attribute's, `open` (read-only) and `returnValue` |
| Methods | `Validatable`'s | `showModal()`, `close(returnValue?)`, `requestClose(returnValue?)` |
| Events | `input`, `change`, `invalid` | `change`, `cancel`, `close` |
| Custom states | `focus-visible` (`repo:RD-203`), `error` | — |
| Slots | `support` | `confirm`, `cancel` |
| Parts | `impl`, the hour's input | `impl`, the dialog |

A page writes, for example:

```html
<mx-time-picker
  name="alarm"
  value="07:30"
  aria-label="Alarm"
  inputlabel="Type the time"
  pickerlabel="Scroll the time"
></mx-time-picker>

<mx-modal-time-picker
  id="start"
  value="07:30"
  aria-label="Start time"
  inputlabel="Type the time"
  pickerlabel="Use the dial"
>
  <span slot="confirm">OK</span>
  <span slot="cancel">Cancel</span>
</mx-modal-time-picker>
```

```js
// `change` is enough where an OK on an unchanged time means nothing new.
start.addEventListener('close', () => {
  if (start.returnValue) {
    addAlarm(start.value);
  }
});
```

## Tokens

**`md.comp.time-pickers`,** every token. `dial.vertical.scroll-field.container.width` is the field's width beside a 24-hour vertical dial, whose redline has no period selector. `scroll-field.container.width` and `.height` are minimums in the page and sizes in the dialog.

**By name,** where the set gives nothing. The colours are from the page's _Color_ lists and its _States_ image. The types and the field's shape are measured on the _Measurements_ images: digits 40.5px tall for the chosen value, about four fifths of that for the values beside it, and a corner of 16px. P1 checks them beside the images.

| Part | Token |
| --- | --- |
| Field container | `md.sys.color.surface-container-lowest` |
| Field shape | `md.sys.shape.corner.large` |
| Chosen value | `md.sys.typescale.emphasized.display-large`, `md.sys.color.on-surface` |
| Values above and below | `md.sys.typescale.display-medium`, `md.sys.color.outline` |
| Active input field and pressed toggle | A 2px outline and the value in `md.sys.color.primary` |
| Error | `md.sys.color.error-container`, `on-error-container`, and `error` for the outline |
| `support` | `md.sys.typescale.body-small`, `md.sys.color.on-surface-variant`, and `error` with `error` |
| Scrim and elevation of the dialog | `md.sys.color.scrim` at 0.32 and `md.comp.dialog.container.elevation`, as `mx-dialog` |

**Literals,** each with `source`, `reviewed` and `reason` in its row:

- the height of the fields in the page in 12 hours, 140px at least (_Inline time picker_'s image), which holds the two periods and the toggle. In 24 hours it is the token's 120px, as the image of the 24-hour scroll picker draws it;
- the distance between two values, 60px in a field of 140px and 52px in one of 120px, from the same images. At 60px it is `inline.scroll-field.items.gap` between the digits themselves;
- the radius of the dial's rings to the middle of a number, 101px and 73px, from the images of the dial;
- the disabled opacity, 0.38, which the _States_ image shows with no number. The row cites the disabled content of another control's set;
- the 24px at the dial's centre that chooses nothing, which is this plan's own.

**Icons:** `keyboard`, `schedule` and `swipe_vertical`, each in an `mx-icon`. The dialog's buttons are `mx-button` with `color="text"`.

## Prototype P1

**Why a prototype.** The scroll fields and the dial are interaction. A finger, a mouse and a keyboard judge them, and the open choices change the elements' structure. P1 tests the design before the rows and the full suite make changing it expensive.

**The task, for an implementer on this branch.** It may start after the owner's answers. It writes its hooks as `repo:RD-205` says and may copy `mx-dialog`'s code for opening and closing. If the bottom sheet isn't on `main` yet, P1 lists `@ydinjs/drag` as the optional peer that it is today.

1. **Both elements at their source paths,** `packages/material-x/src/time-picker/`, with styles from `md.comp.time-pickers` and a stories file:
   - the scroll and the input picker in the page, in 12 and 24 hours, narrow and wide, in a form, and in a page long enough to scroll past them;
   - the dialog in its three modes, in 12 and 24 hours, vertical and horizontal, opened from a button that shows the chosen time;
   - the scroll picker in a page's popover;
   - one of each with `lang="ru"` and in right-to-left text.
2. **Probes, with their readings in this directory,** in Chromium, Firefox and WebKit:
   - **the rows of a field:** 30 above and below the value, against another number that the owner's phone suggests. How far a hard fling goes on a phone is the owner's reading, and the story prints it;
   - **the field that is first drawn hidden:** the mechanism that places it, for a closed dialog, a closed popover and `hidden`;
   - **a value set by the page while the field moves,** and a key while it moves;
   - **the dial's drag on `draggable`:** a press, a drag past the inner ring and back, Escape during it, and a release outside the window;
   - **the hand:** at a minute between two numbers, the numbers that it covers partly. The candidates are the covered numbers in `on-primary`, and a copy of the ring clipped to the hand;
   - **the change of mode in the dialog,** with and without an animated height.
3. **A short report** here: what was chosen and why, the source paths, the commit, the launch command (`aube exec just docs-dev` from `packages/material-x`), what is missing, known defects, and a Brotli reading of both entries and of `complete`. Observations and estimates are kept apart.

**Not owed at P1:** the rows below, the visual baselines, the documentation beyond the stories, forced colors, validation, and the suites that list elements.

**What the owner evaluates:** the two elements and their attributes, the feel of the scroll fields on a phone and with a wheel, ArrowUp as _previous_, a scroll field that takes the page's wheel, the dial's press and drag, the hand, and the size. The implementer stops at P1.

## Required properties and their witnesses

**A draft,** which the amendment after P1 fixes. Rows name no engine. A spec row compares with tproc's values, or with a literal that cites the official page.

| # | Property (`RD-219`) | Witness |
| --- | --- | --- |
| T1 | **The value** (3, 4). `07:30` and `07:30:00` read `07:30`. Without the attribute it is `00:00`. The attribute is followed until a user's change or a write, and again after a form reset. The form submits `HH:mm` in both clocks | A browser row per case |
| T2 | **The events** (14). A real wheel, a press on the next value, a key, a chosen period and typed digits fire `input` with the new value and then `change`. The page's write, the first drawing, and a picker that is hidden and shown fire neither | Browser rows with real input. The first fails if `change` is `scrollend` alone |
| T3 | **The field is right when it is drawn** (7). Created in a closed dialog, in a closed popover and under `hidden`, and changed there, the field draws its value in the middle once it is shown | A browser row per case, which reads the row at the field's middle. It fails without the placing at the first box |
| T4 | **The values repeat** (7). From 59, the next is 00, and the hour stays. From 11 in the morning, the next is 12, and the period stays. In 24 hours, 23 is followed by 00 | A browser row with real keys and a real wheel |
| T5 | **Typing** (8). `1`, `9` in 12 hours leaves 1. `6`, `0` in the minutes leaves 6. An emptied field keeps the value and shows it after the focus leaves. Two digits in the hour focus the minute | Browser rows with real keys |
| T6 | **The mode** (5). The toggle switches it and keeps the time and the attribute, returns to the mode before `input`, and has `inputlabel` or `pickerlabel` as its name. A write of `mode`, and the next opening of the modal picker, start again from `mode` | A browser row per element |
| T7 | **The clock and the names** (6). With `lang` of a 12-hour and of a 24-hour language on the picker, on an ancestor and on the host of a shadow root around it, with `hourcycle` against each, and after the picker's own `lang` changes: the period selector, its two texts, and the names of the fields equal `Intl`'s | A browser row. It fails if the browser's language is used in place of `lang` |
| T8 | **Keyboard and roles** (13). Tab goes through the hour, the minute, the period and the toggle. The arrows act as property 13 says, also in right-to-left text | Browser rows with real keys, and Chromium's tree for the roles and names |
| T9 | **The dial** (9). A real press at each number chooses it, in both rings, and goes to the minutes. A real drag chooses 07 minutes. A press at the centre chooses nothing. Escape during a drag returns to the time before it, and the dialog stays open. The hand crosses from 11 to 1 by the shorter arc | Browser rows with real input |
| T10 | **OK, _Cancel_ and dismissal** (10, 11). OK sets `value`, fires `change` and then `close`, and `returnValue` is the time. An OK on an unchanged time fires `close` alone, with the same `returnValue`. _Cancel_, Escape and the scrim fire `cancel` and close with `""`, and `value` stays. A prevented `cancel` keeps the dialog and its time. The next opening starts from `value` | Browser rows with real input |
| T11 | **The first focus** (10) is the hour, in each mode | A browser row |
| T12 | **The orientation** (12). In windows of 412×915, 915×412 and 1200×800, `auto` is vertical, horizontal and vertical, and nothing of the dialog is outside the window. The other keywords hold in each | A spec row per window |
| T13 | **Sizes and colours.** Each token of the set, the names and the literals above, in both clocks and orientations. The fields share a wider container evenly. AM, PM and the toggle take presses in 48px (`repo:RD-95`) | Spec rows |
| T14 | **`error`, `support` and `disabled`** (15). The fields draw the error colours, are announced as invalid and are described by the slot's text. Disabled, no input changes the value | A spec row and a browser row |
| T15 | **Reduced motion and forced colors.** The hand, the periods' corners and the field's own scrolling take no time. The fields, the dial and the dialog have an edge, and the hand and the chosen period are in `Highlight` (`repo:RD-123`, `repo:RD-148`) | Browser and spec rows, and the suites that list elements |

**Mutations for the implementer's report:** the placing at the first box removed (T3), `change` fired from each `scrollend` (T2), `lang` ignored (T7), the drag treated as a release on Escape (T9), `value` written before OK (T10), and the hand turned by the plain difference of the angles (T9).

**Visual rows,** drafted: the scroll and the input picker in 12 and 24 hours; the dialog with a vertical and a horizontal dial in 12 and 24 hours, and in `input`; an error; keyboard focus on the hour and on the dial; and forced colors. The pull request opens with `record-baselines`.

## Work

After P1's checkpoint and the amendments, the branch merges `main` with the units that production waits for. Then:

1. `src/time-picker/`: the two elements, their templates and styles, the hooks in `hooks/`, and one included template for the fields and one for the period selector. The hook that opens and closes a dialog is `core/utils/`'s when `mx-dialog` uses it too.
2. `files.json`, `react.ts` and the exports through the usual build.
3. The rows, the visual rows, and the suites that list elements. A prerendered picker keeps what the user entered before its script ran, as `repo:RD-189` says of the slider, and has a row there.
4. **`time-picker.mdx` and `modal-time-picker.mdx`:** which picker to choose, and that a page prefers the one in the page; `lang` and `hourcycle`; `returnValue` at `close`; the scroll picker in a popover; a date and a time together with `toPlainDateTime()`; a page's own rule with `error` and `support`; a menu or a button group where only some times are allowed; and the known limits.
5. A report here, and `RD-219`'s status sentence once the pull request has its number.

**The implementer stops and returns to the architect if** a row needs an engine condition other than the tree's and the forced-colors rows, the dial needs something that `draggable`'s public API doesn't offer, a fling can end on a row that isn't a value, or the dialog can't share `mx-dialog`'s hook without changing `mx-dialog`.

**Size.** No limit applies before the first release (`repo:RD-24`). The report gives Brotli for each entry and for `complete`, by composition. P1's reading gives the first figure, so this plan states none.

## With the date pickers (#936)

Mx Architect B plans them on `material-x/date-pickers-1`. A page meets both families in one form, so this plan follows `repo:RD-217` and `repo:RD-218`, read at `38ca5791d`:

| Subject | Both families | Where they still differ |
| --- | --- | --- |
| The modal picker | An element of its own, `mx-modal-…`, with `showModal()` | — |
| Whose value | The user's. OK makes it the value | The time picker also sets `returnValue`, because a time is never empty |
| Language | The nearest `lang`, else the browser's | — |
| The page's texts | Slots for the buttons `confirm` and `cancel`, attributes for a button that shows only an icon | — |
| `mode` | What an opening starts with. The user's switch doesn't write it | The keywords |
| Type of `value` | — | `Temporal.PlainDate` there, and a string here (Q2). `RD-217` property 1 leaves the time to this plan |
| Digits | — | The locale's there, and 0 to 9 here |
| Layout | — | The page chooses the range picker's there, and `auto` chooses the dial's here (Q4) |

**The table of the date pickers' plan holds this plan's first draft.** Mx Architect B sent it before these changes, so its column on the time pickers is out of date. An answer of the owner's to Q3 or Q5 here, or to Q4 or Q2 there, is for both families, and each decision is amended with it.

## The owner's questions

`RD-219` writes the recommended option of each. None is answered yet.

### Q1 — Is the modal time picker an element of its own?

- **(a) Recommended: yes, `mx-modal-time-picker`,** with its own native dialog. Material gives it its own container, and one row with the toggle, _Cancel_ and _OK_. A page writes one element and reads one result. It is an exception to your rule that a component is built from the listed component's element (`RD-90` property 3), because Material lists dialogs.
- **(b) One element, `mx-time-picker`,** that a page either shows or opens with `showModal()`. One name to learn. Half of its attributes and events have no meaning in each use, and each page loads the dial.
- **(c) The page puts `mx-time-picker` in its own `mx-dialog`,** which keeps the rule. The page writes the buttons and holds the time until OK. The result has `mx-dialog`'s look and not Material's time picker, and the dial would be available outside a modal.

### Q2 — What type is `value`?

You asked for `Temporal` in the date picker. You said nothing about the time.

- **(a) Recommended: a string, `07:30`.** It is what a form and an attribute hold. `date.toPlainDateTime(picker.value)` takes it as it is, and `String(plainTime)` sets it. The picker works before Safari 27.3.
- **(b) `Temporal.PlainTime`,** with the string only in the attribute and the form. The date and the time pickers then have the same kind of value. The picker needs Safari 27.3, and the scheduled Safari run can't test it until GitHub's image has that version.

### Q3 — Does the picker keep the time that the user chose?

A component's state is the page's, and the text fields and the slider are the exceptions. The date pickers' Q4 asks the same.

- **(a) Recommended: yes, as the slider,** in the page and after OK in the modal picker. The browser itself scrolls the field and types the digits. A page reads `value` and may set it.
- **(b) In the modal picker, no:** the page sets `value` from what OK reports. It keeps the principle there. The two pickers then differ, and a page that forgets the step opens the old time again.

### Q4 — Who chooses the dial's orientation?

A vertical dial is 472px tall, and a phone in landscape is about 400px. Until now the page has chosen a layout by its window, as for `mx-dialog` and the navigation bar.

- **(a) Recommended: `orientation="auto"` by default.** The dialog is horizontal where the vertical dial doesn't fit, and the page can still choose. A page that forgets the case doesn't cut the dial off, which Material forbids.
- **(b) The page always chooses,** and vertical is the default, as for the other layouts. Each page needs its own media query.

### Q5 — Which language does a picker use?

It is the date pickers' Q2, and one answer is for both.

- **(a) Recommended: the nearest `lang`,** its own, else its closest ancestor's, else the browser's. A German page shows a 24-hour clock with nothing to write. It is an exception to your rule that a component reads nothing outside itself (`RD-125`), for that one attribute.
- **(b) Its own `lang`, else the browser's.** It keeps the rule. A page that forgets the attribute shows AM and PM in a German page to a user with an American browser, and its developer doesn't see it.
