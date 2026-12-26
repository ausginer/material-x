# Ruling on the feature proof of #1108

Ruled 2026-12-26 by the architect, on [the feature proof](../reviews/forwarded-slots-1/feature-proof-claude.md) of #1138, read at `13804a476`, on the coordinator's task. The contract is #1108, and this record restates none of its properties.

**The unit isn't accepted yet.** `reviewer-1` is repaired on this branch.

| Finding | Ruling | Where the property is |
| --- | --- | --- |
| `reviewer-1`: a field that is built a task before its insertion keeps room for an empty forwarded slot | Repaired in this unit | #1108 r2, property 4 |
| `reviewer-2`: a badge and an option don't see forwarded text | Not this unit's. #1142 has the option and the menu item already, and gains the badge | #1142 r1, property 2 |
| `reviewer-3`: a page's own `<slot>` outside a shadow tree | The code is right. The words change | #1108 r2, property 1 |
| `reviewer-4`: the evidence about Firefox's `:has-slotted` | The evidence is corrected, and the documentation of the marks says what their removal needs | #1108 r2, _Evidence_ and property 5 |
| `reviewer-5`: no row for white space | A row is owed | #1108 r2, property 1's witnesses |

## Why `reviewer-1` is repaired here

- **It is the same fault, and ordinary use reaches it.** A React transition builds a wrapped field over several tasks, and the field then keeps the gap until its content comes and goes. A page's author can't see why one render has it and another doesn't.
- **A read at the connection is enough.** Only an insertion of the component or of an element around it brings its forwarded slots into a shadow tree, and each such insertion in the document connects the component. I tried it with a [patch](checks/connection-patch.txt): none of the 22 elements keeps a mark, and `moveBefore()`, a wrapper that connects later and an inner wrapper that moves into an outer one are right too ([readings](checks/connection.txt), [probe](probes/connection.browser.test.ts.txt)). The patch shows that the property can be met. It isn't the design.
- **It needs no observer,** so `repo:RD-207` property 5 holds.
- **The cost is small.** Connecting 1000 list items or text fields took 7 to 18 ms longer in the three engines, which is less than 0.02 ms for each. The readings weren't alternated, so they give the size of the cost only. A repair may do less at the connection when the property holds.

**Rejected: a narrower property 1,** which would leave the case out. The documentation would then have to tell each author of a wrapper not to render it in a transition.

## Why the badge goes to #1142

`mx-badge` reads its host's own text, and `mx-option` the text of its assigned nodes. Both then miss what a forwarded slot passes on, and both have to follow a text that changes in place, which dispatches no `slotchange`. #1142's unit decides how a component does that, so one unit decides it for both. **Rejected: a finding of its own for the badge.** It would be repaired sooner, but it would settle the same observation a second time.

## What this ruling changes in the other two findings

- **The words of `reviewer-3`** are in #1139 and #1142 too, and change there.
- **The trap of `reviewer-1`** waits for both repairs. A component that starts to read flattened nodes takes a forwarded slot for an element while the slot is outside a shadow tree, and hears nothing of the insertion. #1139 r1 has it as property 4 and #1142 r1 as property 5.

## Next

An implementer repairs #1108 r2 on this branch. The [report](forwarded-slots-report.md) then also drops its claim that the listeners hear every change, which holds only for an element that is built and inserted in one task. A fresh feature proof reads properties 4 and 5 and the row for white space.

## Closure

Written 2026-12-26 by the architect, on the coordinator's task. It reads the unit at `a46d608fa`, #1138's head on GitHub, and the [recheck](../reviews/forwarded-slots-1/connection-proof-claude.md#recheck-at-a46d608fa) at `f9643bbdd`.

**Verdict: the unit meets #1108 r2 and this ruling, and is accepted for closure on one condition: `verify` passes on #1138's head.** I read the source, the rows and both proofs with their readings, and ran none of the tests again. No finding of either proof is open in this unit, and nothing is the owner's to answer.

### The condition isn't met yet

[Run 51975404450](https://github.com/ausginer/material-x/actions/runs/51975404450) on `a46d608fa` can't pass as it is. Its `chromium` job failed on one row. Every other test job passed, `firefox` and `webkit` among them.

- **The row is the site's:** _"should give each code block of the pages parts of the six kinds and no inline style"_, in `packages/site/tests/rows/highlight.node.test.ts`. It reads the built pages from Node, and reached its time limit of 30 s.
- **The unit doesn't cause it, as far as the log shows.** The unit changes no file of the site, and the row failed on its time and not on a value. The job's other 17,210 rows passed, the unit's 132 among them.
- **What meets the condition:** the failed job passes when it is run again on the same commit. If the row fails again, it needs a cause before the merge.

**What keeps the acceptance:** a later commit that changes records only, and a merge of `main` without a conflict on whose result `verify` passes. A trial merge with `main` at `b6642d8a3` has no conflict. Any other change of the head needs a new acceptance.

### What the unit does beyond the contract's words

- **An element with content has its marks in the task that inserts it,** and not a microtask later. Accepted: a page that measures the element there gets its final size, and no property of #1108 asks for the later time.
- **The cost is accepted.** 1000 elements in one insertion take at most 33 ms longer. In Chromium the cost grows faster than the number when a script inserts fields one by one into one wrapper that forwards a label to each: 145 ms for 1000. A wrapper with hundreds of forwarded slots isn't an ordinary one.
- **`repo:RD-176` property 6.1 is clarified.** Its words allowed a read of a slot in a listener only, and the repair reads at the connection too. The property was about a listener that reads and discards. No code changes.

### A correction

This ruling says that a component hears nothing of the insertion of a forwarded slot into a shadow tree. **That holds only for a forwarded slot without content.** With content the insertion fires a `slotchange`, in the three engines ([readings for #1142](https://github.com/ausginer/material-x/blob/9affa521a580a86c65b9418e105de831d82b38f5/.plan/forwarded-parts-2/checks/platform.txt), the lines of B). The [report](forwarded-slots-report.md) has the same general sentence. The repair doesn't depend on it, because only an empty slot changes the answer. The documentation of `hasSlottedContent` is right: it speaks of an insertion that changes the answer.

### Decisions and records

- **No decision's status sentence is owed.** #1108 names `repo:RD-125` as its reason, and that decision's property 1 is a rule that already holds. The unit implements no decision and no amendment.
- **The deletion condition of `useHasSlottedPolyfill`** is in its documentation. `repo:RF-59` has the shorter one of 2026-11-18, and stays as it is, because a closed entry is the archive.
- **The report and both proofs are complete** for `a46d608fa`.

### The findings beside it

- **#1139** had the general sentence on the insertion in its evidence. Its revision 2 corrects it, and no property changes.
- **#1142 r3 and its plan at `9affa521a`** agree with this head. They have the insertion right, and the read at the connection that the plan builds on is here.
- **After the merge,** the links to this branch move to `main`: two in #1142, the readings of the feature proof and this ruling, and one in #1139, this ruling. #1108 closes with the merge, so its four links aren't owed.
