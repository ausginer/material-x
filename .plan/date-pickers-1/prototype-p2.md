# The date pickers — prototype P2

**Built 2026-12-25 by the implementer, on `proto/date-pickers-1`,** for #936, from `b60068eba`. The task is the plan's [Prototype P2](date-pickers-plan.md#prototype-p2), under [`repo:RD-218`](../decisions/RD-218.md) as amended on 2026-12-25. It is provisional code for the owner's evaluation, and not a production unit. It changes [P1](prototype-p1.md).

## The owner's evaluation

Written by the architect on 2026-12-25. The owner tried P2 on his Android phone, in Firefox and in Brave, by the steps that he was given, and the coordinator relayed his answer. **He accepts P2 as a whole** and asks for no change.

| Step | His answer |
| --- | --- |
| 1. Upright, a tap on the field | The dialog opens and no keyboard rises. Good |
| 2. The edit icon | The text field and _OK_ are in view above the keyboard. Good |
| 3. On its side, days of 44px in Firefox and 35px in Brave | It looks and works beautifully |
| 4. On its side, the text field with the keyboard open | It can be seen, but only just. The part in view is lower than the field in Firefox, and exactly as high as the field in Brave. He thinks that nothing more can be done |
| 5. The phone is turned with the dialog open | The month stays. Good |
| Three dates between two text fields | In Firefox, Enter on the phone's keyboard in the text field before the dates does nothing. In Brave the focus goes to the next field. He supposes that it is the browser's own behavior, and doesn't ask for a change |

Not answered, because he didn't report on them: a tablet or a desktop with a touch screen, and the calendar beside the field on a desktop.

[`RD-218`](../decisions/RD-218.md)'s second amendment of 2026-12-25 has the decisions. The plan is [ready for production](date-pickers-plan.md#work).

### Enter in Firefox for Android

**It is Firefox's rule, and where our `<input>` is makes it apply.** It isn't the date picker's: each `mx-text-field` has it.

