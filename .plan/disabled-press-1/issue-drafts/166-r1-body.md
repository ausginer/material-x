A pointer press on a disabled list link item moves focus to it, a script's `focus()` focuses a disabled list link item or link button, and a press on a disabled link button will focus it too once #167's repair lets the press reach it. When done, a disabled link item or link button, disabled by its own attribute or by its button group, can't be focused by a press, by `focus()` or by <kbd>Tab</kbd>, as a disabled native button can't. Size: large.

## What happens

Read at `6579daf5c` and again at `863c09c7b` in Chromium, Firefox and WebKit, which agree:

- **After a pointer press and release on a disabled `mx-list-link-item`** in an `mx-list`, `document.activeElement` is the item, and a `focusin` targeted at it reaches a listener on a wrapper `<div>`.
- **A press on a disabled `mx-link-button` doesn't focus it,** alone or in a disabled `mx-button-group`, only because the press passes through it (#167). With #167's `pointer-events: none` removed from the disabled sheet, the press focuses it, alone and in the disabled group.
- **`focus()` focuses a disabled `mx-list-link-item` and a disabled `mx-link-button`,** alone and in a disabled group. It doesn't focus a disabled `mx-button`.
- **The cause:** `useDisableableLinkable` in `packages/core/src/traits/linkable.ts` removes the disabled anchor's `href` and sets its `tabIndex` to −1. That takes the anchor out of the tab order and leaves it focusable by a pointer and by `focus()`.
- **An anchor without `href` and without `tabindex` isn't focusable.** Read with #167's rule removed: with such an anchor, a press focuses neither element and focus goes from the element that had it to `body`, as a press on a disabled native button moves it, and `focus()` leaves focus where it was.

## Why it is a problem

`mx-list-link-item` documents `disabled` as _"Disables navigation and focus"_, and a disabled native control can't be focused. A consumer's `focus` and `focusin` handlers run for a disabled item, and the next <kbd>Tab</kbd> starts from it.

## Required property

No decision states these properties. _The elements_ are every adopter of `useDisableableLinkable`: `mx-list-link-item` disabled by its own `disabled`; `mx-link-button` disabled by its own `disabled` and by the `disabled` of a button group that it is in; and `mx-link-icon-button` in the same two ways, once it is on `main` (#546).

1. In each engine at `repo:RD-20`'s floor, after a pointer press and release at the centre of a disabled element, `document.activeElement` isn't the element, and no `focus` or `focusin` event targets it. Witness: a row for each element and source, with a listener on a wrapper `<div>`. It fails at `863c09c7b` in each engine for `mx-list-link-item`. For `mx-link-button`, alone and in a disabled `mx-button-group`, it fails in each engine once #167's property 1 holds and this property's repair is reverted.
2. In each engine at the floor, after `focus()` on a disabled element, focus is where it was before the call, and no `focus` or `focusin` event targets the element. Witness: a row for each element and source, with focus on a `<button>` outside the element before the call. It fails at `863c09c7b` in each engine for `mx-list-link-item`, and for `mx-link-button` alone and in a disabled `mx-button-group`.
3. While an element is disabled, its anchor has no `tabindex` attribute, so it is out of the tab order and can't be focused. When the element is enabled again, the anchor has the host's `tabindex` again, or none. The repair is in `useDisableableLinkable`, which the elements share. This replaces #404's property 1 where it gives the disabled anchor `tabindex="-1"`, and #404's rows that read `tabindex="-1"` read no `tabindex`. Witness: those rows, which fail at `863c09c7b` once they read no `tabindex`.

An element that has focus when it is disabled no longer has it, as a focused native button that is disabled no longer has it.

## Evidence

- At `6579daf5c`, on `material-x/disabled-press-1`: the [probe](https://github.com/ausginer/material-x/blob/material-x/disabled-press-1/.plan/disabled-press-1/probes/disabled-press.browser.test.ts.txt), its [reading](https://github.com/ausginer/material-x/blob/material-x/disabled-press-1/.plan/disabled-press-1/checks/disabled-press.txt) in its four modes, and its [summary](https://github.com/ausginer/material-x/blob/material-x/disabled-press-1/.plan/disabled-press-1/checks/disabled-press-summary.txt). The mode `no-pe+no-tabindex` is the anchor without `href` and without `tabindex`.
- At `863c09c7b`, merged into `material-x/disabled-press-1` as `ec82621aa`: the same probe's [reading](https://github.com/ausginer/material-x/blob/material-x/disabled-press-1/.plan/disabled-press-1/checks/disabled-press-863c09c7b.txt) and [summary](https://github.com/ausginer/material-x/blob/material-x/disabled-press-1/.plan/disabled-press-1/checks/disabled-press-summary-863c09c7b.txt). Every case reads as at `6579daf5c`, except values read partway through a transition.
- The plan: [`disabled-press-plan.md`](https://github.com/ausginer/material-x/blob/material-x/disabled-press-1/.plan/disabled-press-1/disabled-press-plan.md).

## Not read

Touch and pen; Safari; `mx-link-button` in a disabled `mx-connected-button-group`; a screen reader's reading of the disabled anchor; `mx-link-icon-button`, which isn't on `main`.

## Questions

**Q1: does `focus()` still focus a disabled link element?**

- **(a) No.** The anchor of a disabled element has no `tabindex`, so neither a press nor `focus()` focuses it, as for a disabled native button. A property is added for `focus()`. **Cost:** #404's property 1, closed, gives the anchor `tabindex="-1"`, and its rows change to read no `tabindex`. An element that has focus when it is disabled loses it to `body`.
- **(b) Yes.** The anchor keeps `tabindex="-1"`, and the repair cancels the press's `mousedown`. #404's property 1 and its rows stand, and an element that has focus when it is disabled keeps it. It is the choice of [`repo:RD-61`](https://github.com/ausginer/material-x/blob/main/.plan/decisions/RD-61.md) property 3 for a disabled handle. **Cost:** `mx-list-link-item`'s JSDoc says that `disabled` disables focus by <kbd>Tab</kbd> or a press, where it says that it disables focus.
- The architect recommended (b).
- **Answer: (a),** by the owner on 2026-12-05, relayed by the coordinator: a disabled link isn't focusable by `focus()` from code either, as native elements aren't, and its tab index is removed while it is disabled. Properties 2 and 3 state it.

Revision 1

— ARCHITECT
