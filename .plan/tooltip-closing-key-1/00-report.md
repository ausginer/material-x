# The key that closes a rich tooltip, and the menu's text on fullscreen

**Unfinished.** The unit repairs #1203 at revision 2 and #1239 at revision 1, on `material-x/tooltip-closing-key-1` from `main` at `57a768c18`. The owner paused the work on 2026-12-28 before any source changed.

## Done

- Both findings are read at their pinned revisions.
- The architect's [probe](probes/closing-key.browser.test.ts.txt) for #1203 and its [readings](checks/closing-key.txt) are here, copied unchanged. They are the architect's, and the implementer hasn't run the probe again.

## Next

1. Read `packages/material-x/src/tooltip/hooks/useTooltipBehavior.ts` and `rich-tooltip.ts`, and design the repair of #1203. No approach is chosen yet.
2. Write the four witness rows that #1203 asks for: `Enter` with a submit button as the anchor for each of the two ways, `Space` with an `<input>` as the anchor, and a second `Enter` that clicks the button.
3. Change the text of `menu.mdx` and the JSDoc of `menu.ts`, as #1239 says.
4. Run the tooltips' suites and the shared suites that list them in the three engines, one at a time, as the task asks. Then open the pull request with `Closes #1203` and `Closes #1239`.

No code comes from `material-x/kept-focus-1`, which belongs to #1170 and is on hold.

## Not verified

- No suite, build, lint or typecheck has run in this unit.
- No witness row exists, so none is shown to fail without the source.
