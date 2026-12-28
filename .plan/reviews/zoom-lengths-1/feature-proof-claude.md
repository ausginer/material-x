# #1204's feature proof: registered numbers in the buttons, the list items and the switch

The reviewer's feature proof of pull request #1204, against `#1201 r3`, [`repo:RD-265`](../../decisions/RD-265.md) and [`repo:RD-266`](../../decisions/RD-266.md). It reads branch `material-x/zoom-lengths-1` at **`301aac81b`**, with the implementer's [report](../../zoom-lengths-1/zoom-lengths-report.md). "Main" below is `6f5c959b2`, the branch's base.

**Verdict: not accepted at `301aac81b`.** The repair of the `zoom` is complete. At `zoom: 1`, a list item's corner now jumps in cases that `RD-266` doesn't accept. The architect decides whether to accept or repair them.

- **Property 1 holds in the three engines.** 2280 states of each engine under a `zoom` have no difference from `zoom: 1`. On main, the same probe finds every component wrong in Firefox.
- **Property 2 holds for the button family and the switch,** also when one motion interrupts another. It doesn't hold for the list items.
- **Property 3 holds.** Mozilla's page gives the numbers of the comment in the three engines.
- **`reviewer-1`, tier A, to the architect:** when a page removes a list item's shape, or sets it, while the corner moves, the corner jumps. On main it went on from where it was.
- **`reviewer-2`, tier A, to the architect:** in WebKit, on an item with `actions`, a press that starts while the corner moves to a public shape ends that motion at once. `RD-266` property 6 has only the other order.
- **`reviewer-3`, tier B, to the architect:** in Chromium alone, a percentage in two public properties of the buttons is now drawn as that number of px. It was 0px in each engine.
- **`reviewer-4`, tier C, to the implementer:** the node row doesn't see a registration whose syntax isn't a string literal after `syntax:`. No registration in `src` has that form today.
- **`verify` passes on the head,** run 52235238346. Its Chromium job passes the visual rows, and the branch changes no image. So there is no baselines proposal to inspect.

## Findings

### reviewer-1: a list item's corner jumps when a change of its public shape interrupts a motion

Tier A. `mx-list-button-item` and `mx-list-link-item`, with content in `actions` and without, at `zoom: 1`.

**Behavior.** The corner in px, frame by frame, in Chromium. The page's rule sets the shape to 30px, and the item's own corner is 4px, or 16px when selected. The bar is the moment of the second change.

| The page | Main | Head |
| --- | --- | --- |
| sets the shape, and removes it 40 ms later | 4, 6.4, 11.6 \| 6.9, 3.5 | 4, 6.4, 11.7 \| **27.6**, 22.4, 16.3 |
| removes it, and sets it again 40 ms later | 27.6, 22.4, 16.3 \| 20.0, 25.8 | 27.6, 22.4, 16.3 \| **6.4**, 11.6 |
| selects the item, and sets the shape 40 ms later | 4, 5.1, 7.5 \| 9.6, 14.2 | 4, 5.1, 7.5 \| **17.3**, 20.1 |

- **The first row is the same in the three engines.** The corner goes to the removed value at once, and moves back from there.
- **The other two are the same in Chromium and WebKit.** The corner goes to the end of the motion that it interrupts, and starts from there. Firefox starts from the current corner.

**The requirement.** `#1201 r3` property 2 lets the motion at `zoom: 1` differ in the two cases of `RD-266` properties 5 and 6 alone. This is neither: no percentage, no press, and it is in each engine.

**Why it is a problem.** `RD-266` names a shape in a `:hover` rule as an ordinary use, and keeps the transition so that the corner doesn't jump on the way in. A pointer that crosses a list leaves most items within the transition's 350 ms. Each of those items now jumps to the full shape as the pointer leaves it.

**On the plan.** `RD-266` property 5 says that the corners move _"from the removed value when it is a length"_. The code does that. The decision doesn't say that the corner may not have reached that value, and its readings and the report's 595 states have no interrupted motion. The report's sentence that setting a shape and removing a length _"move as before"_ holds only for a corner at rest.

**Evidence.** [`checks/motion-live.txt`](checks/motion-live.txt) has the frames in real time. [`checks/interrupted.txt`](checks/interrupted.txt) has the same changes at fixed times, for both elements and both directions.

**Required property.** Either a change of the public shape during a motion of the corner starts from the corner that is drawn, or `RD-266` accepts the jump and says so.

### reviewer-2: in WebKit, a press ends a running change of the public shape

Tier A. Items with content in `actions`, at `zoom: 1`, in WebKit alone.

**Behavior.** The shape is set to 40px, and a press starts about 20 ms later. On main the corner goes on: 12, 13.9, 19.0, 25.2, 31.2, 36.6. On the head it is at the end when the press starts: 12, 13.4, 18.2, **40**, 40. A change from 10px to 40px does the same.

**The requirement.** `#1201 r3` property 2. `RD-266` property 6 accepts a shape that is _"set or changed while a press runs"_, and this change comes before the press. The decision lists the case under _Not read_.

**Why it is a problem.** The decision itself says that most presses with a mouse follow a hover. With a hover rule, a quick press then makes the corner jump.

**Evidence.** [`checks/motion-live.txt`](checks/motion-live.txt), its second part. Chromium, Firefox, and WebKit without `actions` go on as on main.

**Required property.** The motion goes on, or property 6 has this order too.

### reviewer-3: Chromium draws a percentage as px in two properties of the buttons

Tier B. At `zoom: 1`, at rest.

