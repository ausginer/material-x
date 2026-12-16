# A tooltip around a button to which another popover returns focus

#799 r0, on `material-x/tooltip-popover-focus-1`, from `main` at `df988287b`. The property is `repo:RD-155` property 4's focus, which doesn't change.

**The repair.** The `focusin` listener in `packages/material-x/src/tooltip/useTooltipBehavior.ts` still shows the tooltip at once. When the platform refuses, because another popover is opening or closing, it tries again in a task, and only if focus is still there. If the second try is refused too, its error reaches the page, so the listener hides no other fault. `show()` is unchanged, so a page that calls it during another popover's opening or closing still gets the platform's error; #799 lists that case as not read.

**The rows.** Five rows with real input are in `packages/material-x/tests/tooltip`, under _on focus that another popover moves (#799)_: a menu that closes on Escape and a popover that opens with its `autofocus` on the anchor, each for `mx-tooltip` and for a transient `mx-rich-tooltip`, and, for `mx-tooltip`, focus that leaves in the same task. Each also counts the window's `error` events.

**The witnesses,** in Chromium ([readings](checks/mutations.txt)):

- Without the repair, all five rows fail.
- With the refusal ignored, or the second try in a microtask, the four rows that expect an open tooltip fail.
- Without the check that focus is still there, the row of focus that leaves fails.
- With every show at focus moved to a task, existing rows fail, such as T9's _at once_ rows.

**Size,** in Brotli bytes, from `.scripts/size-reading.ts`:

| Row                    | Before | After |
| ---------------------- | ------ | ----- |
| `tooltip/rich-tooltip` | 3137   | 3150  |
| `tooltip/tooltip`      | 2409   | 2431  |
| `complete`             | 54877  | 54966 |

The other 65 rows don't change.

**Not read here:** Firefox and WebKit, which the gate runs, and Safari.
