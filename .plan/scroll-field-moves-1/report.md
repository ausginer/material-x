# The scroll field and what a page does during a movement

The report of #1291 r2 and #1271 r2, on `material-x/scroll-field-moves-1`, from `main` at `8259bc0b1`. The contract is `repo:RD-225`, properties 6 and 11. The code is at `35d276881`, after the repair that the [ruling](ruling.md) asks for.

## What a user of the package sees change

- **A field that the page disables and enables again under a finger (#1291)** stays where the finger holds it while the finger rests. It fires one `change`, after the finger has left. Before, it went to the nearest number at each rest, with a `change` each time.
- **A page that changes the list during a movement and keeps the value (#1271)** no longer disturbs the movement, whichever of `max`, `min`, `step` and `loop` it changes. A fling and a wheel go as far as without the change, and the `change` comes when the field rests. Before, the movement ended and no `change` came.
- **Numbers that the page adds before the first one during a movement** are drawn at once. A key and a press reach them at once, and scrolling reaches them with the next movement.
- **A list that gives the field another value** ends the movement on that value, with no event, as before.
- **A field that the page disables, and whose list it changes too,** still gives the `change` that it owes.

## How

- **#1291:** `setDisabled` no longer forgets the finger. Only the end of a movement of a disabled field doesn't wait for it.
- **#1271:** the element tells the scrolling whether the value is the same in the new list. If so, and while a movement goes on, the chosen row keeps its place in the scroll container, and the other rows are drawn around it. Nothing scrolls. When the movement has ended, the rows get their places anew.
- **How the field knows that it is at rest:** no finger is down, the field isn't on its own way, and the 200ms since the last scroll or step of the wheel are over. The scroll event of the rows' new places doesn't start the 200ms again, so a second change just after it is at rest too.
- **A list that lost numbers at its start** has empty places before its first number. A scroll that gets there ends on that number, as at the end of a list.

## The findings

| Finding | Answer |
| --- | --- |
| `proof-1` | Repaired. At rest the rows get their places anew, which also sets the place that a notch counts from. Four rows, two in each direction, fail without that (K22) |
| `proof-2`, `proof-3` | Repaired by the rule: the field doesn't scroll for a changed list during a movement |
| `proof-4` | The function with the wrong comment is gone |
| `proof-5`, R1 and R2 | No subject any more. A row keeps its place through a listener, and the last step of the wheel stays valid. The code is gone |
| `proof-5`, R4 | _should reach the first number at once after the page changed it twice at rest_ fails with it (K6) |
| `proof-5`, R5 | No subject any more. Drawing another list doesn't use the scroll position, so a changed zoom is followed at the next use of that position, as elsewhere. The line is gone |

## Rows

In Chromium, the field's four behavior files and its spec file pass, 369 of 369. `scroll-field-scrolling.browser.test.ts` also ran in the other engines, because Chromium doesn't show what WebKit does with a glide:

- **WebKit:** all pass, 23 skipped, before the last change of the rows. The row of the wheel no longer leaves WebKit out.
- **Firefox:** six rows failed in that run. Five were new rows whose own scrolls Firefox added up differently. They are changed, and pass. The sixth is under _Findings that this unit doesn't cause_.

The rows with a finger run in Chromium alone, because only it takes a dispatched touch. Each of the [mutations](checks/mutations.txt) fails a row.

## Readings

The feature proof's probe and the trial's, with the repaired code and a real wheel in Chromium and Firefox: [Chromium](checks/repaired-chromium.txt), [Firefox](checks/repaired-firefox.txt), [WebKit](checks/repaired-webkit.txt).

| Case | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `each`: 1, 3 and 5 notches, `min` or `loop` in each `input` | as without the page, but for 1 of 60 series one short. Without the page that was 2 of 30 | as without the page, 30 of 30 | as without the page, 47 or 48 after 3 notches |
| `far`, `loop`: 5 notches | 52 in 60 of 60 | 53 in 30 of 30 | 53 to 55 |
| `start`: a fling towards a start that changes | 30 in 40 of 40 | no touch | no touch |
| `fling` | 49 or 50, as without the page | no touch | no touch |
| `after-rest`: a notch after a change at rest | right in 234 of 240, then 320 of 320 | right in 120 of 120 | right in 120 of 120 |
| `at-change` | right in 58 of 60. Without the change, 29 of 30 | right in 30 of 30 | right in 30 of 30 |
| `edges` | 38, 37, 34 and 35, as the decision says | the same | the same |
| `pair`: `min` one more every 60ms | 52 in 10 of 10 | 53 in 5 of 5 | 54 or 55 |
| `drag`, `rest` | 45, and the field stays under the finger | no touch | no touch |

- **The notches that end one short in Chromium** came with and without the page's change, while other sessions worked. In a later run, at a load of 24 to 42, no notch of 480 was short, 160 of them without a change.
- **In WebKit the value can go back by one number on the way,** with and without the page's change. One series of 5 notches in WebKit had two `change` events, with `loop` set and removed in each `input`. The ruling's readings have such a series without a change.

The probe of #1291 wasn't run again: [5 of 5 runs](checks/enabled-finger.txt) at `78ff69c33` stay at 43.73 and 45.12 under the finger, with one `change` after it. The [earlier readings](checks/list-in-movement.txt) of #1271 are of `81452f59b`, before the repair.

## Findings that this unit doesn't cause

**In Firefox on a busy machine, 20 quick ArrowDown and 12 ArrowUp can end on 49 to 55 for 48,** or give up to 72 events for 64. The row _should follow a turn back in the middle of its way_ failed in 13 of 21 runs with `main`'s sources, and about as often with this unit's ([readings](checks/quick-keys-firefox.txt)). The cause wasn't read.

## Not read

- A finger in Firefox and WebKit, and a real phone.
- A list that begins later while a finger is past its new first number.
- A change of `step` with a real wheel or a finger. Rows with a script's scroll have it.
