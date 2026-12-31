# Taking #1170 out of #1189: work list

By the architect on 2026-12-28, for the implementer, on `material-x/focus-and-state-1` from `1dc6813c6`.

**The owner decided on 2026-12-28 to split #1189.** #1167, #1169 and #1171 go on, because the [second feature proof](../reviews/focus-and-state-1/feature-proof-2-claude.md) found that they hold. #1170, the focus after a dialog that a menu item or a tooltip's action opened, is on hold until he has looked at it himself. The branch `material-x/kept-focus-1` keeps everything at `1dc6813c6`, and nobody works there. So this unit repairs none of proof-10 to proof-16, and has no other form of #1170.

**The result:** after the merge, `main` has the three repairs, and nothing in its source, tests or documentation does or says anything new about where the focus goes. Contracts: #1167 r1, #1169 r1 and #1171 r0, with the decisions at this list's commit.

## What leaves and what stays

Paths are in `packages/material-x/`. _Base_ is `47bb695bf`, the `main` that the branch has.

| File | Leaves, for #1170 | Stays |
| --- | --- | --- |
| `src/menu/hooks/useFocusAfterDialog.ts`, `src/tooltip/hooks/useFocusAfterDialog.ts` | Both files | — |
| `src/menu/styles/default/main.styles.css`, `src/tooltip/styles/main.styles.css` | The rule for `returns-focus`. Both are as at the base | — |
| `src/menu/menu.ts` | The hook, and the JSDoc's paragraph _"A modal dialog that opens from the menu…"_ | #1169's JSDoc: the sentence on WebKit, and the exceptions of the two events |
| `src/menu/menu.mdx` | Under _Activation_, _"An item can open a modal dialog."_ and the paragraph on `delegatesFocus` | #1169's _two exceptions_ and the paragraph on WebKit |
| `src/tooltip/rich-tooltip.ts` | The hook, `#forgetFocus`, its call in `close()`, and the JSDoc's sentences on a modal dialog | #1169's JSDoc of `close` |
| `src/tooltip/rich-tooltip.mdx` | The item _"An action can open a modal dialog."_ | #1169's _three exceptions_ |
| `src/tooltip/hooks/useTooltipBehavior.ts` | The change of the `focusin` listener and of its comment. Focus in a closed tooltip shows it again, as at the base | #1169's `useUnreportedClose` and what fires `close` |
| `src/core/utils/useUnreportedClose.ts` | The `focusout` listener, what it needs, and the comment on it | The rest, which is the file at `858d49b90` |
| `tests/menu/menu.browser.test.ts`, `tests/tooltip/rich-tooltip.browser.test.ts`, `tests/tooltip/tooltip-forwarded.browser.test.ts` | Each row and helper that the branch added. The three are as at the base | — |

**These stay whole:** the four style sheets of #1171, `src/select/hooks/useListbox.ts`, `tooltip.ts` and `tooltip.mdx`, and the changes in `tooltip.browser.test.ts`, `select.browser.test.ts`, `search-view.browser.test.ts` and `forced-colors.spec.browser.test.ts`.

**Why the `focusout` listener leaves.** A closed popover loses its box, and the `ResizeObserver` reports it. Only #1170's hooks kept the box of a closed tooltip, so only they needed a second look when the focus leaves. The [first feature proof](../reviews/focus-and-state-1/feature-proof-claude.md) proved #1169 with the file of `858d49b90`.

**Why the row _"with focus on its action (#1169)"_ in `tooltip.browser.test.ts` stays.** #1170's work added it, but its property is #1169's: a dialog that an action opened closes the tooltip too, and `close` fires once.

**Read on 2026-12-28 at `1dc6813c6`** with a trial of the removal in the code and the tests, which is undone. `tests/tooltip`, `select.browser.test.ts` and `menu.browser.test.ts` have no failure:

| Engine   | Passed | Expected failures | Skipped |
| -------- | -----: | ----------------: | ------: |
| Chromium |    729 |                 0 |       7 |
| Firefox  |    674 |                 0 |      62 |
| WebKit   |    670 |                 2 |      64 |

Without `useUnreportedClose` in the tooltips, `tooltip.browser.test.ts` has three failing rows in WebKit, all of #1169, and the row on the action is one of them. The select without the hook wasn't read again.

## The records

They are done in this list's commit, and the implementer changes none of them except where a step says so.

- **[`RD-263`](../decisions/RD-263.md)** says that it is on hold, and links its text at `1dc6813c6`. **[`RD-188`](../decisions/RD-188.md)** is as on `main`.
- **[`RD-155`](../decisions/RD-155.md)** has `main`'s text and #1169's part of the twenty-second amendment. It says where the others are.
- **The decisions leave and don't stay marked as on hold,** because the amendments rewrote properties in place. A property 8 that is on hold, in a decision that is in force, would tell a reader of `main` that the focus comes back.
- **The reviews, the readings and the probes stay,** also those of #1170: this directory, `.plan/reviews/focus-and-state-1/` and `.plan/menu-focus-exception-1/`. They say what was read at a commit, and #1170, #1203, #1224 and #1225 link them.

## Steps

1. **The removal,** in new commits. No commit is reverted by `git revert`, amended or dropped: the commits of #1170 also hold parts of #1169. Afterwards:
   - `git grep -nE 'returns-focus|FocusAfterDialog|forgetFocus|#1170|RD-263' -- packages` finds nothing.
   - `git diff 47bb695bf --stat -- packages` names none of the files that the table has as at the base, and neither hook.
   - `git diff 858d49b90 -- packages/material-x/src/core/utils/useUnreportedClose.ts` is empty.
