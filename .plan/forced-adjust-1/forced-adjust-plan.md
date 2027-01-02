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

**On the component pages, with this unit:** under forced colors, a selected element keeps the colors that the page gives its content, and the page gives that content `color: inherit` under `@media (forced-colors: active)`, and `background: none` when it is text on a background of the page's. [The rulings](#rulings-on-the-feature-proof-2027-01-02) have the exact sentences and say what this replaced. It goes in _Accessibility_ on the pages of the switch button, the switch icon button, the select, the navigation bar, the navigation rail and the filter chip, each in the words of its element. `list.mdx` has no such section, so it gets one.

**In the project documents, later:** [accessibility.md](accessibility.md) is the input for a documentation pull request. It also has the rule for `CONTRIBUTING.md`.

## The expressive fields (#1300)

`RD-295` redraws the select's field and leaves its open menu as it is, by its plan. So #1300 isn't expected to change the option's sheet, and the two meet only in `select.mdx` and the test files of forced colors. Either can merge first. If #1300 does change the option's selected rule, the declaration stays beside `forced-color-adjust: none`, and the option's rows of this unit show whether it did.

## Limits

Chrome and Edge on Windows with a real contrast theme weren't read, and neither was WebKit. A report to Chromium is the owner's to decide, and the repair doesn't wait for it.

## Rulings on the feature proof (2027-01-02)

On the five findings of the [feature proof](../reviews/forced-adjust-1/feature-proof-claude.md) at `9642a2ce5`. All five are accepted, and none changes the repair.

- **`reviewer-1`, `reviewer-2` and `reviewer-3` have one answer:** the page gives its colored content `color: inherit`, and no named system color. The content then takes the color of its place: `HighlightText` on the fill, `Canvas` when disabled, `CanvasText` in an avatar, and the forced color in an element that isn't selected. So the text needs no condition, no exception for the avatar and no name for the option's state. [`RD-127`](../decisions/RD-127.md#the-amendment-of-2027-01-02) has the reason and what was rejected, and the [readings](checks/page-texts.txt) are in Chromium and Firefox.
- **`mx-option` gets no public name.** `:state(selected)` stays undocumented.
- **`reviewer-3`:** this plan and [the input](accessibility.md) said to give _"system colors under `@media (forced-colors: active)`, such as `HighlightText`, or `Canvas` when the element is disabled"_, without the condition. The implementer's condition was right for that text. Both say `inherit` now.
- **`reviewer-4`:** both comments change, as below.
- **`reviewer-5`:** it doesn't matter for the evidence, and the probe stays as it ran. WebKit can't have the fault, because it doesn't know `forced-color-adjust`, and the reviewer's two runs with 1500 ms have 0 in each column. Whoever runs the probe again waits 1500 ms in place of 250 ms in `settle()`.

### The work, for an implementer

**1. The seven pages,** under `packages/material-x/src/`. In each _Forced colors_ item, the part from _"so under `@media (forced-colors: active)`"_ to the end of the item becomes:

| Page | The new text |
| --- | --- |
| `button/switch-button.mdx` | so under `@media (forced-colors: active)`, give such content `color: inherit`, and `background: none` if it is text on a background of yours. It then has the button's color, checked or not. The button colors the other content itself. |
| `button/switch-icon-button.mdx` | so under `@media (forced-colors: active)`, give such an icon `color: inherit`. It then has the button's color, checked or not. The button colors any other icon itself. |
| `chip/filter-chip.mdx` | so under `@media (forced-colors: active)`, give such content `color: inherit`, and `background: none` if it is text on a background of yours. It then has the chip's color, selected or not. The chip colors the other content itself. |
| `list/list.mdx` | so under `@media (forced-colors: active)`, give such content `color: inherit`, and `background: none` if it is text on a background of yours. It then has the color of the item, or of the avatar that it is in, selected or not. The item colors the other content itself. |
| `navigation/navigation-bar.mdx` and `navigation/navigation-rail.mdx` | so under `@media (forced-colors: active)`, give such content `color: inherit`, and `background: none` if it is text on a background of yours. It then has the item's color, selected or not. The item colors the other content itself. |
| `select/select.mdx` | so under `@media (forced-colors: active)`, give such content `color: inherit`, and `background: none` if it is text on a background of yours. It then has the option's color, selected or not. The option colors the other content itself. |

**2. Two comments** in `packages/material-x/tests/forced-colors/forced-colors.spec.browser.test.ts`:

- Line 1019: `/** The attribute that selects or checks the element. */`
- Line 1136: `// The row shows the menu itself, because a press also makes an option active, and an active option has an outline.` It is wrapped at the width of the lines around it.

**3. The records.** In the [report](forced-adjust-report.md), the section _The pages say when a system color applies_ becomes:

> ## The pages say `color: inherit`
>
> The pages first named system colors, with the condition _while the element is selected_ or _checked_. The [rulings on the feature proof](forced-adjust-plan.md#rulings-on-the-feature-proof-2027-01-02) replaced them: with `color: inherit`, the content takes the color of its place in each state.

`RD-127`'s amendment of 2027-01-02 gets _"**Implemented** by #1408."_ after its status. In the pull request's description, the item on the pages ends _"and that the page gives that content `color: inherit` under forced colors."_

**4. The checks.** The test file passes in Chromium, and `fmt` and `lint` pass on it. The `.mdx` files have no formatter. No new row, no build and no other engine is owed. `verify` then runs in full, because the pages and the test file aren't records.

The acceptance of #1401 holds for these texts as they are here. A different sentence needs a new one.
