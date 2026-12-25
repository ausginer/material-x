# Prototype P1 of the scroll field — report

**Status: accepted by the owner on 2026-12-25** ([his evaluation](#the-owners-evaluation)), as a prototype. On 2026-12-23 he saw two faults, a number that shrinks and grows again after the rest and a fling that hardly goes on. The [plan's repair](scroll-field-plan.md#the-repair-of-p1) is built, and the readings below are of the repaired code, commit `da900fc35`. Its code isn't accepted for production, which has its own work, tests and review in the plan. Written by the implementer on 2026-12-22 and 2026-12-23 for #956, against [`repo:RD-225`](../decisions/RD-225.md) and [the plan](scroll-field-plan.md#prototype-p1), on `proto/scroll-field-1`. It builds (a) of Q1 to Q5. The owner has answered Q1, and Q2 to Q5 are the recommended answers.

**No reading contradicts `RD-225`,** and none of the plan's stopping conditions was met. One reading beyond the field's standing time changed, and [Known defects](#known-defects) has it.

## Try it

From `packages/material-x` in the worktree `e`:

```sh
aube exec just docs-prepare
aube exec storybook dev --config-dir ../../.storybook -h 0.0.0.0 -p 6006 --ci
```

The stories are under **Scroll field (prototype P1)**. The command was run on 2026-12-23. When another Storybook has port 6006, this one takes the next free port and prints it: that day the worktree `f` had 6006, and this one got 6007.

**On a phone,** open `http://localhost:6006`. The owner reached the Storybook that way on his Android phone, in Brave, on 2026-12-23. So **this Storybook needs port 6006 itself:** stop the one of the other worktree first, or the phone shows that one's stories. How his phone's port is forwarded isn't recorded, and the implementer didn't try it. For another port or another phone, the [time pickers' report](https://github.com/ausginer/material-x/blob/a8af367c1/.plan/time-pickers-1/prototype-p1.md#try-it) describes two ways, which nobody tried.

## The owner's evaluation

**The owner accepted the prototype as a whole on 2026-12-25,** at `d94d466f1`. Written by the architect, as the coordinator relayed it.

| What he tried | His evaluation |
| --- | --- |
| **How Far A Fling Goes,** with a finger on his Android phone | A fling goes 81 to 97 numbers in about 2800ms, by the lines that the story prints. It feels right to him, without a reservation |
| **End And Loop, Weight,** on the phone | Fine in general. At the end of the list he would like a small spring, as a page has that is scrolled to its end. In Brave on the same phone the field has it, from the browser, and in Firefox, where he looked first, it has none. That settles it for him ([#1129](https://github.com/ausginer/material-x/issues/1129)) |
| **Weight,** in Firefox on the phone, inside Storybook's interface | As the field reaches 30.0 it sometimes jumps to 41.0. A bug, whose [cause](scroll-field-plan.md#the-jump-back-in-firefox) is known. Production must not have it |
| **The mouse and the keyboard** | Fine. One doubt, and no request for a change: the wheel seems to have a little less inertia than he expects |
| **Wheel,** both fields | He chose (b), which goes on to the next number: it is closer to how scrolling with a finger feels. The plan says [what production changes in it](scroll-field-plan.md#what-b-is-in-production) |

The relayed evaluation names no browser, mouse or trackpad, and doesn't go through points 5 to 7 below one by one. The doubt about the wheel is read in the plan's [last step after a wheel](scroll-field-plan.md#the-last-step-after-a-wheel).

**The points that this report left to the architect** are answered in `RD-225`, in its amendment of 2026-12-25:

| Point | Answer |
| --- | --- |
| Slow notches that give a `change` each | They stay. A movement ends after 200ms without a scroll |
| 12 notches at 315ms apart that go 24 numbers of 27.7 | No repair. A notch that comes after the field has gone to its number starts from that number. With the X server's wheel they went 28 at 315ms, and 24 at 500ms ([output](checks/wheel.txt)) |
| `change` at once after a key or a press | It stays. They choose their number at once, and the scrolling only shows it |

## What to try and decide

1. **On the phone first: How Far A Fling Goes,** with a long list and one that loops. Fling softly and hard, and look at the short last step to the number. Each line prints how many numbers one movement went. Then stop a fling with a finger: the field stays until the finger leaves.
2. **Weight** and **End And Loop:** slow notches of a mouse, of which each goes one number at least, and the end of a list on the phone. The number in the middle grows once and stays.
3. **Weight,** with the keyboard: is ArrowUp as the previous, smaller number right for a weight?
4. **Weight** and **In Dialog:** Enter or Space to type, Enter to keep the number, and Escape to take it back. In the dialog, a line prints whether the field took the key.
5. **In Long Page** and **In Scrolling Container:** is a field that takes the page's wheel or swipe a nuisance?
6. **Modes, Timer, German, In Form:** are the attributes and the page's button right?
7. **Sizes:** the field without a size of the page, one that the page makes 200px high, and one that fills its container.

## The story Wheel

**Written by the implementer on 2026-12-25,** for the plan's [task](scroll-field-plan.md#the-task-a-later-step-in-the-prototype) and its [Q7](scroll-field-plan.md#the-owners-questions). The story has two fields with the same list, side by side. The left one is the accepted field, (a), and the right one is (b), which goes on to the next number without a stop. Only the story turns (b) on, through `goesOnAfterWheel` in `hooks/useScrolling.ts`. Every other field is as it was.

**What to do in it:** turn the mouse's wheel by one notch on each field, then by a few quick ones, then slowly. Look at the end of each movement: whether the number stops for a moment and goes back, and whether the field goes farther than you want.

**How (b) works:** the field adds up where the notches ask to go. When the glide of the last notch has slowed down to a few pixels, the field scrolls to the first number that isn't before that position. So a glide that an engine drops loses no way. The three engines have the same path, and the wheel's default isn't prevented.

[`probes/wheel.ts`](probes/wheel.ts), output in [`checks/wheel-story.txt`](checks/wheel-story.txt), with notches of the X server's wheel, once each, on a busy machine:

| Notches | Engine | (a) | (b) |
| --- | --- | --- | --- |
| 1 | Chromium | 2 numbers after 502ms, with a stop of 306ms and 16px back | 3 after 274ms, no stop |
| 1 | Firefox | 2 after 942ms, with a stop of 270ms and 22px back | 3 after 716ms, no stop |
| 1 | WebKit | 1 after 288ms, with a stop of 201ms and 10px back | 2 after 122ms, no stop |
| 8, 40ms apart | Chromium, Firefox, WebKit | 18, 19, 10 | 19, 20, 10 |
| 12, 500ms apart | Chromium, Firefox, WebKit | 24, 29, 12 | 36, 36, 24 |

_No stop_ is a longest pause of at most 51ms between two frames that moved. A plain list has up to 35ms.

- **A notch during the last step loses no way in (b).** Two notches 350 to 500ms apart went 6 numbers in 24 of 24 in Chromium and in Firefox ([`checks/wheel-second-notch.txt`](checks/wheel-second-notch.txt)). **In (a), Firefox dropped the second notch in 2 of 6 at 450ms:** the field went 3 numbers in all, and not 5.
- **Small steps are the same in both.** The rows of 3, 2 and 8px go 4 numbers. A trackpad's falling steps, imitated from 30px and from 100px, end 8 and 19 numbers on.
- **A finger, a key and a press** give the readings of (a), by R1, R5 and R6 ([`checks/witnesses-story.txt`](checks/witnesses-story.txt), from [`probes/witnesses.ts`](probes/witnesses.ts) with `a` or `b`). No line fails its witness.

**Where (b) isn't exact:**

- In Firefox it paused for 68 to 101ms in 4 of 34 movements, two of them after 8 quick notches. The other 30 have 38ms at most.
- One movement in Chromium, of two notches 250ms apart, went 3px back.
- (b) rests sooner, so notches 500ms apart are more often movements of their own: 12 gave 9 `change` events in Chromium, and 1 in (a). That follows the 200ms of `RD-225` property 11.
- **Without a glide, each notch is rounded up sooner.** Playwright's headless wheel jumps. There 40 notches 65ms apart went 120 numbers in Chromium and Firefox, for 92 asked. A system with smooth scrolling turned off may do the same, which wasn't read.

**Not read:** a real mouse, a real trackpad, macOS, Windows, a wheel with fine steps, and how either feels.

## What was built

| Path in `packages/material-x/src/scroll-field/` | What it has |
| --- | --- |
| `scroll-field.ts`, `scroll-field-like.ts` | The element and its attributes |
| `hooks/useScrolling.ts` | The scrolling. It knows rows and no numbers, imports nothing of this folder, and has the same interface to the element as before the repair |
| `hooks/useRange.ts` | The native range, with the keys and an assistive technology's adjustment |
| `hooks/useTyping.ts` | The text field, Enter, Space and Escape, and the accessor `onTypedComplete` |
| `hooks/useDecimalSeparator.ts` | The language's separator |
| `utils.ts` | The list of numbers: its values, its texts, and which text can begin one |
| `styles/`, `scroll-field.tpl.html` | The styles from `md.comp.scroll-field`, and the template |
| `scroll-field.stories.tsx` | The stories, with the stand-in for the time picker |

`files.json`, `package.json` and `src/react.ts` list the element.

## Chosen, and why

- **The scroll container is as long as the list, and each row has its own place in it.** 61 elements draw the rows around the middle, 30 on each side, and are given to other rows as it scrolls. A row keeps its element while it can be seen.
- **At most 20,000 places.** A longer list and one that loops have a part of the list there, with the number in the middle of it. When the field rests more than 5,000 rows from that middle, the position moves back to it, and each element keeps its number. So a movement has 5,000 rows at least before a wall that isn't the list's end. A hard fling went 45.
- **A list that ends** has its places alone, so the platform itself stops at the end. A space of half the field's height, less half a row, stands before the first row and after the last one.
- **A finger and a wheel end differently.** After a finger the field goes to the number at `scrollend`. After a wheel it goes there when it has stood still for 200ms.
- **A movement has ended after 200ms without a scroll,** the last step to the number included, and then `change` comes. A key and a press fire it at once, before the number is in the middle, as before the repair.
- **The browser's scroll anchoring is off** (`overflow-anchor: none`). A number that grows moves its text by 7px, and WebKit moved the scroll position with it. The field then rested up to 14px off its number, and a scroll that was under way lost its rest.
- **A key that goes farther than 30 rows** shows the new number after a scroll over the last 30. The number in the middle changes at the start and keeps its size.
- **A number is counted in whole units of its last decimal,** so 0.3 is 3 / 10 and not a sum.
- **A deletion is never refused,** also when it leaves a text that begins no number, such as 00 from 100. The value stays, as for every such text.
- **The large type is on the numbers and not on the scroll container.** Firefox scrolls by lines of the container's font, and with the 57px type one notch went 8 numbers. It goes 2 now, as in Chromium.
- **The width of three digits is about 127px in Roboto,** the number and its padding, which is above the token's 120px.

## Readings of the repair

[`probes/witnesses.ts`](probes/witnesses.ts), output in [`checks/witnesses.txt`](checks/witnesses.txt), in Playwright's Chromium 158, Firefox 159 and WebKit 27.2. The same probe on the code before the repair is in [`checks/witnesses-before.txt`](checks/witnesses-before.txt), in Chromium and without R2. The touch is dispatched, and only Chromium can be given one.

| # | Before, in Chromium | Repaired |
| --- | --- | --- |
| R1, the number grows once | It shrank by 13px after a wheel, a key, a press and a fling | It shrinks by 1px at most, where the spring comes back from 58px to 57px. A page's write is at its full size at once. The same in the three engines |
| R2, the way of a fling | Not read again. The plan has 16 to 64px at 2100px/s | 203, 845, 1828 and 2336px at 1000, 2100, 3000 and 8000px/s. Without the last step 189, 820, 1845 and 2340px. **Weight** and a loop are the same, four flings each |
| R3, no empty middle | None of 69 and 52 drawn frames | None of 123 drawn frames, and none of 126 with the processor six times slower |
| R4, wheels | 104 of 2px, 26 of 8px and 6 of 20px went nothing | The next table |
| R5, a finger holds the field | A finger that rests: yes. One that stops a fling or a key's way: no | Yes for the three, and after it leaves the field goes to its number |
| R6, one `change`, in the middle | It held | It holds for each wheel and each fling. No `input` came without another number. With reduced motion the last step is one frame |

| Notches                  | Asked | Chromium | Firefox | WebKit |
| ------------------------ | ----: | -------: | ------: | -----: |
| 40 of 120px, 16ms apart  |  92.3 |       92 |      92 |     92 |
| 40 of 120px, 65ms apart  |  92.3 |       92 |      92 |     92 |
| 20 of 120px, 165ms apart |  46.2 |       46 |      46 |     46 |
| 12 of 120px, 315ms apart |  27.7 |       24 |      29 |     28 |
| 12 of 120px, 500ms apart |  27.7 |       24 |      27 |     24 |
| 70 of 3px, 16ms apart    |     4 |        4 |       4 |      4 |
| 104 of 2px, 60ms apart   |     4 |        4 |       4 |      4 |
| 26 of 8px, 120ms apart   |     4 |        4 |       4 |      4 |
| 12 of 20px, 250ms apart  |   4.6 |        6 |       6 |     12 |
| 6 of 20px, 700ms apart   |   2.3 |        6 |       6 |      6 |

- **A position that moves:** a loop that rests 6,000 rows from its middle comes back to it, with the same number in the same element, also with 1.1 pixels for a px in Chromium and WebKit. The scroll to there was a script's.
- **A list of 0 to 1000000:** PageDown, Home, End, PageUp, an arrow at each end and ten notches rest on the right number.

## Readings of the rest

[`probes/p1.ts`](probes/p1.ts), run again on the repaired code in the three engines, output in [`checks/p1-repaired.txt`](checks/p1-repaired.txt), with real mouse, wheel and key input. [`checks/p1.txt`](checks/p1.txt) is the output before the repair. A result without an engine's name is the same in the three.

- **The ends:** a wheel, keys, a press and a page's write reach the first and the last value, and the field rests on it with nothing drawn past it. From there, a wheel, four keys and a press towards the outside change nothing and fire nothing.
- **The page doesn't scroll at an end,** in the long page and in the scrolling container. **For Firefox this needs a real wheel.** Playwright's own wheel scrolled the page, also with a plain `<div>` that has `overscroll-behavior: contain` ([`checks/platform.txt`](checks/platform.txt)). With a wheel of the X server, the page and the container stayed, and a notch inwards left the first and the last value ([`checks/firefox-native-repaired.txt`](checks/firefox-native-repaired.txt)). With Playwright's wheel, a notch up from the last value did nothing in Firefox, because the page still had the wheel.
- **`loop`:** the last value follows the first by a wheel and by a key, also in a list of two.
- **The 48px target:** a press 6px below the container goes to the next value, and one 20px below it does nothing.
- **A long list, 0 to 9999:** Home, End, five PageDown to 5000 and five PageUp back are right. A hundred quick notches of 120px went 231 numbers in each engine. Before the repair it was 231, 200 and 76. In Chromium the first drawing took 2.8 and 3.4ms, and 3.3 and 4.6ms before the repair, read in turns on a busy machine. One of 0 to 10 takes about the same.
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

**One `change` for one movement: 40 notches of 120px.** How many `change` events came with the 200ms, before the repair and after it. The time between two notches differs by up to 26ms between the runs.

| Notches apart, about | Chromium | Firefox   | WebKit   |
| -------------------- | -------- | --------- | -------- |
| 33 to 54ms           | 1, now 1 | 1, now 1  | 1, now 1 |
| 65 to 83ms           | 1, now 1 | 1, now 1  | 1, now 1 |
| 115 to 131ms         | 1, now 1 | 1, now 1  | 1, now 1 |
| 165 to 183ms         | 1, now 1 | 1, now 1  | 1, now 1 |
| 210 to 223ms         | 1, now 4 | 23, now 1 | 1, now 1 |
| 307 to 341ms         | 3, now 1 | 40, now 1 | 3, now 2 |

At about 315ms the next notch comes while the field goes to its number, so the movement goes on. With the X server's wheel, Firefox gave one at every distance up to 320ms.

**WebKit needed one repair more** than the three of the time pickers: `select()` in a `focus` listener is undone when `showModal()` gives the focus, so the field selects again in a microtask. Of the three, the first isn't needed here: the numbers are drawn by CSS, so no text node is replaced under a press.

**Size,** Brotli, by `just size`:

| Entry                                |  Bytes |
| ------------------------------------ | -----: |
| `scroll-field/scroll-field`          |  6,478 |
| `complete` with it                   | 60,326 |
| `complete` without it, on 2026-12-22 | 56,753 |

So it adds 3,573 bytes to the whole library. The repair is 247 of the entry's bytes and 229 of `complete`'s.

## Not read, or not known

- **By the implementer: no phone, no iPhone, no real Safari, no real trackpad and no screen reader.** The flings are dispatched touches in Chromium on a desktop. How the last step feels, and whether a slow phone draws every number, is for the owner's phone, and [his evaluation](#the-owners-evaluation) has the fling. Whether every number was drawn there isn't recorded.
- A finger in Firefox and WebKit, because Playwright can't dispatch one there.
- A movement of more than 5,000 rows by a user's input.
- The X server's wheel gave 6 lines a notch. Whether a real mouse in Firefox gives 6 or 3 isn't known.
- An input method's composition in the text field.
- A field that is hidden and shown again within one frame.
- The package's test suites weren't run.

## Missing

- Tests, visual rows, documentation, forced colors, the restoring of a value, and an edit that is made before the element is defined.
- The suites that list elements don't list this one, so some may fail on this branch.

## Known defects

- **In Firefox with a finger, the field can jump back to a number that the user has scrolled away from,** after two or more quick flicks ([the cause](scroll-field-plan.md#the-jump-back-in-firefox)).
- **In Firefox, a notch that comes just after the field's last step began can be lost** ([the cause](scroll-field-plan.md#a-notch-during-the-last-step)). Production must not lose it.
- **A notch that comes while the field goes to its number can lose a part of its way:** 12 notches at 315ms apart went 24 numbers of 27.7 in Chromium, with Playwright's wheel. No defect, by the decision of 2026-12-25 ([why](#the-owners-evaluation)).
- **Slow notches are movements of their own:** a stand of more than 200ms between two can give a `change` each. In Chromium, 40 notches about 220ms apart gave 4, where they gave 1 before the repair. Up to 183ms apart, one movement gives one `change` in the three engines. Accepted on 2026-12-25 ([why](#the-owners-evaluation)).
- A page's listener in the capture phase above the field also gets the text field's and the range's own `input`, before the value changes and also for a refused character.
- A press on the text field selects the whole number, so the mouse can't place the caret. The arrow keys can.
- A host `aria-valuetext` doesn't pass to the text field, where that attribute has no meaning. `RD-225` property 9 says that it passes to the control.
- An `aria-valuetext` that a page doesn't update stays as it was while the number changes. This is read from the code.
- A `lang` that isn't a valid language tag makes `Intl` throw. This is read from the code.
- A message of `reportValidity()` points at the range, which isn't drawn in `mode="input"`. This is read from the code.
