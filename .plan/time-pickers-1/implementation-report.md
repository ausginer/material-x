# The time pickers

The implementer's report on the time pickers (#939), begun 2027-01-01, by the [plan](time-pickers-plan.md) and [`repo:RD-219`](../decisions/RD-219.md). The picker in the page is on `material-x/time-pickers-1`, and the modal one on `material-x/time-pickers-2`. The prototype's report is [prototype-p1.md](prototype-p1.md).

**Status: sessions 1 to 4 of 5 are done.** The first two are the first unit, `mx-time-picker`, whose visual rows wait for their baselines. Session 3 is the modal picker without its dial ([its part](#session-3-the-modal-picker-without-the-dial)), and session 4 the dial ([its part](#session-4-the-dial)). Session 5 is left ([what it starts from](#what-session-5-starts-from)).

## What is built

| Part | Where |
| --- | --- |
| The element, its value and its form | `packages/material-x/src/time-picker/time-picker.ts` |
| The attributes that both pickers have | `time-picker-like.ts`, with `hourcycle`, `inputlabel`, `pickerlabel` and the type of `value` |
| The time as a number of minutes, and its text | `utils.ts` |
| The clock and the names from `Intl` | `getClock.ts` and `hooks/useClock.ts` |
| The hour and the minute | `time-fields.tpl.html` and `createTimeFields.ts` |
| AM and PM | `period.tpl.html` and `hooks/usePeriod.ts` |
| The mode and its button | `hooks/useMode.ts` |
| The user's value over the attribute's | `hooks/useTime.ts` |
| The time entered before the script ran | `readTimeEdit.ts` |
| The sheets | `styles/fields.styles.css` for both pickers, and `styles/main.styles.css` for the page |
| The language of the nearest `lang` | `src/core/utils/getLanguage.ts`, moved from `src/date-picker/`. The scroll field's `useDecimalSeparator.ts` uses it in place of its own copy |
| The rows | `packages/material-x/tests/time-picker/`, and the suites that list elements |

## What the code decides that the plan doesn't

- **The time is a whole number of minutes inside the picker,** and a `Temporal.PlainTime` only where the page reads it. So there is no converter object, and nothing needs `Temporal` before the first read of `value` (T17).
- **`createTimeFields` isn't a hook.** It connects the two fields and never touches the picker, so `repo:RD-204` property 1 gives it no `use` name, and it isn't in `hooks/`. Session 3 calls it in the same way.
- **The fields' names are hidden elements of the picker's tree,** which `aria-labelledby` points to, because the scroll field advises against an `aria-label` on its host.
- **The constructor upgrades its own tree.** The browser upgrades the fields of a picker outside the document only when it connects, and a script may write `value` before.
- **The support text takes the text field's gap and padding too,** and not only its type and its color, which the plan names.
- **`useValueRestore` takes any object as the edit,** because it reads only whether there is one.

## What session 2 added

| Part | Where |
| --- | --- |
| The rows of the tokens, the names and the literals (T13) | `tests/time-picker/time-picker.spec.browser.test.ts`, with two contracts in `tests/support/visual-contracts.node.ts` |
| Forced colors and reduced motion (T15) | `tests/forced-colors/forced-colors.spec.browser.test.ts` and `tests/reduced-motion.browser.test.ts` |
| Enlarged text (T27) | `tests/time-picker/time-picker-enlarged.browser.test.ts` |
| The visual rows | `tests/time-picker/time-picker.visual.browser.test.ts`: both modes in 12 and 24 hours, an error, the keyboard focus on the hour, forced colors, and the disabled picker, which the plan doesn't list |
| The page | `src/time-picker/time-picker.mdx` |
| The place on the site | `packages/site/src/components/content/time-pickers.ts`, and the icon `swipe_vertical` in the site's icon font |
| The text for `accessibility.md` | [accessibility-section.md](accessibility-section.md), for a unit of project documentation |

**Three faults of session 1.** The rows of T13 found the first two, and the page in a built Storybook the third:

- An empty `support` slot took the 2px of its gap, so a picker without a support text was 2px too high. `useHasSlottedPolyfill` now marks the slot.
- In a container narrower than the picker, the periods were drawn over the minute. The column of the fields no longer shrinks below its least width.
- The story `Events` threw in the built Storybook, because its effect ran before React had set the ref. It takes the events as props now.

**What the site's rows needed.** With Time pickers, all 35 components have a page, so four rows that took it as the one without a page take another example: the spec page's status is read in the build from the fixture copy, the refused content entry is Buttons' in a list without its page, and the Home that the build refuses lists _All buttons_, which is no component. The row for `404.html` looked for `og:` anywhere in the page, and a shortened custom property's name now ends in it, so the row looks for the meta elements.

**T27 doesn't read whether something is outside the window.** That sentence of the row waits for #1348, as the plan says.

## Readings

**Rows.** In Chromium, each row of session 1 passes: T1, T2, T4 to T8, T11, T14, T17, T20, T21, T23, T26 and the prerendered picker's. So do the suites that list elements, and the date picker's and the scroll field's, which the move of `getLanguage.ts` reaches. Session 2 ran the picker's rows and `reduced-motion` in Firefox and WebKit, where they pass, and its own rows in Chromium. Enlarged text, the accessibility tree and forced colors are read in Chromium alone. Two rows first failed outside Chromium by what they assumed of the engine, and not by the picker: Firefox keeps the focus on the document's last control at a Tab, and neither engine shows the keyboard focus after a script's `focus()` and a key.

**The site's suite.** The first whole run had 10 failures of 1,440. Three were this unit's: a press in the new row for the picker, the same press in the row of every page's icons, and the row for `404.html`. They are repaired. The other seven are of the search, the first paint and a second serialization. They waited past their limits at a load of about 40 on 12 cores, a second run failed a different set of them, and all pass with two workers. No whole run followed the repairs.

**Mutations.** Each was put in `src/`, run on `time-picker.browser.test.ts` and taken out:

| Mutation | Rows that fail |
| --- | --- |
| T2: the fields' `input` and `change` leave the picker | 4 of 71: the wheel, the press on a number, the key and the typed digits |
| T7: `lang` is ignored, and the browser's language is used | 28 of 71, with each row of the clock and the names that has a `lang` |
| T27: a period has a fixed width | 3 of 104: both languages of T27, and T7's equal width |
| T27: the colon grows with the text | 2 of 104: both languages of T27 |
| T13: the gap of `support` without a text | 2 of 104 |
| T13: 4px between the periods | 2 of 104: the sizes, and a press below AM |

The last four ran on `time-picker.browser`, `time-picker.spec` and `time-picker-enlarged`. At first the wheel's row passed with T2's mutation. A field's event has the picker as its target outside, so a leak is a second event with the same time. The row now asks that no event comes twice.

**A press on AM or PM in WebKit** gives the focus to that radio button and not to the hour, as in Chromium. This was read with a probe of one press for each picker, which isn't kept.

**Size,** in Brotli, by composition, after session 2: `time-picker/time-picker` is 17,444 B, and `complete` is 82,556 B with it. `scroll-field/scroll-field`, which the picker includes, is 8,017 B alone. `complete` without the picker wasn't measured.

## Known limits

- **A capture listener above the picker sees a field's own `input`,** before the picker stops it. This is by the platform's order of events and wasn't measured. The scroll field and the text field have the same.
- **axe reports `label-title-only` on both fields.** It doesn't read a name that `ariaLabelledByElements` gives. Chromium's accessibility tree has both names (T8), so `axe.browser.test.ts` lists the reports.
- **A prerendered picker loses the focus at its upgrade,** when it was in the hour or the minute. The time that the user entered is kept. The fault is `useShadowDOM`'s in `@ydinjs/core`, and [#1398](https://github.com/ausginer/material-x/issues/1398) repairs it, so the picker has no code of its own for it. The unit that merges second, of #1398 and this one, writes the picker's focus rows. AM and PM keep the focus, by the architect's probe in the three engines.

## What session 3 starts from

- **The plan's [session 3](time-pickers-plan.md#work),** on `material-x/time-pickers-2` from this branch. `createTimeFields`, `hooks/`, the two included templates and `styles/fields.styles.css` are shared as they are.
- **The contracts** `time-picker.inline` and `time-picker.support` are the page picker's. The dialog's sheets need their own.
- **Say in both pages which picker to choose.** `time-picker.mdx` says only that the modal one isn't built.
- **The site's content entry** has the page's picker as its subject. The modal one joins `src/components/elements.ts`.
- **The range date dialog (#936)** adds to the lists of elements too. The plan says what the unit that merges second does.

## Session 3: the modal picker without the dial

Done 2027-01-02 at `13b14ba30`, on `material-x/time-pickers-2`, which starts from `material-x/time-pickers-1` at `d57aad95c`. `mx-modal-time-picker` opens, is scrolled or typed in, reports the confirmed time, fades and closes. `mode="dial"` draws the scroll fields until session 4.

| Part | Where |
| --- | --- |
| The element | `packages/material-x/src/time-picker/modal-time-picker.ts` and `modal-time-picker.tpl.html` |
| The value, the time in progress, OK and the keys | `hooks/useTimeDialog.ts` |
| The sheet and its tokens | `styles/modal/`, and `modalTokens` in `styles/tokens.ts` |
| The stories | `modal-time-picker.stories.tsx`: _Scrolled_, _Typed_, _Clock 24 Hours_, _Long Periods_, _Right To Left_ and _Playground_ |
| The rows | `tests/time-picker/modal-time-picker*.browser.test.ts`, the contract `time-picker.modal`, and the suites that list elements |
| The site's list of elements | `packages/site/src/components/elements.ts` and `pages.ts`. The element has no page before session 5, and the site doesn't load it |

**Code of the picker in the page that both now share:** `getTimeElements.ts` finds the elements of the two included templates, and the rule for the picture of the switch moved from `styles/main.styles.css` to `styles/fields.styles.css`. `keepsDialogShown` moved from the date picker's rows to `tests/moved-dialog.fixtures.ts`.

**The dialog takes over nothing of the date picker's sheet.** #1195, whose pull request is #1386, changes the focus ring of a dialog that fills the window. This dialog has a sheet of its own and is as large as its content, so neither branch changes a file's part that the other needs.

### What the code decides that the plan doesn't

- **Enter in `input` is read at `keypress`,** because no `keypress` comes for the Enter that only confirms a word of an input method.
- **A repeated Enter or Space stops at the dialog,** at `keydown` and at `keypress`. The scroll field acts on a prevented key too, so preventing the default isn't enough. When the page stops the `keydown`, only the `keypress` arrives.
- **Each opening starts with an empty `returnValue`,** because engines differ on what a reopened dialog keeps after a close request.
- **A write of the value that the picker already has changes nothing in an open dialog.** The time in progress and a half-typed number stay.

### Readings of session 3

**Rows.** T1, T6, T7, T8, T10, T11, T13, T15, T17, T22 to T25, T27 and T28 pass in Chromium, for what the plan gives to this session. T22 ran in WebKit too and passes. No other row of the modal picker ran in Firefox or WebKit.

**The whole suite of Material X,** in Chromium: 14,531 of 14,561 pass, 27 are skipped and 3 failed, at a load of about 55 on 12 cores. None is the picker's. Two are the state layer of `mx-sortable-list`, read before its fade ended, and pass in a second run. The third packs the package and ran past its 5 s twice. It passes with a limit of 60 s.

**The site's suite:** 1,430 of 1,440 pass at the same load. The ten others waited past their limits, or read a page that was still arriving. They pass with two workers.

**Mutations.** Each was put in `src/`, run on the rows that it names and taken out:

| Mutation | Rows that fail |
| --- | --- |
| T10: `value` is written before OK | 5 of T10 |
| T10: `returnValue` isn't emptied at an opening | 4 of T10 |
| T22: the default is left to the Enter that is OK | Both of T22, in WebKit alone. In Chromium and Firefox they pass |
| T22: the same, with OK at `keydown` | Both of T22, in Chromium |
| T24: the close waits for the fade | 1 of T24 |
| T25: the time in progress is kept after a removal | 2 of T25 |
| T27: the token is the fixed width of AM and PM | 3: both modes of T27 in Lithuanian, and the equal width |
| T28: repeats aren't stopped | 6 of T28 |
| T28: repeats are prevented and reach the field | 4 of T28 |
| T28: only `keydown` is stopped | The row where the page stops each `keydown` |
| T1: an equal write replaces the time in progress | 5 of T1 |
| T6: the switch's mode is kept at the next opening | 2 of T6 |
| T7: `lang` isn't read again at an opening | 2 of T7 |
| T23: the hint of the Enter key is there in `scroll` too | 1 of T23 |

**T22 needs WebKit to show its mutation,** because OK is at `keypress`. There the default acts at the page's text field, which has the focus again. The review and the merge queue run that engine.

**Size,** in Brotli, by composition: `time-picker/modal-time-picker` is 18,521 B, `time-picker/time-picker` 17,492 B, and `complete` 83,404 B with both. `date-picker/modal-date-picker` is 21,288 B for comparison.

### Not verified

- **The Enter key of a phone's keyboard.** The rows read the attribute `enterkeyhint`, and nobody has seen the key. The owner looks at it in the story _Selection/Time picker/Modal → Typed_, against _In the page → Typed_.
- **A dialog in a window that it doesn't fit.** It scrolls for now. Its rows are session 5's.
- **A screen reader.**

### What session 4 starts from

- **`dial` is the same as `scroll`** in `useTimeDialog`, and the JSDoc of `mode` says so. Both change with the dial.
- **The switch shows the picture of the scroll fields** in `input`. With a dial to return to, the plan's picture is `schedule`.
- **`orientation` isn't there,** and `styles/tokens.ts` leaves out the tokens of the dial.
- **`time-picker.mdx` still says that the modal picker isn't built.** Session 5 writes both pages' parts.

## Session 4: the dial

Done 2027-01-02 on `material-x/time-pickers-2`. `mode="dial"`, the default, draws Material's dial, below the hour and the minute or beside them, as `orientation` and the window's width say. `draggable`'s public API offers all that the dial needs, and no stop condition came up.

| Part | Where |
| --- | --- |
| The dial, its toggle buttons, its drag and its keys | `createDial.ts` |
| The layout by `orientation` and the window's width | `hooks/useOrientation.ts` |
| The ring of numbers, included twice | `dial-numbers.tpl.html` |
| The sheet of the dial and of its two layouts | `styles/modal/dial.styles.css`, and `toggleTokens` in `styles/tokens.ts` |
| The opening, and the end of a drag when the dialog closes or its mode changes | `hooks/useTimeDialog.ts` |
| The picture of the switch | `hooks/useMode.ts` sets the class `to-dial` |
| The stories | `modal-time-picker.stories.tsx`: _Dial_ and _Clock 24 Hours_, and `orientation` in _Playground_ |
| The rows | `modal-time-picker-dial*.browser.test.ts`, `modal-time-picker.visual.browser.test.ts`, the contract `time-picker.toggle`, and the suites that list elements |

### What the code of the dial decides that the plan doesn't

- **A script chooses between vertical and horizontal,** with `matchMedia`, and not a media query in the sheet. The date picker's `useLowLayout` does the same, because WebKit and Firefox can give an element that joins the page the answer for an earlier window.
- **PageUp, PageDown, Home and End work on the dial too,** because property 13 gives it the scroll field's keys. A page is a tenth of the hours or of the minutes.
- **The Tab order** is the hour, the minute, AM and PM, the dial, the switch, _Cancel_ and _OK_.
- **The release of a press takes the focus from the hour's toggle button to the minute's.** Focus that is anywhere else stays.
- **A drag that the browser interrupts keeps the time that it reached,** and the dial stays on the hour. Only Escape gives back the time from before.
- **The hover of the numbers is drawn only on a device that can hover.** On an emulated phone, a touch left the hover's circle on the touched number after the hand had gone to another one.
- **With the page's text enlarged, a number of the two rings stood 10px too low,** because its line was higher than its place. The line is now centred in the place, and T27 reads it.

### Readings of session 4

**Rows.** T6, T8, T9, T11, T13, T15, T27 and T28 have the rows of the dial. All files of `tests/time-picker/` ran in the three engines, one after another, and session 3's rows with them for the first time in Firefox and WebKit:

| Engine | `browser` rows | `spec` rows |
| --- | --- | --- |
| Chromium | 628 pass | 310 pass |
| Firefox | 418 pass, 18 skipped | 310 pass, one of them after the change below |
| WebKit | 417 pass, 19 skipped | 66 pass, 244 skipped |

The `browser` runs hold the suites for default keywords, reduced motion and traits too, and Chromium's the one for axe. The `spec` runs hold forced colors, which don't run in WebKit. After the last change of the sheet, the hover and the unset private properties, the dial's files alone ran again: 72 pass in Chromium, and 64 with 8 skipped in Firefox and in WebKit. The skipped ones need Chromium's tree or its enlarged text.

**One row of session 3 changed for Firefox:** the distance of _OK_ from the dialog's edge is 12.000015px there, so the row compares it to a thousandth of a pixel.

**Mutations.** Each was put in `src/`, run in Chromium on the file that has its rows and taken out:

| Mutation | Rows that fail |
| --- | --- |
| T9: Escape counts as a release | 2: the hour and the minute |
| T9: the hand turns by the plain difference of the angles | 1: from 11 to 1 and back |
| T27: the 24 hours have no limit | 2: both pages |
| T27: the minutes and the 12 hours are left to the page's `text-size-adjust` | 2: both on the page with 100% |
| T27: the line of a number isn't centred in its place | 1: the 24 hours on the page with 200% |

**Size,** in Brotli, by composition: `time-picker/modal-time-picker` is 22,674 B, from 18,521 B, with drag's kernel. `time-picker/time-picker` is 17,748 B and `complete` 85,379 B. These have `main` merged since session 3's numbers, and `time-picker/time-picker` doesn't load the dial.

### Not verified in session 4

- **A real phone with enlarged text.** Chromium's emulation gives the variable `env(preferred-text-scale)` only to a page with `<meta name="text-scale" content="scale">`, and Storybook's page has none. By the explainer, Chrome on Android gives it without. The owner's look decides it.
- **A browser without that variable.** No engine here enlarges a text and lacks it.
- **The references of the six visual rows.** The rows ran once here, and their images were viewed against Material's figures and deleted. The recording workflow makes the references.
- **A screen reader.**

### What session 5 starts from

- **A dialog with the dial scrolls in a window that it doesn't fit,** and the class's JSDoc advises `mode="scroll"` there. Property 12's rule replaces both. `useOrientation.ts` is where the window's width is read.
- **A page's write of `mode` while the focus is on the dial** hides the focused control. Property 12 says where the focus goes when the window changes the layout, and `useTimeDialog` does nothing for it yet.
- **The [review of `mx-time-picker`](../reviews/time-pickers-1/feature-proof-claude.md) has two findings on parts that the dialog shares:** the colon is 5.5px low (`reviewer-1`), and a write of the `mode` that the attribute already has doesn't end the user's switch (`reviewer-2`). Neither is repaired at `da7d6a319`. The repairs belong to `material-x/time-pickers-1`, and come here with a merge. The dial's colon is the same element.
- **`time-picker.mdx` still says that the modal picker isn't built.**
