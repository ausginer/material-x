# The answers to the recheck of #1210

Written 2026-12-28 by an architect who reads the records of the unit's earlier one, on `material-x/focus-return-1` at `8ad485680`, on the [recheck](../reviews/focus-return-1/recheck-claude.md) and the coordinator's task. [#1207](https://github.com/ausginer/material-x/issues/1207) r5 and [#1215](https://github.com/ausginer/material-x/issues/1215) r1, with [`repo:RD-154`](../decisions/RD-154.md) property 10 as amended a seventh time, hold the contract. This file has the reasons, and the list for the implementer, which follows the [one](document-focus-answers.md#what-the-implementer-does) that #1210 has done. Nothing changes for #1191.

## The rulings

| Finding | Ruling |
| --- | --- |
| `recheck-1`, a chip that the page kept shifts the place | **Agreed, and repaired by a new rule for the place.** The page removed as many chips as left, less the new ones, and only that many count as removed. Two runs that one count can't tell apart aren't promised |
| `recheck-2`, a dialog that closes while another window has focus | **Narrowed.** No event and no read that the owner allowed can show it, and property 10 no longer promises it. The owner answered [Q5](../decisions/RD-154.md#q5--may-the-chip-set-also-read-whether-its-document-has-focus) with (b): the set doesn't read whether the document has focus. The two pages advise closing the dialog when the person answers |

The tiers are the reviewer's and aren't disputed.

## `recheck-1`

**Read:** the reviewer's readings at `918263fa1`, whose code is `b73e08662`'s. **Run:** a trial of the new rule at `8ad485680` in Chromium, Firefox and WebKit, with the reviewer's probe, the unit's rows and four more cases ([readings](checks/place-count.txt), [probe](probes/place-count.browser.test.ts.txt)).

- **True, and the rule is the plan's.** Property 10 took a chip's `remove` for its removal. But the page of `mx-input-chip` lets the page keep the chip, and the set remembers the `remove` for as long as the chip exists. So one cancelled dialog shifts the place of every later removal when the page draws its chips again. A cancelled dialog is a usual design, and #1207 names both it and the page that draws its chips again.
- **Worse than `main`** with chips from `createElement()`, where the old index is right in this case.
- **The set can't learn that the page kept a chip.** Keeping it fires nothing. Forgetting the `remove` when the chip has focus again doesn't work either: a chip that a dialog confirmed and that waits for the server gets focus back too.
- **What the set can learn is the count.** When the page draws its chips again, the chips that left, less the new ones, is the number that it removed. That alone repairs each case of the finding, and the rows of two removals still pass, because a run that draws nothing again has no new chips, and the rule is then the sixth amendment's. In the trial P1 to P4 end on the chip in the place in the three engines, and each of the 81 rows of `chip-set.browser.test.ts` passes.
- **What it gives up.** New chips are new elements, so the set can't tell some runs apart. A page that keeps A and removes B draws A, C and D again. One that removes A and B and adds X draws C, D and X, the same number of new chips. The rule takes the first, because a cancelled dialog followed by another removal is usual, and the second isn't. In the same way, when two chips that fired `remove` left and the page removed one, the set can't tell which. Focus is then on a chip of the set, and not always on the one in the place (G1 and G3 in the readings). Property 10 names these runs as not promised. Any rule that reads only the chips gets one of each pair wrong, and the sixth amendment's got the usual one wrong.
- **The second step of P2 isn't a finding.** There the page replaces C, which fired no `remove`, and property 10 moves nothing after such a removal, also on `main`.

## `recheck-2`

**Read:** the reviewer's readings with a real window, and the hook at `8ad485680`. **Run:** none, because no form of the set has a moment to read in.

- **True, and correct use reaches it.** A page asks to confirm in a dialog, keeps the dialog open until its server answers, and the person changes the window in that time. I know no page that focuses a chip by script while another window has focus.
- **No code of the set runs where it would have to.** Closing the dialog gives focus back to the chip in the same task as the removal, and Chromium and Firefox fire no event for it while another window has focus. The set last heard that the chip lost its focus to the dialog, and when the page removes the chip, the chip no longer has focus to ask about. A read at the removal finds that no element has focus, as it also does when the person pressed on an empty part of the page after the dialog took focus.
- **Only whether the window has focus tells the two apart,** which is `document.hasFocus()` and isn't the read that the owner allowed. Even with it the set would guess: it would also move focus when the person left focus on no element and then changed the window. That is the case that the sixth amendment refused a move for whenever no element has focus. Q5 asked the owner, and recommended no. He answered (b).
- **What stays.** No element has focus, as on `main` and on a page without the set, and WebKit moves focus. A page that closes the dialog when the person answers, and removes the chip after that, also later, such as when its server has answered, never meets it: the chip gets its focus back while the window still has it. _(Changed 2026-12-28, on the owner's answer to Q5.)_ The pages of `mx-chip-set` and `mx-input-chip` give that advice, by #1207 r5's property 1, in place of closing the dialog before the removal.
- **It is a narrower property, and not "`main` has it too".** #1215's witnesses, a removal while another window has focus and the chip kept it, hold. The case given up is one where the set never learns that the chip had focus, and it ends as a removal that the set doesn't know about. The pages' advice keeps a page out of it.
- **The owner's answer,** given to Mx Architect Explainer and relayed by the coordinator, is in RD-154 Q5 with his reasons. No later unit follows.

## What the implementer does

1. **The place,** by property 10 as amended a seventh time: as many chips count as removed as the page removed, the removed chip and others that had fired `remove`. The design is the implementer's, and the trial is one form that has the property.
2. **The rows** of #1207 r4's witness _Chips drawn again after a chip that fired `remove` was kept_, from `createElement()` and from HTML text, with a mutation that counts each chip that fired `remove` and left as removed. The rows that are there stay, and the mutations of the report are run again for the new rule.
3. **No code** for `recheck-2`. The report's _Not read_ on a page's script that focuses the chip becomes a case that property 10 doesn't promise, with the dialog.
4. **The two pages,** `chip-set.mdx` and `input-chip.mdx`, by #1207 r5's property 1: a page that asks in a dialog closes it when the person answers, and removes the chip after that, also later, such as when its server has answered. The rest of their sentences on focus stays. _(Added 2026-12-28, on the owner's answer to Q5.)_
5. **The records:** the status sentences of RD-154's sixth and seventh amendments, and the report.
6. **The pull request's description** says what changed. It still closes #1207, #1215 and #1191.

No window run is owed: the change is in the count alone, and the rows read it. A recheck then covers what changed.
