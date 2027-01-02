# The date pickers — prototype P1

**Built 2026-12-22 by the implementer, on `proto/date-pickers-1`,** for #936, from `material-x/date-pickers-1` at `eaf14b93c`. The task is the plan's [Prototype P1](date-pickers-plan.md#prototype-p1), under [`repo:RD-217`](../decisions/RD-217.md) and [`repo:RD-218`](../decisions/RD-218.md). It is provisional code for the owner's evaluation, and not a production unit.

## The owner's evaluation

Written by the architect on 2026-12-25. The owner tried P1 on his Android phone. Mx Architect Explainer worked his answer out with him, he approved it, and the coordinator relayed it. **He likes the prototype in general, and wants one change: the docked calendar on a phone.** A tap on the field raises the keyboard, and the calendar is then partly out of sight, with no way to reach the rest. That is A5 below, now seen on a real phone.

| Point | His answer |
| --- | --- |
| 1. The docked field on a phone | One field, whose calendar opens by the window's size. Under 600px it opens in the modal dialog, on a press on the field or its icon, and no keyboard rises. From 600px with a mouse it is as in P1. From 600px by touch, a tap on the field is for typing alone, and the icon opens the calendar. The choice is automatic, and the page can set it. The field's name is `mx-date-picker` |
| 2 to 5. A press on a day, the disabled _OK_, the names of the previous and next buttons, the range without a second pair of actions | No separate answer. He looked at them and likes the rest in general, which Explainer reads as P1's behavior staying |
| 6. The docked calendar's entry | He chose neither. The architect takes the menu's |

**Explainer's readings,** in Playwright's Chromium and Firefox, a window of 412 by 780 and no keyboard: December's calendar, with five weeks, is 412px high and ends 5px above the window's edge below the story's field. The modal dialog is 360 by 564 and fits whole. In a window of 780 by 360, its 504px of content scroll inside 360.

**A defect that Explainer read:** a disabled day is nearly invisible where the system's scheme is dark and the page's theme light, because `styles/month.styles.css` mixes its color from `currentColor`. The three pickers share the declaration. The architect read the same in the three engines ([output](checks/after-p1-docked-room.txt)).

