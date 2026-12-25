#### DRD-83 — A `Drag` carries the time of the sample that wrote its coordinates

**Status:** decided on 2026-12-20: the architect proposed it, and the owner approved it the same day (the note below). It changes the kernel and grows every size row that holds it. **Unimplemented:** the production unit of `mx-bottom-sheet`, #682, implements it before the sheet reads the field. **Implemented** by #1097. `.scripts/next-id.sh` handed out the number.

**Approved 2026-12-20 by the owner,** as proposed, relayed by the coordinator and recorded by the architect on 2026-12-21. No property changes. `DRD-68` property 3 applies to the growth, so the unit moves each ceiling to its reading and asks for no further approval. The same unit implements the field and its first use, because the sheet is the only behavior that needs it. It also adds the field to `Drag` in the [contract](../contract.md), with a row in the contract's change record. **What this note changed:** the heading ended _": proposed"_. The status said _"proposed on 2026-12-20 by the architect, for the owner's approval. Not in force. It changes the kernel and grows every size row that holds it, which `DRD-68` property 4 stops until the owner approves."_ The last bullet of _Rejected_ said _"which the sheet reads until this is decided"_. The entry ended _"**If the owner declines,** nothing in drag changes, and `mx-bottom-sheet` keeps reading the time at its hooks, as `repo:RD-197` property 10 says."_

**Amended 2026-12-23 by the architect, before the unit's pull request,** on the implementer's [report](../../../../.plan/bottom-sheets-1/implementation-report.md#the-contradiction) at `cc86af218`, relayed by the coordinator. The field stays as it is implemented there. Property 2's reason was false: it ended _"It is a number, so a sample allocates nothing more."_ With the field, `DRI-17`'s allocation row reads about 10 to 14 B per move more, and fails on its limit of 16.

- **`DRI-17` says what it counts.** An allocation is an object, an array, a function or a string that the code creates. The numbers that the kernel reads from the sample's event, its coordinates and its time, aren't counted. The contract said _"The kernel allocates nothing per pointer sample"_, with no definition.
- **Why: the old sentence was already false for the coordinates.** Without the field, a move that isn't on whole pixels reads 29 to 33 B in the kernel, by the architect's [reading](../measurements/2026-12-23-sample-numbers.md) of this day. The row sends whole pixels, for which the browser takes nothing, so it never showed that. The time costs about what one such coordinate does.
- **The row** is in the owner's amendment below, which replaced this one's limit.
- **What the owner approved and this changes:** the statement that the time costs no memory. The field, its values, its size and every other property are as he approved them.
- **Unimplemented:** the unit of `mx-bottom-sheet`, #682, changes the row, as the amendment below says, with the field.

**Amended again 2026-12-23 by the owner,** given with Mx Architect Explainer, relayed by the coordinator and recorded by the architect. It changes only `DRI-17`'s allocation row.

- **The row's limit stays 16, and the time that the kernel reads in the row is a whole number,** from the press on. The row's comment says why. How the row makes the time whole is the implementer's choice, and it restores what it replaced.
- **Why:** the time is the same case as the coordinates. The row sends whole pixels, because fractional ones would add the coordinates' own cost to every reading, and a time with a fraction does the same. The architect's limit of 32 let a cost between 16 and 32 B per move pass, and was under 3 B from the smallest object's lowest reading, 34.84.
- **What the readings say,** in one browser ([readings](../measurements/2026-12-23-sample-numbers.md#with-a-whole-number-time)): with a whole time the kernel reads 5.39 to 12.61 B per move, and 27.64 or more with one object per move. The limit also leaves no room for a further number with a fraction: the time alone, with its fraction, reads 16.69 or more.
- **What the row doesn't show:** the memory of the time itself, which property 2 accepts. The time's value has its own rows, under `drag:DRD-83` in `tests/authoring.browser.test.ts`, which read the event's real time.
- **What the first amendment said of the row:** _"**The row's limit becomes 32,** from 16. The reading triggers the move (CONTRIBUTING §18), and it is attributed to this field. The rule is the one of the `DRF-2` row: the highest reading without a mutation, 23.49, rounded up to a whole byte, plus 8. **What it withdraws:** a cost between 16 and 32 B per move no longer fails the row. **What it still has to catch** is one object per move, even with a single property, which reads 34.84 B or more. The row keeps its whole-pixel moves, because fractional ones would add the coordinates' own cost to every reading."_ Its last bullet said that the unit _"changes the row's limit and its comments"_. No code had the limit of 32.

**Proposed 2026-12-20 by the architect,** on `material-x/bottom-sheets-1` at `7a9001b10`, from the [assessment of the sheet's drag](../../../../.plan/bottom-sheets-1/drag-assessment.md). `repo:RD-197`, as amended that day, makes `mx-bottom-sheet`'s drag a behavior on `draggable`. Its release reads the pointer's speed: a fast downward release closes the modal sheet, and a fast release up or down expands or collapses it. A behavior's hooks receive no event, and a `Drag` carries no time, so the sheet reads `performance.now()` in its hooks. That is the time the hook runs, not the time of the input.

**Properties.**

1. **`Drag.timeStamp`** is the `timeStamp` of the event that last wrote `x` and `y`: the press that the operation's admission read, then each pointer sample, then the release. For an operation that `command` admitted, it is the key's `timeStamp`. A behavior reads it as it reads `x` and `y`, in a hook.
2. **The kernel writes it where it writes `x` and `y`,** and nowhere else. It is a number, as they are, so a sample creates no object for it. The memory that an engine takes for the number itself is accepted (`DRI-17`, amended 2026-12-23).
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
- **A getter over the last event,** which the implementer tried. _(Added 2026-12-23.)_ It passes the row at 16 and saves the time's bytes for a behavior that doesn't read it. The sheet, the only behavior that needs the time, reads it at each sample and saves nothing. Each `Drag` would then keep a DOM event, and through it the event's target, for as long as the `Drag` is kept. It is also 9 B larger than the field on _draggable alone_ and 12 B on _complete_. A few bytes that are garbage at once are the smaller cost.
- **Whole milliseconds, or the time only where a behavior asks for it.** _(Added 2026-12-23.)_ The first loses precision that a speed over a few close samples needs, only to suit how an engine stores a number. The second is an option in the public surface for about 12 B per move.
