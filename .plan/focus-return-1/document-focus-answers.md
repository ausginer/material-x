# The set asks whether any element has focus

Written 2026-12-28 by the architect, on `material-x/focus-return-2`, from `4187411f6`, for [#1215](https://github.com/ausginer/material-x/issues/1215) and [#1207](https://github.com/ausginer/material-x/issues/1207). The owner answered [`repo:RD-154`](../decisions/RD-154.md) Q4 with (a). Property 10, with its sixth amendment, and [`repo:RD-125`](../decisions/RD-125.md) property 2 have the contract. This file has the reasons and the implementer's list, which replaces the one in the [first answers](feature-proof-answers.md#what-the-implementer-does). Nothing changes for #1191.

## #1215 goes into #1210

The read makes much of #1210's repair unnecessary. In a unit of its own, #1215 would remove code, rows and two sentences of the pages that #1210 had just added, and each would need its own review.

## What the read makes unnecessary

The [readings](checks/chip-document.txt) are of a trial, in Chromium, Firefox and WebKit.

| What | Why it was there | Now |
| --- | --- | --- |
| Three limits of property 10, and the sentence on the `<iframe>` in the two pages | No event told the set of that focus | Gone. The set asks |
| The `relatedTarget` of a `focusout` | It told the set that the page's element took focus | Gone. One rule for each `focusout`: the set asks the chip later |
| The check of a chip that the page moved in the set | Firefox and WebKit fire no `focusout` for the move | Gone. The page's element keeps focus without it |
| The `focus` listener that ends the search, and asking the chip for it | A chip may take focus, or pass it on, without a `focusin` | Gone. An element has focus, so the search ends |
| The place at each of several slot reads in one task | The set moved focus at the first read, before the page had drawn all its chips or focused its element | Gone. The set waits until the page's script has run, and decides once |

What stays is needed: without any one of these, a row fails in each engine.

- which chips fired `remove`;
- the `focusin` that says which chip has focus;
- the question to the chip whether it still has focus, after a `focusout` and at its `remove`. It has to be the chip's own shadow root: `:focus` doesn't match in WebKit while another window has focus, as #1210's implementer read with a real window;
- the place, counted from the chips as they were before the script's first change.

## What was checked against it

- **A set in an `<iframe>`,** while the page around it has focus, could look the same as another window with focus. It doesn't: when the page around focuses its field, the `<iframe>`'s document has no focused element, and the set moves nothing. The person's next Backspace goes to the field. WebKit didn't let the probe focus a chip in another site's `<iframe>`, so that case isn't read there.
- **What the person loses today:** no element has focus, so the arrow keys, Delete and Backspace do nothing. Tab goes on from the place, and not from the top of the page. #1207 said the latter, and is amended.

## What the implementer does

1. **Merge `origin/material-x/focus-return-2`** into the unit's branch.
2. **The set,** by property 10. The design is the implementer's. The read is only before a `focus()` call, and learns only whether an element has focus.
3. **Remove what the table above says is gone,** from the committed and the uncommitted code. Anything of it that stays needs a row that fails without it.
4. **The rows** of #1207 r3 and #1215 r1, with their mutations. One row that is there now changes: focus that a chip's listener takes off it to no element goes to the next chip that can take it.
5. **The two pages,** `chip-set.mdx` and `input-chip.mdx`, by #1207 property 1. The JSDoc of `mx-chip-set` needs no change.
6. **The window probe** in Chromium, Firefox and WebKit with the final code: [the page](probes/chip-document-window.ts.txt). Its steps with the window are #1215's witnesses, and no row can show them. Firefox has to be Mozilla's own.
7. **The records:** the status sentences of RD-154's fifth and sixth amendments and of RD-125's amendment of 2026-12-28, and the report.
8. **The pull request's description** adds `Closes #1215`, and says what changed.

A recheck then covers what changed since the feature proof.
