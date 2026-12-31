# Unit 6: the select, the dialog and the shared hooks, implemented

**By the implementer, 2026-12-23, on `material-x/select-hooks-1`,** from `main` at `c0c661a77`. It implements [`repo:RD-205`](../decisions/RD-205.md) and [`repo:RD-206`](../decisions/RD-206.md) for the select, and [`repo:RD-207`](../decisions/RD-207.md) properties 1 to 3, as the [plan](owner-review-plan.md#unit-6-the-select-the-dialog-and-the-shared-hooks) gives them. Its pull request is #996.

## What changed

- **The select's constructor finds the elements and connects hooks.** `useSelection`, `useListbox`, `useSelectKeyboard` and `useSlottedReferences` are in `select/hooks/`.
- **`useFormStateRestore`** is a public entry of `@ydinjs/core`. The select, `SwitchCore.ts` and `CheckableCore.ts` use it.
- **`useDefaultAttributes`** is in material-x's `core/utils/`. The select, the menu, the menu item and `CheckableCore.ts` use it.
- **`isCharacter`** is in `menu/utils.ts`, for the menu and the select.
- **The select and the dialog list the `aria-*` names that they read in `observedAttributes`,** and `cem.config.ts` leaves those names out of the manifest. The manifest's attributes are the same as before.

## Where the plan didn't hold

- **The select also describes itself by a tooltip's text** (`repo:RD-223`, #971), which came after the plan. `useSlottedReferences` takes that value too, and sets the name and the description apart, so a change of one doesn't write the other.
- **The clean-up after options that left stays in one part.** The withdrawal takes an option's states back, as the plan says, and unit 4 had already removed that clean-up. The combobox would still have the option as its active descendant, so `useSelection` clears it. No row covered that, and one does now.
- **`useSelection` returns two functions more than the plan's table,** `getLabel` and `giveTo`. `ActiveDescendant` stays in the constructor, as the plan says, and since unit 4 it reaches an option only through the select's link, which `useSelection` holds. The typeahead reads the label through the same link.
- **The prototype's keyboard dropped `Alt+Space` while the menu is open,** which chooses the active option on `main`. The unit keeps it (RD-205 property 8). No row reads it.

## What a page can see

- `@ydinjs/core/controllers/useFormStateRestore.js`.
- A change of a select's `aria-label`, `aria-labelledby` or `aria-describedby`, or of a dialog's `aria-label`, switches between the page's name or description and the slot's at once, also out of the document. Before, that took a microtask, or the next connection.

## Size

`complete` goes from 56,559 to 56,596 B, 37 more, `mx-select` alone grows by 57 B and `mx-dialog` alone shrinks by 52 B. The [readings](checks/unit-6.txt) have every row that differs.

## Verification

- **Chromium:** material-x's behaviour rows, 5580 passing, 22 skipped and one failing, which is the row below; its spec rows, 4198 passing and one skipped; core's 569 rows. **Node:** material-x's 598 rows.
- **Mutations:** eight, each caught ([readings](checks/unit-6.txt)).
- The `traits-baseline` snapshot changes by the four added names alone.
- The root `just lint`, `just typecheck` and `just fmt-check` exit 0.
- Not run locally: Firefox, WebKit, the visual rows and the documentation site, which CI runs. No baseline changes are expected.
- _secondary tabs in a primary tab’s panel, during the motion_ in `tabs-reduced-motion.browser.test.ts` failed in the whole run and in 1 of 3 runs of its file. It fails at times without this unit too ([readings](checks/unit-4-tabs-flake.txt)).
