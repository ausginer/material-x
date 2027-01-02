# `mx-time-picker` and `mx-modal-time-picker` — plan

**Status: decided as [`repo:RD-219`](../decisions/RD-219.md), with the owner's answers of 2026-12-22 and a prototype checkpoint before the production design. The owner accepted P1 on 2026-12-25 ([his evaluation](prototype-p1.md#the-owners-evaluation)), he answered [Q7](#q7--does-a-phone-on-its-side-get-the-dial) the same day, and the rows below are fixed. He answered [Q8](#q8--what-does-the-dial-do-where-a-phone-enlarges-every-text) on 2027-01-01, and no question is open. The rows T20 to T22, for Enter in a form, came the same day with `RD-219`'s third amendment.** Written by the architect on 2026-12-22, on the coordinator's task for #939, a member of epic #420, on `material-x/time-pickers-1` from `main` at `a016182f9`. Where the decision and this plan differ, the decision governs. Size: large.

**What comes next:** production, in two units of the implementer's and five sessions ([_Work_](#work)). Material's scroll field is a component of its own, as the owner required on 2026-12-22 after he looked at P1, and the pickers are built on it. Everything that the plan waited for is on `main` at `99a70c674`: `mx-scroll-field` (#956, [`repo:RD-225`](../decisions/RD-225.md), implemented by #1205), core's hook for Enter ([`repo:RD-251`](../decisions/RD-251.md), #1144), and the hooks that open, close and fade a dialog, which `mx-dialog` uses. The modal date picker (#1178) is on `main` too since `6f0d77d17`, with the code that both families share ([_With the date pickers_](#with-the-date-pickers-936)). **So session 1 can start now,** and [_What still changes around the time pickers_](#what-still-changes-around-the-time-pickers) holds none of it.

**Amended 2026-12-26 by the architect,** on the owner's answer to Q5 of the date pickers' plan, which is for both families: the dialog's two fields set `enterkeyhint="done"` in `input`, where Enter is _OK_, and nothing else sets a hint. `RD-219`'s amendment of that day has the property, and the row T23 is new. It needs `mx-scroll-field` to pass the attribute to its text field, which `RD-225` property 7 has since its amendment of the same day.

**Brought up to date for production 2026-12-31 by the architect,** on the coordinator's task, on this branch at `2969ae172`, with `main` at `99a70c674` merged in. **The records of `proto/time-pickers-1` at `271bc8f3d` came without the prototype's code.** That branch's commits after `2969ae172` that change only `.plan/` were cherry-picked in their order. Of `44f931770`, which also has P1's code, only the probe and its readings, `probes/p1.ts` and `checks/p1.txt`, were taken, in a commit of their own before them. So `.plan/` here equals `271bc8f3d`'s before this change, and `packages/` equals `main`'s. P1's code stays on `proto/time-pickers-1`, where the implementer reads it. `RD-219` is amended the same day: property 10 names `mx-dialog`'s fade and what a removal does, property 13 says that the picker counts as one text field of its form in either mode, and property 16 says what `focus()` reaches. `repo:RD-125` names property 6's read of `lang`. The rows T11 and T17 change, T24 to T26 are new, and [_Work_](#work) has the units. Material's page didn't change ([_Readings_](#readings)).

**Brought up to `main` 2027-01-01 by the architect,** on the coordinator's task, with `main` at `6f0d77d17` merged in. `RD-219` is amended the same day: property 11 on an OK during a movement, property 12 on the width, property 13 on a held key, and the new property 17 on enlarged text. The rows T10, T13 and T19 change, T27 and T28 are new, and Q8 was a question to the owner. `support` takes the text fields' new type ([_Tokens_](#tokens)). The sessions stay as they were but for these rows.

**Amended again 2027-01-01 by the architect,** on the owner's answer to Q8. `RD-219` property 17 has it: the dial's numbers grow with the user's text size, the 24 hours up to 130%, and the large hour and minute and the colon keep their size. T27 and its mutations change, and sessions 2 and 4 wait for nothing. A sentence of Q8 was wrong and is [corrected](#q8--what-does-the-dial-do-where-a-phone-enlarges-every-text).

**Amended 2027-01-02 by the architect,** after the feature proof of `mx-time-picker` and its repair in #1403. `RD-219` property 5 says what a write of `mode` is, so T6 reads an equal write. T29 is new, because no row read property 6's sentence on right-to-left text (`reviewer-4`). Session 5 has both for the modal picker.

## Readings

- **The page** [`components/time-pickers`](https://m3.material.io/components/time-pickers/specs), in the spec copy at release `2026-12-01_23-50-07`, with its images:
  - _Overview_ and _Guidelines_: three pickers. **Scroll** and **input** are in the page or modal, and **dial** is modal only. _"Whenever possible, place time pickers inline"_. _"Only use for selecting hours and minutes"_, and _"only use time pickers when any time can be chosen, down to the minute"_. The expressive update of October 2026 added the scroll picker and removed the label _Select time_.
  - _Toggling_: a keyboard icon goes to input, a clock icon back to the dial, and a swipe icon back to the scroll fields. _"An icon button must be present"_.
  - _24-hour time selection_: the picker _"should auto-adjust to 24-hour time settings"_, without the AM and PM buttons and with the inner dial.
  - _Behavior_: scroll values _"snap into place when released"_, and a tap on the value above or below goes to it. The dial opens on the hour, and goes to the minutes once the hour is chosen. **OK** confirms. **Cancel** and the scrim _"dismisses the changes and closes the modal"_. Errors are below the picker, with the invalid field in the error colours.
  - _Adaptive design_: scroll and input fields fill their container evenly. A dial picker swaps its orientation, or becomes another picker, and isn't cut off or scrolled.
  - _Accessibility_: targets of 48dp. Up and down move to the previous and the next option of a scroll field. On the dial, Right and Down go clockwise, and Left and Up counter-clockwise. Enter on a field moves to the dial, and Enter confirms. The first focus is on the hour. AM and PM are a radio group.
- **The store.** `md.comp.time-pickers` is the expressive set, 56 tokens and none deprecated. It gives no colour, type, shape or outline for the hour and minute fields, because they are `md.comp.scroll-field`'s, no error value and no elevation. `md.comp.time-input` and `md.comp.time-picker` are the baseline sets, which `repo:RD-90` property 1 leaves out.
- **material-x at `a016182f9`:** `mx-slider` is a native range whose value is the user's (`RD-55`). `mx-dialog` (`RD-151`) opens, closes and reports as the time picker's dialog has to. The package ships no text of its own, and a page's attribute, such as `removelabel`, names a part. `repo:RD-197` makes `@ydinjs/drag` a required peer with the bottom sheet.
- **`Temporal`** exists in the three engines and in Node.js 26.13.1. Safari has it from 27.3 (the owner and the coordinator, 2026-12-22), and the macOS image of the scheduled Safari run doesn't have that version yet. The pickers need it (`repo:RD-217`).
- **`Temporal.PlainTime`** in Playwright's three engines: [`probes/plain-time.ts`](probes/plain-time.ts), output in [`checks/plain-time.txt`](checks/plain-time.txt). They read the same. `String()` of 07:30 is `07:30:00`, and `toString({ smallestUnit: 'minute' })` is `07:30`. `PlainTime.from()` takes `07:30:15` and an ISO date with a time, and throws for `7:30`, `24:00`, `07:60` and an empty text.
- **The window of a phone in landscape:** Playwright's table of devices gives 293 to 411px of height for the page's window ([output](checks/landscape.txt)). 376px, the height of the horizontal dialog, fits on the largest, such as an iPhone 17 Pro Max (390px) and a Pixel 8 Pro (396px), and not on an iPhone 17 (352px) or a Pixel 8 (360px). That table isn't a reading of a phone.
- **The dialog's sizes,** from the redlines of _Measurements_: 304 by 472px with a vertical dial, 572 by 376px with a horizontal one, and 304 by 200px for the scroll and the input picker.
- **This unit's probe,** in Playwright's Chromium 158, Firefox 159 and WebKit 27.2: [`probes/platform.ts`](probes/platform.ts), output in [`checks/platform.txt`](checks/platform.txt). The three engines read the same, unless a bullet names one:
  - `Intl` gives each language's clock, its two periods, and the names of the hour, the minute and the period. English of the United States, Korean, Arabic and Hindi use 12 hours. British English, German, Russian and Japanese use 24;
  - a field of 61 rows with mandatory snapping, rewritten around its value at `scrollend`, keeps the value after a wheel, six quick wheels, a click on the next row and two quick arrow keys. WebKit fires one `scrollend` 9.5px before the row's place, and the rewrite ends at the right value;
  - **a field that is created in a closed dialog is wrong when the dialog opens:** it draws 02 with the value 7, because a scroll position can't be set without a box. Placing the field again after the opening repairs it. One that had a box before it was hidden is right when it is shown;
  - the first placing fires a `scrollend` with no user behind it, so `change` can't be that event alone;
  - a wheel that began on the page doesn't change the time when the pointer crosses the field. A wheel that begins on the field changes it. In Firefox, a wheel just after one of the page still scrolls the page;
  - a click on the field can focus the range over it, and `focus()` on the host reaches the hour. Tab goes to the hour, the minute and the period, and an arrow chooses the other period. Chromium's tree has two sliders, a radio group and two radios, and none of the rows.
- **Not read:** how far a fling goes on a phone, because headless Chromium gives the touch no inertia. Safari itself, a screen reader, and the drag of the dial.
- **The spec copy of 2026-12-17** (#1286, on `repo/spec-rows-1` at `6cbe9c4ec`). The time pickers' page there has the release `2026-12-17_12-20-16`. Against the copy above, its text, tables, images and token values are the same: the diff adds the copy's markers of rows and cells around the figures, and changes the line that names the release. The store's release is `2026-12-01_23-50-07` in both. So nothing in this plan changes. A spec row cites the release that the copy on `main` names when the row is written.
- **`main` at `99a70c674`,** read from the code and the decisions:
  - **`mx-scroll-field` has what `RD-219` expects of it** (`RD-225`). `min`, `max`, `step`, `loop` and `mindigits` give the lists 0 to 23, 1 to 12 and 0 to 59 in two digits. `mode` is the page's, and `focus()` in the task that writes it reaches the new control. A host `aria-label` names the control, and `error` and `disabled` are the page's. Enter or Space opens a typing, and Escape takes it back. In `input`, Escape is left to the dialog around the field. `--_items-gap` sets the distance between values, and the package-internal `onTypedComplete` tells the picker that two digits were typed, also when they are the hour that it had. The host's `enterkeyhint` is its text field's, in both modes (property 7, amended 2026-12-26).
  - **What the field now does itself:** it shows its value when it is first drawn hidden, so the closed dialog of this plan's probe is the field's concern. One movement gives one `change`, after 200ms of rest (property 11), so P1's 40 `change` events of a long wheel in Firefox are gone.
  - **Enter in a form.** `useImplicitSubmission` takes an element around several typed fields, and counts its host among the form's text fields while that element isn't `hidden` (`RD-264`). The field prevents the `keydown` of the Enter on its range and of the Enter that ends a typing, so neither gives a `keypress` that the hook reads. A field in the picker's shadow tree has no form, so its own hook submits nothing, and the picker's submits.
  - **The dialog.** `src/core/utils/useDialogLayer.ts` and `useDialogEvents.ts` open, close and fade `mx-dialog` in its layer (`RD-151` properties 2, 11 and 14). The modal date picker uses them as they are.
  - **`repo:RD-228`** lists the time pickers already: the time is the user's (point 1), the modal picker's open state is the component's (point 3), and the view that the user switches is the component's until the page writes `mode`. **`repo:RD-125`**'s ninth exception is the scroll field's read of `lang`, and the pickers' read is a tenth, named with this change.
  - **A window's layout in a sheet.** The modal date picker reads its low window with `matchMedia` in script, because WebKit gives an element that joins the page a media query's result from before the window changed, and Firefox one that joins it again ([its code at `86def4f64`](https://github.com/ausginer/material-x/blob/86def4f64/packages/material-x/src/date-picker/hooks/useLowLayout.ts), with WebKit's bug 328087). That is #1178's reading, not this plan's. Property 12's room and lower dialog are such layouts.
- **Every text enlarged,** 2027-01-01, in Playwright's Chromium 158 with the emulation of a phone, the only one that does it. Read over P1 on `main`'s code at `6f0d77d17`, with `text-size-adjust` at 100%, 130% and 200% ([probe](probes/enlarged-text.ts), [output](checks/enlarged-text.txt)). P1 has fields of its own, so the output reads them growing and kept at their size, as `RD-293` has it:
  - at 130%, every text is whole and nothing overlaps;
  - **AM and PM** are 50px wide at 200%. The dialog's 56px hold them, and the 40px in the page don't. Some languages are wider at 100% already, such as _priešpiet_ with 64px and Latvian's _priekšp._ with 60px, where the page asks for 12 hours;
  - **the dial in 12 hours, and its minutes in both clocks,** are whole at 200%: no two numbers overlap ([picture](checks/enlarged-dial-24h-minutes.png));
  - **the hours of the dial in 24 hours aren't:** 19 pairs of numbers have boxes that overlap, and 10 and 22, or 3 and 15, run into each other ([picture](checks/enlarged-dial-24h-hours.png));
  - **the dial's hour and minute** are 134px high at 200%, in a box of 120px, and the vertical dialog grows to 363px. Kept at their size, each dialog keeps its size too;
  - **the colon** at 200% goes under the minute's field;
  - the heights of the two dialogs, 472 and 376px, are the same at each size of the text. The lower dialog isn't read, because P1 doesn't have it.
- **Enter held for 16 `keydown` events on the button that opens the dialog,** in the three engines, the same in each ([probe](probes/held-enter.ts), [output](checks/held-enter.txt)). P1 in `dial` opens three times and confirms twice, and in `input` it opens and closes up to 15 times. The modal date picker of `main` opens once in `calendar`, whose days ignore a repeat, and opens and closes 8 times in `input`.
- **The user's text size in a style sheet,** 2027-01-01. Chromium has `env(preferred-text-scale)` from version 138, and Safari and Firefox don't ([support](https://caniuse.com/mdn-css_types_env_preferred-text-scale), [explainer](https://drafts.csswg.org/css-env-1/explainers/env-preferred-text-scale.md)). Read in Playwright's Chromium 158 with the emulation of a phone and of its text size ([probe](probes/preferred-text-scale.ts), [output](checks/preferred-text-scale.txt)):
  - a `text-size-adjust` that is calculated from the variable enlarges a text by it, with limits, and replaces what the page sets: at a text size of 200%, a limit of 1.3 gives 130% on a page with `text-size-adjust` unset, at 100% and at 200%;
  - **with a variable that the browser doesn't know and no fallback, the declaration counts as not written,** and the text inherits the page's `text-size-adjust`. With a fallback of 1 the text keeps its size;
  - a page's `text-size-adjust` doesn't change the variable;
  - the emulation changes the variable only in a document that has `<meta name="text-scale" content="scale">` itself. In a frame, the meta of the page around it isn't enough, and Vitest's tests run in a frame.
- **The largest size of the 24 hours,** 2027-01-01: a drawing of the dial, 256px with its rings at 101 and 73px, in Chromium 158 with a fallback font for Roboto ([picture](checks/enlarged-dial-24h-sizes.png)). At 20.8px each number is apart, at 22.4px 10 and 22 nearly touch, and at 24px they run together. P1 at 130% has no overlap either.
- **Not read:** a real phone with enlarged text, what the variable is there, and a key that is held on a scroll field in the page.

## What still changes around the time pickers

Read on 2027-01-01. **No session waits for any of it,** and one sentence of T27 does. The branch merges `main` before each session, and before each unit's feature proof.

| What | Where | What the time pickers need of it |
| --- | --- | --- |
| A movement goes on when the page disables and enables the field or changes its list (#1291, #1271) | PR #1354, `material-x/scroll-field-moves-1` at `4c6250083` | Nothing. The picker changes a field's list only with the clock. An hour that both clocks write the same, such as 7, keeps its movement, and another one is the picker's write. T4 holds either way |
| Quick keys that turn back, in Firefox (#1272) | PR #1379, `material-x/scroll-field-keys-1` at `62a2fba95`, on top of #1354 | Nothing. Until it merges, a row of the pickers doesn't send quick keys that turn back, because Firefox can then end on another number. T2, T4 and T8 need none |
| The numbers keep their size where every text is enlarged (#1348, [`RD-293`](https://github.com/ausginer/material-x/blob/material-x/scroll-field-digits-1/.plan/decisions/RD-293.md)) | `material-x/scroll-field-digits-1`, a decision without code, after #1354 and #1379 | The fields' part of property 17. Until it merges, the fields cut their enlarged numbers in the pickers as everywhere, and two of them are too wide for the dialog in a window of 412px. So T27's sentence on the window is written once #1348 is on `main`, and the rest of the row reads the picker's own texts |
| The text fields' new look (#1300, [`RD-295`](https://github.com/ausginer/material-x/blob/material-x/fields-expressive-1/.plan/decisions/RD-295.md)) | `material-x/fields-expressive-1` at `45eafb0ee`, a plan without code | Almost nothing. The hour and the minute are `mx-scroll-field`, which its property 15 leaves out, and keep the look of `md.comp.scroll-field`, also while they are typed in. Only `support` follows it, to match the text field beside it ([_Tokens_](#tokens)). T22 and T26 use a text field for its keys and not for its look |

**The files don't meet.** These units change `src/scroll-field/hooks/useScrolling.ts`, `scroll-field.ts`, its sheets and the text fields' sheets. Session 1 changes one file of the scroll field, `hooks/useDecimalSeparator.ts`, which none of them does.

## The elements

|  | `mx-time-picker` | `mx-modal-time-picker` |
| --- | --- | --- |
| Entry | `time-picker/time-picker` | `time-picker/modal-time-picker` |
| Category | Composite, whose host is its box (`repo:RD-226`) | Native container, a `<dialog>` |
| Attributes | `value`, `mode="scroll\|input"`, `hourcycle="auto\|h12\|h23"`, `inputlabel`, `pickerlabel`, `name`, `disabled`, `error` | `value`, `mode="dial\|scroll\|input"`, `hourcycle`, `orientation="auto\|vertical\|horizontal"`, `inputlabel`, `pickerlabel` |
| Read too | The nearest `lang`, and the host's `aria-label` and `aria-labelledby` | The nearest `lang`, and the host's `aria-label` |
| Properties | Each attribute's, and `Validatable`'s | Each attribute's, `open` (read-only) and `returnValue` |
| Methods | `Validatable`'s | `showModal()`, `close(returnValue?)`, `requestClose(returnValue?)` |
| Events | `input`, `change`, `invalid` | `change`, `cancel`, `close` |
| Custom states | `focus-visible` (`repo:RD-203`), `error` | — |
| Slots | `support` | `confirm`, `cancel` |
| Parts | — | `impl`, the dialog |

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
  pickerlabel="Choose the time"
>
  <span slot="confirm">OK</span>
  <span slot="cancel">Cancel</span>
</mx-modal-time-picker>
```

```js
// `day` is a Temporal.PlainDate, such as a date picker's value.
start.value = Temporal.Now.plainTimeISO().add({ hours: 1 });

// `change` is enough where an OK on an unchanged time means nothing new.
start.addEventListener('close', () => {
  if (start.returnValue === 'confirm') {
    addMeeting(day.toPlainDateTime(start.value));
  }
});
```

## Tokens

**`md.comp.time-pickers`,** every token. `dial.vertical.scroll-field.container.width` is the field's width beside a 24-hour vertical dial, whose redline has no period selector. `scroll-field.container.width` and `.height` are minimums in the page and sizes in the dialog.

**The fields' looks are `mx-scroll-field`'s,** by the tokens of its plan: the container's colour and shape, the two types, the colours, the outline, the states and the error. The picker sets three things on a field: its width, its height, and the distance between two values, `inline.scroll-field.items.gap`, in the page.

**By name,** where the set gives nothing. The colours are from the page's _Color_ lists and its _States_ image.

| Part | Token |
| --- | --- |
| The dial's hour and minute | As a scroll field, and the pressed one as a typed field: they are toggle buttons of the picker's own, and not fields |
| `support` | `md.comp.text-fields.supporting-text.type` and `.color`, and `md.comp.text-fields.error.supporting-text.color` with `error`. So it is 11px at the weight 500, as `RD-295` property 4 has it for a text field in the same form. It was `md.sys.typescale.body-small` until 2027-01-01 |
| Scrim and elevation of the dialog | `md.sys.color.scrim` at 0.32 and `md.comp.dialog.container.elevation`, as `mx-dialog` |

**Literals,** each with `source`, `reviewed` and `reason` in its row:

- the width of AM and PM in each layout is the token's at least, and the text's where that is wider (`RD-219` property 17);
- the height of the fields in the page in 12 hours, 140px at least (_Inline time picker_'s image), which holds the two periods and the toggle. In 24 hours it is the token's 120px, as the image of the 24-hour scroll picker draws it;
- the radius of the dial's rings to the middle of a number, 101px and 73px, from the images of the dial;
- the disabled opacity of the period, 0.38, which the _States_ image shows with no number. The row cites the disabled content of another control's set;
- the 24px at the dial's centre that chooses nothing, which is this plan's own.

**Icons:** `keyboard`, `schedule` and `swipe_vertical`, each in an `mx-icon`. The dialog's buttons are `mx-button` with `color="text"`.

## Prototype P1

**P1 is done** and the owner accepted it. Its code is on `proto/time-pickers-1` at `271bc8f3d` and isn't on this branch. Production may reuse it ([Architecture prototypes](../../.agents/docs/agent-workflow.md#architecture-prototypes)), and owes the rows below. The [report](prototype-p1.md) names the three repairs that WebKit needed and the defects that production must not keep. **It doesn't build on `main` as it is:** `@ydinjs/core/parts.js` is gone, and a template includes another one with `#include` (`repo:RD-208`). With that change alone its stories render at `6f0d77d17`.

**Why a prototype.** The scroll fields and the dial are interaction. A finger, a mouse and a keyboard judge them, and the open choices change the elements' structure. P1 tests the design before the rows and the full suite make changing it expensive.

**The task, for an implementer on this branch.** It may start now. The implementer reads `RD-217` at `eaf14b93c` on `material-x/date-pickers-1`. P1 doesn't widen core's converter types and may use a type assertion instead, because the first production unit of either family widens them. It writes its hooks as `repo:RD-205` says and may copy `mx-dialog`'s code for opening and closing. If the bottom sheet isn't on `main` yet, P1 lists `@ydinjs/drag` as the optional peer that it is today.

1. **Both elements at their source paths,** `packages/material-x/src/time-picker/`, with styles from `md.comp.time-pickers` and a stories file:
   - the scroll and the input picker in the page, in 12 and 24 hours, narrow and wide, in a form, and in a page long enough to scroll past them;
   - the dialog in its three modes, in 12 and 24 hours, vertical and horizontal, opened from a button that shows the chosen time;
   - the dialog with `orientation` unset, `vertical` and `horizontal`, and a line that prints the window's width and height, also while the dialog is open;
   - the scroll picker in a page's popover;
   - one of each with `lang="ru"` and in right-to-left text.
2. **Probes, with their readings in this directory,** in Chromium, Firefox and WebKit:
   - **the rows of a field:** 30 above and below the value, against another number that the owner's phone suggests. How far a hard fling goes on a phone is the owner's reading, and the story prints it;
   - **the field that is first drawn hidden:** the mechanism that places it, for a closed dialog, a closed popover and `hidden`;
   - **a value set by the page while the field moves,** and a key while it moves;
   - **the window's change** (`RD-219` property 12): what tells the dialog that the dial has no room, and the time and the focus after the window turns, with the dial, a drag and the typed time in progress;
   - **React 19:** `value="07:30"` in JSX, which may set the property to a string, and a component that makes a new and equal `PlainTime` at each render, which may write over the user's time. The date pickers' A7 reads the same for a date;
   - **the dial's drag on `draggable`:** a press, a drag past the inner ring and back, Escape during it, and a release outside the window;
   - **the hand:** at a minute between two numbers, the numbers that it covers partly. The candidates are the covered numbers in `on-primary`, and a copy of the ring clipped to the hand;
   - **the change of mode in the dialog,** with and without an animated height.
3. **A short report** here: what was chosen and why, the source paths, the commit, the launch command (`aube exec just docs-dev` from `packages/material-x`), what is missing, known defects, and a Brotli reading of both entries and of `complete`. Observations and estimates are kept apart.

**Not owed at P1:** the rows below, the visual baselines, the documentation beyond the stories, forced colors, validation, and the suites that list elements.

**The owner's phone has to have `Temporal`:** Safari 27.3 or Chrome 144.

**What the owner reads on the phone, in landscape:** the window's height that the story prints with the browser's bars, and whether the dialog has the dial or the scroll fields. Mx Architect Explainer estimates 330 to 350px. T12 was to take its landscape window from this reading.

### The window of T12

**The owner's phone is read** (2026-12-25): on its side its window is 871×361 in Firefox with the toolbar hidden, and 865×303 in Brave with the toolbar shown. Both show the scroll fields ([report](prototype-p1.md#horizontal-on-the-phone)).

**T12 reads the edges of the rule and not one phone.** The rule compares the window with the dialog, so T12 takes the heights where the answer changes: 376px for Material's horizontal dialog, 280px for the lower one and 472px for the vertical one, each against one pixel less. One phone's height would show only one side of the rule, and would change with the phone and its browser's bars. P1, which has no lower dialog, reads 376 and 472px and one pixel less of each as the rule says, in Chromium and Firefox ([output](checks/orientation-phone.txt)).

T16 turns the window to 915×340, which is between the two readings of the phone and keeps a dial, and to 915×279, which has none.

### The long texts and the measured width

**The owner's condition on Q7 is read** (2026-12-25), over the prototype and in the three engines ([probe](probes/long-texts.ts), [output](checks/long-texts.txt), [picture of the Russian texts at 865×303](checks/long-texts-865x303-russian.png)). The dial is 256px in every reading that has one, and the widths are the same with 12 and 24 hours.

| Texts | The lower dialog needs | At 640×293 |
| --- | --- | --- |
| _Cancel_, _OK_ | 572px | Dial |
| _Отмена_, _Подтвердить_ | 615 to 620px | Dial |
| _Отменить_, _Подтвердить_ | 631 to 635px | Dial |
| _Abbrechen_, _Bestätigen_ | 613 to 617px | Dial |
| _Abbrechen_, _Übernehmen_ | 626 to 629px | Dial |
| _Abbrechen_, _Подтвердить_, the longest pair of single words | 633 to 637px | Dial |
| _Отменить изменения_, _Подтвердить выбор_ | 754 to 760px | Scroll fields |

All of them have the dial in the windows of the owner's phone, 865×303 and 871×361. Material's own two dialogs keep their widths with single words, but for one pixel of the longest pair in the vertical one.

**How the picker learns that the dialog doesn't fit:**

1. When it opens, and before anything is drawn, it lays its dialog out with the dial and without a limit on the width, and reads that width from its own shadow tree.
2. It compares the width with the window in a media query, `min-width` with the measured number, beside the query for the height. The query also tells it when the window crosses that width, in both directions.
3. An observer of the box around the two buttons starts the reading again when a text or its font changes under an open dialog. The buttons' own hosts have no box, so the template puts one around the two.

The probe does this. At one pixel less than the needed width the dialog has the scroll fields, and at that width the dial comes back. A text that gets shorter in an open dialog brings the dial back, and a longer one takes it away. The width is read only at those moments, and nothing listens to the window. **The implementer may choose another way that keeps T19** and `RD-125` property 1. A reading that comes during property 5's movement has to read the layout and not the moving size.

## Required properties and their witnesses

**Fixed on 2026-12-25,** after the owner's evaluation of P1. How a field scrolls, repeats, is typed in and is drawn is the scroll field's rows, S1 to S15 of its plan. The rows here read what the picker adds. Rows name no engine. A spec row compares with tproc's values, or with a literal that cites the official page.

| # | Property (`RD-219`) | Witness |
| --- | --- | --- |
| T1 | **The value** (3, 4). The attributes `07:30` and `07:30:59`, a written `PlainTime` of 07:30:59 and the written text `07:30` (`RD-217` 10), give a `PlainTime` that equals 07:30. Without the attribute, with `7:30`, `24:00` and an empty one, and after `null` is written, it equals 00:00. The attribute is followed until a user's change or a write, and again after a form reset. The form submits `HH:mm` in both clocks, and `00:00` for an untouched picker. A write that equals the current time leaves a half-typed digit, the caret and the focus, and fires nothing, and one that differs from the user's time replaces it (`RD-217` 9) | A browser row per case. It fails if the seconds are kept or rounded, and if the form gets `String(value)` |
| T2 | **The events** (14). A real wheel, a press on the next value, a key, a chosen period and typed digits fire `input` with the new value and then `change`. The page's write, the first drawing, and a picker that is hidden and shown fire neither. Each change fires one event at the picker, and none of the fields' own reaches the page | Browser rows with real input. It fails if a field's event leaves the picker |
| T4 | **From one end to the other** (7). From 59, the next minute is 00, and the hour stays. From 11 in the morning, the next hour is 12, and the period stays. In 24 hours, 23 is followed by 00. A change of the clock keeps the time | A browser row with real keys |
| T5 | **Typing** (8). In `input`, two digits in the hour focus the minute, also when they are the hour that it had. Typed digits change the hour of the shown period | Browser rows with real keys |
| T6 | **The mode** (5). The toggle switches it and keeps the time and the attribute, returns to the mode before `input`, and has `inputlabel` or `pickerlabel` as its name. A write of `mode`, also of the value that the attribute has, and the next opening of the modal picker, start again from `mode`. Where there is no attribute, a write of the default does. In the modal picker, a write of `dial` during a drag on the dial, with nothing switched, leaves the drag going on | A browser row per element. It fails if an equal write is skipped, and if the drag ends |
| T7 | **The clock and the names** (6). With `lang` of a 12-hour and of a 24-hour language on the picker, on an ancestor and on the host of a shadow root around it, with `hourcycle` against each, and after the picker's own `lang` changes: the period selector, its two texts, and the names of the fields equal `Intl`'s | A browser row. It fails if the browser's language is used in place of `lang` |
| T8 | **Keyboard and roles** (13). Tab goes through the hour, the minute, the period and the toggle. Enter on a field of the dialog opens it for typing in `scroll`, and the Enter after it doesn't press OK. Escape there leaves the dialog open with the time from before the typing. In `input`, Enter is OK and Escape closes the dialog | Browser rows with real keys, and Chromium's tree for the roles and names |
| T9 | **The dial** (9). A real press at each number chooses it, in both rings, and goes to the minutes. A real drag chooses 07 minutes. A press at the centre chooses nothing. Escape during a drag returns to the time before it, and the dialog stays open. The hand crosses from 11 to 1 by the shorter arc. At 07 minutes, the part of 05 under the hand's handle is in the selected number's colour, and the part beside it in the dial's | Browser rows with real input |
| T10 | **OK, _Cancel_ and dismissal** (10, 11). OK sets `value`, fires `change` and then `close`, and `returnValue` is `"confirm"`. An OK on an unchanged time fires `close` alone, with the same `returnValue`. _Cancel_, Escape and the scrim fire `cancel` and close with `""`, and `value` stays. A prevented `cancel` keeps the dialog and its time. The next opening starts from `value`. An OK right after a notch of a wheel on the minute gives the time of the last `input` of the field, and no event follows `close` | Browser rows with real input |
| T11 | **The first focus** (10, 16). An opening of the dialog focuses the hour, in each mode. `focus()` on `mx-time-picker` reaches the hour, in `scroll` and in `input` | A browser row per element |
| T12 | **The orientation and the room** (12). `auto` is vertical at 412×915 and 599×800, and horizontal at 600×800 and 1200×800. The dial is horizontal at 800×376 and vertical at 412×472, and the lower horizontal dialog stands at 800×375 and 800×280 with a dial of 256px and its buttons beside it. At 800×279 and 412×471 the dialog shows the scroll fields. `vertical` at 1200×400 and `horizontal` at 412×915 show them too, and each keyword holds at 1200×800. In every window, nothing of the dialog is outside it and nothing in it scrolls but the fields | A spec row per window. It fails if `auto` goes by the height, if a dial scrolls, or if a set `orientation` keeps a dial that doesn't fit |
| T13 | **Sizes and colours.** Each token of the set, the names and the literals above, in both clocks and orientations. The fields have the picker's width, height and distance between values, and share a wider container evenly. AM, PM and the toggle take presses in 48px (`repo:RD-95`). With `lang="lt"` and `hourcycle="h12"`, AM and PM are equally wide, wider than the token, and hold their texts | Spec rows. The last one fails if the token is the width and not the least width |
| T14 | **`error`, `support` and `disabled`** (15). Both fields get `error` and are described by the slot's text. Disabled, no input changes the value | A spec row and a browser row |
| T15 | **Reduced motion and forced colors.** The hand, the periods' corners, the dialog's change of size and the field's own scrolling take no time. The fields, the dial and the dialog have an edge, and the hand and the chosen period are in `Highlight` (`repo:RD-123`, `repo:RD-148`) | Browser and spec rows, and the suites that list elements |
| T16 | **The window changes under an open dialog** (12). From 412×915 to 915×279 and back, with the minute pressed and another time in progress: the scroll fields and then the dial show that time, the minute has the focus, `mode` stays, and no event fires. The dialog has its new size at once. OK then gives that time. In a second row the window turns to 915×340, and the dial, the time and the focus stay | A browser row. It fails if the mode is chosen at the opening alone |
| T17 | **No `Temporal` at import** (`RD-217` 5). In a page whose `globalThis.Temporal` is deleted before the import, each entry imports and defines its element, which connects | A browser row per entry, in a file of its own, as the date pickers' row is. It fails if a module reads `Temporal` when it is evaluated |
| T18 | **The change of mode moves the dialog's size** (5). After the toggle, from the dial to `input` and back, in both orientations, the dialog's size at a sampled time lies between the two layouts', and it ends at the new one's. A second press during the movement starts from the size at that moment. The focus and the time don't wait for the end | A browser row with the motion paused at a sampled time. It fails if the size changes at once, or if a second press jumps |
| T19 | **Long texts of the two buttons** (12). With _Отмена_ and _Подтвердить_, and with _Отменить изменения_ and _Подтвердить выбор_, in both clocks: in a low window as wide as the dialog needs, the dialog is whole, the dial has 256px, and the hour with the minute, and AM with PM, share the left side evenly. In a window one pixel narrower it shows the scroll fields, and at the first width the dial is back. In an open dialog in a window 640px wide, a page that changes the long texts to short ones gets the dial, and the scroll fields again with the long ones | A spec row and a browser row. The row reads the needed width from the dialog, because it differs by engine and font. It fails if the picker assumes 572px, or if it measures only at the opening |
| T20 | **Enter in the page's typed fields** (13). In a form with an `mx-button`, in `input`, a typed minute and Enter: one `change` of the picker, and then one `submit` by the button, whose form data has the typed time. A second Enter submits again and fires no `change`. The same in the hour | A browser row with real keys. It fails without the hook, and if the time is read after the submission |
| T21 | **Enter in `scroll` submits nothing** (13). In the same form: the Enter that opens the hour for typing, and the one that ends the typing, which fires `change`. Neither does Enter on AM, PM and the toggle | A browser row with real keys. It fails if the key that opens or ends the typing keeps its default |
| T22 | **Enter in the dialog submits no form of the page** (13). `mx-modal-time-picker` in `input`, inside a form and outside it, opened by a script while a native text field of that form has the focus: Enter in the hour is _OK_, the focus returns to the text field, and the form isn't submitted | A browser row with real keys. It fails if the key keeps its default |
| T23 | **What the Enter key shows** (13). In `mx-modal-time-picker` in `input`, the native text field of the hour and of the minute has `enterkeyhint="done"`. It has none after the switch to `scroll`, and none in `mx-time-picker` in either mode | A browser row. It fails if the hint is left out, stays after the switch, or is set in the page's picker |
| T24 | **The fade** (10). After OK, _Cancel_, Escape and the scrim, the dialog and its scrim fade out on `RD-151` property 11's tokens, and an opening fades them in. From the close on, `open` is `false`, `close` has fired, the focus is back, and a press at the dialog's place reaches the page, while the dialog is still drawn. Under reduced motion the fade keeps its time | Browser rows with the motion paused at a sampled time, as `mx-dialog`'s. It fails if the close waits for the fade, or if the dialog goes at once |
| T25 | **A dialog that the page moves or removes** (10). An open picker with another time in progress, removed from the document: `open` is `false`, one `close` and no `cancel` or `change` have fired, `value` stays, and the next opening starts from `value`. A move that the engine keeps modal keeps it open with its time | Browser rows. The move's row runs where `moveBefore()` keeps a dialog modal |
| T26 | **The count in a form without a submit button** (13). With the picker as the form's only text field, in `input`, Enter in the minute submits the form. With an `mx-text-field` beside it, Enter in the text field submits nothing, with the picker in `input` and in `scroll` | Browser rows with real keys. It fails if the picker counts as two fields, or by its mode |
| T27 | **Enlarged text** (17). In a window of 412px, with every text at 200%, in English and with `lang="lt"` and `hourcycle="h12"`: the texts of AM, PM and the dialog's two buttons are twice as high as at 100% and whole in their buttons, and so is `support` below the fields. AM and PM are equally wide. Nothing of the dialog is outside the window or scrolls. The colon, and the dial's hour and minute, have their size from 100%. **The dial's numbers,** with the user's text size emulated at 200% as well: the minutes and the 12 hours are twice as large as at 100%, and the 24 hours 1.3 times. No two numbers overlap, and the copy in the hand's handle has the ring's size. The numbers have the same sizes on a page with `text-size-adjust: 100%` | A browser row per element. It runs in Chromium alone, because only its emulation of a phone enlarges the text. The page's `text-size-adjust` doesn't change the variable, so the dial's part needs `Emulation.setEmulatedOSTextScale`, and the meta in the test's own document ([Readings](#readings)). It fails if AM and PM have a fixed width, if the 24 hours have no limit, and if the minutes follow the page's `text-size-adjust` alone |
| T28 | **A held key** (13). Enter is held for 16 `keydown` events on a page's button that opens the dialog, in `dial`, `scroll` and `input`: the dialog opens once and stays open, the focus is on the hour, and no `change` or `close` fires. A new press then acts as T8 says | A browser row per mode with real keys. It fails if a repeat acts in the dialog, or if only the field's Enter ignores it |
| T29 | **Right-to-left text** (6). In 12 hours and in each mode, the hour is left of the minute. In `mx-time-picker`, the period selector and the toggle are left of the hour. In the dialog with the scroll fields, the typed fields and the vertical dial, the period selector is left of the hour, and the toggle is right of _Cancel_ and _OK_ | A browser or a spec row per element. It fails if the hour and the minute follow the text's direction, and if the period selector and the toggle don't |

**Mutations for the implementer's report:** the fields' events let out of the picker (T2), `lang` ignored (T7), the drag treated as a release on Escape (T9), `value` written before OK (T10), the room read once at the opening (T16), the size changed at once by the toggle (T18), the width taken as 572px (T19), the width measured at the opening alone (T19), the hand turned by the plain difference of the angles (T9), the default left to the Enter that is _OK_ (T22), the close delayed until the fade ends (T24), the time in progress kept after a removal (T25), the token taken as the fixed width of AM and PM (T27), the 24 hours without their limit (T27), the minutes left to the page's `text-size-adjust` (T27), a repeat of Enter let through (T28), an equal write of `mode` skipped (T6), and the hour and the minute left to the text's direction (T29).

**One part of property 17 has no row:** a browser without the variable, where the minutes and the 12 hours take the browser's own enlargement. Playwright's Firefox and WebKit enlarge no text, and its Chromium has the variable. The [probe](probes/preferred-text-scale.ts) reads the mechanism with the name of a variable that doesn't exist.

**Visual rows,** drafted: the scroll and the input picker in 12 and 24 hours; the dialog with a vertical, a horizontal and a low horizontal dial in 12 and 24 hours, the low one also with _Отмена_ and _Подтвердить_, and in `input`; an error; keyboard focus on the hour and on the dial; and forced colors. Each pull request opens with `record-baselines`.

## Work

**Two units, each with its own branch, pull request and feature proof,** as the date pickers' are: the picker in the page, and then the modal picker. **They take five sessions of the implementer.** Each session ends with its commits pushed, and the next one starts from the branch. A unit's feature proof comes after its last session. The modal picker isn't proved in parts, because until its dial is there, `mode="dial"` draws the scroll fields, as in a window without room.

| Session | Unit and branch | What a page has after it | Size | Starts after |
| --- | --- | --- | --- | --- |
| 1 | 1, `material-x/time-pickers-1` | `mx-time-picker` that works in a form, and the code that both elements share | Large | Now |
| 2 | 1 | Its spec and visual rows, its page and its place on the site. The pull request opens | Medium | Session 1 |
| 3 | 2, `material-x/time-pickers-2` | `mx-modal-time-picker` in `scroll` and `input`, which opens, reports, fades and closes | Large | Session 2, pushed |
| 4 | 2 | The dial, vertical and horizontal | Large | Session 3 |
| 5 | 2 | The room: the window's rule, the lower dialog, the measured width, a window that changes, and the movement between modes. The pull request opens | Large | Session 4 |

1. **Session 1.** The branch merges `main` first. In `src/time-picker/`: the attributes that both elements have, the converter of a `PlainTime`, one included template for the row of the two `mx-scroll-field` elements and one for the period selector, and the hooks of the fields, the period, the toggle and the language, in `hooks/`, which session 3 uses as they are. No code of a field's own is in this directory. Then `mx-time-picker`, with core's `useImplicitSubmission` on the element around its two fields, `Validatable`, `name`, `disabled`, the form's reset and restore, and a prerendered picker that keeps what the user entered before its script ran, as `repo:RD-189` says of the slider. The read of the nearest `lang` is the date picker's `getLanguage`, moved to `src/core/utils/` and used by the date picker, the scroll field's `useDecimalSeparator.ts` and the time pickers, in place of a third copy. AM and PM take the width of property 17 from the start. `files.json`, `package.json`, `react.ts` and the exports through the usual build, and the suites that list elements. **Rows:** T1, T2, T4 to T8, T11, T14, T17, T20, T21, T23 and T26, each for `mx-time-picker`, and the prerendered picker's row. **Mutations:** those of T2 and T7.
2. **Session 2.** The spec rows of the page picker's tokens, names and literals, and its forced colors and reduced motion. Its visual rows: the scroll and the input picker in 12 and 24 hours, an error, keyboard focus on the hour, and forced colors. `time-picker.mdx`, and the picker's place on the site, as the date pickers have theirs. The pull request opens with `record-baselines` and names #939 with `Refs`. A report here, and the status sentences of `RD-219` and of `RD-125`'s amendment of 2026-12-31, which name the pull request for `mx-time-picker`'s part. **Rows:** T13, T15, T27 and T29, for `mx-time-picker`. The colon keeps its size (`RD-219` property 17).
3. **Session 3.** `material-x/time-pickers-2` starts from `material-x/time-pickers-1` once session 2 is pushed, and its pull request's base is that branch until unit 1 merges ([stacks](../../.agents/docs/agent-workflow.md#stacks)). `mx-modal-time-picker` draws its own `<dialog>` on `useDialogLayer` and `useDialogEvents`, as the modal date picker does: OK, _Cancel_ and `returnValue`, the first focus, the fade, a removal, Enter in the dialog and the Enter key's hint, the read of `lang` at each opening, and `mode` with `scroll` and `input` and the toggle. Until session 4, `dial` draws the scroll fields. **Rows:** T1, T6 and T7 for the modal picker, T8 for the dialog's Enter and Escape, T10, T11 for `scroll` and `input`, T13 for the container and the 304×200 dialog, T15 for the dialog's edge in forced colors, T17 for its entry, T22 to T25, and T27 and T28 for `scroll` and `input`. **Mutations:** those of T10, T22, T24, T25, T27 and T28. The owner can look at the keyboard's Enter key after this session.
4. **Session 4.** The dial, in the dialog's entry alone: the hour's and the minute's toggle buttons, the rings, the hand on the spatial spring with its clipped copy of the ring, a press at the centre, the drag as a behavior on `draggable`, and the slider of the keys. The vertical and the horizontal dialog with Material's sizes, as `orientation` and `auto`'s 600px choose them. Visual rows of the vertical and the horizontal dial in 12 and 24 hours, and of keyboard focus on the dial. **Rows:** T6 for the dial and `input`, T8 for the dial's keys, T9, T11 for the dial, T13 for the dial's tokens and literals, T15 for the hand, and T27 and T28 for the dial. The sizes of the dial's numbers are property 17's, and the chosen approach is a `text-size-adjust` that is calculated from `env(preferred-text-scale)`, without a fallback for the minutes and the 12 hours and with a fallback of 1 for the 24 hours ([Readings](#readings)). One rule then gives both halves of the property with no script, and a page's own `text-size-adjust` doesn't matter. **Mutations:** those of T9, and T27's two for the dial. After this session the owner looks at the dial with enlarged text on his phone.
5. **Session 5.** Property 12's rule: a dial only where the whole dialog fits, the lower dialog from 280 to 375px, the measured width and what reads it again, and a window that changes under an open dialog. Property 5's movement between modes. Visual rows of the lower dialog, also with _Отмена_ and _Подтвердить_, and of the dialog in `input`. `modal-time-picker.mdx` and the element's place on the site. A report here, and `RD-219`'s status sentence once the pull request has its number. **Rows:** T12, T15 for the movement, T16, T18 and T19, T6 as amended on 2027-01-02, and what the rows of sessions 3 and 4 don't read yet of T29. **Mutations:** those of T6, T16, T18, T19 and T29.

**A row of session 1 whose property the modal picker has too is owed again in session 3,** where the modal picker has code of its own for it: T1, T6, T7, T11, T17 and T23. T2, T4 and T5 aren't, because the fields' hooks are shared and the modal picker fires no `input`.

**The two pages say:** which picker to choose, and that a page prefers the one in the page; `lang` and `hourcycle`; `returnValue` at `close`; the browser floor and the `tsconfig` library (`RD-217` property 8); that times are compared with `equals()`; the scroll picker in a popover; a date and a time together with `toPlainDateTime()`; what Enter does in a form, in `input` and in `scroll`, and that a form without a submit button counts the picker as one text field in either mode; a page's own rule with `error` and `support`; a menu or a button group where only some times are allowed; and the known limits. They also have these three notes: a picker in the page never follows a later change of an ancestor's `lang`; a picker has no empty state, so a form without a `value` submits `00:00`, and a page with an optional time needs a control of its own for _no time_; and `pickerlabel` names neither the dial nor the scroll fields, because the window decides which one the button opens. Each page has what concerns its element.

**The owner looks at the keyboard's Enter key on his Android phone,** in Firefox and in Brave, when the dialog can be tried, because nobody has seen it. The coordinator's entry for his check has these steps: in the dialog in `input`, the key shows a tick or the word _Done_, and a press on it is _OK_; in a picker in the page, the key has no such picture.

**He also looks at the dial with enlarged text on that phone,** after session 4, in Brave and in Firefox, because nobody has read a real phone with it. The coordinator's entry for that check has these steps: set the phone's text size to the largest, open the dialog in 24 hours and in 12, and say whether the dial's numbers, AM and PM, and the two buttons are larger than before, and whether each number is apart. When the browser enlarges the other texts and not the dial's numbers, the architect decides the rule of property 17 again. Session 5 doesn't wait for the look.

**`.agents/docs/accessibility.md`** gets a section _Time pickers_, in session 2 for the picker in the page and in session 5 for the modal one. Its _Missing requirements_ say that the colon and the dial's hour and minute don't follow the user's text size, and the dial's 24 hours only up to 130%, by the owner's decision, with a link to `RD-219`. The modal picker's page says the same among its known limits.

**The implementer stops and returns to the architect if** a row needs an engine condition other than the tree's and the forced-colors rows, the dial needs something that `draggable`'s public API doesn't offer, a fling can end on a row that isn't a value, or the dialog can't use `useDialogLayer` and `useDialogEvents` without changing what `mx-dialog` does.

**Size.** No limit applies before the first release (`repo:RD-24`). The report gives Brotli for each entry and for `complete`, by composition. P1's reading gives the first figure, so this plan states none.

## Safari

`RD-217` property 7 governs: `verify` runs engines that have `Temporal`, the scheduled run in Safari fails on the pickers' files until its image has 27.3, which holds no merge, and material-x's first release with a picker waits for a passing run there. When each unit merges, the architect adds its files to the finding that explains that run's failures.

## With the date pickers (#936)

Mx Architect B plans them on `material-x/date-pickers-1`. A page meets both families in one form, so this plan follows `repo:RD-217` and `repo:RD-218`, read at `eaf14b93c`:

| Subject | Both families | Where they still differ |
| --- | --- | --- |
| The modal picker | An element of its own, `mx-modal-…`, with `showModal()` | — |
| Whose value | The user's. OK makes it the value | The time picker also sets `returnValue` to `confirm` at OK, because a time is never empty. The date dialogs' `cancel` tells the two apart |
| Language | The nearest `lang`, else the browser's, and a later change of the picker's own | — |
| The page's texts | Slots for the buttons `confirm` and `cancel`, attributes for a button that shows only an icon, `inputlabel` and `pickerlabel` in both | — |
| `mode` | What an opening starts with. The user's switch doesn't write it | The keywords |
| Type of `value` | A `Temporal` plain value (`RD-217`) | A date can be `null`, and a time can't |
| Digits | — | The locale's there, and 0 to 9 here |
| Layout | — | The page chooses the range picker's there, and `auto` chooses the dial's here (Q4) |

The owner's answers to Q3 and Q5 here, and to Q4 and Q2 there, are for both families.

### What the two families share in code

Read on `main` at `6f0d77d17`, where #1178 is merged. The modal date picker is the only date picker there.

| What | Where | What the time pickers do |
| --- | --- | --- |
| The hooks that open, close and fade a dialog in its layer | `main`: `src/core/utils/useDialogLayer.ts` and `useDialogEvents.ts`, which `mx-dialog` and the modal date picker use | Use them as they are |
| Core's converter types for an object, `AttributeValue` (`RD-217` property 6) | `main`: `packages/core/src/attribute.ts`, `controllers/useAttributes.ts` and `traits/attribute-traits.ts` | Use them |
| The reader of the nearest `lang` (`RD-218` property 5, `RD-219` property 6) | `main`: `src/date-picker/getLanguage.ts`, and a private one in the scroll field's `useDecimalSeparator.ts` | Session 1 moves the first to `src/core/utils/`, and the three families use it |
| `RD-217` and `RD-218`, which `RD-219` cites | `main`: [`RD-217`](../decisions/RD-217.md) and [`RD-218`](../decisions/RD-218.md) | Cite them there |
| A row that defines the element in a page without `Temporal` | `main`: `tests/date-picker/modal-date-picker-no-temporal.browser.test.ts` | T17 has its form |
| A window's layout read by `matchMedia` in script | `main`: `src/date-picker/hooks/useLowLayout.ts` ([Readings](#readings)) | Property 12 reads its media queries the same way |
| The texts | The slots `confirm` and `cancel`, and `pickerlabel` and `inputlabel`, in both decisions | The same names |
| The suites that list elements, `files.json`, `react.ts` and the site's lists | Each unit adds its lines | A conflict of adjacent lines, which keeps both |

**The next date picker is made at the same time** (#936, `material-x/date-pickers-2`). It meets session 1 in the move of `getLanguage.ts` and in the lists of the last row. The unit that merges second merges `main`, keeps the file in `src/core/utils/`, and changes its own import.

## The owner's questions

**Answered on 2026-12-22,** with Mx Architect Explainer, and relayed by the coordinator. `RD-219` writes the answers. The options stand here as they were asked. **Q7 came later.**

### Q1 — Is the modal time picker an element of its own?

- **(a) Recommended: yes, `mx-modal-time-picker`,** with its own native dialog. Material gives it its own container, and one row with the toggle, _Cancel_ and _OK_. A page writes one element and reads one result. It is an exception to your rule that a component is built from the listed component's element (`RD-90` property 3), because Material lists dialogs.
- **(b) One element, `mx-time-picker`,** that a page either shows or opens with `showModal()`. One name to learn. Half of its attributes and events have no meaning in each use, and each page loads the dial.
- **(c) The page puts `mx-time-picker` in its own `mx-dialog`,** which keeps the rule. The page writes the buttons and holds the time until OK. The result has `mx-dialog`'s look and not Material's time picker, and the dial would be available outside a modal.

**Answer: (a).**

### Q2 — What type is `value`?

You asked for `Temporal` in the date picker. You said nothing about the time.

- **(a) Recommended: a string, `07:30`.** It is what a form and an attribute hold. `date.toPlainDateTime(picker.value)` takes it as it is, and `String(plainTime)` sets it. The picker works before Safari 27.3.
- **(b) `Temporal.PlainTime`,** with the string only in the attribute and the form. The date and the time pickers then have the same kind of value. The picker needs Safari 27.3, and the scheduled Safari run can't test it until GitHub's image has that version.

**Answer: (b),** against the recommendation. A page gets a time object at once, and not a string that it has to convert. The floor of Safari 27.3 doesn't matter to him.

### Q3 — Does the picker keep the time that the user chose?

A component's state is the page's, and the text fields and the slider are the exceptions. The date pickers' Q4 asks the same.

- **(a) Recommended: yes, as the slider,** in the page and after OK in the modal picker. The browser itself scrolls the field and types the digits. A page reads `value` and may set it.
- **(b) In the modal picker, no:** the page sets `value` from what OK reports. It keeps the principle there. The two pickers then differ, and a page that forgets the step opens the old time again.

**Answer: (a),** for both families.

### Q4 — Who chooses the dial's orientation?

A vertical dial is 472px tall, and a phone in landscape is about 400px. Until now the page has chosen a layout by its window, as for `mx-dialog` and the navigation bar.

- **(a) Recommended: `orientation="auto"` by default.** The dialog is horizontal where the vertical dial doesn't fit, and the page can still choose. A page that forgets the case doesn't cut the dial off, which Material forbids.
- **(b) The page always chooses,** and vertical is the default, as for the other layouts. Each page needs its own media query.

**Answer: (a), with another rule:** vertical in a window narrower than 600px and horizontal from 600px. If the dial in that orientation doesn't fit the window's height, the dialog opens in `scroll`. `RD-219`'s amendment has his reasons.

### Q5 — Which language does a picker use?

It is the date pickers' Q2, and one answer is for both.

- **(a) Recommended: the nearest `lang`,** its own, else its closest ancestor's, else the browser's. A German page shows a 24-hour clock with nothing to write. It is an exception to your rule that a component reads nothing outside itself (`RD-125`), for that one attribute.
- **(b) Its own `lang`, else the browser's.** It keeps the rule. A page that forgets the attribute shows AM and PM in a German page to a user with an American browser, and its developer doesn't see it.

**Answer: (a),** for both families.

### Q7 — Does a phone on its side get the dial?

**Asked and answered on 2026-12-25.** The options stand here as they were asked. The number follows Q6, which is in the scroll field's plan. You pressed _Horizontal_ on your phone and expected a dial. You got the scroll fields, because the dialog with a horizontal dial is 376px high and your window is 361px in Firefox and 303px in Brave.

**The 376px are right for the dialog that Material draws:** 24 above, 256 for the dial, 24, 48 for the buttons and 24 below, as in its redline. They aren't a choice of ours. But the answer to Q4 was given on three of Material's sentences, and a fourth stands between them: _"When vertical space is reduced, like rotating a phone, swap to the landscape dial picker to avoid scrolling or cutting off the dial"_. The next one is _"When vertical space is very limited, or the interface is zoomed in, swap from dial to a scroll or input time picker"_. Material gives no height for either, and doesn't say how its own dialog fits a phone on its side.

**What Android's library does,** read in Compose's code of 2026-12-24 and not run:

- It shows the dial in a window that is higher than 300dp ([`MinHeightForTimePicker`](https://github.com/androidx/androidx/blob/81a15b38f0c76e5c8f3c242ba72e4bcda1daaa32/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/TimePickerDialog.kt), as its samples use it), and the input fields below that.
- Its expressive dialog keeps the dial at 256dp and has 12dp above and below in place of 24. That makes 352dp, so by the code it doesn't fit a window of 300 to 351dp.
- Its older dialog makes the dial smaller, 238dp and then 200dp ([`ClockFaceSizeModifier`](https://github.com/androidx/androidx/blob/81a15b38f0c76e5c8f3c242ba72e4bcda1daaa32/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/TimePicker.kt)).

**Three answers,** measured over the prototype in Chromium and Firefox, with 12 and 24 hours ([probe](probes/low-dial.ts), [output](checks/low-dial.txt)). The last column counts the 49 phones of [Playwright's table](checks/landscape.txt), which isn't a reading of phones.

|  | Lowest window with a dial | Your phone: Firefox, 361px | Your phone: Brave, 303px | Phones of the table |
| --- | --- | --- | --- | --- |
| (a) As now | 376px | Scroll fields | Scroll fields | 14 |
| (b) The buttons under the fields | 280px | Dial | Dial | 48 |
| (c) Less space above and below, as Android's | 352px | Dial | Scroll fields | 33 |

- **(a) Leave it.** Material allows it: _"swap to horizontal orientation, or to another time picker"_. It costs nothing. Most phones on their side never show the dial, which you like most.
- **(b) Recommended: a low window gets a lower dialog.** From 376px the dialog is Material's. From 280 to 375px the keyboard icon, _Cancel_ and _OK_ stand under the hour and the minute, beside the dial, with 12px above and below ([picture at 865×303](checks/low-dial-865x303-under-the-fields.png)). The dial keeps its size, and nothing is smaller to press. **The price:** Material draws no such layout, so it is ours. It takes one more media query, a few style rules and the rows below. Long texts of the two buttons make the left side wider, which isn't measured.
- **(c) As Android's expressive dialog** ([picture at 871×361](checks/low-dial-871x361-android.png)). It is the smallest change, but the browser's toolbar decides whether your phone gets the dial.

**Not offered:** a smaller dial, because at Android's 200dp the twelve numbers stand 41px apart, and Material asks for 48px for each; and a dialog that scrolls, which Material forbids.

**What the answer changes.** With (b), `RD-219` property 12 gets the lower layout and its 280px. T12 reads the horizontal dial at 800×376, the lower one at 800×375 and 800×280, and the scroll fields at 800×279. T16 turns to 915×279, and has a second row that turns to 915×340 and keeps the dial. A visual row draws the lower dialog. With (c), 352px stands in place of 376px in the property, T12 reads 800×352 and 800×351, and the horizontal dial's padding above and below is 12px where the token says 24. With (a) nothing changes.

**Answer: (b),** with a condition of his for long texts of the two buttons: the left side grows and the dial doesn't shrink, and when the dialog no longer fits the window's width it shows the scroll fields. [The readings](#the-long-texts-and-the-measured-width) are in, and `RD-219` property 12 has the answer.

**Corrected the same day:** the table first said 49 phones for (b). That count took the heights alone. The first iPhone SE is 568px wide in landscape, and the dialog needs 572.

### Q8 — What does the dial do where a phone enlarges every text?

**Asked and answered on 2027-01-01.** The options stand here as they were asked.

Some people set their phone's browser to draw every text larger, up to twice the size. You decided on 2026-12-31 that the numbers of a scroll field then keep their size (`RD-293`), and that another component asks you. The time picker's AM and PM, _Cancel_ and _OK_ and the text below the fields grow, and their buttons grow with them. Three things on the dial are left.

**What the prototype shows at twice the size:** the dial with 12 hours is fine, and so are the minutes in both clocks ([picture](checks/enlarged-dial-24h-minutes.png)). The dial with 24 hours can't be read, because its two rings run into each other ([picture](checks/enlarged-dial-24h-hours.png)). At 1.3 times the size, everything is fine.

- **(a) Recommended: the dial's numbers grow where they have room.** The 12 hours and the minutes grow. The 24 hours keep their size of 16px. The large hour and minute above the dial, and the colon between them, keep their size in both clocks, as in the scroll fields, because they look the same and are 57px high already. **The price:** in 24 hours the numbers of the dial are small for the hour and large for the minute.
- **(b) Nothing of the dial grows.** The dial looks the same for everyone. A person who needs larger text gets numbers of 16px on the whole dial, where Material asks that text grows. The large hour and minute above still show the chosen time.
- **(c) As (a), but in 24 hours the scroll fields come in place of a dial whose numbers don't fit.** Material says so for an interface that is zoomed in: _"swap from dial to a scroll or input time picker"_. Every number is then 45px or larger. **The price:** these people lose the dial, which you like most, for the minutes too. No browser tells a page that it enlarges the text, so the picker has to measure it, which is more code.

**What the answer changes.** (a) and (b) are one or two rules of the dial's sheet, and T27 reads them. (c) adds a condition to `RD-219` property 12 and a row.

**Answer: (a), with one change:** in 24 hours the dial's numbers grow too, up to the size at which they don't run into each other, 130% or 20.8px. The minutes and the 12 hours grow, and the large hour and minute and the colon keep their size, as in (a). (b) and (c) are rejected: (b) keeps small the numbers that have room, and (c) takes the dial from a person who didn't ask for it, while the dialog has a button that leads to the fields with large numbers. `RD-219` property 17 has the answer.

**Corrected the same day:** (c) says that no browser tells a page that it enlarges the text. Chromium does, from version 138 ([Readings](#readings)), and the answer uses it. Safari and Firefox don't, so their 24 hours stay at 16px, as in (a) as it was asked.
