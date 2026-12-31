# The scroll field and what a page does during a movement

The report of #1291 r2 and #1271 r1, on `material-x/scroll-field-moves-1`, from `main` at `8259bc0b1`. The contract is `repo:RD-225`, properties 6 and 11. The code is at `81452f59b`.

## What a user of the package sees change

- **A field that the page disables and enables again under a finger (#1291)** stays where the finger holds it while the finger rests. It fires one `change`, after the finger has left. Before, it went to the nearest number at each rest, with a `change` each time.
- **A page that changes the list during a movement and keeps the value (#1271)** no longer ends the movement. A fling and a wheel go on, and the `change` comes when the field rests. After a key, it comes at once. Before, the movement ended and no `change` came.
- **A list that gives the field another value** ends the movement on that value, with no event, as before.
- **A field that the page disables, and whose list it changes too,** still gives the `change` that it owes.

## How

- **#1291:** `setDisabled` no longer forgets the finger. Only the end of a movement of a disabled field doesn't wait for it.
- **#1271:** the element tells the scrolling whether the value is the same in the new list. If so, the rows are drawn again around the place that the scrolling has reached. A changed `max` moves nothing. When the first number changes, or the list begins or ends to repeat, each number has another place, and the scroll position moves with it.

## Rows

`scroll-field-scrolling.browser.test.ts` has 2 new rows for #1291 and 20 for #1271. The four behavior files and the spec file of the field pass:

| Engine   | Passed | Skipped |
| -------- | ------ | ------- |
| Chromium | 337    | 0       |
| Firefox  | 318    | 17      |
| WebKit   | 301    | 31      |

The rows with a finger run in Chromium alone, because only it takes a dispatched touch. The row of a wheel with another `min` doesn't run in WebKit, for the reason below. The [mutations](checks/mutations.txt) each fail a row.

## Readings

- [`enabled-finger.txt`](checks/enabled-finger.txt), with the [probe](../scroll-field-1/probes/enabled-finger.ts) of #1291: 5 of 5 runs stay at 43.73 and 45.12 under the finger, with one `change` after it.
- [`list-in-movement.txt`](checks/list-in-movement.txt), with its [probe](probes/list-in-movement.ts), three runs a case, and a real wheel in Chromium and Firefox. With another `max` in each `input`, a key, a wheel and a fling end on the number that they end on without the page, with one `change` for each movement. In WebKit, 5 notches end on 53 or 54 with and without the page.

## For the architect

- **A change of `min` or `loop` during a movement,** which #1271 has under _Not read_. The value, the number in the middle and the last event agree, and a movement has one `change`. But the field has to move its scroll position, and the browser's glide doesn't always survive that:
  - WebKit ends the glide, so the field rests on the number of the first `input` after each notch.
  - In Chromium, a fling ended on 48 for 50, and a series of quick notches at times one number short. In one run with Playwright's wheel, it ended two numbers farther.
  - In Chromium and Firefox, the value can go back by one number on the way.

  A repair would have to keep the first number's place, which leaves empty places before it. I took this for a known limit, and the decision is the architect's.

- **A known limit of `repo:RD-225` no longer holds for the list.** It says that the next number comes after half a row _"when a page changes the number or the list in each `input` of a finger's drag"_. That is now so for the number alone, or for a list that gives another value.

## Not read

- A finger in Firefox and WebKit, and a real phone.
- A `<fieldset>` that is disabled and enabled under a finger. It calls the same code.
