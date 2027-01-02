# The time picker in the page

The implementer's report on the time pickers' first unit (#939), begun 2027-01-01, by the [plan](time-pickers-plan.md) and [`repo:RD-219`](../decisions/RD-219.md), on `material-x/time-pickers-1`. The prototype's report is [prototype-p1.md](prototype-p1.md).

**Status: sessions 1 and 2 of 5 are done,** and with them the first unit, `mx-time-picker`. Its visual rows wait for their baselines, which are recorded again after the [repairs](#after-the-feature-proof). Session 3 begins the modal picker ([what it starts from](#what-session-3-starts-from)).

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

## After the feature proof

The repairs of the [feature proof](../reviews/time-pickers-1/feature-proof-claude.md), made 2027-01-02 on the merge of `main` with #1354.

| Finding | Repair | Row |
| --- | --- | --- |
| `reviewer-1`, the colon | A padding of `1cap - 1ex` below the colon in `fields.styles.css`. It is the difference between the height of a digit and that of the colon's upper dot, so it follows the font, and no pixel value is written down | T13 reads the pixels of the digits and of the dots in both clocks and both modes. T27 reads them with every text at 200%, typed |
| `reviewer-2`, `mode` | `useMode` takes each write of the attribute from the element's callback, and not through `useAttributes`, which skips an equal value | T6 writes the value that the attribute has, as a property and as an attribute, in both modes |
| `reviewer-3`, the disabled picker | The row gives the focus after the presses, because a press takes it away in WebKit | T14 |
| `reviewer-4`, right-to-left text | None: the picker was right | A new row for property 6, in both modes. The plan still has no row for that sentence |
| `reviewer-5`, three sentences | Repaired. The page no longer says anything of enlarged numbers, so it is true before and after #1348, and the comment on the colon doesn't either | — |
| `reviewer-6`, three comments | Repaired | — |

**`mx-modal-time-picker` gets the first two by its merge of this branch,** because both are in shared files. `useMode` now calls `change` also for the mode that the picker is in, so the modal picker's `change` must do nothing visible then.

**One write can't end the switch: `mode = null`, or `removeAttribute('mode')`, where there is no attribute.** The browser reports no change then. The JSDoc and the page tell a page to write `scroll` there.

**Readings.** The middle of the dots is half a pixel from that of the digits in Chromium, in both clocks and both modes. The picker's files pass in Chromium (137 rows), Firefox and WebKit (132 each, and 5 that run in Chromium alone). In Chromium, the scroll field's files and the suites that list elements pass too. Each of the five mutations fails its rows in the three engines ([output](checks/repair-mutations.txt)). T27's row runs in Chromium alone.

**Playwright's screenshot ends the emulation of a phone,** so a picture that `capture` takes of an enlarged page isn't enlarged. `captureEnlarged` in `tests/enlarged-text.fixtures.ts` takes it over CDP.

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
