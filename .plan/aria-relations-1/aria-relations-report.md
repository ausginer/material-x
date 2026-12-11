# The native containers forward the host's element relations — report

#688, the unit that `repo:RD-155` property 16 orders, implemented from the plan's [§The description's unit](https://github.com/ausginer/material-x/blob/f27b92400/.plan/tooltip-1/tooltip-plan.md#the-descriptions-unit) at `f27b92400`, on `material-x/aria-relations-1` from `origin/main` at `341501277`. `RD-155` is on `material-x/tooltip-1` and not on `main`; its pull request (#680) gives the decision's status sentence for property 16.

## What changed

- **One helper,** `packages/material-x/src/core/utils/useARIAReferences.ts`. `useARIAReferences(host, labelled, described, fallback?)` gives each `labelled` element the host's `ariaLabelledByElements` and each `described` element its `ariaDescribedByElements`, on each connect and each change of the host's `aria-labelledby`, `aria-describedby` or `aria-label`. `withoutReferences` is `useARIA`'s transformer that copies neither attribute. `fallback` gives the name's elements when the host has no list of its own.
- **Every native container uses it** (`repo:RD-81` property 2): the button family through `useButtonBehavior` (`mx-button`, `mx-icon-button`, `mx-link-button`, `mx-link-icon-button`, `mx-switch-button`, `mx-switch-icon-button`), the FABs through `useFABBehavior`, the interactive cards through `useInteractiveCardBehavior`, the interactive list items through `useInteractiveListItemBehavior`, `mx-navigation-item` and `mx-search-bar`. Each calls `useARIA(host, target, withoutReferences)` and then the helper with its `.host` in both lists. None copies the host's `aria-labelledby` or `aria-describedby` attribute any more.
- **The copies it replaces:** `src/search/utils.ts` is deleted, and the search bar and the search view import the helper. `mx-slider`'s `useSliderReferences` is deleted. The slider passes its fallbacks for the name, the label slot, then none under a host `aria-label`, then the host's `<label>`s, as `fallback`, and still runs the returned function on the slot's change and on the input's focus.
- **Order:** the helper is called after `useARIA`, because removing an attribute from the target also removes the elements set on it. `useARIA`'s observer is created first, so its records are delivered first.

## Witnesses

`packages/material-x/tests/core/utils/useARIAReferences.browser.test.ts`:

- For each of the fourteen native containers, and each of the two relations: the host's property set, the host's attribute by ids, the property set again, the property removed (no property and no attribute on the native element), and the property set before the host connects. The native element's property holds the host's elements. These rows run in every engine.
- In Chromium's tree, on `mx-button`: the `button` node's description from `ariaDescribedByElements` and from `aria-describedby` by id, its name from `ariaLabelledByElements` and from `aria-labelledby` by id, the description after the list is set again, no description after the list is removed, and the name from the content after the name's list is removed.

**Mutation:** with `useButtonBehavior` calling `useARIA(host, target)` and not the helper, as on `main`, 53 rows fail in Chromium: the 48 set rows of the six button-family elements, and the first five tree rows. The removal rows pass in both states, because the attribute's copy also removes.

## Verification

- Chromium: the new file, 147 rows, passes. The behavior rows of `tests/button`, `fab`, `card`, `list`, `navigation`, `search`, `slider` and `core`, with `aria-own-value`, `axe` and `slotted-content`, pass: 48 files, 2284 rows. The whole `browser` project passes: 86 files, 3685 rows, 13 skipped. Firefox and WebKit are CI's.
- `just fmt`, `just lint-fix`, `just fmt`, `just lint` on every changed file: clean. `just typecheck` in `packages/material-x`: clean.
- No size reading: the plan's §Size asks for one only of the tooltip's unit.

## Left for another unit

- `.agents/docs/accessibility.md` §Button says that `useARIA` mirrors `aria-labelledby` and `aria-describedby` to the internal control. That is false now, and was false before for a reference by id. It is project documentation, which is a unit of its own (`agent-workflow.md` §One branch and one pull request per unit).
