# The search view's ArrowDown in a composition, and its `close`: feature proof

**Files read at `7058128d7`,** the head of `material-x/search-view-keys-1` (#1141), in slot g. The base is `4e6cd36db`. Written by the reviewer on 2026-12-26, on the coordinator's task.

**Contracts:** [#1096](https://github.com/ausginer/material-x/issues/1096) r1, [#1118](https://github.com/ausginer/material-x/issues/1118) r0, and [`repo:RD-113`](../../decisions/RD-113.md) property 9.

**Verdict: accepted.** Each property of both issues holds in Chromium, Firefox and WebKit. `verify` ([run](https://github.com/ausginer/material-x/actions/runs/51862772192)) passed on this head. There is one finding, of tier C, on a row and not on the code. It doesn't block the merge.

## #1096: the keys

The readings are in [readings.txt](checks/readings.txt), and are the same in the three engines.

- **Property 1 holds.** A dispatched ArrowDown with `isComposing: true` leaves the focus in the field and isn't prevented, also with the key code 229 or with Shift. On the base it moves the focus to the first result.
- **A whole composition works in Chromium,** driven through CDP. After two ArrowDown and more text, the field has `にほん` and the composition is still open. On the base, the first ArrowDown ends the composition, and the field then has `ににほん`.
- **Property 2 holds.** ArrowDown outside a composition moves the focus to the first result, also right after a composition's commit. The existing rows pass and the diff doesn't touch them.
- **Property 3 holds.** I ran the listener as `search.mdx` gives it. It executes the search for a pressed Enter, and for none with `isComposing` or the key code 229. In a CDP composition it executes none, and after the commit the next Enter executes one. The comment says both things that the property asks for. No other tracked file has a copy of the snippet.

## #1118: the events

- **Property 1 holds.** A `close` that bubbles from an element in the default, `lead` or `trail` slot reaches a listener on the view once, with that element as its target, and the view stays open. So does one that is composed and starts in the element's own shadow tree.
- **The view's own `close` is as before:** one for `close()`, for `close()` twice, for Escape and for `close()` followed by `showModal()` in one task. A native dialog that closes inside the view gives none.
- **Property 2 holds.** Escape in both layouts and a click on the scrim give no `cancel` at the view.

## Findings

### Local id reviewer-1, tier C: no row holds that a closed view fires no `close` for one that bubbles

- **Current behavior and contract.** The code is right: with the view closed, a `close` that bubbles from a slotted element reaches the page once. #1118 property 1 says that the view fires `close` _"at no other time"_. Its witness names only the open view, and the new row does what the witness says.
- **Why it is a problem.** A later change can bring the defect back for a closed view, and the suite passes. An element that removes itself after a delay can fire then, and the page gets a second `close` for one closing.
- **Evidence.** With the target's comparison replaced by _the dialog isn't open_, all rows of `search-view.browser.test.ts` pass in the three engines (`closed-instead-of-target` in [mutations.txt](checks/mutations.txt)). The base fires the false `close` for a closed view too.
- **Required property.** A row fails when a closed view fires `close` for one that bubbles from an element in it.
- **Whose:** the architect's, because the row meets the contract's witness. He decides whether the witness covers a closed view.

## For the architect at the closure

- **`repo:RD-113` property 9 names two conditions for its keys, and the code now has a third.** I judged by the issue's body, as `findings.md` says. The implementer reported it too.
- **#1096 rests on ArrowDown not ending a composition.** I didn't check that for each input method. As far as I know, a Korean one commits its syllable on an arrow. The first ArrowDown would then only commit it, and the second would move the focus. That follows property 1, and I have no reading of it.

## The implementer's report

Its claims on the rows hold: the counts for the undone repairs and for `cancel` are the same in my runs. I didn't measure the sizes again. Nothing that is drawn changes, no baselines proposal is owed, and the visual rows of `tests/search` pass in the run.

## What ran

- **Mutations repeated in the three engines,** on `search-view.browser.test.ts` ([list](checks/mutations.txt)):

  | Mutation | Failed rows in Chromium | In Firefox and in WebKit |
  | --- | --- | --- |
  | No condition on `isComposing` | 2 | 1 |
  | The view prevents ArrowDown in a composition | 1 | 1 |
  | The key code 229 in place of `isComposing` | 2 | 1 |
  | A `close` of any target counts | 1 | 1 |
  | A `close` counts when the dialog isn't open, whatever its target | 0 (reviewer-1) | 0 |
  | The view never fires its own `close` | 5 | 5 |
  | The view also fires `cancel` | 3 | 3 |

  The difference between the engines is the row driven through CDP, which only Chromium has, as #1096 says.

- **Mutations read from the implementer's record alone:** none.
- **Unmutated** ([lines](checks/unmutated.txt)): in Chromium locally, 1036 behavior rows and 157 visual-contract rows pass. In Firefox and WebKit, the same files pass in the run's jobs, and `axe` is skipped there.
- **My probe:** [the events and keys](probes/view-events.browser.test.ts.txt), at the head and at the base, in the three engines. My engines ran one at a time. Another session's tests ran on the machine during a part of it.
- **Not read:** a real input method on any system, Safari itself, and Escape during a composition.
