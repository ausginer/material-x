A pointer press on a disabled list link item moves focus to it, and a press on a disabled link button will do the same once #167's repair lets the press reach it. When done, a press on a disabled link item or link button, disabled by its own attribute or by its button group, leaves focus off it and fires no focus event on it, and its link stays out of the tab order. Size: large.

## What happens

Read at `6579daf5c` in Chromium, Firefox and WebKit, which agree:

- **After a pointer press and release on a disabled `mx-list-link-item`** in an `mx-list`, `document.activeElement` is the item, and a `focusin` targeted at it reaches a listener on a wrapper `<div>`.
- **A press on a disabled `mx-link-button` doesn't focus it,** alone or in a disabled `mx-button-group`, only because the press passes through it (#167). With #167's `pointer-events: none` removed from the disabled sheet, the press focuses it, alone and in the disabled group.
- **`focus()` focuses a disabled `mx-list-link-item` and a disabled `mx-link-button`,** alone and in a disabled group. It doesn't focus a disabled `mx-button`.
- **The cause:** `useDisableableLinkable` in `packages/core/src/traits/linkable.ts` removes the disabled anchor's `href` and sets its `tabIndex` to −1. That takes the anchor out of the tab order and leaves it focusable by a pointer and by `focus()`.
- **Two repairs hold,** each read with #167's rule removed: (a) an anchor without `href` has no `tabindex`; (b) an anchor without `href` keeps `tabindex="-1"` and cancels its `mousedown`. With either, a press focuses neither element. With (a), focus goes from the element that had it to `body`, as a press on a disabled native button moves it, and `focus()` leaves focus where it was. With (b), focus stays on the element that had it, and `focus()` focuses the disabled element.

## Why it is a problem

`mx-list-link-item` documents `disabled` as _"Disables navigation and focus"_, and a press can't focus a disabled native control. A consumer's `focus` and `focusin` handlers run for a disabled item, and the next <kbd>Tab</kbd> starts from it.

## Required property

No decision states these properties. _The elements_ are every adopter of `useDisableableLinkable`: `mx-list-link-item` disabled by its own `disabled`, and `mx-link-button` disabled by its own `disabled` and by the `disabled` of a button group that it is in.

1. In each engine at `repo:RD-20`'s floor, after a pointer press and release at the centre of a disabled element, `document.activeElement` isn't the element, and no `focus` or `focusin` event targets it. Witness: a row for each element and source, with a listener on a wrapper `<div>`. It fails at `6579daf5c` in each engine for `mx-list-link-item`. For `mx-link-button`, alone and in a disabled `mx-button-group`, it fails in each engine once #167's property 1 holds and this property's repair is reverted.
2. The anchor of a disabled element is out of the tab order, and the repair is in `useDisableableLinkable`, which both elements share. No witness is owed: it holds at `6579daf5c`, and #404's rows read the anchor's `tabindex`.

## Evidence

- At `6579daf5c`, on `material-x/disabled-press-1`: the [probe](https://github.com/ausginer/material-x/blob/material-x/disabled-press-1/.plan/disabled-press-1/probes/disabled-press.browser.test.ts.txt), its [reading](https://github.com/ausginer/material-x/blob/material-x/disabled-press-1/.plan/disabled-press-1/checks/disabled-press.txt) in its four modes, and its [summary](https://github.com/ausginer/material-x/blob/material-x/disabled-press-1/.plan/disabled-press-1/checks/disabled-press-summary.txt).
- The plan: [`disabled-press-plan.md`](https://github.com/ausginer/material-x/blob/material-x/disabled-press-1/.plan/disabled-press-1/disabled-press-plan.md).

## Not read

Touch and pen, whose `mousedown` comes after the press; Safari; `mx-link-button` in a disabled `mx-connected-button-group`; a screen reader's reading of the disabled anchor.

## Questions

**Q1: does `focus()` still focus a disabled link element?**

- **(a) No.** The anchor of a disabled element has no `tabindex`, so neither a press nor `focus()` focuses it, as for a disabled native button. A property is added: after `focus()` on a disabled element, focus is where it was. Its witness: the row fails at `6579daf5c` for both elements. **Cost:** #404's property 1, closed, gives the anchor `tabindex="-1"`, and its rows change to read no `tabindex`. An element that has focus when it is disabled loses it to `body`.
- **(b) Yes. Recommended.** The anchor keeps `tabindex="-1"`, and the repair cancels the press's `mousedown`. #404's property 1 and its rows stand, and an element that has focus when it is disabled keeps it. It is the choice of [`repo:RD-61`](https://github.com/ausginer/material-x/blob/main/.plan/decisions/RD-61.md) property 3 for a disabled handle, which accepts that `focus()` reaches it. **Cost:** `mx-list-link-item`'s JSDoc says that `disabled` disables focus by <kbd>Tab</kbd> or a press, where it says that it disables focus.

Revision 1

— ARCHITECT