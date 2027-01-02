# Report: Chromium paints a page's colors again in an element that becomes selected (#1401)

**Written 2027-01-02 by the implementer,** for [#1401](https://github.com/ausginer/material-x/issues/1401) at revision 1, from [the plan](forced-adjust-plan.md) and [`repo:RD-299`](../decisions/RD-299.md) at `069bb48ab`. The [readings](checks/repair.txt) have the numbers.

## What changed

- **The declaration:** `color-interpolation: auto` is beside `forced-color-adjust: none` in the six rules that the plan names, in five sheets, each with a comment that says why.
- **The rows:** 20 rows beside those of `RD-127` in `tests/forced-colors/forced-colors.spec.browser.test.ts`. Each compares the pixels of an element that becomes selected with those of one that is built so, and checks that the picture before the change is another one.
- **The pages:** a _Forced colors_ item under _Accessibility_ for the switch button, the switch icon button, the select, the navigation bar, the navigation rail, the filter chip and the list, whose section is new.

## What was read

- **Without the repair, all 20 rows fail in Chromium.** With it, the file passes in Chromium and Firefox.
- **Each of the six declarations has rows that fail without it.**
- **The build keeps all six,** each in the rule of its `forced-color-adjust`. In the built package, a changed element is drawn as a built one in the three engines.
- **WebKit doesn't support `forced-color-adjust`,** so it can't have the fault. It supports `color-interpolation: auto`, which changed no pixel there. The file's rows skip WebKit, so this is the probe's reading and no row holds it.

## Two things to know about the rows

- **`capture()` hides the fault** in an element that isn't contained: it adds `contain: paint` for the picture and removes it again, which paints the content. With that, only 7 of the 20 rows failed before the repair. The rows contain their element from the start.
- **An open menu has to be settled from the select.** Its entry animation isn't in the option's tree, and one option row failed once because of it.

## The pages say when a system color applies

The plan's text gives the page's content system colors under `@media (forced-colors: active)`. The pages add _while the element is selected_ or _checked_. The browser doesn't replace a system color, so `HighlightText` would also be drawn on the `Canvas` of an element that isn't selected, where its contrast isn't guaranteed. [accessibility.md](accessibility.md), the input for the later documentation pull request, names the selected element, and was left as it is.

## Limits

- Chrome and Edge on Windows with a real contrast theme weren't read.
- An element of the page that sets `color-interpolation` itself wasn't read, as `RD-299` says.
- No visual row was run. No baseline is expected to change, because a built element is drawn the same with and without the declaration.
