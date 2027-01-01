# Input for a documentation pull request: what a page's colors do in a selected element

**Written 2027-01-01 by the architect, for [#1401](https://github.com/ausginer/material-x/issues/1401).** This unit doesn't apply it, because a change to project documentation has a pull request of its own. It replaces the two items on a page's colors in [the earlier input](../forced-colors-1/accessibility-forced-colors.md), which never reached `accessibility.md`.

## For `.agents/docs/accessibility.md`

After _Reduced motion (every element)_:

> ## Forced colors (every element)
>
> ### Fulfilled requirements
>
> - **A checked or selected element is a `Highlight` fill under `HighlightText`,** and a disabled one a `GrayText` fill under `Canvas` (`repo:RD-123`). Content that the page doesn't color takes the fill's content color (`repo:RD-127`).
> - **Content that the page colors keeps the page's colors there,** whether the element became selected or was built so (`repo:RD-127` property 3, `repo:RD-299`; `tests/forced-colors/forced-colors.spec.browser.test.ts`). It holds for the switch buttons, the list items, the option, the filter chip, and the navigation item's icon and horizontal label.
>
> ### Missing requirements
>
> - **A page that colors content of a selected element gives it system colors under `@media (forced-colors: active)`,** such as `HighlightText`, or `Canvas` when the element is disabled. Otherwise its contrast on the fill isn't guaranteed. `[Docs]`
> - Forced colors weren't read in Safari or with a contrast theme of Windows.

## For `CONTRIBUTING.md`, Part I, CSS

> - **A rule that gives a slot, or a part that holds one, `forced-color-adjust: none` in one state only also gives it `color-interpolation: auto`,** because Chromium doesn't paint the slotted content again for the first alone. Record: `repo:RD-299`.

And in its change record:

> | <date> | Part I, CSS | **Added:** the declaration beside a `forced-color-adjust` that changes with a state. No document named the limit of Chromium, and seven elements had the fault of #1401. Record: `repo:RD-299` |
