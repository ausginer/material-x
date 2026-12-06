# #572, a parent tracks its children: recheck of the feature proof's findings

**Files read at `d7c8a0a6b`**, the head of `material-x/parent-child-1` and of #572, in slot c. The delta since the [feature proof](feature-proof-claude.md) at `735ef3a78` has three commits:

- `a33f7a7f3`, the architect's Q3;
- `34f93adc5`, the owner's answer and `RD-126` property 9 as amended;
- `d7c8a0a6b`, the fixes, recorded in the [report](../../parent-child-1/parent-child-report.md)'s §"Feature proof's fixes".

Browsers: Playwright's Chromium, Firefox and WebKit, one engine at a time. Written by the reviewer on 2026-12-06.

**Governing records:** [`repo:RD-126`](../../decisions/RD-126.md) with Q3 and property 9 as amended on 2026-12-06, the [plan](../../parent-child-1/parent-child-plan.md), and `CONTRIBUTING.md` Part I, _Parent and child components_.

**Verdict: not accepted.**

- `review-2`, `review-3` and `review-4` are repaired.
- `review-1` is repaired for the order it named, but not for every order. A child moved into a connecting parent and back, in one task, loses its first parent's values (`recheck-1`, tier A).
- The fix keeps a module-level map from each child to its parent, which `CONTRIBUTING.md` forbids (`recheck-2`, tier C).

Both are for the implementer. `verify` passed on the head.

## `verify`

Run [47696331498](https://github.com/ausginer/material-x/actions/runs/47696331498) on `d7c8a0a6b` is full, and it **passed**: `static`, `docs`, `measurements`, `chromium`, `firefox` and `webkit` all succeeded. So the affected files pass in Firefox and WebKit, `parent-child.browser` among them. The runs on `a33f7a7f3` and `34f93adc5` were cancelled by the next push.

## Readings

The transcript is [`checks/recheck.txt`](checks/recheck.txt).

1. **`review-1`.** `useChildren` now records, in a module-level `parents` map keyed by each link's receiver map, the parent that last joined each child. A parent's read releases a child only while that parent is the child's last joiner. The new rows, _"a child moved into a parent that connects in the same task"_, cover the four links. With the check removed (R1-any-leave), the four rows fail in Chromium, Firefox and WebKit.
2. **`review-2`.** The option observes each node assigned to its default slot with `characterData`, `childList` and `subtree`, and with no `attributes`. That is property 9's exception as amended: one slot, and text alone. Neither the select nor the menu observes an item's content. The new rows, _"an option's label inside an element"_, fail in the three engines when the option observes only the text nodes assigned directly (R2-text-nodes).
3. **`review-3`.** PC-T7's row now says that WebKit also fires the slot's `slotchange` for a slotted text node's data, so there it passes without the observer.
4. **`review-4`.** The dead directive is gone.
5. **Unmutated, in Chromium:** the parent-child, slotted-content, select, menu, button-group, button, navigation and list files, 34 files with 1160 passed and 1 skipped.

## Findings

### `recheck-1` — A child moved into a connecting parent and back, in one task, loses its first parent's values (tier A)

- **Current behaviour.** A child of a connected parent A is appended to a parent B that isn't in the document. B is appended to the document, and the child is appended to A again, all in one task. The child then has neither A's values nor B's. The button has no group size and no `disabled`, the navigation item isn't horizontal, and the list item has no sortable semantics.

  B's connection joins the child, and B becomes its last joiner. A's `slotchange` read finds the child both before and after, so A doesn't join it again. B's `slotchange` read then finds it gone while B is still its last joiner, so B releases it, and the release clears what A gave.

- **Why it is a problem.** `RD-126` property 3 requires the link to hold _"in every order of … the child's insertion and the parent's connection"_. Property 4 says that an element that stops being a child loses only that parent's values, and property 1 requires that a page sees what it saw at `07befdfaf`. The fix makes the last joiner the owner of the release, but a parent that kept the child across the task never joins it again.
- **Evidence.** _Probe R_ ([`probes/move-back.browser.test.ts.txt`](probes/move-back.browser.test.ts.txt)) fails 3 of 3 in Chromium, Firefox and WebKit at the head. It passes 3 of 3 at `be61282f7` in Chromium. No row covers this order.
- **Required property.** That of `review-1`. Once every slot change and connection of the task has run, in whatever order, a child has the values, states and registrations of the parent that it is assigned to, and of no other.

### `recheck-2` — The fix maps each child to its parent in a module-level registry (tier C)

- **Current behaviour.** `src/core/utils/useChildren.ts` keeps `parents`, a module-level `WeakMap` from each link's receiver map to a `WeakMap<Element, ControlledElement>`. That inner map takes each child to the parent host that last joined it.
- **Why it is a problem.** `CONTRIBUTING.md` Part I, _Parent and child components_, line 117: _"Don't link them through context … or through a module-level registry that maps a child to its parent or a parent to its children."_ The plan's _The accessor_ allows a map from an element to its own receiver because _"it maps no child to a parent"_. `RD-126` names no exception. Nothing that a consumer sees depends on the map, so the tier is C. But keeping it would take a decision, and `recheck-1`'s repair touches the same code.
- **Evidence.** `useChildren.ts` lines 16 to 23 and 48 to 76 at `d7c8a0a6b`.
- **Required property.** No module maps a child to its parent or a parent to its children, unless a decision makes it an exception.

## Mutations

- **Repeated in the three engines:** the fixes' two mutations, R1-any-leave and R2-text-nodes, which [`probes/mutations.py`](probes/mutations.py) adds. Each fails its rows in each engine.
- **Read from the implementer's record:** none beyond the fixes. The feature proof's 13 mutations are unaffected by the delta, except T7-no-text, whose row is unchanged and whose WebKit survival `review-3` explains.

## Scope

**Covered:**

- the delta `735ef3a78..d7c8a0a6b`;
- Q3 and property 9 as amended;
- the four fixes and their new rows;
- the fixes' mutations and probe R in the three engines;
- probe R at the unit's start in Chromium;
- the affected files unmutated in Chromium;
- `verify` on the head, which passed.

**Not covered:** the rest of the unit, which the feature proof read and the delta doesn't change, and the sizes.
