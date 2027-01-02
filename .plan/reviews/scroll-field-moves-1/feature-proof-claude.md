# Feature proof of the scroll field and what a page does during a movement (#1354)

**Verdict at `8c92a11df`: not accepted yet.** #1291 is proven. #1271 is proven for a page that changes the highest number, and for a list that gives another value. One finding is a fault that this unit brings, `proof-1`. Two are for the architect, `proof-2` and `proof-3`, because the question of a known limit rests on a cause that isn't the right one in Chromium. Two are small.

**Read at** `8c92a11df72fa4c17c1a4972d90a3d702f9e1208`, against `main` at `8259bc0b1`, which is _before_ below. **Contract:** #1291 r2, #1271 r1 and [`repo:RD-225`](../../decisions/RD-225.md), properties 6 and 11. The [report](../../scroll-field-moves-1/report.md) was read as a claim.

**Not covered:** a real phone; a finger in WebKit, and #1291 in any engine but Chromium; `step` in a movement, beyond the unit's row; a `min` that changes with a fling in Firefox.

## What is proven

| Property | Evidence |
| --- | --- |
| #1291: the field stays under a finger that rests, with one `change` after it | The unit's row, and F1 and F2 fail it |
| The same with a `<fieldset>`, which the implementer didn't read | 5 of 5 runs each, for the fieldset alone, for the fieldset and the field together, and for a finger that rests at once. A fieldset that stays disabled gives its `change` within the time, and nothing follows |
| #1271, 1: another `max` in each `input` | Same number and one `change` for a key, a wheel and a fling. L1, L2 and L4 fail rows in each engine |
| #1271, 2: a list that gives another value | The two rows, and L3 fails both in each engine |
| A list that changes under a finger that rests between two numbers | The field doesn't move, for `max`, `min` and `loop`, 3 of 3 runs each in Chromium |

