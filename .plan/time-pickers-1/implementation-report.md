# The time picker in the page

The implementer's report on the time pickers' first unit (#939), begun 2027-01-01, by the [plan](time-pickers-plan.md) and [`repo:RD-219`](../decisions/RD-219.md), on `material-x/time-pickers-1`. The prototype's report is [prototype-p1.md](prototype-p1.md).

**Status: session 1 of 5 is done.** `mx-time-picker` works and its behavior rows pass in Chromium. Session 2 owes the token and the visual rows, the documentation, the site and the pull request ([what it starts from](#what-session-2-starts-from)). One [question](#open-question) is open.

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

## Readings

**Rows.** In Chromium, each row of session 1 passes: T1, T2, T4 to T8, T11, T14, T17, T20, T21, T23, T26 and the prerendered picker's. So do the suites that list elements, and the date picker's and the scroll field's, which the move of `getLanguage.ts` reaches. No other engine ran the rows.

**Mutations.** Each was put in `src/`, run on `time-picker.browser.test.ts` and taken out:

| Mutation | Rows that fail |
| --- | --- |
| T2: the fields' `input` and `change` leave the picker | 4 of 71: the wheel, the press on a number, the key and the typed digits |
| T7: `lang` is ignored, and the browser's language is used | 28 of 71, with each row of the clock and the names that has a `lang` |

At first the wheel's row passed with T2's mutation. A field's event has the picker as its target outside, so a leak is a second event with the same time. The row now asks that no event comes twice.

**A press on AM or PM in WebKit** gives the focus to that radio button and not to the hour, as in Chromium. This was read with a probe of one press for each picker, which isn't kept.

**Size,** in Brotli, by composition: `time-picker/time-picker` is 17,375 B, and `complete` is 82,638 B with it. `scroll-field/scroll-field`, which the picker includes, is 8,017 B alone. `complete` without the picker wasn't measured.

## Known limits

- **A capture listener above the picker sees a field's own `input`,** before the picker stops it. This is by the platform's order of events and wasn't measured. The scroll field and the text field have the same.
- **axe reports `label-title-only` on both fields.** It doesn't read a name that `ariaLabelledByElements` gives. Chromium's accessibility tree has both names (T8), so `axe.browser.test.ts` lists the reports.

## Open question

**May a prerendered picker lose the focus at its upgrade?** In Chromium, a focus in the minute before the script runs is gone after it. The time that the user entered is kept. By reading `useShadowDOM` of `@ydinjs/core`, and not by a probe: the scroll field's definition runs first and replaces its own tree, and the picker then finds no focused element to carry over. [`repo:RD-189`](../decisions/RD-189.md) leaves core as it is and speaks only of a text field's own focus. The question went to the coordinator on 2027-01-01. Until the answer, no row holds the focus.

## What session 2 starts from

- **The element, its stories and its behavior rows are done.** The stories are in `time-picker.stories.tsx`.
- **Owed by the plan:** the token and visual rows (T13, T15, T27), `time-picker.mdx`, the page on the site, the section of `accessibility.md`, the status sentences and the pull request.
- **Font:** `tests/support/fonts/time-picker-icons.ttf` has the button's two icons. Without it, the button shows a letter.
- **The range date dialog (#936)** also moves `getLanguage.ts` and adds to the lists of elements. The plan says what the unit that merges second does.