2. **The merge of `main`,** at `2f1dc80bd` or later, after the removal. At `2f1dc80bd` two files conflict:
   - `src/menu/menu.ts`: `main`'s side whole. #1157 moved the menu's closing into two hooks beside the line that the removal takes out.
   - `forced-colors.spec.browser.test.ts`: both sides stay, #1171's rows and those of #1157.
3. **`RD-196`,** which comes with that merge, speaks of `RD-263` and of `RD-155`'s amendments as if this branch brought them. Put the note below into it as it stands, after the last paragraph of its fourth amendment and before **Properties.** In the first paragraph of that amendment, the link to the second recheck becomes `../reviews/focus-and-state-1/recheck-2-claude.md`, because the branch of its URL goes with the merge.

   > **Noted 2026-12-28 by the architect: #1170 is on hold,** on the owner's decision, and left #1189. What this decision says of `mx-menu` after `repo:RD-263`, and of `mx-rich-tooltip` after `repo:RD-155`'s amendments on the focus after a dialog, is true of the branch `material-x/kept-focus-1` alone. On `main`, neither moves the focus at a `click` or returns it after a dialog. The form that #1224 could take from there isn't accepted: #1189's [second feature proof](../reviews/focus-and-state-1/feature-proof-2-claude.md) has seven findings on it. So #1224 waits for no part of #1189, and its own unit decides its repair. This decision requires nothing else of the code than before.

4. **The rows, after the merge.**
   - **In Chromium:** `tests/tooltip`, `tests/menu`, `tests/select`, `tests/search`, `tests/fab-menu`, `tests/fab`, `tests/button`, `tests/chip`, `tests/forced-colors`, and the package-wide rows on axe, custom states, first paint, reduced motion, forwarded children and private properties.
   - **#1169 in the three engines:** `tooltip.browser.test.ts` and `select.browser.test.ts`. The defect is WebKit's alone, and the coordinator's task asks for all three.
   - **#1169's witness in WebKit:** without `useUnreportedClose` in the tooltips, three rows fail, and without it in the select, four. In WebKit, the two rows on a removal in the task of `showModal()` are expected failures.
   - #1167's and #1171's witnesses stand from the [readings](checks/witnesses.txt), because nothing of theirs changes. When the merge changes more in the four sheets than it does at `2f1dc80bd`, #1171's is read again.
5. **The [report](implementation-report.md)** gets the removal, the merge and these results. Its text on #1170 stays as history, as its first lines say.
6. **The title and the description of #1189,** below, once the head is pushed. The numbers of the checks are the implementer's. The description has no `Closes #1170`, and neither does a commit message.

## The title

`material-x: a select and tooltips that a dialog closes say so in Safari, and an <svg> icon shows in forced colors`

## The description

> Closes #1167. Closes #1169. Closes #1171.
>
> Two repairs of what a person sees or hears, and one of a test that sometimes failed.
>
> - **Safari's engine: a select and a tooltip that a dialog closes say so.** A dialog that opened over an open `mx-select` closed its list, and the select stayed marked as open. A tooltip closed without its `close` event. Both now learn of it, and the menu's page names the case for `mx-menu`, whose events are the browser's own (#1169).
> - **High-contrast mode in Chrome: a page's `<svg>` icon has the system color** in the buttons, the FABs and the chips. In a filled button or a FAB it had the color of the button behind it (#1171).
> - **The row of the search view's `close` waits for the event** and not for a number of frames, so Firefox no longer fails it at random (#1167).
>
> **How it works**
>
> - WebKit fires no event when a dialog closes a popover, but the popover loses its box. A new hook, `useUnreportedClose`, reads that with a `ResizeObserver` that runs only while the popover is open.
> - In WebKit, a tooltip that a dialog closes and that the page removes or moves before the next frame still fires no `close`. The tooltip can't tell this from a removal while it is open, which fires none in any browser. The tooltips' pages name it as a third exception.
> - Under forced colors, a checked button is left out of the rule for an `<svg>`. With the rule, Chrome drew the icon black for the 0.3 s in which the button becomes checked.
>
> **#1170 isn't in this pull request any more.** It is about the focus after a dialog that a menu item or a tooltip's action opened. It was here until 2026-12-28 and is on hold. After such a dialog the focus is on nothing, as before. Its code is on the branch `material-x/kept-focus-1`, and its reviews and readings are in `.plan/` here. `repo:RD-155` and `repo:RD-263` say what of them is on hold.
>
> **Checks**
>
> - _The suites and engines of step 4, with their numbers._
> - Each repair's rows fail without it: #1169's in WebKit, and #1171's in Chromium. The row of #1167 passes with a `close` that comes 100 ms late, and fails with none and with two.
> - The report and the split are in `.plan/focus-and-state-1/`. Two feature proofs found that the three hold. A recheck of the split follows.
>
> **Not checked:** Safari itself, a screen reader and a Windows contrast theme.

The attribution line at the end of the present description stays.

## The recheck

**It covers the split and nothing else:**

- **The removal is whole and takes nothing of #1169.** The three checks of step 1, the JSDoc and the two pages, read against the table.
- **#1169 holds without #1170's hooks:** its rows in the three engines, unmutated, and the two mutations of step 4.
- **The merge:** `menu.ts` and `forced-colors.spec.browser.test.ts` have both sides' behavior. `tests/menu`, `tests/tooltip`, `tests/select` and `tests/fab-menu` run in the three engines, and forced colors in Chromium and Firefox.
- **The records are true on the merged tree:** `RD-155`, `RD-188`, `RD-196` and `RD-263`, the report, and the title and description of #1189.

**It doesn't cover** proof-10 to proof-16, which are on #1170's form, or #1167 and #1171 again: the two feature proofs stand for them.
