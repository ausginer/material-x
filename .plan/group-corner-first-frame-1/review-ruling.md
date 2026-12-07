# #614's feature proof: the architect's ruling on `reviewer-1`

**Ruled 2026-12-07 by the architect,** on the coordinator's task, on `reviewer-1` (tier C) of the [feature proof](../reviews/group-corner-first-frame-1/feature-proof-claude.md) committed at `693f7194d`, which read the code at `d987e1a58`. The governing texts are #611 r0 and `repo:RD-125`, with the decisions at `e2d372ee9`. `RD-125` doesn't change, and no exception is made. The repair changes, and #611 is amended to revision 1 with the property that this ruling adds.

## The ruling: the repair changes, and `RD-125` gets no exception

**The finding holds.** `customElements.upgrade(element)` upgrades every shadow-including inclusive descendant of `element`. So `useChildren`'s read runs the page's constructors and `connectedCallback`s for elements nested in slotted content, those inside slotted content that isn't the parent's child included. `RD-125` property 1 bars a component from reading, querying, observing or listening to the descendants of an assigned element. The owner's own words in that decision say that a component doesn't think about deeply nested descendants at all. Running their code from the component's read goes beyond reading them.

**An exception isn't needed, because a mechanism within the rule gives the same timing.** Property 2 makes an exception only for a need, and here a mechanism exists that reaches nothing below an assigned element:

- **The child announces its own connection.** When a child of a `useChildren` parent connects, it dispatches an event on its own host. The event doesn't bubble and isn't composed.
- **The parent answers by reading its slot.** It catches that event on its slot in the capture phase and reads its slot, as it does on `slotchange`. It reads nothing of the event, its target included.
- **This is already the rule's channel.** `CONTRIBUTING.md`'s _Parent and child components_ says that a child tells its parent something by an event on its own host. `RD-125` property 1 counts an event that reaches the shadow tree as something that the platform gives the component, not as a look.

