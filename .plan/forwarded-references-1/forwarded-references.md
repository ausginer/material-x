# An empty forwarded slot in a slider and in a tooltip

The implementer of #1108 named two reads of assigned elements that his repair leaves as they were: the slider's label and the tooltips' text. #1108, revision 1, leaves both out by name, under _Not read_. This record says which of the two is a defect.

Read on 2026-12-25 in Playwright's Chromium 158, Firefox 159 and WebKit 27.2, from each engine's own accessibility tree, with the [probe](probes/forwarded-references.ts.txt): [Chromium](checks/forwarded-references-chromium.txt), [Firefox](checks/forwarded-references-firefox.txt), [WebKit](checks/forwarded-references-webkit.txt).

## The slider: a finding

An `mx-slider` that a `<label>` names has no name in the three engines while a page's wrapper forwards an empty `label` slot to it. The slider names its control by its own label container as soon as an element is assigned to the slot, so the container, which is empty, takes the place of the `<label>`. The issue that this directory's pull request names is the finding.

With a host `aria-label` or `aria-labelledby`, the slider keeps its name. Its height is the same with the empty forwarded slot and without it.

#1108 gives as its reason that these reads _"ask which elements are there and not whether a slot has content"_. That doesn't hold for the slider, which asks exactly whether its slot has something.

## The tooltips: no finding

`mx-tooltip` and `mx-rich-tooltip` put an empty forwarded slot into their anchor's `ariaDescribedByElements`. Nobody meets a difference:

- **The description is the one that the anchor has without the forwarded slot,** in Chromium and Firefox. It is empty, and an anchor with a `title` or an `aria-description` keeps that text as its description.
- **The reference is right once the slot has content.** The text then describes the anchor in Chromium and Firefox, also when the page adds it later and when it is the forwarded slot's fallback content.
- **The list is what `repo:RD-155` property 7 says:** the elements assigned to the text slots. The forwarded slot is such an element.
- **With #1126, the anchor also has `data-mx-described`,** as property 7 says of an anchor that has the tooltip's list.

## Not read

- The description in WebKit, whose protocol doesn't give it. The list that the tooltip writes there is the same as in the other two engines.
- A screen reader, and Safari itself.
