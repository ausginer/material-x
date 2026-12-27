# A press anywhere on a select's field: fourth recheck

**Files read at `8ed5947f2`,** the head of `material-x/select-press-1` (#1035), in slot k. The diff is `62d6e2060..8ed5947f2`: the select no longer listens to the document, and forgets where a press began at its own `pointerleave`. Written by the reviewer on 2026-12-24, on the coordinator's task, which was that change alone.

**Contract:** [#1020](https://github.com/ausginer/material-x/issues/1020) r4, with property 11 of [`repo:RD-72`](https://github.com/ausginer/material-x/blob/7fb5f8b55d8ea3f32702222bb669b589211cf03b/.plan/decisions/RD-72.md) and its sixth amendment, which isn't on `main` yet.

**Verdict: accepted at `8ed5947f2`.** The change does what property 11 says in Chromium, Firefox and WebKit, every witness that r4 adds has its row, and `verify` passed on this head. One finding is for the architect, on the text of property 11 and not on the code: `reviewer-6`. I don't hold the unit for it, because the code uses the means that the decision names.

| Finding | Tier | State |
| --- | --- | --- |
| `reviewer-6`: after the page moves a select in the document, a press dragged from its label's text can open the list | A, new with this change | open, for the architect: a limit of property 11, or a repair |

## After the page moves a select in the document, a press dragged from its label's text can open the list: `reviewer-6`, tier A

- **Current behavior.** A select is inside a `<label>`. The user presses the field and leaves the pointer there. The page then takes the select out of the document and puts it back. The user's next press goes down on the label's text and comes up on the field, and the list opens.
- **Where it happens:**

  | What the page does while the pointer rests on the select | Chromium | Firefox | WebKit |
  | --- | --- | --- | --- |
  | Moves the select, or its label with it, in one task | closed | closed | opens |
  | Takes it out, and puts it back 50 ms later | opens | closed | opens |
  | The same, and the pointer moves away meanwhile | opens | opens | opens |

- **Cause.** No engine sends a `pointerleave` to an element that is out of the document. WebKit also sends none to one that was moved in it, until the pointer has moved on the select again.
- **Contract.** Property 11: _"A press that began outside the select opens nothing, wherever it ends and whatever press came before it."_ The next part gives the means, _"The select forgets where a press began when the pointer leaves the select"_. The means doesn't reach this case, so the first sentence is wider than the second. The sixth amendment's _"The host is enough"_ rests on the cases that were read, and this one wasn't.
- **It is new with this change.** With the source of `f7033d263` the list stays closed in all of these cases.
- **How much it matters.** Very little. It needs the page to move the select between two presses, and the second press to be a drag from the label's text straight into the field. A press on the label's text alone opens nothing. If the pointer moves on the select and leaves it first, or the user presses the field again, the select forgets the earlier press. The list that opens is the one of the field under the pointer.
- **Evidence.** Sections 2 and 3 of the [readings](checks/recheck-4-readings.txt).
- **Required property.** Property 11 names the case as a limit, or a press that began outside the select opens nothing after such a move too.

**A second case has the same cause, and I name it only as a limit:** a page that stops every `pointerleave` at the window, in the capture phase. The list opens in the three engines. I know of no reason for a page to do it.

## The change does what the decision says

- **The select listens to nothing outside its host for a press.** No listener on the document is left in its source.
- **The cost is as the decision states it,** in the three engines. A press that leaves the select and comes back to the part where it began opens the list. One that comes back to another part leaves it closed, and the next press opens it.
- **A page that stops the `pointerdown` at the window no longer makes the list open.** This was the limit that the third recheck found.
- **Each engine sends the `pointerleave` where a row needs it.** It also comes in the other cases that I read: a select or `fieldset` that is disabled under the pointer, `display: none`, `pointer-events: none`, `inert`, a modal dialog that opens over the select, a chosen option, and a page that captures the pointer.
- **A press on two parts still opens the list** when it passes over a button in the `lead` slot or over the supporting text, and when the select moves 3px at the `pointerdown`. Of 30 such presses in a row, each did what it should.
- **Nothing else that the earlier rechecks read has changed.** Their probes give the same results, except for the `pointerdown` that is stopped at the window and the listeners on the document, which are now none.

## The pull request's description

**Its claims hold.** The nine mutations fail the rows that its table names, with the same counts in Chromium, and in Firefox and WebKit where it gives them. With the source of `f7033d263`, the second and the third new row fail and the first passes, in each engine. The sizes are right: `select/select` 10002, `complete` 56761, and the built `useListbox.js` 2495 bytes. I didn't measure `main` or `f7033d263` again.

## What ran

- **`verify` on `8ed5947f2`,** run [51606323497](https://github.com/ausginer/material-x/actions/runs/51606323497), a full run: passed. I read the affected files' pass in Firefox and WebKit from it, and the visual rows and the typecheck.
- **Chromium, unmutated:** 26 files that test the select, text fields, tooltips, press targets and axe, 2530 rows passed and 18 skipped.
- **Firefox and WebKit, unmutated,** as a control for the mutations: `select.browser.test.ts`, 251 rows passed in each.
- **Mutations repeated in the three engines:** the nine of the description, and the source of `f7033d263`. Each fails a row in each engine, except the reset at the `click`. That one fails only in Firefox, which alone sends a second `click` from a label around the select.
- **Mutations read from the implementer's record:** none.
- **Probes:** the three of the earlier rechecks, the architect's `select-leave`, one for [a `pointerleave` that may not come](probes/stale.browser.test.ts.txt) and one for [a select that the page moves](probes/moved.browser.test.ts.txt).
- **Lint and format** pass on the two changed files.
- **Baselines:** no proposal, and no drawing changes.
- **Not read:** Safari itself, a phone, a touch in Firefox and WebKit, and a pen that leaves the select and comes back. In Chromium, a touch that leaves the select and comes back opens nothing, as at `f7033d263`.