**Why the timing is the same** ([probe](probes/announce-probe.browser.test.ts.txt), [reading](checks/announce-probe.txt), read with plain custom elements in Playwright's Chromium, Firefox and WebKit):

- **The children connect in the same pass.** In a template's clone and in an `innerHTML` insertion, the parent connects first and reads its slot while its children are still undefined. The children then upgrade and connect in the same pass of custom element reactions, before the inserting call returns.
- **So each join happens before the page can read.** Each child's event makes the parent read again, and every child has joined by the time the inserting call returns. The probe read this in both cases and in each engine.
- **A nested element only causes an extra read.** An element nested in an undefined `<x-wrap>` that announces itself reaches the slot too, because its path passes through the assigned element. The parent then reads once more and joins nothing. The probe read this as well.

**Rejected:**

- **An exception for `upgrade()` under property 2.** It runs page code from a component's read, for elements that the decision excludes by name, and it isn't needed.
- **Upgrading only the assigned element.** The platform has no call that upgrades an element without its descendants.
- **Cloning the template with `document.importNode()`.** That upgrades a template's elements as they are created, but it leaves the `innerHTML` case that the proof found.

## What the implementer owes

- **The repair.** Remove `customElements.upgrade()` from `useChildren`'s read, and adopt the mechanism above.
  - Every element that a `useChildren` parent holds as a child announces its connection, through one helper of `@ydinjs/core`'s or material-x's core that the children share. Then every parent's read has the same triggers.
  - The JSDoc of `useChildren` and of the helper says so.
  - The wait for `whenDefined()` can go only if `tests/parent-child`'s rows pass without it, and the report says which applies.
- **The event is internal.** Its type is no public event of the package. Neither `custom-elements.json` nor a README lists it, and no published declaration names it.
- **#611 r1's two properties**, each with its witness, in Chromium, Firefox and WebKit:
  - Property 1's row as it stands, plus the proof's `innerHTML` case, a standalone group and a split button inserted through a container's `innerHTML`.
  - Property 2's row: the proof's second case, with a page's custom element nested in a member and in an undefined assigned element. It reads that neither element is constructed or connected while a material-x read of a slot is on the call stack. The mutation that puts the `upgrade()` loop back fails it.
- **The report** gives the change, the two rows, the mutations in the three engines, the size table against `main`, and which children announce.

**Stopping boundary.** If the announcement doesn't satisfy #611 property 1 in an engine, or a parent-child row that passes on `main` fails, the implementer stops and returns to the architect.

## Not read

- Safari.
- The bytes of the announcement, against the `upgrade()` loop's.
- Whether a list, a select or a navigation container shows #611's transitions without the repair.
- A child created by the HTML parser while it parses the document, which #611 excludes.

# The second ruling: `recheck-1`, what an announcement costs

**Ruled 2026-12-07 by the architect,** on the coordinator's task, on #614's [recheck](../reviews/group-corner-first-frame-1/recheck-claude.md) committed at `33341b195`, which read the code at `a2bd71be1`, under #611 r1. The decisions were at `33341b195`. This ruling amends #611 to r2 with property 3. It changes no decision: `repo:RD-125` and `CONTRIBUTING.md`'s _Parent and child components_ hold as they read.

## The cost isn't accepted, and the announcement's read changes

**What the reviewer read.** Inserting N children into a connected parent with one `innerHTML` takes, at 1000 children, 149 ms for `mx-select` in Chromium against `main`'s 11, and 774 ms for `mx-connected-button-group` against 29. The time grows faster than N. Without the announcement's listener, the times are `main`'s.

**What the architect read** ([variants](probes/announce-cost-variants.md), [reading](checks/announce-cost.txt)). The reviewer's probe was run in slot d at `33341b195`, in Chromium, with `useChildren.ts` as at the head, as on `main`, and in three variants. This machine is slower: the head's `mx-select` at 1000 reads 320 ms, and `main`'s 36.

| At 1000 children, ms | head | `Set` comparisons | the announcing child joined alone, then `update` | joined alone, no `update` | `main` |
| --- | --: | --: | --: | --: | --: |
| `mx-select` | 320 | 301 | 230 | 46 | 36 |
| `mx-sortable-list` | 277 | 156 | 42 | 66 | 40 |
| `mx-navigation-rail` | 265 | 152 | 48 | 53 | 66 |
| `mx-connected-button-group` | 1402 | 1135 | 1178 | 81 | 82 |

- **Each announcement now runs work over all of the parent's children:** the read of the slot, its two `includes` comparisons, and the parent's `update`. An `innerHTML` insertion upgrades and connects its children one at a time, so each announcement finds one more child, and none can be skipped.
- **The comparisons are a part of it, and the parents' `update` is the rest.** With the announcing child joined alone, the list and the rail are at `main`'s times. The select's and the group's `update` keep them slow: the select re-reads its selection and form value, and the group observes every member again and moves its ends. Without `update` on the announcement, all four are at `main`'s times.

**The ruling.**

- **The cost isn't accepted.** A select, a list or a rail holds hundreds of children in ordinary use, and this library prefers performance (`CONTRIBUTING.md`). #611 asks for a child's join in the inserting task so that a group's corners are final in the first frame. It doesn't ask for any parent's whole-list work at each child.
- **An announcement joins its announcing child alone.** The parent takes the event's target, an element assigned to its slot, and reads nothing below it, as `repo:RD-125` property 1 allows. When that element has a receiver, isn't a child yet and follows the parent's last child in its slot's order, as each child of an insertion does, the parent joins it and appends it to its children. Otherwise it reads its slot.
- **The whole-list work runs a number of times that doesn't grow with the announcements:** on the slot's `slotchange` and the parent's connection, as before, and in one read that an announced join queues in a microtask when none is queued. That read is what a child connected without `slotchange` gets, such as one defined after the parent.
- **The connected group gives a member that joins by announcement its end in time that doesn't depend on its members:** the joined member, when shown, becomes the last end and the one before it stops being it, and the first end when the group has no other shown member. So #611 property 1 holds without the group's `update` in the inserting task.
- **Rejected:**
  - **Accepting the cost.** It is a regression of every parent for a property of one.
  - **Only the `Set` comparisons.** The parents' `update` stays at each announcement, and the select and the group stay several times slower than `main`.
  - **The announcement scoped to the group's members.** A list item, an option or a navigation item that connects without `slotchange`, such as one defined later, would then join a microtask later again. That is the case that the ruling on `reviewer-1` moved from `customElements.upgrade()` to the announcement.

**What the implementer owes on #614** (#611 r2, property 3):

1. **`useChildren`:** the announcement joins its child alone, as above, in time that doesn't depend on the number of children, and queues one read in a microtask. The read on `slotchange` and on connection doesn't change.
2. **The connected group:** a member that joins by announcement gets its end at once, as above.
3. **Property 3's row,** as #611 r2 states it, and its witness at `33341b195`.
4. **The reading:** the scale probe at 100, 500 and 1000 children in Chromium and Firefox, against `main`'s `useChildren.ts` in the same run, in the report. It isn't a row and has no ceiling.
5. **The rows:** property 1's and 2's rows, the parent-child files and the select, list, navigation and button-group files, in Chromium, as the recheck ran them.
6. **Stop and return** if a row that passes at `33341b195` fails, and the change of a select's or a list's update to the microtask causes it.

**Not read:** WebKit; Firefox for the variants; an insertion in reverse order, which reads the slot at each child.
