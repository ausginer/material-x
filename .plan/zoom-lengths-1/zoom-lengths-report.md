# Registered numbers in place of registered lengths (#1201): the report

**Implemented 2026-12-28 by the implementer, on `material-x/zoom-lengths-1`,** from `main` at `6f5c959b2`, on the coordinator's task for #1201 r1, [`repo:RD-265`](../decisions/RD-265.md) and, for the list items, [`repo:RD-266`](../decisions/RD-266.md).

## What changed

- **The button family and `mx-switch`** register each corner, inline space and size as a `<number>`, the length divided by `1px`, and the sheets multiply it by `1px`. This is `RD-265` property 3's form. An icon button's margin in a toolbar reads two of these values, so it multiplies them too.
- **The interactive list items** do the same for the corner of a state. A percentage can't be divided by `1px`, so the container draws `--md-list-item-container-shape` as it is:
  - While a page sets the shape, `border-radius` has the corner's transition and the two numbers have none. While it doesn't, the numbers have it and `border-radius` has 0s. A press doesn't move a public shape, so no transition smooths the spring.
  - `--_public-shape-set`, a registered `<time>`, tells the two apart. The sheet gives it the public shape with the fallback `0s`. A shape isn't a time, so a set one is invalid there and the property takes its initial `1s`. A test by division fails in Chromium, which computes `50% / 1px` as 50.
  - The two groups of transitions never run together, because WebKit then draws the end value of `border-radius` at once.

## Property 1: a page with a `zoom`

`tests/zoom.browser.test.ts` compares each component at `zoom: 1.5` with itself at `zoom: 1`, at rest, at 50 and 139 ms of a press, and at the same times of a change of selection or opening. Its 60 rows pass in Chromium, Firefox and WebKit. With `main`'s source all 60 fail in Firefox. `tests/registered-lengths.node.test.ts` finds no registered length in `src`, and fails with `main`'s source.

## Property 2: at `zoom: 1`

[`checks/zoom-one.txt`](checks/zoom-one.txt) compares 595 states before and after in each engine. The button family and the switch draw the same in every one. The list items draw the same but for two cases, and `RD-266` accepts both:

1. **A page removes a shape that has a percentage** (`RD-266` property 5). The corner no longer moves from the percentage. That part goes at once, and the state's own length moves in from 0, or in Chromium from the percentage's number as px. Setting a shape, changing between two set shapes and removing a length all move as before.
2. **In WebKit, a public shape changes while a press runs, on an item with content in `actions`** (`RD-266` property 6). The new value comes at once. There the press moves on the element that draws the corner, so it looks like the WebKit fault of #1177. This wasn't isolated.

**Present rows that changed:** the helpers that read a registered value read a number, and the row on the list item's transitions names `border-radius` with 0s. New rows hold a change of the public shape between lengths and percentages, the setting of a length where there was none, and the removal of a length.

## Property 3: Mozilla

**Mozilla has a report already,** bug 2105683 of 2026-12-15, for a length in `em` inside `calc()`. [`mozilla-comment.md`](mozilla-comment.md) widens it, with [`mozilla-page.html`](mozilla-page.html). The owner sends it.

## Mutations

[`checks/mutations.txt`](checks/mutations.txt) names every row that fails.

| Mutation                                     | Engine   | Rows that fail |
| -------------------------------------------- | -------- | -------------- |
| all three components as on main              | chromium | 1              |
| all three components as on main              | firefox  | 60             |
| border-radius always has the corner duration | chromium | 16             |
| the numbers always have the corner duration  | webkit   | 8              |
| the public shape only through the numbers    | chromium | 16             |
| the public shape not in the numbers          | chromium | 4              |
| the icon button's margin without 1px         | chromium | 11             |
| border-radius has no transition              | chromium | 16             |

## Other checks

- The tests of the buttons, groups, list, switch and toolbars, and the package's rows on private properties, reduced motion and first paint, pass in Chromium: 66 files, 3346 tests.
- In Firefox and WebKit, the changed files and four of their neighbours pass: 7 files, 264 tests.
- The four rows on the setting of a length came after those runs. With them, `list-item-press.spec` passes in the three engines, 59 tests in each.
- Typecheck, format and lint pass, and the legacy scan has no finding.
- [Size](checks/size.txt): a list item grows by 0.05 to 0.06 kB, and the other components move by 0.07 kB or less either way.

## The zoom's factor

In Firefox a CSS value has it: `calc(100px / var(--l))`, with `--l` a registered `100px`, is 0.667 at `zoom: 1.5` and 1 in the other engines ([probe](probes/shape-forms.mjs.txt)). `RD-265` records it, and its rejection of a counter-scale stands.

## Not read

Firefox outside Playwright, and Safari.
