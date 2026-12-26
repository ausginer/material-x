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
