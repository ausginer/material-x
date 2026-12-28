# Ruling on the cases that #1184 didn't name

Ruled 2026-12-28 by the architect, on [the report](slider-blank-label-report.md) of #1193, read at `6a24b6982`, on the coordinator's task. The contract is #1184, revision 2, and this record restates none of its properties.

**The code stays as it is.** The unit owes one sentence of documentation more, which property 5 now has.

| Case, beside a `<label>` | Ruling |
| --- | --- |
| Text that isn't rendered, as in `<span slot="label" hidden>Own</span>` | It is text, so the content isn't blank. A documented limit |
| A filled slot inside an assigned element, whose name is now "Own Page" | Accepted, as content without text of its own |
| A page's own empty `<slot>` outside a shadow tree | Confirmed. It is blank, and #1184 now names its row |

## Text that isn't rendered

- **Reading whether the text is rendered breaks a common page to repair a rare one.** `checkVisibility()` also gives `false` for a label in a part of the page that isn't shown yet, such as a closed dialog or a tab panel, and no `slotchange` comes when that part is shown ([readings](checks/rendered-text.txt), [probe](probes/rendered-text.mjs.txt)). The slider would then have its text and the `<label>`'s in its name until it takes focus.
- **It isn't complete either.** The assigned element is rendered when only an element inside it is hidden, so the read would need a walk. A page that hides or shows the label later would get the right name only at the focus.
- **The page has a simple way,** which is to leave the element out. We know no page that gives a slider a `<label>` and also a hidden text in the slot. The slider is no worse there than on `main`.
- **The limit has to be written,** because the new sentence of the documentation, "nothing to read", would otherwise promise the `<label>`'s name there. An integrator can meet a rule only where he can find it (`CONTRIBUTING.md` §1.1).

Fallback text of a filled slot inside an assigned element is the same case: `textContent` has it, and nobody sees it.

**Rejected: a test of the `hidden` attribute alone.** It leaves out `display: none` from a style sheet, and an element inside.

## A filled slot inside an assigned element

The name begins with the slot's text and loses nothing. It has the `<label>`'s text after it, as with an image. To keep "Own" alone, the slider would walk each assigned element's descendants and the content of their slots, for a wrapper that has a `<label>` and a label of the page's at once. A wrapper that forwards its slot directly, as in `<slot name="label" slot="label">`, has "Own" alone.

#1175's helpers don't give this read: `trackSlottedItems` finds elements and not text, and `followSlottedText` observes changes, which #1184 rules out for this repair.

## What ran

The probe above, in the three engines. The unit's source, its rows and [its readings](checks/names.txt) were read, and none of its tests was run again.

## Ruling on the feature proof

Ruled 2026-12-28 by an architect who didn't write the ruling above, on [the feature proof](../reviews/slider-blank-label-1/feature-proof-claude.md) of #1193, read at `31089bc06`, on the coordinator's task. The contract was #1184, revision 3, and revision 4 has the answers.

**The findings are right, and the slider's code stays as it is at `d93f3a0b1`.** The unit owes two sentences of documentation and one row.

| Finding | Ruling | Where it is |
| --- | --- | --- |
| `reviewer-1`, tier A: an `mx-icon` in the slot takes the `<label>`'s name away | A documented limit, with the text that isn't rendered | #1184, properties 2 and 5 |
| `reviewer-2`, tier A: a `<label>` around the slider repeats the name of an image in the slot | Accepted as it is | #1184, property 2 |
| `reviewer-3`, tier A: a no-break space in the slot takes the `aria-label`'s name away | A documented limit | #1184, properties 2 and 5 |
| `reviewer-4`, tier C: no row has text beside a node without text | Accepted. The row is owed | #1184, property 2's witness |

### Text that is hidden from assistive technology

- **The slider can't see it in general.** An `mx-icon` hides its content in its own way, and an `aria-hidden` can be on any element inside the content. The read would be a walk that computes what the browser computes, as for the text that isn't rendered.
- **The page has two simple ways:** it leaves the icon out, or gives it a meaning as `icon.mdx` says, by `role="img"` and `aria-label`, which then names the slider ([readings](../reviews/slider-blank-label-1/checks/readings.txt), section 1). An icon beside a text takes nothing away, because the text is the name.
- **The limit has to be written.** `icon.mdx` says that an icon's content is hidden from assistive technology, so the sentence "nothing to read" would promise the `<label>`'s name there.

**Rejected: a test for `mx-icon` or `aria-hidden` alone.** It names one element of the package in another, and leaves out an element inside.

### A name that is said twice

- **No name is lost,** and it still begins with the slot's. It needs a `<label>` that contains the slot's content, and content whose name isn't text. We know no page that has both.
- **Each way out costs more than the repetition.** With the `<label>` alone, Firefox loses the image's name, because its name for that `<label>` doesn't have the slider's content. With the container alone, an empty element in the slot takes the name away again, which is #1184 itself. The slider can't tell the two contents apart.

### A no-break space with an `aria-label`

- **The template that #1184 is about is repaired.** A `&nbsp;` in the slot beside a `<label>` leaves the name to the `<label>`.
- **What is left needs an `aria-label` on the host and an element in the slot at once.** `slider.mdx` and the JSDoc told the page before this unit not to use the two together, so it isn't correct use (`CONTRIBUTING.md` §1.1). We know no page that does it.
- **The new sentence "white space counts as empty" could be read as allowing it,** so the rule about the `aria-label` names the case.

**Rejected: the repair.** A condition for this one character would leave the container out under an `aria-label`. An image beside a no-break space would then lose its place before the `aria-label`, for a use that the documentation rules out.

### What ran

Nothing. The review's readings, the unit's source and its rows were read.
