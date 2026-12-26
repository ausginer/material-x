# Date pickers, unit 1: `mx-modal-date-picker` — implementation report

By the implementer, on the coordinator's task for #936, by unit 1 of the [plan](date-pickers-plan.md#work), against [`repo:RD-217`](../decisions/RD-217.md) and [`repo:RD-218`](../decisions/RD-218.md). The element, its rows with their witnesses, its documentation and the site's page are here. The field and the range dialog are units 2 and 3.

## What there is

- **The element,** in `packages/material-x/src/date-picker/`: `modal-date-picker.ts`, the shared parts that it needs of prototype P2, its styles, its stories and its page `modal-date-picker.mdx`.
- **Core:** the types of an attribute's converter also take an object, so that a converter can read a date (`attribute.ts`, `useAttributes.ts`, `attribute-traits.ts`). Nothing changes at run time.
- **The rows,** in `packages/material-x/tests/date-picker/`, and the element's lines in the package's suites and lists.
- **The site's page** _Date pickers_, with its rows.

## What the plan didn't state

- **A page's write to an open dialog.** A write of another date replaces the selection in progress and the typed text. A write of the same date changes nothing (DP-38, DP-39). A write of `min`, `max` or `isDateDisabled` redraws in place. The typed text gets a new format only when the locale changes.
- **`value`, `min` and `max` are the element's own accessors,** and the shared trait holds `mode` and the two texts. The trait flattener refuses `super.min` in the component's class.
- **What P2 had and this unit leaves out:** the part `months`, which no record named; the branches for a range; and the link of the selection through the context, which unit 2 needs first. P2's three traits are one.
- **Two actions that don't fit** in one row stack by `flex-wrap: wrap-reverse`, so the confirm action is above and Tab still reaches the cancel action first (DP-36).
- **DP-46 has a row for a selected day too.** In the typed view, the witness changes nothing in Chromium and Firefox, and fails in WebKit. On a day, it fails in Chromium.
- **The fixture of the site's roadmap** takes _Side sheets_ as its component without an element. #937 has to take another one.
- **The titles of the stories** follow `repo:RD-258`, on the coordinator's word of 2026-12-26, before that record is on `main`.

## The witnesses

Each change below was made alone and restored, and the row that it names failed. In Chromium, unless the line says otherwise.

| Rows | Changes |
| --- | --- |
| DP-1, DP-3 to DP-5, DP-7, DP-9 to DP-12, DP-14 to DP-17 | 35 changes, one or more for each row |
| DP-20 to DP-22, DP-25, DP-31, DP-32, DP-35 to DP-41 | 18 changes, one or more for each row |
| DP-2 | `DateInput` also takes a `Date`: the typecheck reports the three unused `@ts-expect-error` lines |
| DP-46 | the default action of Enter is left: on a day in Chromium, in the text field in WebKit |
| DP-48 | the closing ends at once: Chromium. The transition alone, without the animation: Firefox and WebKit |
| DP-49, DP-50 | no reaction to a disconnection, a closing at each move, the state written before the opening, another color of the scrim |
| DP-51 | a media query in place of the container: Firefox and WebKit |

**Two changes fail nothing in Chromium,** as the plan's table expects of them: DP-48's transition alone, and DP-51's media query. That is why those rows need the other engines.
