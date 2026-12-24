# Recheck: a press across two parts of an input chip or a split button

- **Reviewed:** `bade2cff2ca4d8f3fb21a73a9b94dc0a6563f6f1`, on `material-x/press-across-1` (#974), after the [feature proof](feature-proof-claude.md) of `b51402566`. The delta is the repair `bdcfdfa3b` and the merge `7e8d9a2fd` of `main` at `c0c661a77`. Written by the reviewer on 2026-12-23, on the coordinator's task, in slot q.
- **Contract:** #945 r4, [`repo:RD-227`](../../decisions/RD-227.md) with its property 7, [`repo:RD-220`](../../decisions/RD-220.md) as amended a second time, and the [plan](../../press-across-1/press-across-plan.md), _The repair after the feature proof_.
- **Verdict: accepted, on the condition that `verify` passes on the head.** `feature-1` is repaired and `feature-2` is closed by RD-227's text. Every witness of property 7 passes in the three engines. One new finding, `recheck-1`, tier C, doesn't block.
- **`verify` is red on the head, and not by this unit.** In the full run [51300335572](https://github.com/ausginer/material-x/actions/runs/51300335572), `firefox`, `webkit`, `static`, `docs` and `measurements` passed. `chromium` failed on one row of 15,282: _should be replaced again after an included file changes, directly and through another_, in `packages/vite-custom-element-assets`. That is #984, with the same row, wait and message, and #974 changes nothing in that package.

## The two findings of the feature proof

- **`feature-1`: repaired.** For a press across the two buttons, in either direction, of a split button, a chip or a remove-only chip in `actions`, the item hears nothing and the list hears one `click` whose target is the list. The link item doesn't navigate. Without the repair, the item hears a `click` whose target is itself.
- **`feature-2`: closed.** RD-227 property 1 now names the `<label>`, as it was read. No code and no documentation of the package had to change.

## Property 7

Read with [my probe](probes/recheck.browser.test.ts.txt) and the architect's, in the three engines ([readings](checks/recheck.txt)). The architect's gives the same lines as his form.

- **On the item:** no `click`, no activation, and no press or wave is drawn. This also holds for a selected item, and for a split button beside a chip.
- **Above the item:** one `click` with the press's values, also when the item is a direct child of a shadow root. A `<details>` opens once, and stays closed when a listener above cancels. A capture listener above that stops one of the clicks, or removes the item during it, ends the press there without an error.
- **A disabled item** passes the click on. **A disabled component** in `actions` gives none, in an enabled or a disabled item.
- **A script's click** stays the item's, with a press's values too, and so does a copy that a page makes of the given click.
- **The next presses and keys** after a press across do what they did: the label, each of the two buttons, and Enter on the item and on the first button.
- **A component inside another element in `actions`**, such as a `<span>` or an `mx-tooltip`, gives its click to that element, and the item hears it with that target. That is property 2, and the item tells it from its own click by the target.

## The merge with #971

Both units stand together:

- **The resolution keeps every line of both sides.** I compared it with a repeated merge. Only the order of the constructor's statements was chosen, and neither call reads what the other sets.
- **The description:** a tooltip's text describes the leading button and not the trailing one, before and after a press across. This holds in `mx-tooltip` and in `mx-rich-tooltip`, persistent or not.
- **The press:** in a tooltip, the split button hears nothing for a press across, and the tooltip gets the click. A persistent rich tooltip doesn't open for it, as RD-227 says, and opens for a press on the leading button or in the gap.
- **The rows** of both units in `split-button.browser.test.ts` and `tests/tooltip` pass in the three engines.

## recheck-1, tier C: no row reads a component that is inside another element in `actions`

- **Current behavior.** It is right, as above. But when the item passes on every given click that it hears, whatever its target, all 75 rows of `list-item-actions.browser.test.ts` still pass in each engine.
- **Why it is a problem.** With that change, the list gets the click with itself as the target, and the item no longer hears the one of the `<span>` or the tooltip. That breaks RD-227 property 2, by which the component's parent is the target, and nothing would show it.
- **Required property.** A row fails when an item takes a given click whose target isn't the item.
- **Weight.** #945 r4 asks for no such witness, so the implementer missed nothing.

## For the architect

- **The sizes: both readings are right.** They have different bases. On `ad9e21f96`, as RD-227 says, property 7 adds 3 bytes to `mx-split-button` and takes 20 from the whole. On the merge of `main`, it adds 12 and 45. The chip and the two items have the same sizes on both. So the sentence is true as it is dated, and doesn't describe what merges.
- **The disabled item:** property 7 names it, and #945 r4 has no witness for it. The implementer's two rows are that witness. They fail without the repair, and are the only ones to fail when a disabled item alone keeps the click, in the three engines.
- **An observation outside this unit, not registered as far as I found.** A press on a disabled element in `actions` focuses the item: a native `<button disabled>` in the three engines, and a disabled `mx-icon-button`, split button or chip in Firefox. RD-220 gives the harm of such a focus for the item's space, where the next Enter or Space would activate the item. A disabled element isn't the space, so RD-220 property 3 doesn't cover it. For the split button and the chip it is the same without the repair, which touches no focus, and I read no more of it than this ([probe](probes/recheck-disabled-action.browser.test.ts.txt)).

## What was run

- **Unmutated, Chromium:** the behavior rows of `tests/list`, `tests/chip`, `tests/button`, `tests/button-group`, `tests/tooltip` and `tests/card`: 1702 passed, 2 skipped.
- **Unmutated, Firefox and WebKit:** read from the run above. The three files that the unit changes and those of `tests/list` and `tests/tooltip` pass in both jobs.
- **Mutations repeated in the three engines,** each alone, failing the same rows in each engine except as said:
  - the item: keeps the given click (10 rows); takes every script's click with a press's values (4); takes every click (10, and 8 in WebKit, which skips the access key's two rows); gives its parent no click (12); doesn't stop the given click (10); doesn't cancel it (2); gives a click that no listener can cancel (2); keeps it when disabled (2); takes a given click with any target (none, `recheck-1`);
  - `giveClickToParent`: doesn't cancel (6); dispatches nothing (38); leaves out the values (2).
- **Read from the implementer's record,** in Chromium: that no listener can cancel any click that `giveClickToParent` dispatches. The mutations of properties 1 to 5 are those of the feature proof, whose code didn't change.
- **Sizes:** measured again, on both bases.

## Baselines

No image changes and the unit has no proposal, so there was nothing to inspect. The visual rows pass in the run's `chromium` job.

## Not covered

Touch and pen input, and Safari itself, which RD-227 doesn't read either. `main` after `c0c661a77`, which has #970's documents.
