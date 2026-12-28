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
