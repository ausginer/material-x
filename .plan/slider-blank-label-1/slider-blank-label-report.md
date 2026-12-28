# A slider keeps its `<label>`'s name while its label slot has nothing to read (#1184)

Contract: #1184, revision 3. Base: `24ce67d9d`.

## The repair

[`useSliderARIA`](../../packages/material-x/src/slider/hooks/useSliderARIA.ts) reads the text of the slot's flattened content.

| Content of the `label` slot | The control refers to |
| --- | --- |
| has text | the slider's label container |
| no text, and the host has an `aria-label` | the container; the browser takes the `aria-label` when the container has no name |
| no text, and the host has no `aria-label` | the container, then the `<label>`s |
| nothing | the `<label>`s, or nothing under an `aria-label`, as before |

The component can't tell an image with an `alt` from an empty element without reading what the browser reads. So it doesn't decide: it gives the browser both references, and an empty container adds nothing to the name. The same reference gives a slider without a `<label>` its text when the text comes later in place. The read at the focus was there already, and no observer is added.

The documentation says it in `slider.mdx` and in the element's JSDoc.

## Rows

In [`slider.browser.test.ts`](../../packages/material-x/tests/slider/slider.browser.test.ts), under _mx-slider name in the accessibility tree by its label content_, in Chromium and WebKit, unless the table names another place.

| Property | What the rows read | Before the repair |
| --- | --- | --- |
| 1 | the `<label>`'s text with an empty element, with a space, and with a forwarded slot whose fallback is a space (Chromium only) | all fail |
| 1 | the `aria-label` before the `<label>` with an empty element | passes |
| 1 | the references with forwarded white space, in `forwarded-slots.browser.test.ts`, in the three engines | fails |
| 2 | a name that starts with the slot's, for an image with an `alt` and for text in the element's own shadow tree | both pass |
| 2 | the slot's name alone before an `aria-label`, for the same two | both pass |
| 3 | the text that an empty text node gets, without a focus | passes |
| 4 | both changes in place, each after a focus | fails |
| 4 | the same by the references, under _mx-slider name_, in the three engines | fails |

Text beside a `<label>`, the first half of property 2, has rows from before this unit.

**Two rows of #1139 change, as #1184 says:** the one with forwarded white space, and _"should be named by a page's own empty slot outside a shadow tree"_. Such a slot counts as any other element, so it is blank while it is empty, and the `<label>` now names the slider there.

## Mutations

In Chromium, over the `mx-slider` rows of the two files, 322 rows, which all pass with the repair:

| Mutation                                    | Rows that fail |
| ------------------------------------------- | -------------- |
| before the repair                           | 7              |
| every content taken as without text         | 10             |
| white space taken as text                   | 4              |
| content without text left out               | 6              |
| only the container for content without text | 7              |
| the `<label>` before the content            | 4              |
| the container also without content          | 21             |
| the aria-label not asked                    | 10             |
| no read at the focus                        | 3              |
| forwarded content not flattened             | 8              |

None makes the row of property 3 fail. Without a `<label>` and without a reference, the container is still the input's own native `<label for>`, so the text names it either way.

## Engines

- The two files whole: Firefox 376 rows and WebKit 385 rows pass, and the others are skipped there.
- [Each engine's own accessibility tree](checks/names.txt), with [the probe](probes/blank-names.ts.txt), before and after the repair: Chromium, Firefox and WebKit agree in each of the 42 cases. Each blank case beside a `<label>` reads the `<label>`, and no name before the repair.

## Size

Brotli bytes, from `just size-reading`. No other row changes.

| Row           | Before | After | Change |
| ------------- | ------ | ----- | ------ |
| slider/slider | 4693   | 4710  | +17    |
| complete      | 59929  | 59981 | +52    |

## Two cases that revision 1 didn't name

Both are beside a `<label>`, and the three engines agree. The architect [ruled](slider-blank-label-ruling.md) that the code stays as it is.

1. **Text that isn't rendered,** as in `<span slot="label" hidden>Own</span>`: the control has no name, as before the repair. Such text is text, so the content isn't blank. It is a documented limit: `slider.mdx` and the JSDoc tell the page to leave the element out.
2. **A filled slot inside an assigned element,** as in `<span slot="label"><slot></slot></span>` in a wrapper: the name is now "Own Page", and was "Own". It is accepted, as content without text of its own.

## The text for `accessibility.md`

Project documentation has a pull request of its own, so this unit doesn't change `.agents/docs/accessibility.md`. A pull request of project documentation brings this text into its section _Slider_:

- In _Fulfilled requirements_, in place of "An empty `aria-label` isn't a source.":

  > An empty `aria-label` isn't a source, and neither is a `label` slot with nothing to read, such as white space or an empty element.

- In _Missing requirements_, after "A `<label>` or a referenced element that the page adds after the slider names it once the slider takes focus.":

  > A change of the `label` slot's text in place between empty and not empty is read then too.

- In the same list, a new item:

  > Text in the `label` slot that isn't rendered, such as that of a `hidden` element, still counts as a label and gives no name, also beside a `<label>`. A page leaves the element out instead of hiding it. `[Docs]`

## Not checked

What a screen reader says, and Safari itself.
