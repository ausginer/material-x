# Components find what a page's own element passes on: the recheck of the chip set's focus

**Files read at `f0de0918f`,** the head of `material-x/forwarded-parts-2` (#1175), in slot m. The repair is `3c1127b54`. Written on 2026-12-28, on the coordinator's task, by a reviewer who didn't write the [second recheck](recheck-2-claude.md).

**Contract:** [#1142](https://github.com/ausginer/material-x/issues/1142) r8, [`repo:RD-154`](../../decisions/RD-154.md) property 10 with its third amendment, `repo:RD-125` property 1, and the [plan](../../forwarded-parts-2/forwarded-parts-plan.md)'s section _The rulings on the second recheck_, at `37b0fef50`.

**Scope:** `recheck-4`, `recheck-5`, `recheck-6`, and what changed since `e4e523c33`. The rest of the unit stands as the second recheck accepted it.

**Verdict: accepted.** The three findings are repaired in Chromium, Firefox and WebKit. There are four new findings, and none holds the unit. The architect decides on `recheck-7` and `recheck-8`.

| Finding | Tier | State |
| --- | --- | --- |
| `recheck-4`: a chip set takes focus back when the next chip's `focus` listener moves it away | A | repaired, except for `recheck-7` |
| `recheck-5`: a chip set takes focus back when the page moves it just before the removal | A | repaired, except for `recheck-7` |
| `recheck-6`: the JSDoc of `getCurrent` says that each choice calls it | B | repaired |
| `recheck-7`: the set takes focus back from an element in an iframe | A | new, in part from this unit, for the architect |
| `recheck-8`: focus is lost when it left the chip and came back before the removal, as after a confirmation dialog | A | new, on `main`, and the changed pages no longer say so, for the architect |
| `recheck-9`: with two removals pending, focus goes past the chip that took the place | A | new, on `main`, proposed as an issue |
| `recheck-10`: no row fails without the reset of `hasMoved` | C | new |

## The repairs

All readings are in [the list](checks/recheck-3-readings.txt), beside the hook before the repair and the hook on `main`.

- **The page's handler moves focus and removes the chip,** at once, in a 0 ms timer that it set before, or 20 ms later. Focus stays on a button, on a button in an open or a closed shadow tree, in a native modal dialog with or without a button, in `mx-dialog`, in a popover, on the set itself and on an element around the set. The three engines agree.
- **A `focus` listener on the next chip moves focus on** to each of these. Focus stays there, and no other chip gets focus on the way. That is also so when a disabled chip is before the one with the listener.
- **Several removals with the keyboard.** I pressed Delete on each chip in turn, with a disabled chip, one with `hidden` and one with `display: none` between them, and Backspace from the other end. Each removal moves focus to the nearest chip that can take it, with one `focusin`.
- **The named limit** is as `RD-154` says and as on `main`. The pages say to focus the element first.
- **`RD-125`:** the hook reads no document. It compares the event's `relatedTarget` and asks its own chips.
- **`recheck-6`:** by the source, `getCurrent` is called at each choice except when the focused item can take focus. The sentence says that.
- **The merge of `main`** has no combined change, and the unit's own changes since `e4e523c33` are the hook, the JSDoc, two pages, three rows and the records.

## New findings

### The set takes focus back from an element in an iframe: `recheck-7`, tier A

- **Current behavior.** The page focuses a button in an iframe of its own and then removes the chip, at once or in a 0 ms timer. The set moves focus to the next chip. When a `focus` listener on the next chip focuses that button, the set moves focus to the chip after it. In Firefox the same happens when the page focuses the `<iframe>` element itself.
- **On `main`** the first case is the same. In the second, focus stays in the iframe on `main`, so that part came with this unit's repair of `recheck-2`.
- **Cause.** The `focusout` has no `relatedTarget` when another document takes focus. A page that calls `blur()` on the chip and then focuses its button gives the same result for the same reason.
- **Contract.** Property 10 says both that the set leaves focus on another element and that it knows this from the `relatedTarget`. Here the two don't agree, and the limit doesn't name the case. The pages say that focus stays on an element that the page focuses before the removal.
- **Weight.** Rare: the page must move focus into an iframe in the same task as the removal. With 20 ms between them, focus stays.
- **Required property.** The architect decides: focus stays there, or property 10 and the pages have the limit.

### Focus is lost when it left the chip and came back before the removal: `recheck-8`, tier A, on `main`

- **Current behavior.** The page's `remove` handler opens a modal dialog that asks for a confirmation. Enter on its button closes the dialog, the browser returns focus to the chip, and the page removes the chip. Focus is then on the body, and not on the next chip. It is the same with `mx-dialog`, and with a removal 300 ms after the key when Tab and Shift+Tab leave and enter the chip in between. The three engines agree, on `main` too.
- **Why it is a problem.** A confirmation before a removal is a usual design. A person with a keyboard loses their place in the set.
- **Cause, by the source.** The record of the chip ends when focus leaves it, and only a new `remove` starts another.
- **Contract.** Property 10 promises the move for a chip that has focus when the page removes it, "in its `remove` handler or later". This chip has focus then. On `main`, the property and the two pages also said that the set moves nothing when focus moved elsewhere before the removal, which covers the case. The amended property and the pages no longer say it, so a page's author now reads a promise that doesn't hold.
- **One order is worse than on `main`:** a handler that focuses a button, focuses the chip again and removes it in the same task now loses focus. I know no page that does this.
- **Required property.** The architect decides: focus moves to the next chip in this case too, or the property and the pages say that it doesn't.

### With two removals pending, focus goes past the chip that took the place: `recheck-9`, tier A, on `main`

- **Current behavior.** The page removes each chip 200 ms after its `remove`. Delete on the first chip, ArrowRight to the second and Delete there leave focus on the fourth chip, and not on the third, which took the place. The three engines agree, and `main` does the same.
- **Cause, by the source.** The set keeps the chip's index from its `remove`, and the first removal moves the others by one.
- **Weight.** Small: focus stays in the set. I propose an issue.

### No row fails without the reset of `hasMoved`: `recheck-10`, tier C

- **Evidence.** Without the line that resets it before the search, all 43 rows pass in the three engines. The behavior does change: after ArrowRight to a chip and Delete on it, with a disabled chip next, focus is lost, and it is on the chip after that with the line.
- **Required property.** A row fails when focus that moved between chips earlier ends a later search.

## What ran

- **`verify`:** the [run](https://github.com/ausginer/material-x/actions/runs/52239248198) passed on this head in Chromium, with the visual rows and the site's. It skipped Firefox and WebKit.
- **Unmutated, locally, one engine after another:** ten files of material-x, 1052 rows. Chromium passes, and Firefox passes with 98 rows skipped. In WebKit one row reached its limit of 60 s, "the tabs and their panels" of `parent-child-sequences`. That file then passed three times alone, and the row took 22.5 s in the run that timed each row. I read the failure as load, and it can come back in the merge queue.
- **The new rows and `chip-set.browser.test.ts:517`** passed in five more runs of their file in each engine.
- **Mutations repeated in the three engines:** the plan's two and four of mine ([list](checks/recheck-3-mutations.txt)). The plan's two fail 2 rows and 1 row in each engine, as the report says. Of mine, one fails 6 rows and three survive. `recheck-10` is one of the three. For the other two, the check that the chip contains the `relatedTarget` and the check that the record is of the chip that lost focus, I looked for no case that needs them. None was read from the implementer's record alone.
- **Images:** the unit has no baselines proposal and needs none, because the visual rows pass.
- **Limits:**
  - Focus that leaves the window was read as focus that moves to the document around the test's iframe. No real change of window was made.
  - Firefox's unmutated run started with `anon` at 11.3 GB, over the limit of the task. The later runs started below 10.5 GB.
  - Core's roving file didn't run here, because only a comment of its source changed. `verify` runs every row in Chromium.
  - Not read: Safari itself, a screen reader, and the `spec` rows in Firefox and WebKit.
