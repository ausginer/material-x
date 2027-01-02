# The focus of a control inside a component of a prerendered element

Implements [#1398](https://github.com/ausginer/material-x/issues/1398), revision 1, in `packages/core/src/controllers/useShadowDOM.ts` alone. `@ydinjs/core` has no new export, and no component has code for this.

## The repair

An upgrade reads the place of the focused control before it replaces the root, and a microtask focuses the control at that place in the new tree.

- **The place goes through the roots of the components inside,** so it names the control and not only its component.
- **A module variable keeps the host and the place until the microtask has run.** When the outer element upgrades first, its root holds that host, and the outer element takes the focus over with a place that starts at its own root. The inner element's microtask then does nothing.
- **The microtask finds the control, not the constructor.** By then the components of the new tree are defined, also when the outer element was defined before them in the same task.
- **After the microtask the variable is empty,** so a focus that was lost in a later task isn't given back.
- **The page's own focus wins.** An upgrade that removes the focused control leaves the document with nothing focused, so a focused element means that the page's script has moved the focus since. The code reads that in two places:
  - **The microtask** focuses nothing when the document has a focused element.
  - **An outer element's upgrade** takes the focused element of its root before the pending focus. Without this, a move to another control inside the outer element is lost, because that upgrade removes the other control too, and the microtask then finds nothing focused.

It differs from the scratch change in `probes/carry.patch.txt` in two ways: the place is one flat list of indices, and a microtask whose focus was taken over does nothing. The second keeps the focus when microtasks define the elements. A row reads that.

## Properties

| Property | Rows | On `main`'s source |
| --- | --- | --- |
| 1 | Core: two and three elements deep, in one task and in a task each; definitions in microtasks; another element defined later in the task | Each fails |
| 1 | `mx-split-button`: the leading and the trailing button keep the focus, and Enter presses them | Each fails |
| 2 | Core: the outer element first, in one task | Passes |
| 3 | Core: the focus on a control of the page before the outer definition, in a later task | Passes |
| 3 | Core, in one task: the page's control between the definitions, and after them; the other control inside, between them | Passes, and fails at `096d4b93f` |
| 3 | Core, in one task: an element with no component inside, and then the page's control | Fails, and at `096d4b93f` too |
| 3 | Core, beyond the issue's list: the component around the upgraded one gets the focus itself, between the definitions | Passes, and fails at `096d4b93f` |
| 4, 6 | The JSDoc of `useShadowDOM` |  |
| 5 | Left out, because #939 isn't on `main` |  |

The rows pass in Chromium, Firefox and WebKit, and fail on `main`'s source in each of the three as the table says. The eleven mutations each fail at least one row in Chromium, and the four that are about a focus that moved, or that was lost, do in Firefox and WebKit too. With the check in the microtask alone, the row of the other control inside fails, and no other. All of it is in [`checks/witnesses.txt`](checks/witnesses.txt).

**Property 5 is owed by the unit that merges second.** Its rows are for a prerendered `mx-time-picker`, in `packages/material-x/tests/time-picker/time-picker-prerendered.browser.test.ts`: the minute keeps the focus in `scroll` and in `input`, and in `input` a digit typed after the upgrade goes into the minute.

`serializePrerendered` in `tests/support/frame-page.ts` now serializes the roots of the components inside too. Its code is the same as on `material-x/time-pickers-1`, so the two branches change the same lines there.

## What it costs at each upgrade

**Bytes:** the module alone, bundled and minified with rolldown, goes from 514 to 764 B, from 338 to 443 B with gzip and from 284 to 386 B with brotli. Of that, the page's own focus costs 75, 24 and 17 B. A bundle has it once, whatever the number of components.

**Work when nothing has the focus,** by reading the code and not by a timing:

- **An element that a script creates, or one with no declarative root:** the same as before, one read of `shadowRoot`.
- **A prerendered element:** two reads of `activeElement`, where there was one, and one of the module variable. No microtask, and no allocation, where `main`'s source allocates an empty array.

**Work when a prerendered control has the focus:** from its upgrade until its microtask, each other prerendered element that upgrades also calls `getRootNode()` once. Only the elements around the control compute a place. The microtask reads the document's `activeElement` once.

## Limits

- **An outer element defined in an earlier task than the components inside still loses the focus,** as property 4 says. A module of the package can't do that.
- **When the component's new tree has no element at the control's place, nothing gets the focus.** On `main`, the component itself got `focus()` when it was defined first in its own task. The JSDoc states the condition.
- **When the new tree has another control at that place, that control gets the focus,** as on `main`. The JSDoc says that nothing gets the focus then, because property 4 dictates that sentence. The question went to the architect on 2027-01-02, with a wording that holds: _"Without the first one, nothing gets the focus, or another control at that place does. Without the second one, nothing gets it."_
- **A script that focuses an element and then calls `blur()` in the task of the definitions** leaves the same state as the upgrade does, so the control gets the focus back. Property 3 leaves that case out.
- The built site, Safari and a screen reader weren't read.

## Checks

Core's whole suite (673 rows), and the split button's file with the two others that use `serializePrerendered` (187 rows), pass in Chromium, Firefox and WebKit. On the feature proof's page, whose modules move the focus, the page's `<input>` keeps it in the three engines, with `mx-split-button` and with `mx-button`. The typecheck of core and of material-x, the JSDoc examples, lint and format pass. The scan for legacy patterns has no finding.