`RD-218`'s amendment of 2026-12-25 has the decisions, and the plan's [P2](date-pickers-plan.md#prototype-p2) is the next step.

## Run it

```sh
cd /workspaces/worktrees/i/packages/material-x
aube exec just docs-prepare
aube exec storybook dev --config-dir ../../.storybook -h 0.0.0.0 -p 6008 --ci
```

The stories are at `http://localhost:6008/?path=/story/date-picker--docked`, `date-picker--modal` and `date-picker--modal-range`. Each has the control `lang`. `packages/core` must be built once (`aube exec just build` there), because its types changed. In slot i it is.

## Source

- `packages/material-x/src/date-picker/`: the three elements, their templates, `hooks/`, `styles/`, the locale's formats (`getDateLocale.ts`), the converter (`ISODate.ts`) and the stories.
- `packages/core/src/attribute.ts`, `controllers/useAttributes.ts` and `traits/attribute-traits.ts`: the converter's types admit an object. No code of core changed.
- `files.json`, `package.json`, `preflight-restore.css` and `src/react.ts` of material-x: the three entries.
- The text field's core and `mx-text-field` didn't change.

## Readings

Playwright's Chromium 158, Firefox 159 and WebKit 27.2, on 2026-12-22, from Storybook's development server. The probes are in [`probes/p1`](probes/p1), and their output is `checks/p1-*.txt`. They ran one engine at a time, except that for about 90 seconds WebKit's run stood beside Firefox's. WebKit's readings and Firefox's timings were then repeated alone. Each line is an observation in the engines that it names.

|  | Reading | Engines |
| --- | --- | --- |
| A1 | Five quick presses on _next_ end five months on, and five on _previous_ return, left to right and right to left | All three |
| A1 | A press during a wheel scroll ends at the month that names the button at the press. In WebKit the scroll hadn't passed the middle, so the button still named the month that the scroll was going to, and the two moved one month together | All three |
| A1 | One swipe moves one month. A press 60ms after the finger left adds its month | Chromium, with emulated touch points. Not read in the other two |
| A2 | Arrow keys, PageDown, PageUp and both with Shift move the focus into months that had no element. No press left the focus outside a day, in the one-date and the range dialog | All three |
| A2 | After a scroll of 4800px takes the range's focused day away, the focus is on a day of the shown months. A first version lost it to the page in Chromium and WebKit | All three |
| A3 | One-date dialog: the accessibility tree has one grid, with the seven full weekday names, each day's full date, and the selected and the focused day | Chromium's own tree |
| A3 | Range dialog: the tree has the six months that have an element, so the visible ones and up to four beside them | Chromium's own tree |
| A3 | The months that aren't shown in the one-date dialog are `inert`. The tree itself is **not read** | Firefox, WebKit |
| A4 | Tab, `focus()`: closed. A press on the field: open, focus in the field, also at a second press. The icon and Enter on it: open, focus on the day. A second press on the icon, Escape in the calendar or a list, Cancel, OK: closed, focus on the icon. Escape in the field: closed, focus in the field. Tab out, and a press on another control: closed, focus there | All three |
| A4 | A press outside on nothing that takes focus: closed, and the focus is on the page's body, where the press put it | All three |
| A5 | A tap on the docked field focuses its editable input, which is what raises a keyboard. The emulated phone has none, so the keyboard itself is **not read** | All three |
| A5 | In a window of 412 by 839, the field ends at 376 and the calendar is at 392 to 804. A keyboard of 300px, an assumed height, would leave 539, so **the calendar wouldn't stay in view above it**: about its lower 265px would be covered | All three, by arithmetic |
| A6 | Brotli: docked 17.82 kB, one-date 19.2 kB, range 19.61 kB. `complete` is 65.96 kB with the three, and 56.44 kB without them, so they add about 9.5 kB. `mx-text-field` alone is 11.92 kB | `just size` |
| A6 | First opening, in the output of `touch.ts`, three runs each: see the table below. The modules aren't minified and the machine was shared, so the numbers compare the pickers and are no budget | All three |
| A7 | `value` as a `Temporal.PlainDate` sets the property, and the field shows it | All three, React 19.3.1 |
| A7 | **`value="2025-08-17"` in JSX sets the property to a string, and the element throws `withCalendar is not a function`. React removes the tree** | All three |
| A7 | **A new and equal `PlainDate` at each render writes over the user's date** at the first render after it. The same object doesn't, and a page that keeps the date from `change` doesn't | All three |
| A7 | A server render writes no attribute for a `PlainDate`, and writes a string. **Hydration then sets no `value`:** the field is empty until something else changes the property | Node 26, and all three |

First opening, script / first frame in ms, three runs:

|  | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| Docked | 34/41, 16/19, 29/36 | 45/55, 41/52, 49/60 | 28/54, 48/84, 33/60 |
| One-date | 29/32, 20/22, 29/31 | 117/128, 70/86, 84/98 | 101/143, 87/110, 115/160 |
| Range | 58/65, 57/61, 32/36 | 91/103, 129/157, 118/138 | 139/191, 98/194, 129/151 |

The typed dates of `RD-218` property 6, the change of the element's own `lang` in an open calendar, and the dialogs' selection, errors, `cancel` and `mode` read as decided in all three (`checks/p1-behaviour-*.txt`, `checks/p1-dialogs-*.txt`).

No engine failed a property of `RD-218`, no part needed a node added from script, and nothing changed the text field.

## For the owner to look at

1. **The docked field, on a phone too:** whether a tap on it should open the calendar at all, given A5.
2. **A press on a day in the docked calendar** selects it, and _OK_ makes it the value. Should the press choose it at once?
3. **The disabled _OK_,** in the three pickers, while nothing is selected.
4. **The previous and next buttons** are named by the month that they go to, such as _January 2027_. The docked calendar's year buttons are named the same way.
5. **The range dialog, full-screen,** without the figure's second pair of actions.
6. **The docked calendar's entry:** the control `entry` changes between the menu's growth with a fade and the search view's fade alone.

## For the architect

- **React (A7):** whether the setter takes ISO text, whether an equal date leaves the user's alone, and how a hydrated page gets its date. **Answered 2026-12-22** by `repo:RD-217` property 9, with [the readings](equal-value.md): an equal write leaves a text in progress alone, and a write that differs from the user's date replaces it. The setter takes ISO text too, by the owner's answer of that day (property 10), and a page that writes the text has its date after hydration. P1 builds neither.
- **The one-date dialog's text field has no label of its own** in property 8. P1 shows the text of the `label` slot there too.
- **The docked picker shares the text field's sheets and its outline's part, and not the class `TextFieldCore`,** whose `value` and form value are the field's text. The outlined sheet opens the notch by the attribute `[outlined]`, so P1 repeats that rule.
- **The range's months have one height, of six weeks,** so a month of five has a gap under it. Months of their own heights need the sum of all the heights before them.
- **The one-date dialog is 564px high with six weeks,** and the token's 524px holds five.
- **Escape in the docked calendar's lists** closes the calendar, and not the list alone.

## Missing parts and known defects

- Left out, as the plan allows: visual rows, forced colours, documentation pages, and the user's date after a page is restored. An edit made in a prerendered field before the script runs isn't kept either.
- There are no component tests. Two rows of `tests/core/parts.node.test.ts` fail, because they pin the list of parts and the number of templates with one. P1 shares the month by `definePart`, because the included templates of `repo:RD-208` aren't on this base, so production changes that again.
- The range draws six months at most, so a full-screen window higher than about 1650px has empty room at its end.
- A fast scroll can show empty room until the next frame, because the elements move after the scroll.
- After a scroll of the range, the day that takes the focus can be outside the view until the next key.
- The lists offer months and years that the bounds cut, and the choice goes to the nearest day inside.
- `data-motion` on the docked picker is P1's alone, for the comparison of the entries.
- No real Safari, phone, on-screen keyboard or screen reader was used.
