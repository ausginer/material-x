# A second press on a menu's button: recheck

The reviewer's recheck of pull request #841. It reads branch `material-x/menu-second-press-1` at **`3998fd234befeb98caef367656492a7c5ba77207`** against #786 r4 and [`repo:RD-188`](../../decisions/RD-188.md) at `e7a0dbad6`, whose text the head changes only in its status sentence. The remediation is `e7a0dbad6..3998fd234`, on the three findings of the [feature proof](feature-proof-claude.md) at `5ad4d8977`.

**Verdict: not accepted at this head, for one new finding of tier A that needs the architect's ruling.** The remediation does what the ruling asks. Tab into a frame and Tab out of the page close the menu, the four rows are there, and each of the three mutations that the ruling names fails its row in Chromium, Firefox and WebKit. proof-1, proof-2 and proof-3 are closed. The new finding is in code that the remediation didn't change, and the feature proof missed it at `5ad4d8977`:

- **proof-4, tier A, for the architect:** a listener moves focus into the menu's slotted content in the `keydown` of Tab and doesn't cancel the key. The Tab then moves focus out of the menu, and the menu stays open, in the three engines. With `main`'s `menu.ts` the menu closes.

## The earlier findings

| Finding | Result | What it rests on |
| --- | --- | --- |
| proof-1: Tab into a frame | Closed | The `focusout` listener keeps the note of Tab whatever `relatedTarget` is. The rows for a frame and for nothing after the button pass in the three engines, and each fails with `5ad4d8977`'s `menu.ts` in each engine. `RD-188` property 1 and `menu.mdx` now agree for a frame |
| proof-2: two cases of property 3 had no row | Closed | Each of the two mutations fails its new row, and no other row, in the three engines |
| proof-3: the costs leave out the right button | Closed | `RD-188`'s costs name it, and so does the description |

## The properties

| Property | Result | What it rests on |
| --- | --- | --- |
| #786, 1 and 2 | Met | The rows pass. The remediation changes no row on `main` |
| `RD-188`, 1: Tab out | **Not whole** | Holds into a frame and out of the page, by the new rows. The other cases read at `5ad4d8977` still hold, because the listener changes only a `focusout` that names no element. Doesn't hold after a listener moves focus inside the menu in the Tab's `keydown` (proof-4) |
| `RD-188`, 2: Tab inside | Met | Its row passes. A frame in slotted content closes the menu in the architect's [readings](../../menu-second-press-1/checks/tab-out.txt), with a candidate whose listener is the head's, line for line. I didn't repeat them |
| `RD-188`, 3: no other move | Met | The six rows pass, and the two new ones fail with their mutations. Focus that moves to no element without Tab leaves the note empty, by reading |
| `RD-188`, 4: the host's events | Met | By reading: the listener no longer reads `relatedTarget`, and keeps the key's event and no element |
| `RD-188`, 5: the documentation | Met | The texts don't change. The sentence of `menu.mdx` on Tab is now true for a frame. It isn't true in proof-4's case |

**`menu.ts`'s comments** say what the listener does. **`RD-188`'s status sentence** for the amendment names #841, in the form of the other amended decisions.

## Scope

- **`verify`:** run [50471213343](https://github.com/ausginer/material-x/actions/runs/50471213343) is a full run on `3998fd234` and passes. The browser and spec files of `tests/menu/`, `tests/select/`, `tests/chip/`, `tests/tooltip/` and `tests/search/`, and those of the split button, pass in its `firefox` and `webkit` jobs, read in their logs. `menu.browser.test.ts` has 82 rows there, of which 2 are skipped.
- **Run in Chromium, unmutated:** the browser and spec files of the menu, the select, the chips, the buttons, the tooltips and the search: 39 files, 2282 passed, 6 skipped.
- **Mutations repeated in the three engines** ([readings](checks/recheck.txt)): the three that the ruling names. `5ad4d8977`'s `menu.ts` fails the row into a frame and the row with nothing after the button. A `focusout` that keeps the note fails the row with two presses after Tab. The cancellation read at `focusout` fails the row in which the page moves focus out and then cancels Tab. Each fails that row alone, in each engine.
- **Read from the implementer's record and not repeated:** none. The description reads the same three in Chromium, and agrees.
- **Probe, in slot c, one engine at a time:** [a listener that moves focus in the `keydown` of Tab](probes/listener-moves-focus.browser.test.ts.txt), at the head in the three engines, and with `5ad4d8977`'s and `main`'s `menu.ts` in Chromium. Another slot's tests were running on the machine at the same time.
- **Baselines: none to inspect.** The unit draws nothing new and has no proposal.
- **The pull request's description** is true. Its paragraph after the feature proof names the four rows, and the three mutations with the rows that they fail.
- **Not covered:** Safari, as asked; a pen in Firefox and WebKit; assistive technology; a window that loses focus while a Tab that moved no focus is still down, which the runner can't produce.

## Findings

### Focus that a listener moves inside the menu lets the next Tab out: proof-4, tier A

- **Finding:** a listener moves focus to an element of the menu's flat tree in the `keydown` of Tab, and doesn't cancel the key. The browser's Tab then moves focus from that element out of the menu, and the menu stays open.
- **Current behaviour:** the `focusout` of the listener's move takes the note of Tab and empties it, and the `focusin` that follows forgets it. When the Tab then moves focus out, the `focusout` finds no note. In Chromium, Firefox and WebKit, the menu is open and focus is on the button after the menu's button. A listener that moves focus out of the menu instead closes it. Tab from the same slotted button with no listener closes it too. `main`'s `menu.ts` closes the menu in this case in Chromium, and `5ad4d8977`'s leaves it open, so the unit brings the case and the remediation doesn't change it.
- **Contract:** `RD-188` property 1: _"When Tab moves focus from an element in the menu's flat tree, and no element of that tree takes it, the menu closes a task later."_ Property 3: _"Tab closes the menu only by the move of focus that it makes."_ The architect's dated note reads the case of a listener that moves focus out as property 1's, _"because the key was pressed in the menu and it moved focus, which ends outside"_. `menu.mdx` says that Tab _"that moves focus out of the menu"_ closes it.
- **Why it is a problem:** the menu stays open behind the focus, which is the defect that the rule on Tab is there to prevent. A page whose listener moves focus without cancelling the key is rare, and the tier is by consequence.
- **Evidence** ([readings](checks/recheck.txt), part 3): `open at one | open at after` in the three engines at the head. #786 r4 names no row for this case.
- **What the ruling has to settle:** whether property 1 covers the Tab that follows a listener's move inside the menu, as its text reads, and whether this unit owes the case and a row.
- **Required property:** the menu's behaviour in this case, `RD-188` and `menu.mdx` agree. If the menu closes there, a row reads it in the three engines and fails at `3998fd234`.

## Observations, not findings

- **The comment on `leaving`** says that it holds the event once focus has left an element of the menu _with it_. In proof-4's case the listener's move, and not the Tab, fills it. The comment is true for every case that the rows read.

## Next

The architect rules on proof-4. If the case is a cost or another unit's, the code stands, and the recheck reads `RD-188` and `menu.mdx`. If the menu closes there, the recheck reads the change and its row in the three engines.
