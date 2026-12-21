#### DRD-83 — A `Drag` carries the time of the sample that wrote its coordinates

**Status:** decided on 2026-12-20: the architect proposed it, and the owner approved it the same day (the note below). It changes the kernel and grows every size row that holds it. **Unimplemented:** the production unit of `mx-bottom-sheet`, #682, implements it before the sheet reads the field. `.scripts/next-id.sh` handed out the number.

**Approved 2026-12-20 by the owner,** as proposed, relayed by the coordinator and recorded by the architect on 2026-12-21. No property changes. `DRD-68` property 3 applies to the growth, so the unit moves each ceiling to its reading and asks for no further approval. The same unit implements the field and its first use, because the sheet is the only behavior that needs it. It also adds the field to `Drag` in the [contract](../contract.md), with a row in the contract's change record. **What this note changed:** the heading ended _": proposed"_. The status said _"proposed on 2026-12-20 by the architect, for the owner's approval. Not in force. It changes the kernel and grows every size row that holds it, which `DRD-68` property 4 stops until the owner approves."_ The last bullet of _Rejected_ said _"which the sheet reads until this is decided"_. The entry ended _"**If the owner declines,** nothing in drag changes, and `mx-bottom-sheet` keeps reading the time at its hooks, as `repo:RD-197` property 10 says."_

**Proposed 2026-12-20 by the architect,** on `material-x/bottom-sheets-1` at `7a9001b10`, from the [assessment of the sheet's drag](../../../../.plan/bottom-sheets-1/drag-assessment.md). `repo:RD-197`, as amended that day, makes `mx-bottom-sheet`'s drag a behavior on `draggable`. Its release reads the pointer's speed: a fast downward release closes the modal sheet, and a fast release up or down expands or collapses it. A behavior's hooks receive no event, and a `Drag` carries no time, so the sheet reads `performance.now()` in its hooks. That is the time the hook runs, not the time of the input.

**Properties.**

1. **`Drag.timeStamp`** is the `timeStamp` of the event that last wrote `x` and `y`: the press that the operation's admission read, then each pointer sample, then the release. For an operation that `command` admitted, it is the key's `timeStamp`. A behavior reads it as it reads `x` and `y`, in a hook.
2. **The kernel writes it where it writes `x` and `y`,** and nowhere else. It is a number, so a sample allocates nothing more.
3. **`draggable`'s documentation says which hook a sample reaches:** the sample that activates reaches `start`, and each later sample `move`. A behavior that draws only in `move` draws nothing for the first sample, as the sheet's probe did.
4. **A contract row witnesses property 1:** in a real pointer drag, `move` and `drop` read the `timeStamp` of the event the kernel read, and a command's `start` reads the key's. It fails when the kernel writes the field at the hook's time or doesn't write it.
5. **Size.** An estimate on emitted code reads +29 B Brotli on _draggable alone_ ([readings](../../../../.plan/bottom-sheets-1/checks/draggable-sheet.txt)). The unit that implements it reads every row and moves the ceilings, as `DRD-68` property 3 says of a change the owner approved.

**Why.**

- **A fling reads how fast the pointer went,** and a speed needs the time of each sample. No behavior before the sheet needed it: a sort, a drop and a resize read where the pointer is.
- **The time of the input, not of the hook.** Without a long task the two differ by a nearly constant delay. During one, moves and the release queue and then run together, so their hook times are close: a speed read from them is wrong, and so is the pause before a release.
- **One field, written beside the coordinates.** `DRD-2` left an axis seam out because no example wanted one, and adding it later breaks nothing. The same reasoning added this field when an example wanted it.

**Rejected.**

- **The event as an argument of `move` and `drop`.** A hook would hold a DOM event that the kernel reads on the window in the capture phase, and a command has none. `Drag` is where a hook reads the operation's input.
- **A speed on `Drag`, computed by the kernel.** The window and the weighting are the behavior's policy, and every composition would pay for them on each sample.
- **A listener of the behavior's own for the time.** It repeats the kernel's listening, and doesn't see what the kernel reads on the window, such as a release outside the root.
- **The time at the hook,** which the sheet's probe reads.