|  | Main, each engine | Head, Chromium | Head, Firefox and WebKit |
| --- | --- | --- | --- |
| `--md-button-leading-space: 10%` | 0px | **10px** | 0px |
| `--md-button-group-inner-corner-size: 50%` | 0px | **50px** | 0px |

**Why it is a problem.** Chromium computes `50% / 1px` as 50, as the report says for the list items. The engines now differ where they agreed. The JSDoc of the two properties doesn't say that they take no percentage, and Material's own token for a connected group's corner is 50%. `--md-button-trailing-space` has the same form and wasn't read.

**On the plan.** `RD-265` property 3 says that the form _"takes no percentage"_, and not what a percentage draws.

**Evidence.** [`checks/public-values.txt`](checks/public-values.txt).

**Required property.** A decision that a percentage isn't a value of these properties, said where a page's author reads it, or the same drawing in each engine.

### reviewer-4: the node row reads only a literal syntax

Tier C. `registered-lengths.node.test.ts` fails for an `@property` rule with `<length>` and for `syntax: '<length>+'`. It passes for `syntax: LENGTH`, a constant, and for a loop over pairs of a name and a syntax ([`checks/mutations.txt`](checks/mutations.txt), its end). I compared the registrations in `src` with the literals: each has one, so the row's answer is right today.

## The required properties

| Property | Result | Evidence |
| --- | --- | --- |
| `#1201` 1, `RD-265` 1: size, inline padding and corners under a `zoom` | Holds | [`zoom-matrix.txt`](checks/zoom-matrix.txt), the 60 rows, and Firefox at `zoom: 1.5` on [main](checks/zoom-1.5-firefox-main.png) and [head](checks/zoom-1.5-firefox-head.png) |
| `#1201` 2: the press and the selection at `zoom: 1` | Buttons and switch hold. List items: `reviewer-1`, `reviewer-2` | [`interrupted.txt`](checks/interrupted.txt) |
| `#1201` 3: the comment for Mozilla | Holds | The page gives 150px four times in Chromium 158 and WebKit 27.2, and 150, 150, 225 and 225px in Firefox 159 |
| `RD-266` 1: the values of the public shape | Holds | [`public-values.txt`](checks/public-values.txt): 15 values on each element, as on main. A list of radii gives 0px |
| `RD-266` 2: a press doesn't move a public shape | Holds | The rows, in the three engines |
| `RD-266` 3: a change to a value is a transition | Holds from rest. Interrupted: `reviewer-1` | The rows, and `interrupted.txt` |
| `RD-266` 4: the numbers' transitions without a shape | Holds | The row, and M2 |
| `RD-266` 5: a removal | Holds as written | The row, and M5. See `reviewer-1` |
| `RD-266` 6: the limit in WebKit | Confirmed, and wider | `reviewer-2` |

**The matrix of property 1** is each component that the issue names, with `mx-link-icon-button` and `mx-switch-icon-button`, the standard and the connected group with buttons and with icon buttons, a docked toolbar, and the list items with four shapes. The `zoom` is 0.75, 1.5 and 2, on an ancestor and on the element, at rest, in a press, in a change of selection, and in both together. Right to left is at 1.5.

**At `zoom: 1`,** my probe has 1161 states of each engine: interrupted motions, each component right to left, and reduced motion. Under reduced motion nothing differs from main, and no size, space or corner has a transition.

## Mutations

Rows that fail, by the report's mutations. I repeated all seven in the three engines and read none from the implementer's record alone.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| M1 all three components as on main | 1 | 61 | 1 |
| M2 `border-radius` always has the corner's duration | 16 | 8 | 16 |
| M3 the numbers always have the corner's duration | 0 | 0 | 12 |
| M4 the public shape only through the numbers | 16 | 16 | 16 |
| M5 the public shape not in the numbers | 4 | 4 | 4 |
| M6 the icon button's margin without `1px` | 11 | 11 | 11 |
| M7 `border-radius` has no transition | 16 | 16 | 16 |

- **M1** fails the node row in each engine, and the 60 rows on a `zoom` in Firefox, which alone has the fault.
- **M2** fails the rows of `RD-164` property 5 in each engine, and those of properties 2 and 4 in Chromium and WebKit only.
- **M3** fails in WebKit alone, and `RD-266` says why, under _Rejected_.

## Scope

- **Read:** the diff from `6f5c959b2` to `301aac81b`, the four decisions that it changes or adds, the report with its checks and probes, and the comment and page for Mozilla.
- **The affected files, unmutated:** the tests of the buttons, the groups, the list, the switch and the toolbars, with `zoom`, `registered-lengths`, `private-properties`, `reduced-motion`, `first-paint` and `css-properties`.
  - Firefox: 3300 rows pass, 1 fails as expected and 46 are skipped.
  - WebKit: 3296 pass and 51 are skipped.
  - Chromium: read from `verify`'s job on the reviewed head, where 412 files pass. I stopped my own run of them.
- **How the runs were made:** in slot r, one engine at a time, while other sessions used the same machine. Main's source was put in place of the head's for the comparisons, and restored.
- **My probes** are in [`probes/`](probes). Each ran from `packages/material-x/tests` and was removed. `cases.ts` was there as `zz-fp-common.ts`, which the others import.
- **Not covered:** Firefox outside Playwright, Safari, a touch screen, the size readings, and `mx-sortable-list` beyond its suite.

## Outside the unit

In Firefox, `--md-button-group-inner-corner-size: 1em` gives 16px, and 14px in Chromium and WebKit. It is the same on main, and I didn't look for the cause.
