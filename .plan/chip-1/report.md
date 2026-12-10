# Chips — the implementer's report

Written by the implementer on 2026-12-10, on `material-x/chip-1`, for #681 and `repo:RD-154`. Incomplete: the usage limit stopped the session before the witnesses' output was recorded in full and before `verify` ran on the head.

- **Probe,** `checks/removal-focus.txt`: when a page removes the focused chip, `document.activeElement` is the body at `slotchange` in all three engines, and only Chromium fires `focusout` during the removal. No stopping condition is met.
- **Rows,** in Chromium: 250 spec rows, 76 visual-contract node rows and 712 browser rows (chips, axe, hidden, reduced motion, traits baseline, private properties, preflight restore) pass. V1 to V11 need baselines.
- **Witnesses,** all 14 of the plan's, each reverted after its run: each fails the rows that the plan names. The C1 pressed-corner witness was run again after the token restructure, and 9 rows fail.
- **Size,** `checks/size.txt`, Brotli: assist 4609 B, suggestion 4620 B, filter 5137 B, input 5528 B, set 4070 B. `complete` is 48882 B, and 46865 B without the chips, so the chips add 2017 B. No limit is crossed.
- **Interpretations to review:**
  - The assist and suggestion chips take `md.comp.chips.filter.padding.*`.
  - After a removal, the set's focus step goes to the next chip that can take focus, else the previous one.
  - The remove button has no ripple of its own.
  - A focus-out to outside the set clears the set's removal record after a task.
  - The elevated packages hold only the `elevated.` tokens and draw over the flat package.
  - A hover rule doesn't apply while the chip is pressed.
