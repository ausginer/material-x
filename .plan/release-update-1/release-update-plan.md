# A moved child's former parent updates itself once: the plan

**By the architect, 2026-12-29, on `material-x/release-update-1`, from `main` at `2b1ffdacf`.** It repairs [#1218](https://github.com/ausginer/material-x/issues/1218), which has the required properties and their witnesses, with [`repo:RD-126`](../decisions/RD-126.md) property 4 as amended on the same day. One architect session does the whole unit, plan and implementation.

**The existing solution** is the parent's own read in `useChildren` of `packages/material-x/src/core/utils/useChildren.ts`. A child that leaves without another parent already gets nothing else: the slot's `slotchange` causes the read, and the read calls `update`. The unit changes `@ydinjs/material-x` alone.

## Readings

### Which change made the button groups pass without the call

#961 (`55f1570bb`), which `repo:RD-204` gave its protocol. This is read from the source.

- **At #572 (`d7c9010ae`)** the connected group remembered its two ends and moved them with `internals(end)`, which writes on any element. Without the call in the release, the former group's own read came after the new group's join. It then took `group-first` or `group-last` off a member that the new group held.
- **Since #961** a group gives its ends with `giveTo`, which does nothing for an element that the parent doesn't hold. A late `update` can't reach a child that another parent has.

### What a former parent has between the release and its read

Each parent that passes `update` or `append` was read at `2b1ffdacf`, and the cases below ran in Chromium with and without the call ([readings](checks/former-parent.txt), [probe](probes/former-parent.browser.test.ts.txt)).

| Parent | What it remembers from its last `update` | Without the call |
| --- | --- | --- |
| `mx-tabs`, `mx-link-tabs` | the tab whose indicator a frame drew last | **A defect.** When the page moves the selected tab to another bar and selects another tab of the first bar in the same task, that tab's indicator slides in from the other bar. With the call it is drawn in its place |
| `mx-connected-button-group` | the last end | The ends can be incomplete until the read, and are right in the next frame, also with a member that is added after the move |
| `mx-select` | the selected option and the active one | The field, the form value and the active option are the former ones until the read, as after a removal. **A defect** when the active option of an open menu comes back in the same task: the release took `active` back from it, and the select never gave it again. An option that is removed and put back keeps it, because nothing released it. _(Amended 2026-12-29.)_ |
| `mx-chip-set` | the chips, for the focus of a removed one | The focus goes to the same chip, and the page's own focus on the moved chip stays |
| `mx-sortable-list` | the items that a drag holds | The drag hears of the change at the read, as after a removal |
| `mx-carousel` | the arrangement and the neighbors of a pressed item | It already arranges its items once per task |
| `mx-button-group`, the toolbars | nothing of a child that they use in between, but through `giveTo` | No difference |
| The tooltips | the anchor | The anchor is the former one until the read, as after a removal. But a moved anchor can take focus, and a removed one can't. When the page moves the anchor of an open rich tooltip and closes it in the same task, with focus on its action, the focus goes to that anchor, wherever it is now. With the call, an `mx-text-field` got none and a native button got it. _(Amended 2026-12-29.)_ |
| The panels of `mx-tabs` | nothing | The former pairs until the read. Each `update` of the tabs or of the panels pairs all of both again. _(Amended 2026-12-29.)_ |
| `mx-navigation-bar`, `mx-navigation-rail` | they pass no `update` | No difference |

**So #1218's sentence that nothing needs the call was wrong for the tabs,** and no row showed it. The finding has the property and its witness since its second revision.

**Why a removed tab has no such defect:** it has no box, and `moveIndicatorFrom` starts no motion from a tab without one. A tab in another bar has a box.

**A tab can leave without a release before the read** _(added 2026-12-29)_: by a change of its `slot` attribute, or into an element that is no tabs container. It has a box there too, and the container still holds it. `main` starts the motion from it.

## The approach

1. **The release loses its call of `update`,** and nothing takes its place. The move's `slotchange` is the notice, as for a child that leaves without another parent.
2. **The tabs start a motion only from a tab that their slot still has.** _(Amended 2026-12-29.)_ They read the slot at the selection, and without the tab there, the selected tab's indicator is drawn in its place and a motion that it still has ends, as for a removed tab. This said _"that they still hold"_, which misses a tab that no other container has taken yet.
3. **The select gives `active` again at each `update`,** beside `selected`, which it already gives there. _(Added 2026-12-29.)_ The existing solution is the sortable list's: its `update` gives `dragged` again to an item that left and came back.
4. **The texts** follow: the JSDoc of `useChildren`, which also says that `update` gives again what a child can have lost, the comment of `useRemovedFocus` that says its chips are up to date between the reads, and the plan of the parent and child rows.

**Rejected:**

- **The call stays, with a row of the tabs that needs it.** Every parent then runs its `update` twice for one case of one parent.
- **The release queues a read of its own.** The `slotchange` of the same move already causes it.
- **The select clears its active option when the option has lost `active`.** That is what `main` ends with, but the option is in the menu and enabled, so nothing is wrong with it. An option that is removed and put back stays active too. _(Added 2026-12-29.)_
- **The parent gives again, at each read, what it gave to one child alone.** `useChildren` would have to keep these values for each child, for one value of one parent. _(Added 2026-12-29.)_
- **The tabs forget the tab when it is released, through a new callback of `useChildren`.** One comparison in the one place that uses the tab does the same, with no new mechanism.

## Rows

#1218 names them. The new row is in `packages/material-x/tests/tabs/tabs-reduced-motion.browser.test.ts`, with the other rows of the indicator's motion, for `mx-tabs` and `mx-link-tabs`. Its mutation is the tabs' test of approach 2 taken out.

**Three rows more** _(added 2026-12-29)_, on the [feature proof](../reviews/release-update-1/feature-proof-claude.md): a tab that changes bars by its `slot` attribute, an active option that leaves an open select and comes back, and a test parent that counts its updates. #1218 has them, and the [answers](feature-proof-answers.md) have the reasons.

The files of the other parents, `list/`, `navigation/`, `tooltip/` and `select/`, run too. The [results](checks/rows.txt) of every file and of the mutation are read after the implementation.

## Stopping boundary

The session returns the unit as two roles when a row that exists fails without the call for a reason that the table doesn't have, or when a parent needs a mechanism that the project doesn't have. _(Amended 2026-12-29.)_ This said _"more than a test of whether it still holds the child"_, which was narrower than the [rule](../../.agents/docs/agent-workflow.md#one-architect-session-for-a-whole-unit). The select needs more than that test, and its repair is a solution that the sortable list has.
