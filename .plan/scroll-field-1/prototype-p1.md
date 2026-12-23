# Prototype P1 of the scroll field — report

**Status: built, and it needs a repair before the owner goes on.** On 2026-12-23 he saw two faults, a number that shrinks and grows again after the rest and a fling that hardly goes on. The [plan's repair](scroll-field-plan.md#the-repair-of-p1) says what replaces the snapping and the rows that are written again. So the readings of the scrolling below, and point 1 of the next list, hold for `3a63e5668` alone. It is a prototype and not accepted for production. Written by the implementer on 2026-12-22 for #956, against [`repo:RD-225`](../decisions/RD-225.md) and [the plan](scroll-field-plan.md#prototype-p1), on `proto/scroll-field-1` from `77f3c8ca9`. The code is commit `3a63e5668`. It builds (a) of Q1 to Q5, which are the owner's answers.

**No reading contradicts `RD-225`,** and none of the plan's stopping conditions was met.

## Try it

From `packages/material-x`:

```sh
aube exec just docs-prepare
aube exec storybook dev --config-dir ../../.storybook -h 0.0.0.0 -p 6010 --ci
```

The stories are under **Scroll field (prototype P1)**. When another Storybook has port 6010, this one takes the next free port and prints it. On 2026-12-22 a Storybook of the worktree `f` had 6010 for a time.

**On a phone,** the two ways of the [time pickers' report](https://github.com/ausginer/material-x/blob/a8af367c1/.plan/time-pickers-1/prototype-p1.md#try-it) apply, with this port. The implementer tried neither. On 2026-12-23 the owner reached the Storybook on his Android phone at `localhost:6006`.

## What to try and decide

1. **How Far A Fling Goes,** on a phone: a hard fling with 30, 60 and 120 rows on each side. Each line prints how many numbers one fling went. This decides how many rows a field holds.
2. **End And Loop** and **Weight,** on a phone: how the end of a list feels.
3. **Weight,** with the keyboard: is ArrowUp as the previous, smaller number right for a weight?
4. **Weight** and **In Dialog:** Enter or Space to type, Enter to keep the number, and Escape to take it back. In the dialog, a line prints whether the field took the key.
5. **In Long Page** and **In Scrolling Container:** is a field that takes the page's wheel or swipe a nuisance?
6. **Modes, Timer, German, In Form:** are the attributes and the page's button right?
7. **Sizes:** the field without a size of the page, one that the page makes 200px high, and one that fills its container.

## What was built

| Path in `packages/material-x/src/scroll-field/` | What it has |
| --- | --- |
| `scroll-field.ts`, `scroll-field-like.ts` | The element and its attributes |
| `hooks/useScrolling.ts` | The scrolling. It knows rows and no numbers, and imports nothing of this folder |
| `hooks/useRange.ts` | The native range, with the keys and an assistive technology's adjustment |
| `hooks/useTyping.ts` | The text field, Enter, Space and Escape, and the accessor `onTypedComplete` |
| `hooks/useDecimalSeparator.ts` | The language's separator |
| `utils.ts` | The list of numbers: its values, its texts, and which text can begin one |
| `styles/`, `scroll-field.tpl.html` | The styles from `md.comp.scroll-field`, and the template |
| `scroll-field.stories.tsx` | The stories, with the stand-in for the time picker |

`files.json`, `package.json` and `src/react.ts` list the element.

## Chosen, and why

- **61 rows, 30 on each side of the value.** They are written again around the value when the field rests. A wheel goes on past them, because the rows are also written again when it reaches the last one. A fling stops there, because a position that changes under a finger can end the gesture. The number is a guess until a phone is read.
- **A list that ends hides the rows that don't exist.** The scroll container is then only as long as the list, so the platform itself stops at the end. A space of half the field's height stands before the first row and after the last one.
- **A movement has ended after 200ms without a scroll.** The next section has the readings. `change` comes that much later than the last movement. A key and a press fire it at once.
- **A key that goes farther than 30 rows** shows the new number after a scroll over the last 30.
- **A number is counted in whole units of its last decimal,** so 0.3 is 3 / 10 and not a sum.
- **A deletion is never refused,** also when it leaves a text that begins no number, such as 00 from 100. The value stays, as for every such text.
- **The large type is on the numbers and not on the scroll container.** Firefox scrolls by lines of the container's font, and with the 57px type one notch went 8 numbers. It goes 2 now, as in Chromium.
- **The width of three digits is about 127px in Roboto,** the number and its padding, which is above the token's 120px.

## Readings

[`probes/p1.ts`](probes/p1.ts), output in [`checks/p1.txt`](checks/p1.txt), with real mouse, wheel and key input in Playwright's Chromium 158, Firefox 159 and WebKit 27.2. The typing was read again in Chromium after the last edit of the code, a lint repair, and was the same. A result without an engine's name is the same in the three.

- **The ends:** a wheel, keys, a press and a page's write reach the first and the last value, and the field rests on it with nothing drawn past it. From there, a wheel, four keys and a press towards the outside change nothing and fire nothing.
- **The page doesn't scroll at an end,** in the long page and in the scrolling container. **For Firefox this needs a real wheel.** Playwright's own wheel scrolled the page, also with a plain `<div>` that has `overscroll-behavior: contain` ([`checks/platform.txt`](checks/platform.txt)). With a wheel of the X server, the page and the container stayed, and a notch inwards left the first and the last value ([`checks/firefox-native.txt`](checks/firefox-native.txt)). With Playwright's wheel, a notch up from the last value did nothing in Firefox, because the page still had the wheel.
- **`loop`:** the last value follows the first by a wheel and by a key, also in a list of two.
- **The 48px target:** a press 6px below the container goes to the next value, and one 20px below it does nothing.
- **A long list, 0 to 9999:** Home, End, five PageDown to 5000 and five PageUp back are right. A hundred quick notches of 120px went 231 numbers in Chromium, 200 in Firefox and 76 in WebKit. The first drawing takes 1.8ms, 2ms and 3ms, and one of 0 to 10 about the same.
- **The exact number:** 100 keys and 100 notches through 0 to 10 in steps of 0.1 gave every value once, and each equals the number that its text gives.
- **Typing:** the table below.
- **Enter and Space:** the focus moves from the range to the text field and back. Chromium's accessibility tree has one slider with its value and bounds, then one text box, then the slider. In Firefox and WebKit this is Playwright's snapshot and not the engine's tree. The Enter that ends the typing doesn't submit the form, and `mode` isn't written.
- **Escape in a modal `<dialog>`:** four typings one after the other, of 120, of 9, which is only a start, of 1 and of 200. Each time the value is 72 again, the focus is on the range and the dialog is open. `input` fires when the value changes by that, and `change` doesn't. The next Escape closes the dialog. A number that the page wrote during the typing stays. With `mode="input"` the first Escape closes the dialog. The number stays, and its `change` fires as the focus leaves.
- **Inside another shadow tree:** `focus()` on the outer element reaches the first field, Tab the second and then the button. Both fields have their names, the error's text and the size of 120 by 140 with 60px between two numbers. The outer form gets no value of theirs. Two typed digits move the focus to the minute. The stand-in needed nothing of a field's shadow tree. It sets `--_items-gap` and calls `onTypedComplete`.
- **React 19:** a `value` written at each render leaves the user's number.
- **`mode` and `focus()` in one task** reach the control of the new mode.
- **A field created and changed under `hidden`, and one moved in the document,** show their value and fire nothing. The second failed at first: the browser's reset of the position was taken for the user's scrolling, and the field went from 44 to 14.
- **A finger, in Chromium's emulation alone:** a swipe moves the field and not the page, also at the first value. A pause of 600ms in it doesn't end the movement.

| List | Refused | Only a start, the value stays |
| --- | --- | --- |
| 1 to 12 | the 9 of 19, the second 0 of 00, the 2 of 012 | 0 |
| 50 to 250 | 3, the 1 of 251, the fourth digit of 0999, the minus | 7, 25 |
| 50 to 250 by 10 | the second 5 of 55, the 5 of 125 | 5, 12, 25 |
| 30 to 200 by 0.5 | the 3 of 72.3, the 5 of 200.5, the point of .5 |  |
| −30 to 50 | the 1 of −31, the 1 of 51 | − |

A point and a comma both type the separator, and a German field draws the comma.

**One `change` for one movement: 40 notches of 120px.** The first number is how many `change` events came with the 200ms. The second is the longest time that the field stood still between two notches, so a shorter standing time gives more than one.

| Notches apart, about | Chromium | Firefox   | WebKit   |
| -------------------- | -------- | --------- | -------- |
| 33ms                 | 1, 17ms  | 1, 51ms   | 1, 48ms  |
| 65ms                 | 1, 16ms  | 1, 82ms   | 1, 81ms  |
| 115ms                | 1, 16ms  | 1, 131ms  | 1, 81ms  |
| 165ms                | 1, 150ms | 1, 184ms  | 1, 65ms  |
| 215ms                | 1, 201ms | 23, 222ms | 1, 114ms |
| 315ms                | 3, 303ms | 40, 217ms | 3, 210ms |

With 150ms, Firefox gave 21 at 165ms apart. With the X server's wheel, Firefox gave one at every distance up to 320ms, because it scrolls smoothly from one notch to the next.

**WebKit needed one repair more** than the three of the time pickers: `select()` in a `focus` listener is undone when `showModal()` gives the focus, so the field selects again in a microtask. Of the three, the first isn't needed here: the numbers are drawn by CSS, so no text node is replaced under a press.

**Size,** Brotli, by `just size`:

| Entry                                 |  Bytes |
| ------------------------------------- | -----: |
| `scroll-field/scroll-field`           |  6,231 |
| `complete` with it                    | 60,097 |
| `complete` without it, the same build | 56,753 |

So it adds 3,344 bytes to the whole library.

## Not read, or not known

- **No phone, no real Safari and no screen reader.** Emulated touch has no inertia, so nothing here says how far a fling goes.
- The X server's wheel gave 6 lines a notch. Whether a real mouse in Firefox gives 6 or 3 isn't known.
- An input method's composition in the text field.
- A field that is hidden and shown again within one frame.
- The package's test suites weren't run.

## Missing

- Tests, visual rows, documentation, forced colors, the restoring of a value, and an edit that is made before the element is defined.
- The suites that list elements don't list this one, so some may fail on this branch.

## Known defects

- **WebKit loses way when the notches of a wheel come fast:** 16 numbers for 40 notches at 32ms apart, and 80 at 161ms. Playwright's WebKit was read, and not Safari.
- **Slow notches are movements of their own:** a stand of more than 200ms between two gives a `change` each. The plan asks for one `change` for one movement, and the readings hold that up to the distances in the table.
- A page's listener in the capture phase above the field also gets the text field's and the range's own `input`, before the value changes and also for a refused character.
- A press on the text field selects the whole number, so the mouse can't place the caret. The arrow keys can.
- A host `aria-valuetext` doesn't pass to the text field, where that attribute has no meaning. `RD-225` property 9 says that it passes to the control.
- An `aria-valuetext` that a page doesn't update stays as it was while the number changes. This is read from the code.
- A `lang` that isn't a valid language tag makes `Intl` throw. This is read from the code.
- A message of `reportValidity()` points at the range, which isn't drawn in `mode="input"`. This is read from the code.
