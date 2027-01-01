# The focus of a control inside a component of a prerendered element

Implements [#1398](https://github.com/ausginer/material-x/issues/1398), revision 0, in `packages/core/src/controllers/useShadowDOM.ts` alone. `@ydinjs/core` has no new export, and no component has code for this.

## The repair

An upgrade reads the place of the focused control before it replaces the root, and a microtask focuses the control at that place in the new tree.

- **The place goes through the roots of the components inside,** so it names the control and not only its component.
- **A module variable keeps the host and the place until the microtask has run.** When the outer element upgrades first, its root holds that host, and the outer element takes the focus over with a place that starts at its own root. The inner element's microtask then does nothing.
- **The microtask finds the control, not the constructor.** By then the components of the new tree are defined, also when the outer element was defined before them in the same task.
- **After the microtask the variable is empty,** so a focus that has moved since stays where it is.

It differs from the scratch change in `probes/carry.patch.txt` in two ways: the place is one flat list of indices, and a microtask whose focus was taken over does nothing. The second keeps the focus when microtasks define the elements. A row reads that.

## Properties

| Property | Rows | On `main`'s source |
| --- | --- | --- |
| 1 | Core: two and three elements deep, in one task and in a task each; definitions in microtasks; another element defined later in the task | Each fails |
| 1 | `mx-split-button`: the leading and the trailing button keep the focus, and Enter presses them | Each fails |
| 2 | Core: the outer element first, in one task | Passes |
| 3 | Core: the focus on a control of the page before the outer definition | Passes |
| 4 | The JSDoc of `useShadowDOM` |  |
| 5 | Left out, because #939 isn't on `main` |  |

The rows pass in Chromium, Firefox and WebKit, and fail on `main`'s source in each of the three as the table says. The eight mutations each fail at least one row in Chromium. Both are in [`checks/witnesses.txt`](checks/witnesses.txt).

**Property 5 is owed by the unit that merges second.** Its rows are for a prerendered `mx-time-picker`, in `packages/material-x/tests/time-picker/time-picker-prerendered.browser.test.ts`: the minute keeps the focus in `scroll` and in `input`, and in `input` a digit typed after the upgrade goes into the minute.

`serializePrerendered` in `tests/support/frame-page.ts` now serializes the roots of the components inside too. Its code is the same as on `material-x/time-pickers-1`, so the two branches change the same lines there.

## What it costs at each upgrade

**Bytes:** the module alone, bundled and minified with rolldown, goes from 514 to 689 B, from 338 to 419 B with gzip and from 284 to 369 B with brotli. A bundle has it once, whatever the number of components.

**Work when nothing has the focus,** by reading the code and not by a timing:

- **An element that a script creates, or one with no declarative root:** the same as before, one read of `shadowRoot`.
- **A prerendered element:** one read of `activeElement`, as before, and one of the module variable. No microtask, and no allocation, where `main`'s source allocates an empty array.

**Work when a prerendered control has the focus:** from its upgrade until its microtask, each other prerendered element that upgrades also calls `getRootNode()` once. Only the elements around the control compute a place.

## Limits

- **An outer element defined in an earlier task than the components inside still loses the focus,** as #1398 says under _Not read_. A module of the package can't do that.
- **When the component's new tree has no element at the control's place, nothing gets the focus.** On `main`, the component itself got `focus()` when it was defined first in its own task. The JSDoc states the condition.
- The built site, Safari and a screen reader weren't read.

## Checks

Core's whole suite in Chromium (667 rows), the two other files that use `serializePrerendered` in Chromium (69 rows), the typecheck of core and of material-x, the JSDoc examples, lint and format pass. The scan for legacy patterns has no finding.
