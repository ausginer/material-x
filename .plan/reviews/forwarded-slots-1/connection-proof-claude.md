# A component reads its forwarded slots again when it connects: second feature proof

**Files read at `449011151`,** the head of `material-x/forwarded-slots-1` (#1138), in slot h, whose `main` is at `9c69b0142`. Written by the reviewer on 2026-12-26, on the coordinator's task. The [first proof](feature-proof-claude.md) read `343c4bd29`.

**Contract:** [#1108](https://github.com/ausginer/material-x/issues/1108) r2, after the [ruling](../../forwarded-slots-1/forwarded-slots-ruling.md).

**Verdict: the code meets the contract, and the unit isn't accepted yet, because `verify` fails.** Properties 1 to 5 hold in Chromium, Firefox and WebKit. One row of the top app bar fails in the three engines. The row is wrong and the code is right (`reviewer-1`).

| Finding | Tier | Whose |
| --- | --- | --- |
| `reviewer-1`: a row of the top app bar holds only until the bar marks its slot, and now fails | C | the implementer |
| `reviewer-2`: no row fails when the select stops reading its references at the connection | C | the implementer |
| `reviewer-3`: the first sentence of `hasSlottedContent`'s documentation leaves out a page's own `<slot>` | C | the implementer |

The ids are this report's own. The first proof's `reviewer-1` to `reviewer-5` are other findings, and the last section has their state.

## Findings

### The top app bar's row reads before the mark: `reviewer-1`, tier C

- **Current behavior.** _"should hold only its three slots and the scroll start in its shadow root"_, in `tests/top-app-bar/top-app-bar.browser.test.ts`, expects `slot.headline` and gets `slot.headline has-slotted`. It is the only failure of `verify`'s [run](https://github.com/ausginer/material-x/actions/runs/51963861988) on this head, in each of its three browser jobs. I reproduced it in each engine.
- **The new read makes it fail.** Without the read of the marks at the connection, the file passes in the three engines.
- **The code is right.** The bar has a headline, so its slot has content and owes the class. The old code gives the same class one microtask after the insertion ([readings](checks/connection-readings.txt), section 5). The row reads in the task that inserts the bar, and so it passed.
- **The row is wrong.** Its title is about which elements the shadow root holds, and those are the same four. It compares the whole `class` attribute, which also has the mark.
- **The implementer didn't run it.** The description names the text fields, select, lists, chips, tabs and switch. The changed function also serves the top app bar, dialog, menu item, navigation rail, search, snackbar and rich tooltip. I ran the files of all of them in Chromium, and nothing else fails.
- **Required property.** The row holds for a bar with a headline whenever it reads the bar, and still fails when the shadow root gets another element.

### No row protects the select's references: `reviewer-2`, tier C

- **Current behavior.** The select is right: built a task before its insertion with an empty forwarded `label` and `support`, it refers to neither. It read them at the connection before this unit too.
- **What is missing.** With that read removed, the select is named and described by the empty forwarded slots (section 8). No row of the 77 affected files fails.
- **Why it matters.** Property 4 covers names and descriptions, and its witnesses read a reference only for the two text fields. The same read in the text fields has rows that fail.
- **Required property.** A row fails when a select that is built before its insertion refers to an empty forwarded slot.

### The first sentence of `hasSlottedContent`: `reviewer-3`, tier C

It says _"Whether a node other than a slot reaches `slot`"_. #1108 r2 changed these words to "a node other than a forwarded slot", because a page's own `<slot>` outside a shadow tree counts. The function counts it, and the second paragraph of the same comment says so. The two sentences that property 5 asks for are there and are right.

## What holds

- **Property 4.** I built each of the 22 elements 20ms before its insertion and compared its shadow tree's boxes and computed styles, for each slot. With an empty forwarded slot it is drawn as without one, and with an element or fallback text as in the usual order. All 306 cases are the same. Without the new read, 65 of the 102 empty ones differ (section 1).
- **Moves.** I moved each element through 23 steps: between the document, an empty wrapper and a filled one, with an ancestor, out of the document, through two wrappers and with `moveBefore()`. The marks and the references are right at each step. Without the new read, 110 of 506 are wrong (section 2).
- **React 19.3.1.** A field that a transition builds beside slow siblings has no gap, in the three engines (section 3).
- **Property 5.** Both comments say what the property asks for.
- **White space.** The row is there, and `no-white-space` now fails it in each engine.
- **No observer is added.**
- **The report.** It no longer says that the listeners hear every change, and says when a component reads again. Its mutation counts that I repeated are right. Its sizes are those of CI's `measurements` job.

## Whether the new read changes what the first proof read

**No.** I ran the first proof's probe again with the new read and without it. Its 218 lines are the same in each engine: 1332 steps with no wrong one, and 102 of 102 pairs drawn alike (section 4). The names that a page gives a field or a select stay after each connection.

**Three things change beside that:**

- **An element with content has its marks in the task that inserts it,** and not a microtask later. A page that measures it there gets its final size: a text field with all its slots filled is 76px high there, and was 56px (section 5). The report doesn't mention this.
- **Fewer transitions run.** When a page reads the layout in that task, the interactive list items and the switch no longer start two transitions each (section 6).
- **A connection costs more.** 1000 elements in one insertion take 2 to 33ms longer, by element and engine, so at most 0.033ms each. The ruling's 7 to 18ms for list items and text fields agrees. In Chromium the cost grows faster than the number when a script inserts fields one by one into one wrapper that forwards a label to each: 7ms more for 250, 41ms for 500 and 145ms for 1000 (section 7). I don't report that as a defect, because a wrapper with hundreds of forwarded slots isn't an ordinary one.

## What ran

- **Mutations repeated in the three engines,** on the unit's file ([list](checks/connection-mutations.txt)): 17. They are the implementer's five for the read at the connection, his three on white space, unflattened reads and text, his one on bubbled events, and eight of mine. Each fails the same rows in each engine, except rows of the name, which run in Chromium.
- **Five survive the unit's file.** On the affected files in Chromium, three of them fail other rows, and `select-no-connection` is `reviewer-2`. `marks-connection-only-clears` survives there too. With it, content is marked by its `slotchange` a microtask later, which the contract allows.
- **Mutations read from the implementer's record:** `list read unflattened`, `field label unflattened`, `field support unflattened`, `select label unflattened` and `select support unflattened`. The first proof repeated them in the three engines.
- **Chromium, unmutated:** the unit's 130 rows pass. Of the 77 affected files, 5099 rows pass and `reviewer-1`'s fails.
- **Firefox and WebKit, unmutated:** `verify`'s run above. The affected files pass in both jobs, except `reviewer-1`'s row.
- **Lint, types and size:** `static` and `measurements` passed in the same run.
- **Images:** the unit has no baselines proposal. The visual rows ran in the `chromium` job, and none fails.
- **My probes:** [the read](probes/connection-read.browser.test.ts.txt), [the time of the marks](probes/connection-timing.browser.test.ts.txt) and [the cost](probes/connection-cost.browser.test.ts.txt), in the three engines. The first proof's probe of elements that are built before, and the ruling's [connection probe](../../forwarded-slots-1/probes/connection.browser.test.ts.txt), show no wrong mark in the three engines either. Other sessions used the machine at the same time.
- **Not read:** the merge of `main` with #1137, which conflicts now and gets its own recheck, a screen reader, and Safari itself.

## The first proof's findings

| Finding | State at `449011151` |
| --- | --- |
| `reviewer-1`: a field that is built before its insertion | Repaired |
| `reviewer-2`: the badge and the option | #1142's, by the ruling |
| `reviewer-3`: a page's own `<slot>` | Property 1 is amended. The code's comment is `reviewer-3` above |
| `reviewer-4`: the evidence about Firefox | Amended, and the documentation of the marks has it |
| `reviewer-5`: white space | The row is there |

## Recheck at `a46d608fa`

Written by the reviewer on 2026-12-26, on the coordinator's task. It reads the merge of `main` at `46b437bc2` (`6e3bcd88d`) and the repairs of this report's findings (`a46d608fa`), against #1108 r2.

**Verdict: no finding is open.** The three repairs hold in Chromium, Firefox and WebKit, and the merge keeps what both proofs read. `verify`'s full [run](https://github.com/ausginer/material-x/actions/runs/51975404450) on this head was still running when I wrote this. Its `webkit` job has passed, and `chromium` and `firefox` were pending. Nothing is accepted before it passes.

| Finding                                                 | State    |
| ------------------------------------------------------- | -------- |
| `reviewer-1`: the top app bar's row                     | Repaired |
| `reviewer-2`: no row for the select's references        | Repaired |
| `reviewer-3`: the first sentence of `hasSlottedContent` | Repaired |

### The repairs

- **The top app bar's row** compares each element's first class, so it passes whether or not the slot is marked yet. It passes with the new read and without it, and fails when the shadow root gets another element, with a class or without one.
- **The select's two rows** read that it refers to no empty `label` and no empty `support` when it is built before its insertion. Each fails when its own read at the connection is removed.
- **The comment** says "a node other than a forwarded slot", as property 1 does.

### The merge

- **The conflict** in `useTextFieldARIA.ts` is resolved right. It takes the pairs of a container and its slot from #1137, and keeps this unit's flattened read and its read at the connection. The merge differs from git's own in that file only.
- **What the proofs read still holds** ([readings](checks/connection-recheck.txt), section 1). In the three engines, the 306 cases of drawing are the same and no move is wrong. In Chromium, the first proof's probe has no wrong step, and elements with content in a forwarded slot are drawn as on `main`.
- **`mx-bottom-sheet` owes no row.** It marks no slot. With an empty forwarded slot, built before its insertion or not, its size, its styles and its focus are those of a sheet without content, standard and modal, in the three engines (section 2). Its opening looks for an element to focus among the flattened ones, so it finds a forwarded button.
- **The elements that mark their slots** are still the same 22.

### The report and the description

They hold. The sizes are those of CI's `measurements` job on this head, row by row. The mutation counts that I repeated are right. The earlier marks are named in both texts.

### What ran

- **Mutations repeated in the three engines:** 13 ([list](checks/connection-recheck.txt), section 3). They cover the select's reads, the merged reads of the text fields, the read at the connection and the top app bar's row. Each fails the same rows in each engine.
- **Unmutated:** the two changed test files in the three engines, and the 82 affected files in Chromium, the bottom sheet's included. All pass.
- **Images:** the unit has no baselines proposal. The bottom sheet's images came with the merge and are #1097's.
- **Pending:** the affected files in Firefox, from `verify`'s run, except the two changed ones, which I ran.
