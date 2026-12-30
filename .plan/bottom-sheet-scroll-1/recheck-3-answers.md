# The answers to #1244's third recheck

The architect's answers of 2026-12-30 to the [third recheck](../reviews/bottom-sheet-scroll-1/recheck-3-claude.md) of `f113d3580`, on the branch at `13a8b6306`. The decision is [`repo:RD-273`](../decisions/RD-273.md) as amended a fourth time on that day, and the contract is #1230, revision 6, whose body has the witnesses.

| Finding | Answer |
| --- | --- |
| `recheck3-1`, tier A | Accepted. The sheet no longer scrolls its content. In Chromium the opening makes the same call as on `main`, so nothing is lost there. In Safari's engine the loss stays, and `RD-273` names it as a cost |
| `recheck3-2`, tier A | Accepted. In Firefox the opening makes the same call as on `main`, so nothing is lost |
| `recheck3-3`, tier C | Accepted. The rows that it names go, or their witness in #1230 names its engines |
| `recheck3-4`, tier C | Closed by the new property: the sheet has no rule for such a control, so no row is owed |

## Why the rule goes, and isn't changed once more

**A fourth rule for the place would have had a next case.** For a control that takes text, Chromium follows the caret, and the sheet can't read the caret's place. So each rule that reads the control's box differs from the browser for some text control. One such case that no recheck has reported follows from the rule at `f113d3580` by calculation: a `<textarea>` of 290px far below a view of 300px goes to 5px from the upper edge, which cuts off a part's heading right above it, and Chromium's own scroll puts its first line in the middle. I didn't run it.

**The findings were in the wrong browsers.** The fault of #1230 is in WebKit alone. All that the proof and the rechecks found in Chromium and Firefox came from the sheet replacing a scroll that wasn't at fault there. `RD-273` had rejected `preventScroll` in WebKit alone, because it needs a check for the browser. After three amendments that price is the smaller one.

**Why the next recheck doesn't find the next case:**

- **In Chromium and Firefox** the opening calls `focus()` as `main` does, and nothing else. There is no difference to find, for any content.
- **In WebKit** the sheet has no rule of its own. What differs from `main` is what the engine does after `preventScroll`. `RD-273` names that by the kind of control and not by a list of cases: a control that takes text and isn't wholly in view.

## What was read

In Playwright's WebKit, the cases of the review's three probes and twelve new ones, with `preventScroll` alone ([probe](probes/webkit-alone.browser.test.ts.txt), [readings](checks/webkit-alone.txt)).

|  | `preventScroll` alone | The head |
| --- | --: | --: |
| Cases in which the page moves, of 183 | 0 | 0 |
| Cases that show less above the control than the base | 18 | 20 |

- **In each of the 18** the control takes text and isn't wholly in view at the start: a `<textarea>`, a `contenteditable`, an `mx-multiline-text-field` by 2px or 3px, and an `mx-text-field` by 2px. A button, an element of the page and a scroller lose nothing.
- **A control in a closed shadow tree** 900px down is in view without a listener: a `<button>`, an `mx-button` and an `<input>` with a value. So property 6 and the documentation's snippet go.
- **A field from below the view** can have 2px of its `<input>` cut off, as at the base.
- **With a main thread that is busy for 80ms** in one of the first four frames, the page stays and the field is in view in 80 of 80 openings. The base moves the page in 49 of 80 ([probe](probes/webkit-alone-busy.browser.test.ts.txt)).
- **`navigator.vendor`** is `Apple Computer, Inc.` in WebKit, `Google Inc.` in Chromium and empty in Firefox.

**Not read:** Safari itself, and Chromium and Firefox with the new source. For those two, the third recheck's mutation M1 is the same call, and the rows that stay pass with it.

## What the implementer owes

1. **Merge `main` first.** It has #1259, which changes `useDialogLayer.ts` and `mx-dialog`, and not `focusDialog.ts`. `git merge-tree` reports no conflict at `cef71505a`.
2. **The source,** by `RD-273` properties 2 and 5. The form is yours. The function that scrolls goes, with the content's scroller that the sheets pass for it. A comment at the check says what WebKit does, why only the sheets that slide in need it, and when the check can go.
3. **The documentation:** the bullet and the snippet for a closed shadow tree go from `bottom-sheet.mdx` and `side-sheet.mdx`. The bullet on a field that the page focuses itself stays (property 4).
4. **The rows of #1230:**
   - Stay: the three rows of a field with a selection, and `mx-dialog`'s long text.
   - Change: the two rows of an `mx-button` far below read that its control is wholly in view, and not in the middle.
   - New: a long text in `mx-bottom-sheet`, in Chromium and Firefox.
   - Go: a control in view (three cases), the tall element, the sheet that opens again, the control that the edge cuts off, and the element's own scroller. They would test the browsers. A fixture that nothing uses any more goes too.
5. **The mutations** that #1230 names, each in the engines that it names.
6. **The [report](bottom-sheet-scroll-report.md),** with a section on this repair, and the pull request's title and description: the repair, the costs, the rows and revision 6.
7. **The status sentence of `RD-273`'s fourth amendment,** and the checks of a unit's end, the size rows included.

No image is expected to change.

**The recheck** reads the diff of `focusDialog.ts` and the two sheets against `main`, the rows with their mutations, and the three behavior files in the three engines. In WebKit it also runs [webkit-alone](probes/webkit-alone.browser.test.ts.txt), whose "head" then reads as "alone" does.

**It returns to the architect** when an opening scrolls the page, when Chromium or Firefox gets another call than on `main`, or when WebKit shows less above a control that doesn't take text than the base does.
