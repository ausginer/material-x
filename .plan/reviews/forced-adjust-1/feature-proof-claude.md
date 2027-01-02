# Feature proof of the colors that Chromium paints again in an element that becomes selected (#1401)

**Verdict at `2fc69bf1e`, after the [recheck of the texts](#recheck-of-the-texts-at-2fc69bf1e): accepted. No finding blocks.**

**Verdict at `9642a2ce5`: accepted. No finding blocks.** The repair holds: `repo:RD-299` properties 1 to 4 and `repo:RD-127` property 3 are met in the seven elements. Five findings don't block: two are on the texts for page authors, one is on the plan and two are on comments and a probe. `verify` passes on this head (run 53222637418), with its tests in Chromium; Firefox and WebKit are from my runs.

**Contract:** #1401 r1, `repo:RD-299`, `repo:RD-127` property 3 and [the plan](../../forced-adjust-1/forced-adjust-plan.md). **Scope:** the six declarations, the 20 rows, the seven pages and the [report](../../forced-adjust-1/forced-adjust-report.md). **Readings:** [`readings.txt`](checks/readings.txt), with my probes [`page-texts`](probes/page-texts.browser.test.ts.txt) and [`avatar`](probes/avatar.browser.test.ts.txt).

## Findings

### `reviewer-1`, tier B, doesn't block: `list.mdx` gives a color that hides the content of an avatar

**Current behavior.** The page says that content that the author colors in a selected item keeps its color _"on that fill"_, and to give it `HighlightText`. The content of an element with `data-avatar` isn't on the `Highlight` fill: the item draws the avatar as a `Canvas` surface. An icon or a letter inside it that follows the text is white on white in Chromium's and Firefox's emulated themes.

**Contract.** `repo:RD-127` property 2: an avatar is a `Canvas` surface with its content in `CanvasText`.

**Why it is a problem.** An author who follows the text makes the content of the avatar unreadable. The color that the page had before was at least visible.

**Required property.** The text is true of each content that it names, or leaves the avatar's out.

### `reviewer-2`, tier B, doesn't block, for the architect: an author can't tell which option is selected

**Current behavior.** `select.mdx` says to give the content `HighlightText` _"while the option is selected"_. The other elements have a `selected` or `checked` attribute for that. `mx-option` has none, and its state isn't documented: not on the page, in the element's JSDoc or in the manifest. `mx-option[selected]`, the form that works for the other elements, matches nothing, and the icon stays orange on the fill. `mx-option:state(selected)` works in Chromium and Firefox.

**Why it is a problem.** The author gets no error and sees no effect. The documented way is to follow the select's `value` by script.

**Required property.** An author can do what the text says with what the package documents. Whether `:state(selected)` becomes public is the architect's call.

### `reviewer-3`, tier B, doesn't block, on the plan and its input for `accessibility.md`: the media query alone isn't enough

**Current behavior.** The plan, `repo:RD-127` property 3 and [the input](../../forced-adjust-1/accessibility.md) say to give the content system colors under `@media (forced-colors: active)`, and don't say that this is only while the element is selected. Forced colors keep a system color. So with the media query alone, the icon of each of the seven elements is `HighlightText` with no fill behind it while the element isn't selected, which is white on white in both emulated themes. `RD-127`'s sentence that an unselected element _"is unaffected"_ is true only of colors that aren't system colors.

**The pages are right, and the implementer's departure from the plan is needed.** With the condition, an unselected element's icon stays in the forced color, in both engines.

**Required property.** The input names the condition before it goes into `accessibility.md`.

### `reviewer-4`, tier C, doesn't block: two comments of the rows aren't true

- **Line 1136,** _"The menu opens without the keyboard, so no option is active."_ A press opens the menu without the keyboard too, and `open()` in `useListbox.ts` then makes an option active. None is active here because the row calls the menu's `showPopover()` itself. Whoever replaces that call by a press gets the active option's outline in the picture.
- **Line 1019,** _"The attribute that selects the element, or the select's value."_ No entry of `CHANGED` is a select, and the row passes `state` to `toggleAttribute()`.

The `comments` pass found both, and I confirmed them in the code.

### `reviewer-5`, tier C, doesn't block: the probe over the built package takes the option's picture while the menu still opens

In WebKit, four of my five runs of the probe as it is gave `mx-option` 379 or more different pixels, up to 32,692, and one gave 0. The report has 0. With a wait of 1500 ms in place of 250 ms, two runs of two give 0 in each column. So the report's conclusion is right, and the probe doesn't always show it. The implementer met the same cause in the option's row and repaired it there.

## The questions of the task

**WebKit's reading holds.** The built sheets have the six declarations. WebKit knows `color-interpolation` and not `forced-color-adjust`. In each of the eight cases, an element that becomes selected is drawn as one built selected, and the declaration changes no pixel, with `reviewer-5`'s wait for the option. It is a reading of the rules without any forcing, and not of a high-contrast mode.

**The texts as a page author reads them:**

- **They say what to do and when,** and the condition _"while it is selected"_ is necessary: `reviewer-3`.
- **Followed by the attribute,** they give the colors they promise in the list items, the switch buttons, the filter chip and the navigation item, in Chromium and Firefox. They fail for an option (`reviewer-2`) and inside an avatar (`reviewer-1`).
- **`Canvas` for a disabled element** is right, and no page says why: the fill is then `GrayText`, and the texts name only `Highlight`.

## The properties

| Property | Result |
| --- | --- |
| `RD-299` 1 | Holds: no pixel differs in the 20 rows, nor in the built package. It also holds for an element that stops being selected, which no row reads |
| `RD-299` 2 | Holds: each declaration is in the same rule as `forced-color-adjust: none`, and the build keeps it |
| `RD-299` 3 | Holds: the six places are those of the property |
| `RD-299` 4 | Holds. I read each other `forced-color-adjust` in the sources. A part that has `none` in one state alone and isn't in the list is a selected day or year of the date picker, which holds only the component's own content |
| `RD-127` 3 | Holds in an element that becomes selected |

## Mutations

- **Repeated in Chromium:** each of the six declarations removed alone, and all six together. Alone, they fail 6, 3, 6, 3, 1 and 1 rows, for the list item, the option, the switch buttons, the filter chip, the navigation item's icon and its label. Each row that fails is one of that element. Together, all 20 fail.
- **Firefox:** with all six removed, the 20 rows pass, as the contract says: only Chromium has the fault.
- **WebKit** skips the file.
- **Read from the implementer's record alone:** none. His run without the button's declaration also failed a row of the option. Mine doesn't, as his section 3 explains.

## Verification

- **The affected file:** 257 rows pass in Chromium and in Firefox. WebKit skips all 257, because Playwright doesn't emulate forced colors there.
- **Comments:** the `comments` pass read the changed blocks of the five sheets, the changed parts of `forced-colors.spec.browser.test.ts`, and `browser.ts`, `useListbox.ts` and `RD-299` for the claims. Its findings are `reviewer-4`. Its growth report: _"No JSDoc of an exported declaration or its member changed."_
- **Baselines:** the unit has no proposal, and an element built selected is drawn as before.

## Not covered

- Chrome and Edge on Windows with a real contrast theme, and Safari.
- An element in the content that sets `color-interpolation` itself.

## Recheck of the texts at `2fc69bf1e`

**Accepted. No finding blocks.** `reviewer-1` to `reviewer-4` are repaired, and `reviewer-5` is answered. One new finding, `reviewer-6`, doesn't block. **Scope:** the seven pages' sentences and the two comments, against the plan's [rulings](../../forced-adjust-1/forced-adjust-plan.md#rulings-on-the-feature-proof-2027-01-02) and [work](../../forced-adjust-1/forced-adjust-plan.md#the-work-for-an-implementer), and whether they are true. `verify` passes on this head, with its tests in Chromium.

| Finding | Result |
| --- | --- |
| `reviewer-1` | Repaired. In an avatar of a selected item, the content is drawn in `CanvasText` on `Canvas` |
| `reviewer-2` | Repaired. No page needs a selector for the state |
| `reviewer-3` | Repaired. With the media query alone, an unselected element's content has the forced color, and the input and `RD-127` say so |
| `reviewer-4` | Repaired. Both comments are the plan's, and true |
| `reviewer-5` | The answer holds: my two runs with 1500 ms are its evidence, and the plan tells the next reader to wait that long |

- **The seven sentences are the plan's, word for word,** and no page names `HighlightText` any more.
- **They are true in Chromium and Firefox.** The architect read computed colors of an `mx-icon` and of text. I read the drawn pixel of an `<svg>` and of a block with a background of the page, in the list items, the avatar, the switch buttons, the filter chip, and the navigation item in the bar and the rail: unselected, selected, disabled, both, and after it became selected ([readings](checks/readings.txt), section 7; [probe](probes/inherit-svg.browser.test.ts.txt)). An `<svg>` that takes its color from `color` has the element's color in each, and `background: none` shows the fill. The option is from the architect's reading alone.
- **The comments:** the `comments` pass has no findings. I confirmed that `open()` in `useListbox.ts` makes an option active, and that no entry of `CHANGED` is a select. It read the changed blocks of `forced-colors.spec.browser.test.ts`, `useListbox.ts`, `useSelectKeyboard.ts`, and parts of `select.ts` and the option's sheet. Its growth report: _"No JSDoc of an exported declaration or its member changed."_
- **The affected file** passes in Firefox, 257 rows. Only comments changed in it, so no mutation is owed, and WebKit skips the file.

### `reviewer-6`, tier B, doesn't block, for the architect: `color: inherit` does nothing for an `<svg>` that the page colors with `fill`

**Current behavior.** The pages say that an icon or other content that the page colors _"then has the button's color"_, or the element's, with `color: inherit`. An `<svg>` whose color the page sets with `fill` stays orange on the fill in each element that I read, in both engines. Its computed `color` is right and isn't used.

**Why it is a problem.** `fill` is a usual way to color an `<svg>`, and the sentence promises a result that this author doesn't get. Nothing is worse than without the sentence: the icon keeps the color that the page gave it.

**Required property.** The sentence is true of each icon that it names, or says which it means. `RD-127`'s _Limit_ names a mark drawn by a background alone, and not this one.

### Not covered by the recheck

- **The `actions` slot of a list item.** Content that is put there directly is `CanvasText` on the fill, with a color of the page or without, as before this unit. The slot is for controls, which draw themselves, and I didn't read those.
