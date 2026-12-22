# Feature proof: a list item with actions follows the page's `pointer-events`

- **Reviewed:** `c0c9118bea244b49c8896e2991cd1c7bf8ecc087`, on `material-x/list-item-press-1` (#940), from `a016182f9`.
- **Contract:** #935 r1, [`repo:RD-220`](../../decisions/RD-220.md) and the [plan](../../list-item-press-1/list-item-press-plan.md) at `b39a0dd47`.
- **Verdict: not accepted.** Every witness of #935 r1 passes in the three engines, and each repeated mutation fails a row. But the unit adds two regressions that a user sees or a page hears, `feature-1` and `feature-2`. `feature-3` and `feature-4` are rare and for the architect.
- **`verify`:** the full run [51008988668](https://github.com/ausginer/material-x/actions/runs/51008988668) on the reviewed head was still running in its three engine jobs when this was written. `static`, `docs` and `measurements` had passed. The unmutated pass of the whole affected files in Firefox and WebKit waits for it.

## Findings

### feature-1, tier A: the ripple stays drawn after a press that starts on the label and ends on an action or on the space

- **Current behavior.** A mouse press starts on the item's label and is released on an element in `actions`, in the gap between two of them or in the trailing space. The pressed wave then stays over the whole native element for as long as the pointer stays in the item. It ends when the pointer leaves the item.
- **Evidence.** The R lines of the [readings](checks/item-press.txt), 1.5 s after the release. At the head, the ripple still has its 2 animations, at full scale, in Chromium for both items and in Firefox and WebKit for `mx-list-button-item`. At the base, it has none in each of these cases. A screenshot in Chromium shows the label's area filled at the head and not at the base.
- **What it comes from.** The ripple ends a mouse press on the item's `click` or on `pointerleave`. The unit stops that `click` before the ripple's listener on the item, and the pointer no longer leaves the item when it goes to the space.
- **What it violates.** RD-220 property 2: such a press isn't the item's, and nothing in the item draws a press. RD-220's list of what a user sees besides #935 doesn't have it. The item's shape does come back: `--_press` is 0.
- **Required property.** After the release of a press that starts on the native element and ends elsewhere in the item, the ripple fades as it does after any other release. No row reads this now.
- **Links.** `mx-list-link-item` has the regression in WebKit too, for the space. In Firefox the link's own drag ends the ripple. In WebKit, from a link's label to an action, the ripple stays at the base as well, so that case isn't this unit's.

### feature-2, tier A: an item's access key no longer fires the item's click

- **Current behavior.** With `accesskey` on an `mx-list-button-item` or `mx-list-link-item`, the user's access key focuses the item, and no listener on the item hears a `click`. The list gets an untrusted `click` with the list as its target. This holds **without `actions` too**.
- **Evidence.** The K lines of the [readings](checks/item-press.txt), in Chromium and Firefox. At the base, the same key fires a trusted `click` whose target is the item. A native button's access key fires its `click` in the same probe. WebKit wasn't read: the probe's keys reach no access key there, also not a native button's.
- **What it comes from.** The browser dispatches an access key's `click` at the item itself. It is trusted, its target is the item, and its path doesn't pass through the native element, which is the test for the space.
- **What it violates.** RD-220 property 2 is about a click on the space, which this isn't, and RD-220 says that an item without `actions` has no space. A page whose button item runs its action from the item's `click` loses the keyboard shortcut, and a listener on the list hears a click on no item.
- **Required property.** A `click` that the browser fires at the item without a press on the space stays the item's.
- **The same test on another case.** A page's own `padding` on an item without `actions` is taken as the space: the G lines, in the three engines. At the base, a press there fires the item's `click` and focuses it, without activating the native element. Whether the package supports such a padding is the architect's to say.

### feature-3, tier A, rare: a press on the space activates an activatable ancestor twice

- **Current behavior.** With the list inside a `<summary>`, a press on the item's space leaves the `<details>` closed. At the base, it opens it.
- **Evidence.** The L lines, in the three engines. The listener on the `summary` hears one `click`, and the `details` ends closed.
- **What it comes from.** Stopping the browser's `click` doesn't stop the activation of an ancestor that it goes through. The `click` that the parent gets then activates it again.
- **What it violates.** RD-220 property 2 has the parent's `click` _in the place_ of the browser's. RD-220's costs name the order of the two clicks for a capture listener, and not a second activation.
- **For the architect:** whether the decision takes this as a cost. A list in a `summary` is unusual, and I read no other ancestor.

### feature-4, tier B, rare: a capture listener added to the item before its upgrade hears the click on the space

- **Current behavior.** The JSDoc of `useInteractiveListItemBehavior` and RD-220 property 2 say that no listener on the item hears it. A capture listener that the page added before the element was upgraded, as on server-rendered markup whose script loads later, runs before the item's own and hears it.
- **Evidence.** The U lines, in the three engines. At the base, that listener hears nothing.
- **Why it matters.** `useClickActivation` in `packages/core` has the same limit and its JSDoc states it. Here the text says the opposite.
- **For the architect:** the property's text, or the limit stated beside it.

## What was proved

- **Property 1.** With `none` on the item or on an ancestor, neither a press on the native element nor one on the action fires `pointerdown` or `click` on the item or focuses anything. A page's own `auto` or `none` on one action applies to that action alone (the P lines).
- **Properties 2 and 3,** except as in the findings: the trailing space, the gap, and a press across the label and an action. A press from one action to another isn't the item's click either, and goes to the list. RD-220 doesn't name that case, and it agrees with its rule.
- **Property 4.** `click()` stays the item's. Enter on the native element still activates it.
- **The sortable list.** A mouse drag from the trailing space lifts an item without a handle, and lifts nothing with one.
- **The deviation, `?.` for `!`,** does what the record says: when a capture listener on the document removes the item, there is no error and no `click` for the list, in the three engines (the H lines). At the base, the list hears one there. It is sound, and no row reads it.
- **The JSDoc of `useSwitchBehavior`** is true: `writeFormValue` runs on a change of `checked` and of `value`, and writes `value`, or `on` without one, or nothing while the switch isn't checked.

## Mutations

**Repeated in the three engines** ([readings](checks/mutations.txt)), each failing the same rows in each engine: the sheet's rules back (11 rows), no cancelled `mousedown` (4), the click not stopped (9), no click for the parent (6), the space without the slot's box (4), `click()` treated as a user's (2), and a click without the browser's values (2). The counts are those of the implementer's Chromium record.

**Read from the implementer's record:** the sheet alone, `stopPropagation` in place of `stopImmediatePropagation`, the click listener outside the capture phase, and the run at the base.

## Scope

- **Run:** all of `tests/list` unmutated in Chromium, 1147 passed. The 38 rows on an item with actions also pass unmutated in Firefox and WebKit, locally.
- **Baselines:** no proposal exists at the reviewed head, and the plan expects none. Nothing was inspected. The visual rows are `verify`'s, which was still running.
- **Not covered:** touch input, Safari, and assistive technology. WebKit here is Playwright's. The sizes in the implementer's record weren't measured again; `measurements` passed.
