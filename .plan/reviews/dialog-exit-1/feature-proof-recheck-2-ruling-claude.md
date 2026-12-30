# Ruling on the second recheck of #1259

**Read at:** `680e4221a` (`material-x/dialog-exit-1`), the [second recheck](feature-proof-recheck-2-claude.md) with its [readings](checks/recheck-2-readings.txt), #944 r5, [`repo:RD-151`](../../decisions/RD-151.md) property 11, the test file `dialog-motion.browser.test.ts` and the shared hook `useDialogLayer.ts`. **By:** the architect, on the coordinator's task, 2026-12-30. I ran nothing: the readings are the reviewer's.

**`proof-5` is real, and its tier C stands. The row stays as it is, and #1259 owes nothing for it.** No issue is opened, because the property below holds now.

## proof-5, tier C: the row's color check passes when the dialog is gone before the capture

**The property is narrower than the finding's.** The finding asks that the row itself fails when the fading dialog isn't drawn above the page at the capture. What #944 and property 11 need is that a row of the file fails then, in each layout and each engine. One does in both cases:

| At the capture | What fails |
| --- | --- |
| The dialog has its box and something of the page covers it | This row. The expected color has the dialog's fill in it, `228 87 83` or `253 93 89`, and the drawn one is the cover's, `255 0 0` |
| The dialog has no box any more | The row of the close that isn't delayed, and the row of the page's endless animation. Each reads the box after the close, and each fails in both layouts and the three engines with the reviewer's change |

**What is given up:** a dialog that vanishes between the row's reading of the box and the capture, after one way of closing and not after the others. The two rows close the dialog by `close()` alone. No code can do that today: every way of closing removes `open` from the native dialog, and one observer in the hook then holds the closing, without knowing the way.

**Why it isn't repaired here.** The repair is small: the expected color is read before the capture. But it changes a test file, so the head would need a full `verify` and another recheck, for a change that the file already catches. Whoever next changes this row for another reason can make that change with it.

## The closure of #944

Nothing holds it. `proof-1` to `proof-4` are closed by the repairs, the first ruling and the two rechecks. #944's property 1, on the date and time pickers, applies when they are on `main`, and none is. Their own units have it:

- **The date pickers (#1178):** `repo:RD-218` property 9, with the row DP-48 of their plan, on `material-x/date-pickers-1`.
- **The modal time picker:** `repo:RD-159` property 6 allows it the layer, and `repo:RD-219` property 10, on `material-x/time-pickers-1`, says that it opens and closes as `mx-dialog` does. That property names `RD-151`'s properties 2 to 4 and not property 11, so the plan of its unit has to name property 11, with a row for the fade.

— ARCHITECT
