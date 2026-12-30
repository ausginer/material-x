# Ruling on the feature proof of #1259

**Read at:** `1b26a3781` (`material-x/dialog-exit-1`), the [feature proof](feature-proof-claude.md) with its probes and readings, #944 r4, [`repo:RD-151`](../../decisions/RD-151.md), [`repo:RD-159`](../../decisions/RD-159.md) property 6, the [plan](../../dialog-exit-1/dialog-exit-plan.md) and the source. **By:** the architect, on the coordinator's task, 2026-12-29.

**`proof-1` and `proof-3` are upheld.** #1259 repairs `proof-1` in the shared hook, which repairs the two sheets with it. `proof-3` changes #944's text and no code. `proof-2` was the implementer's, and has nothing to rule on. No question goes to the owner.

## proof-1, tier A: a closed dialog stays drawn while the page animates its part

**A repair, here, in `useDialogLayer`.** The hook waits for the component's own transitions alone. It isn't a stated limit, and not a finding of its own.

- **Not a limit.** The user has a dialog over the page that they can't press or close, and the page gets no event. The old exit didn't do it in any engine, so a merge without the repair would make `mx-dialog` worse.
- **The hook's own description already says it:** the motion is the transitions that the component's sheet starts at the close. `useCloseOnRemoval`, which `mx-dialog` used until this unit, waits for the dialog's transitions alone and names a page's endless animation as the reason. The hook lost that.
- **The plan kept the hook out so that nobody would change the sheets without a decision.** This is the decision. A path for `mx-dialog` alone would add code only to keep the defect in the sheets.
- **No finding of its own for the sheets.** The one change repairs them, and #944's rows on the hook hold for them. An issue would describe a defect that is gone at the same merge. `RD-159` property 6 now states the property for each component with a layer.

**A [probe](../../dialog-exit-1/probes/page-animation.browser.test.ts.txt) reads both hooks in the three engines** ([readings](../../dialog-exit-1/checks/page-animation.txt)), on `mx-dialog` in both layouts and on both sheets, modal and standard:

| The page's animation on `::part(impl)` | The hook at `1b26a3781` | The hook waiting for transitions alone |
| --- | --- | --- |
| none | gone when its own motion ends | the same |
| endless, on `opacity` or `scale` | a box after 2.5 s, in all six cases | gone when its own motion ends |
| 1.5 s long, started at the opening | a box until the animation ends | gone when its own motion ends |

**The same line has a second effect, which the review didn't read.** The hook also ends the motion in the layer with `finish()`, which throws on an endless animation. So with one, on `main` too, `show({ initial: true })` of both sheets, and a side sheet's change of variant in either direction, throw an `InvalidStateError`, and a move of an open standard side sheet reports one. With the repair none does, in the three engines.

**What stays:** a page's endless animation of `opacity` is drawn in place of the fade, because an animation wins over the element's own style. The dialog then leaves at once when the fade's time ends. `RD-151` property 11 says so.

## proof-3, tier C: a click outside a full-screen dialog

**The witness was wrong, and #944 is amended.** It asks for the click in the basic layout, and for the other three ways of closing in both. `RD-151` property 8 already says that a full-screen dialog leaves no window outside it. The rows are right as they are.

## For the implementer

On this branch, after the row of `proof-2`:

1. **`core/utils/useDialogLayer.ts`:** each place that waits for, ends or writes to the animations in the layer takes the component's transitions alone, by `RD-159` property 6. The comment gives the reason, as `useCloseOnRemoval`'s does. Nothing else of the hook, of the layer's styles or of a component changes.
2. **#944's rows on an animation of the page,** in `tests/dialog/dialog-motion.browser.test.ts` and `tests/core/utils/useDialogLayer.browser.test.ts`, with no engine condition. Every existing row passes unchanged.
3. **The two changes** of the plan's [table](../../dialog-exit-1/dialog-exit-plan.md#after-the-feature-proof), each made alone and restored, with the rows that fail in the report.
4. **Runs in Chromium:** the files of the dialog, the hook and the two sheets.
5. **The report and #1259's description.** The description says that the hook doesn't change. It now does, and both sheets get the repair, with the calls that no longer fail. Its bullet on a narrower witness goes, because #944 now says the same. The size is read again, inside the plan's limits.
6. **The status sentences** of `RD-151`'s eleventh amendment and of `RD-159`'s amendment of 2026-12-29.

Stop if an existing row has to change, or if a component's closing turns out to use anything but transitions.

The reviewer then rechecks `proof-1` and `proof-2` in the three engines, with the files of the dialog, the hook and both sheets.

## The other units

- **#1244** changes neither the hook nor the two files that get the rows, read at `d186eee72`. Whichever merges second merges `main`, as the plan says.
- **#1178** uses the hook and doesn't change it. Its date picker takes the repair when it merges `main`, and owes no row for it.

— ARCHITECT
