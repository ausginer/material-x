# The live example in the site's code card: plan

**Written 2026-12-25 by the architect, on `repo/code-card-1`,** from `main` at `8e055f61b`, for [#1131](https://github.com/ausginer/material-x/issues/1131). [`repo:RD-250`](../decisions/RD-250.md) has the properties and the issue their witnesses. No question is open. The same session writes the code, because the plan applies a solution that the site already has, in one package.

## What a visitor sees change

- **On Home,** _Save_ stands in the middle of a dotted grid under the code, with the small word _Preview_ at the start above it. _Renders_ is gone.
- **On Get started, step 3,** the three buttons stand the same way.
- The card is 40px higher, except on Get started at 320px.

[The pictures](pictures/choice.png) are those that the owner chose from. The right column is his choice.

## The existing solution

**The grid is the playground's:** `.playground-instance` in `packages/site/src/styles/components.styles.css` draws it with one gradient. The gradient and its size move to a sheet of their own, which the playground and the card both use. `glyph.styles.css` is the precedent: the coverage map and the component tiles share the status glyph through it.

**The card is `CodeCard.astro`,** with `code-card.styles.css`. Its last part already holds the label and the example, from the snippet's own source, so the unit changes the word and the styles, and no script.

## Approach

- **The label is in the flow, on a line above the example.** Its line has the card's color behind it, so no dot is behind the word. The pictures were made with a label laid over the grid's corner, which looks the same until the text grows.
- **The preview's lower corners are round,** because it now draws something of its own up to the card's edge, and the card doesn't clip.
- **Forced colors need no rule.** The browser leaves the gradient out, and the word and the buttons' outlines stay.
- **The code's own styles don't change,** so `repo:RD-245` property 7 stands as it is.

## Readings

[The output](checks/layout.txt) of [the probe](probes/layout.ts.txt), which adds each layout to the site as built at the base, in Playwright's Chromium, Firefox and WebKit. The columns are `now`, the card as it is; `over`, the label laid over the grid; and `flow`, the label above the example. Lengths are in px from the preview's top start.

| In Chromium | `now` | `over` | `flow` |
| --- | --- | --- | --- |
| The card's height on Home, at 320px, 840px and 1280px | 304, 304, 280 | 344, 344, 320 | 344, 344, 320 |
| The card's height on Get started, at the same widths | 424, 232, 232 | 416, 272, 272 | 424, 272, 272 |
| The end of Home's recolor bar at 1280px | 700 | 740 | 740 |
| The example's lines on Get started at 320px | 60, 116 | 40, 96 | 44, 100 |
| The label covers the example at 320px, with the text at 200% | not read | **yes** | no |

Firefox and WebKit give the same, with a card that is 3px to 7px lower for its lines of code. The label laid over the example covers it in both.

- **The recolor bar** at 840px stays where it is, because the text beside the card is higher than the card.
- **In forced colors,** Chromium and Firefox draw no grid. Playwright's WebKit reports the mode and doesn't apply its colors, so it says nothing about them.
- **No page scrolls sideways** in any of the readings.

## Order with the other units

- **#1082, the spelling,** comes after this unit and changes words on the same pages. Nothing here waits for it. New names and comments are in American English.
- **#1115, the seed swatches,** changes other sheets.

## Not read

- A phone, and Safari itself.
- The preview with an example that is wider than the card. Neither card has one.