- **Firefox goes to the next field only from an `<input>` that has a form owner.** It then gives the keyboard the hint `maybenext` ([`GetActionHint`](https://github.com/mozilla-firefox/firefox/blob/release/dom/events/IMEStateManager.cpp)), and turns the keyboard's Enter into Tab ([`translateKey`](https://github.com/mozilla-firefox/firefox/blob/release/mobile/android/geckoview/src/main/java/org/mozilla/geckoview/GeckoInputConnection.java)). An `<input>` in a shadow root has no form owner.
- **Read in desktop Firefox 159,** which makes the hint by the same code ([probe](probes/after-p2/enter-key.ts), [output](checks/after-p2-enter-key.txt)): two native inputs in a form have `maybenext`. **The same two without a `<form>` have no hint, and neither has the story's `mx-text-field`.** So a plain page does the same only where its inputs are outside a form.
- **Chromium compares the two fields' form owners,** and two fields without one belong together (`NextFocusableElementForIme` in `focus_controller.cc`, read and not run). That is why Brave goes on.
- **No attribute repairs it.** With `enterkeyhint="next"` Firefox draws the key as _next_ and still sends Enter.
- **Decision: no change.** The date picker can't repair it for the field before it, and a field that moves the focus at Enter would take the key from the page.
- **The same cause has a second effect, on every platform:** Enter in `mx-text-field` doesn't submit its form, and in a native `<input>` it does, in the three engines ([probe](probes/after-p2/enter-submit.ts), [output](checks/after-p2-enter-submit-chromium.txt)). Its page doesn't say so. That is the text field's question and not this unit's.

### The text field on a phone on its side

**He is right.** By his reading, the browser and the keyboard leave at most about 56px, which is the text field's own height, so whatever stands above or below it is out of view. Beside the text field, which is at 28 to 84px of the window, the dialog already shows the small text and most of the headline with the date (32 to 96px). The error's text is at 89 to 103 and _OK_ at 144 to 184 ([probe](probes/after-p2/keyboard-window.ts), [output](checks/after-p2-keyboard-window-chromium.txt)). `RD-218` rejects a lower field and _OK_ in the field's row, with the reasons. Enter confirms.

**One cheap thing is left,** the plan's [Q5](date-pickers-plan.md#q5--does-the-keyboards-enter-key-say-done-in-a-date-dialog): the keyboard's Enter key can say _done_, because _OK_ is out of view.

## Run it

```sh
cd /workspaces/worktrees/i/packages/material-x
aube exec just docs-prepare
aube exec storybook dev --config-dir ../../.storybook -h 0.0.0.0 -p 6038 --ci
```

Each story's own address, without Storybook's interface. On the phone, `localhost` is the machine's address in the network.

| Story | Address |
| --- | --- |
| The form with one date | `http://localhost:6038/iframe.html?id=date-picker--form&viewMode=story` |
| The same, always modal | `http://localhost:6038/iframe.html?id=date-picker--form&viewMode=story&args=layout:modal` |
| Three dates between two text fields | `http://localhost:6038/iframe.html?id=date-picker--three-dates&viewMode=story` |
| The one-date dialog | `http://localhost:6038/iframe.html?id=date-picker--modal&viewMode=story` |

`&args=layout:docked;lang:de` sets the controls. The top of each story prints the window's size, the part of it that is in view, the pointer of the last press, and whether the last calendar was docked or modal. With a keyboard open, the second number of _in view_ is what the keyboard leaves.

## Source

In `packages/material-x/src/date-picker/`:

- `date-picker.ts` and its template are P1's `docked-date-picker`, renamed. They hold `mx-modal-date-picker`, and `layout` by media queries.
- `styles/single.css.ts` is new: the one-date dialog's low days and the header beside the calendar. The range dialog doesn't load it.
- `hooks/useDateDialog.ts` lets the field open its dialog with a selection in progress. It isn't public.
- `styles/month.styles.css` mixes a disabled day's color from the color that the day has when it is enabled.
- `styles/docked.styles.css` has the places beside the field, and no second entry.

## Readings

Playwright's Chromium 158, Firefox 159 and WebKit 27.2, on 2026-12-25, one engine at a time, from Storybook's development server. The probes are in [`probes/p2`](probes/p2), and their output is `checks/p2-*.txt`. Each line is an observation in all three engines, unless it names one. No property of `RD-218` failed in an engine, except the place in B3's last line but one, which is a known bug of Firefox.

|  | Reading |
| --- | --- |
| B1 | At 412 by 780 and 871 by 361, a mouse press and a touch on the field, its label and the icon open the dialog, with focus on a day. The field has `inputmode="none"` before any press |
| B1 | At 900 by 700, a mouse press on the field or its label opens the docked calendar and leaves focus in the field. A touch on either opens nothing, and closes a calendar that the icon opened. The icon opens it by both, with focus on a day, and a second touch closes it |
| B1 | After Escape, the cancel action and _OK_, focus is on the icon, and so it is after a press outside the dialog. After Escape in the docked calendar that a press on the field opened, it stays in the field. A press outside the docked calendar, on nothing that takes focus, leaves it on the page's body, as in P1 |
| B1 | _OK_ fires one `change` at the field, and no `cancel` or `close` reaches the page. A dismissal keeps the text _12/3_. A keyboard's text is taken with `inputmode="none"` |
| B2 | From 900 by 700 to 412 by 780 and to 871 by 361: the dialog has the shown month and the selected day, with focus on it, and no event fires. Back at 900 by 700 it is still the dialog. _OK_ gives the day, and the next opening is docked |
| B2 | A half-typed _12/3_ is read, with one `change`, and stays in the field. A typed date is selected in the dialog. With the list of months or of years open, the dialog shows the days of the shown month |
| B2 | The windows of each `layout` are property 16's, read one pixel to each side. `layout="modal"` that the page writes moves an open docked calendar to the dialog. An open dialog follows the field's own `lang` |
| B2 | An open dialog keeps its month when the window turns from 412 by 780 to 871 by 361 and back |
| B3 | At 871 by 361, 865 by 303, 640 by 293, 568 by 320, 560 by 280, 375 by 553 and 360 by 452, nothing scrolls but the years, and every day of a month of six weeks and both actions are inside, in English, German and Persian. So it is for the years and the input view, with an error. The days are 43.6, 35.3, 33.8, 37.7, 32, 46.4 and 32px high |
| B3 | _Abbrechen_ and _Übernehmen_ don't fit side by side in the 224px beside the calendar. They stand one above the other there |
| B3 | With the header above, _Kein Datum ausgewählt_ is 361px wide in a headline of 308px, and ends with an ellipsis, as in P1 |
| B3 | The docked calendar is inside the window in each of five places of the field. It covers the field only at 620 by 560, where no side has room |
| B3 | **Firefox alone:** a right-to-left field in a left-to-right page has its docked calendar at the window's left edge, away from the field. It is Mozilla's bug 2019601, which the menu's page states. In a page that is right to left, the place is right. P1 has the same |
| B3 | A disabled day has 38% of the enabled day's color, with a dark and a light system scheme |
| B4 | Brotli: the field is 22.45 kB (17.82 in P1), the one-date dialog 19.56 (19.2), the range 19.68 (19.61), and `complete` 66.86 (65.96) |

First opening, script / first frame in ms, three runs, and the time to make 20 elements in ms, three runs. The modules aren't minified and the machine was shared, so the numbers only compare:

|  | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| Docked | 18/23, 19/22, 20/26 | 17/20, 17/20, 25/30 | 18/35, 12/26, 30/52 |
| The field's dialog | 54/63, 40/44, 39/44 | 59/68, 52/67, 53/65 | 81/113, 38/54, 67/84 |
| 20 fields, each with its dialog | 58, 41, 30 | 308, 199, 218 | 38, 49, 45 |
| 20 text fields | 4, 4, 4 | 9, 4, 4 | 6, 5, 5 |

## For the architect

**Answered 2026-12-25,** by `RD-218`'s second amendment of that day, each with its reason there:

- **The place of the input view** stays as built, and the range picker's `basic` layout gets it too (property 9).
- **Two long actions** stay one above the other, with the confirm action above. P2 has it below (property 9).
- **A page with `interactive-widget=resizes-content`:** the supposed defect is real in the three engines, for a window that the probe makes lower itself ([output](checks/after-p2-keyboard-window-chromium.txt)). A docked field stays docked while the user types in it (property 16).
- **The calendar's growth from its top edge** stays, as the select's menu has it.

What the report said:

- **The place of the input view** is the implementer's. Its top is where the calendar's top is, so the header doesn't jump at the switch, and more of the view is above a keyboard than in the middle. At 412 by 780, _OK_ ends at 392 of 780. At 871 by 361, the text field ends at 68, and _OK_ at 184. So on its side a keyboard may cover _OK_. Enter on the keyboard confirms too.
- **Two long actions** stand one above the other, which property 17 doesn't mention. The template of the one-date dialog has one element more for it.
- **A page with `interactive-widget=resizes-content`** makes its window lower when a keyboard opens. A touch on the field of a tablet could then make the calendar modal and set `inputmode="none"` while the user types. It wasn't tried.
- **The calendar grows from its top edge in each place,** as the select's menu does, also above and beside the field.

## Not read

- An on-screen keyboard, a real phone, a real Safari and a screen reader. A press that a screen reader makes was built as one without a pointer, and wasn't tried.
- A pen.
- Whether a keyboard leaves the text field and _OK_ in view, and whether days of 35px are easy to hit. The owner tries both.
- P1's own probes name `mx-docked-date-picker`, so they run at P1's commit only. The tests weren't run.