**Suites:** 381 pass in Chromium, 362 in Firefox with 17 skipped, 345 in WebKit with 31 skipped ([output](checks/suites.txt)). `verify` passes on the head. It ran the field's 8 visual rows, which pass. They weren't run here, because [visual tests don't run locally](../../../.agents/docs/test-architecture.md#what-screenshots-prove--and-dont). There is no baselines proposal, and the unit changes no style.

**Mutations** ([output](checks/mutations.txt)): all 12 of the implementer's were repeated on the head, and each fails a row that his record names. The 8 of #1271 ran in the three engines. The 4 of #1291 ran in Chromium alone, which alone takes a dispatched touch. None was read from his record only.

## Findings

### proof-1 (A): after a page changes the lowest number of a field at rest, the next notch can end short

**Current behavior.** The field rests on 40 and the page changes `min` by 1 or 2. A notch that comes up to 120ms later ends one number short in Chromium, and one or two short in Firefox and WebKit. It does so in the direction in which the numbers' places moved. The `change` is for the wrong number too.

| The page, then a notch | Right | Chromium | Firefox | WebKit | Before |
| --- | --- | --- | --- | --- | --- |
| `min` 3 for 5, down | 43 | 9 of 12 short | 0 of 12 | 5 of 9 short | 0 of 21 |
| `min` 4 for 5, down | 43 | 0 of 12 | 1 of 12 short | 0 of 9 | 0 of 21 |
| `min` 6 for 5, up | 37 | 5 of 12 short | 3 of 12 short | 0 of 9 | 0 of 21 |
| `min` 7 for 5, up | 37 | 10 of 12 short | 3 of 12 short | 5 of 9 short | 0 of 21 |
| `min` 3 for 5 in the `change` of a notch, then another | 46 | 11 of 15 short | 5 of 15 short | not read | 0 of 15 |
| `min` 4 for 5 in the `change` of a notch, then another | 46 | 5 of 15 short | 2 of 15 short | not read | 0 of 15 |

_Before_ is Chromium and WebKit for the first four, and Chromium for the last two.

**Why it is a problem.** It is new with this unit. `main` gives the right number in every run read. A page that makes its list longer at `change`, while the user goes on with the wheel, uses the field correctly.

**Evidence.** `relay` moves the scroll position and leaves `rested`, the place where the last movement ended. The next notch counts from that place until the field has stood still for 200ms. This is the line that the [mutations' record](../../scroll-field-moves-1/checks/mutations.txt) says had no effect that a row could show. With `rested` moved too, all 120 runs in Chromium are right. The unit's row for a notch after a change at rest takes `min` 1 for 0 and a notch down, which is the direction that doesn't show it. Parts `after-rest` and `at-change` of the [probe](probes/feature-proof.ts), in the outputs of [Chromium](checks/chromium.txt), [Firefox](checks/firefox.txt) and [WebKit](checks/webkit.txt).

**Required property.** `repo:RD-225` property 6: after a notch, the field goes to the first number that isn't before the place that the notches asked for, also right after the page has changed the first number of a field at rest. A row shows it in the direction that fails today.

### proof-2 (A): in Chromium, the field itself ends a fling when the first number changes

**Current behavior.** The report gives a fling that ends on 48 for 50 as one that the browser's glide didn't survive. In Chromium the glide does survive it:

- **A plain scroll container** whose page moves it by 7 rows at each row goes 9.8 rows in a fling and 6.9 in three quick notches, as without the move, in 5 of 5 runs each. In Firefox, notches do the same.
- **The trace of a fling** has the field's own instant scroll, a `scrollend` 12ms later, and 1ms after that a smooth scroll of the field to the nearest number. The browser's fling was still going 0.2 rows a frame.
- **When the field takes no `scrollend` for 30ms after its own move,** a diagnostic and no proposal, the fling ends on 50 in 10 of 10 runs, and three quick notches on 47 in 10 of 10. On the head those are 48 or 49 in 10 of 10, and 46 in 3 of 10.

The diagnostic doesn't touch `proof-3`: its jumps are there too.

**One change is enough.** A page whose list begins at 20 and that sets `min` to 0 once, as a fling towards the start reaches 33 or 32, ends that fling on 31 for 30, in 10 of 10 runs. With the diagnostic it is 30.

**Why it is a problem.** #1271 property 1 lets the movement go on as far as the new list allows, and says _"the list"_, not the highest number alone. Its _Not read_ has `min` and `loop`, so the architect decides whether it covers them. He would decide on the wrong cause.

**It isn't worse than before:** `main` ended such a fling at once and fired no `change`.

**Evidence.** Parts `glide`, `trace`, `each` and `start` of the probe, in the output of [Chromium](checks/chromium.txt).

**Required property.** Either the movement goes on in Chromium when `min` or `loop` changes, or a known limit says that the field ends it there.

### proof-3 (A): in Chromium, a notch that comes just after the first number changes can take the value far away

**Current behavior.** The report says that the value can go back by one number, and once ended two farther. It can go much farther:

| 5 notches down from 40, 120ms apart; right is 52 | The head | Before |
| --- | --- | --- |
| `min` -1000 for 0, once | 2 of 20 end on 7 | 1 of 20 ends on 7 |
| `min` -1000 and 0 in turn, in each `input` | 1 of 20 goes back to 0, and ends on 52 | the movement ends, with no `change` |
| `loop` set and removed in each `input` | 4 of 25 give an `input` for numbers such as 566 and 244. Three end on 52 and one on 1000 | the movement ends, with no `change` |
| `loop` set once | 0 of 25 | 1 of 25 ends on 58, over 850 |

**The cause that was read:** in the traced series, a notch came 2ms after the field's instant scroll by 1000 rows. Chromium then glided 41 rows back, and the field made no scroll in that time. It looks like the known limit on a notch that comes within some milliseconds after a page's write. I didn't trace the `loop` cases. A plain container that was moved by 9960 rows at each row didn't jump in 25 series, so I can't say that the browser alone does it.

**Why it is a problem.** The user turns the wheel down and the field rests on 7 or on 1000, with a `change` for it. It is older than this unit for a single change, and new for a change in each `input`, where the movement now goes on.

**Evidence.** Parts `loop`, `far`, `far-trace` and `far-plain` of the probe, in the output of [Chromium](checks/chromium.txt).

**Required property.** A decision that takes `min` and `loop` for a known limit states this size, and not one or two numbers.

### proof-4 (C): the comment of `relay` gives a wrong condition

**Current behavior.** `useScrolling.ts:311` says _"When the list's start has moved, the scroll position moves with it."_ The position moves when the row in the middle gets another place, which is another condition:

- With `step` 0.5 for 1, the start stays and the position moves.
- In a list that repeats before and after, another `min` moves the start, and the position stays.

**Why it is a problem.** Whoever changes `relay` next takes the wrong cases for the ones that scroll. The `comments` agent found it, and I confirmed it in `lay` and `show`.

**Required property.** The comment says when the scroll position moves.

### proof-5 (C): four parts of the new code have no row

Each of these mutations of mine passes the whole of the scrolling and the zoom file in Chromium, and the unit's rows in Firefox and WebKit:

- **R1:** `travel` goes on only to the place that it was called with, as before the unit.
- **R2:** `relay` doesn't forget the last step of the wheel.
- **R4:** a number that the field holds goes on in the new list.
- **R5:** a changed zoom isn't followed before the new list is drawn.

I didn't establish whether each has an effect that a user can see. **Required property:** each is shown by a row, or is known to have no effect. `proof-1` is what such a line without a row can hide.

## What the implementer says for the architect

| He says | Read here |
| --- | --- |
| WebKit ends the glide when `min` or `loop` changes | So, and it is the browser's: a plain container goes 1.0 row for 2.3 with one notch, and 2.9 for 6.9 with three |
| A fling in Chromium ended on 48 for 50 | So, and the field ends it (`proof-2`) |
| Quick notches end at times one short in Chromium | So, 3 of 10. The diagnostic gives 10 of 10 right (`proof-2`) |
| The value can go back by one number on the way, in Chromium and Firefox | So in Firefox, by two at most. In Chromium it can be far more (`proof-3`) |
| The value and the number in the middle agree, and a movement has one `change` | So, in every run |
| A repair would have to keep the first number's place | Only for WebKit. In Chromium the glide goes on without that |
| `RD-225`'s known limit on a changed list in each `input` of a drag no longer holds for the list | So. A drag of 5 rows ends on 45 with another `max`, `min` or `loop` in each `input`, in 5 of 5 runs in Chromium and 3 of 3 with a native finger in Firefox. With a written value beside it, it ends on 56. The sentence in `RD-225` is wrong on this branch until the architect changes it |
| In WebKit, 5 notches end on 53 or 54 with and without the page | So here, but his readings have no 53 without the page. It comes more often with another `max`: 20 of 36 series, against 6 of 36 |

## Comments and JSDoc

The `comments` agent read `useScrolling.ts`, `scroll-field.ts` and `rows.ts` whole, and the changed parts of `scroll-field-scrolling.browser.test.ts`. Its one finding is `proof-4`. The growth report:

```text
packages/material-x/src/scroll-field/hooks/useScrolling.ts | Scrolling.show | 10 -> 34 words (+24) | no growth on main before it
```

No condition for the caller is lost. The base's `show` says that it draws a choice that isn't the user's and reports nothing, and `lay` says what its place depends on and that it needs no box. The new texts have each of them. The reason that `setDisabled` had for the finger is now in `end`, where the code is.

`RD-225`'s status sentence names #1354 for #1291.
