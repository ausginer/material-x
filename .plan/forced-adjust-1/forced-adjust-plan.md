# Chromium paints a page's colors in an element that becomes selected (#1401)

**Written 2027-01-01 by the architect, on `material-x/forced-adjust-1` at `ec2a7c1d3`.** The contract is [#1401](https://github.com/ausginer/material-x/issues/1401) at revision 1, with [`repo:RD-127`](../decisions/RD-127.md) property 3 and [`repo:RD-299`](../decisions/RD-299.md).

**This plan goes to an implementer.** The repair is small and in one package, but no sheet of the project has a declaration whose only purpose is that the browser paints again. So it doesn't meet the condition for [one architect session](../../.agents/docs/agent-workflow.md#one-architect-session-for-a-whole-unit).

## What was found

- **The cause is a missing paint,** and not a wrong style. The [readings](checks/declarations.txt) have the numbers and the lines of Chromium's source.
- **Seven elements have it, not five.** `mx-navigation-item` and `mx-filter-chip` have it with content that the first readings didn't have. Amendment 1 of #1401 says so.
- **The first readings** and their probes come to `main` with #1402, in this directory. This branch has only the new ones, under other names.

## The approach

Add `color-interpolation: auto` beside `forced-color-adjust: none` in the rules that `RD-299` property 3 names. `RD-299` has the reason and the rejected forms.

| Sheet, under `packages/material-x/src/` | The part |
| --- | --- |
| `list/styles/item/interactive-box.styles.css` | The selected item's slots |
| `select/styles/option/main.styles.css` | The selected option's slots |
| `button/styles/default/main.styles.css` | The checked container |
| `navigation/styles/item/main.styles.css` | The selected icon, and the horizontal label: two rules |
| `chip/styles/filter/main.styles.css` | The selected container |

The probe added the declaration to the slots in every element. In the switch buttons and the chip the rule is on the container, which passes it on, and the rows have to show that form. They also have to show that the build keeps the declaration.

Each place has a comment that says why the declaration is there, because a reader would otherwise remove it.

## The rows

Each row selects an element after it was painted, and compares its picture with that of an element built selected. `capture()` in `tests/browser.ts` reads the pixels. They run under emulated forced colors, beside the rows of `RD-127` in `tests/forced-colors/forced-colors.spec.browser.test.ts`. Only Chromium shows the fault, and the other engines are expected to pass before the repair too.

- **A row needs content that fails today.** Some pairs pass without the repair, because something else paints the content: a box in the list item's `lead` slot, for example. The first column of the readings tells which fail.
- **For the navigation item:** an `mx-icon` with a color and a `FILL` of the page, and an `mx-icon` in the label of a horizontal item.
- **For the filter chip:** the three contents in the label, beside an `mx-icon` in the `icon` slot.
- **The state before the change has to be painted first.** Otherwise the browser paints once, in the selected state, and the row passes without the repair.
- **Mutations for the report:** each of the six declarations removed, with the row that fails.

No baseline changes, because an element that is built selected is drawn as before.

## The text for page authors

**On the component pages, with this unit:** under forced colors, a selected element keeps the colors that the page gives its content, and the page gives that content system colors under `@media (forced-colors: active)`, such as `HighlightText`, or `Canvas` when the element is disabled. It goes in _Accessibility_ on the pages of the switch button, the switch icon button, the select, the navigation bar, the navigation rail and the filter chip, each in the words of its element. `list.mdx` has no such section, so it gets one.

**In the project documents, later:** [accessibility.md](accessibility.md) is the input for a documentation pull request. It also has the rule for `CONTRIBUTING.md`.

## The expressive fields (#1300)

`RD-295` redraws the select's field and leaves its open menu as it is, by its plan. So #1300 isn't expected to change the option's sheet, and the two meet only in `select.mdx` and the test files of forced colors. Either can merge first. If #1300 does change the option's selected rule, the declaration stays beside `forced-color-adjust: none`, and the option's rows of this unit show whether it did.

## Limits

Chrome and Edge on Windows with a real contrast theme weren't read, and neither was WebKit. A report to Chromium is the owner's to decide, and the repair doesn't wait for it.
