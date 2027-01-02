# A list that changes during a movement of the scroll field

The architect's ruling of 2026-12-31 on the [feature proof](../reviews/scroll-field-moves-1/feature-proof-claude.md) of #1354, on `material-x/scroll-field-moves-1` at `6119a9f37`. The properties are `repo:RD-225`'s, [property 6](../decisions/RD-225.md), and the witnesses are #1271's. This file has the answers, the readings and the work list.

## The answers

- **`proof-2` and `proof-3` are accepted, both A.** They have one cause, and one rule answers them: the field doesn't move its scroll position while a movement goes on.
- **#1271 covers `min`, `step` and `loop`.** Its property says _"the list"_, and correct use reaches the case. In a range of two fields, the page writes the second one's `min` in each `input` of the first, and the user scrolls the second while the first still goes on.
- **The sentence of `RD-225` on a drag** no longer holds for a list that keeps the number, as the review says. It is corrected.
- **The report's _For the architect_** is answered by the same rule. Its reading that a repair _"leaves empty places before"_ the first number is right for a higher `min`. The field then stops at the first number, by property 6.

## The approach

**While a movement goes on, each row keeps its place in the scroll container, and the new list is drawn around the row in the middle.** Then the browser sees what it sees when `max` changes: another height of the content, and no scroll. That case is proven in the three engines. When the movement has ended, the field gives the rows their places anew, in one step and at rest, as it already does for a list that repeats.

**At rest, a changed list is drawn as on `main`,** which places the rows anew at once.

The alternatives are in `RD-225` under _Rejected_.

## Readings

A trial of the approach, with [its probe](probes/kept-places.ts). The [trial's change](probes/kept-places.patch.txt) is diagnostic and no code to copy. Outputs: [Chromium](checks/kept-places-chromium.txt), [Firefox](checks/kept-places-firefox.txt), [WebKit](checks/kept-places-webkit.txt). _The head_ is `6119a9f37`.

| Case | The head | The trial |
| --- | --- | --- |
| Chromium, 5 notches, the cases of `proof-3` (`far`, `loop`) | up to 1000 for 52, by the review | 52 in 135 of 135 |
| Chromium, 1, 3 and 5 notches, `min` or `loop` in each `input` (`each`) | 46 for 47 at times, by the review | as without the page in 90 of 90, with no other browser of the trial at work |
| Chromium, a fling, `min` or `loop` in each `input` (`fling`) | ends on 46 to 50, and on 50 in 16 of 40 | ends on 49 or 50, as without the page. The glide goes 8.1 to 8.2 rows from where the finger left, in 40 of 40 |
| Firefox, 1, 3 and 5 notches (`each`) | right, and goes back by one or two on the way | right in 30 of 30, and never goes back |
| WebKit, 1 and 3 notches (`each`) | 41 for 43, and 42 or 43 for 47 | 43 and 47 in 20 of 20 |
| WebKit, 5 notches, `min` one more every 60ms (`pair`) | 41 to 43 for 54 or 55 | 54 or 55 in 5 of 5 |
| A notch after a change at rest, `proof-1` (`after-rest`) | short in up to 10 of 12 | WebKit and Firefox right in each run. Chromium one short in 2 of 96, and in 2 of 24 without the page's change |

**What the readings don't show:**

- Other sessions worked at the same time, with a load of up to 85. A series then ends one short at times, with and without the page. In one run beside Firefox, 2 of 15 wheel series with `loop` did, and none of 45 did in the run without it.
- Under that load the finger of a fling leaves up to a row earlier. So its last number differs between runs, also without the page: 49 or 50.
- After a change at rest, a notch that comes within some milliseconds can still go far, as on `main`. `RD-225` has the limit and its size.

**Not read:** a finger in Firefox and WebKit with the trial, a real phone, a list that begins later while a finger is past its new first number, and `step` in the trial.

## What changes for the other findings

- **`proof-1`** keeps its property, which `RD-225` property 6 now has for each change at rest. Its repair is no longer to move `rested` in `relay`. A field at rest places its rows anew, which sets that place too.
- **`proof-4`:** the scroll position no longer moves in `relay`, so the comment says what the code then does.
- **`proof-5`:** R2 has no subject when `relay` moves nothing, and R1 may have none, because a row keeps its place through a listener. Remove what has no effect any more. R4 and R5 keep the property that the review gives.

## The implementer's list

1. **The rule,** by `RD-225` property 6, for a movement and for a field at rest. Decide how the field knows that it is at rest: a finger that rests, a step of the wheel whose `input` is still to come, and the field's own way all belong to a movement.
2. **The rows** that #1271 r2 names, and the row of `proof-1`. Rows of today that state the moved scroll position state the opposite afterwards, such as _should go on with its own way when the page changes the lowest number during it_. The row of the wheel no longer leaves WebKit out.
3. **`proof-4` and `proof-5`,** as above, with the mutations of the new code.
4. **The review's probe,** parts `each`, `far`, `loop`, `start`, `after-rest`, `at-change`, `drag` and `rest`, and the parts `edges`, `pair` and `fling` of the trial's probe with the variant `head`.
5. **The texts:** the report, the pull request's description, which says that a browser can end its glide, and the status of `RD-225`'s amendment.

**Stop and return to the architect if** a movement still ends elsewhere with the page's change than without it, beyond `RD-225`'s known limits.

**The recheck** reads the change since `6119a9f37`, the rows with their mutations, and the probe's parts of step 4 in the three engines.
