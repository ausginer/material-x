# Third recheck of the side sheets: focus that a change moves, and the page's text (#937, #1164)

By the reviewer, on the coordinator's task, 2026-12-28. It follows the [second recheck](recheck-2-claude.md).

- **Read at** `3e362b8fdd352542339282560519c4643750097d`, with `main` merged up to `994d493ea`.
- **Contract:** [`repo:RD-221`](../../decisions/RD-221.md) property 7 as its fourth amendment of 2026-12-28 states it, and the plan's [answers](../../side-sheets-1/side-sheets-plan.md#answers-to-the-second-recheck), which also say how far this recheck goes.
- **Outcome: accepted at `3e362b8fd`. No new finding.** `reviewer-14` and `reviewer-15` are repaired, and nothing of the earlier rounds is open.
- **The five images of #1165 still agree,** byte for byte.
- **Before the merge:** #1165, and `verify` passing on the final head.

## Verdict by finding

| Finding | Verdict | What I read, in the three engines |
| --- | --- | --- |
| `reviewer-14` | **Repaired** | The page has no code for a date field any more. With the change to the modal sheet left out as the page says, a press on the page leaves the sheet open, and the pressed button gets its click. The next opening has the variant of the window's width |
| `reviewer-15` | **Repaired** | After a change that has to move focus, the dialog has it. A Space and an Enter press nothing, and the sheet stays open |

## What holds

- **S8's row and S22's four** pass in the three engines, and all five fail with the plan's witness (n1).
- **A Space and an Enter:** 60 cases per engine, with 15 places of focus and two changes in a row that start in each direction. No key closed the sheet or pressed its close button, its back button or the page's opener. Among them are an item of an `mx-menu` and of an `auto` popover, a closed shadow tree, a frame that a closed tree forwards, focus on the page and focus on nothing.
- **The text on the page** is the plan's, word for word, and `dateSnippet` is gone with its `Source`. The JSDoc of the class and of the hook is true.
- **`mx-bottom-sheet`:** its source is `main`'s, and its rows pass.

## The merge of `main`, and `repo:RD-126` property 2

**The author's statement holds: the sheet has no other duty there.**

- **The sheet is no parent in that property's sense.** It has no context, gives its slotted elements nothing and keeps no tab stop among them.
- **What it reads of its slots counts what a page's own element passes on:** where an opening's focus goes, and which slots are filled. S9's new row fails in each engine when `focusDialog()` reads the assigned elements alone (n6), and the suite on forwarded slots has the sheet's five slots.
- **Beyond the row,** I read 24 cases per engine: an open and a closed shadow root, with elements that are passed on, passed on later, passed on through two wrappers, or shown as the slot's fallback content, with `autofocus`, and with a first slot that is `hidden`. The opening focuses the right element in each, a hidden slot's is left out, a change keeps focus, and a close returns it.
- **The merge's two conflicts** are in `RD-172`, where both sides' notes stay, and in the site's roadmap row, which passes in `verify`.

## The runs

**CI:** `verify` [52260631602](https://github.com/ausginer/material-x/actions/runs/52260631602), on the reviewed head. Its `chromium` job fails on V1 to V5 alone, _No existing reference screenshot found_: 17361 rows pass and 39 are skipped. `firefox` and `webkit` don't run on a pull request.

**Local, one engine at a time, unmutated:** `tests/side-sheet`, `tests/bottom-sheet` and the behavior and spec files of `tests/dialog`, `useDialogLayer`'s, and the suite on forwarded slots.

| Engine   | Pass | Fail | Skipped |
| -------- | ---: | ---: | ------: |
| Chromium |  765 |    0 |       0 |
| Firefox  |  744 |    0 |      21 |
| WebKit   |  716 |    1 |      48 |

**The failure isn't this unit's.** It is `mx-dialog`'s row _"should focus a text with tabindex="0" at the opening, and scroll from the keyboard"_ (`dialog.browser.test.ts:558`, from #1196): after `End`, the text wasn't at its end in time. The file then passed in four runs of its own. This pull request changes neither `mx-dialog` nor that row. Other sessions used the machine at the same time.

## Mutations

**Repeated in the three engines,** each alone and restored. The numbers are the rows that fail, and the rows are [named here](checks/recheck-3-mutations.txt).

| # | Change | Chromium | Firefox | WebKit |
| --- | --- | --: | --: | --: |
| n1 | focusDialog() called after a change, in place of the focus on the dialog | 5 | 5 | 5 |
| n2 | focus left where the native close put it when the element takes none | 4 | 4 | 4 |
| n3 | the page’s focus not moved at a change to modal | 1 | 1 | 1 |
| n4 | the dialog focused at each change | 39 | 39 | 37 |
| n5 | initial ignored by the element | 1 | 1 | 1 |
| n6 | focusDialog() reads the assigned elements alone | 2 | 2 | 2 |
| n7 | the dialog not inert while it changes | 2 | 2 | 2 |

n4 fails in two rows fewer in WebKit, which skips the scroller's. **Read from the implementer's record:** none.

## The images

CI drew V1 to V5 on the reviewed head. The five files in its artifact `screenshots` have the `sha256sum` of #1165's at `07ebf2152`. The approval of the first proof stands for #1165 at that commit, and I launched no new `baselines` pass, because no image changed. I didn't draw them locally.

## Not covered

What the second recheck names, and no new kinds of elements, as the plan says. In my probe's cases with focus on the page or on nothing, the sheet has no close button. S8's row has one.

**Evidence:** [the probe](probes/recheck-3-focus-and-wrappers.browser.test.ts.txt) and [its output](checks/recheck-3-probes.txt).
