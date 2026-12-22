# A press across two parts of an input chip or a split button: the implementation

**By the implementer, 2026-12-22, on `material-x/press-across-1`,** for #945 r3, from the [plan](press-across-plan.md) at `5fbdc892c`, after a merge of `main` at `55f1570bb`. The decision is [`repo:RD-227`](../decisions/RD-227.md). The readings are in [checks/implementation.txt](checks/implementation.txt).

## What changed

- **A new module,** `src/core/utils/usePressParts.ts`: `usePressParts` remembers in which part a press started and ended, and `giveClickToParent` stops and cancels a click and gives the parent its copy.
- **The two elements** call `usePressParts` in their constructors. The chip names its remove button, and the split button both of its buttons.
- **The list items** use `giveClickToParent`. Which clicks they give away doesn't change, and the rows of `tests/list` pass unedited.
- **The documentation:** the JSDoc of the two elements, `input-chip.mdx` in its item on semantics, and a new item _Pointer_ in `split-button.mdx`'s section on accessibility.
- **The rows** of #945, with `tests/support/press-across.ts` for what both files need.
- **A comment, separate from #945,** in `src/button-group/styles/standard/main.styles.css`: since #961 the member moves the values that its neighbours' presses change, and the comment said that the group does (`reviewer-3` of the [merge's review](../reviews/owner-review-2026-12-21/feature-proof-unit-4-merge-claude.md)).

## Where it differs from the plan's form

The form in the [readings](checks/ruling.txt) isn't a required text. The module does more than it in three cases:

- **Only the main button counts.** With the right button pressed during a slide and released last, the three engines still fire the slide's `click`. The form would take the right button's press for the start.
- **A `disabled` host gives nothing away.** The plan ends the memory with the press's click, for a component that is disabled after a press across two parts. That isn't enough for RD-227's property 3: a press that starts on the remove button and is released outside the chip has no click there. After it, on a chip that is then disabled, a press from the primary button to the chip's edge gave the parent a click.
- **The start is forgotten at the release, and an end without a start is no press across.** A page's listener above the component can stop a `mousedown`, and the next release would then be compared with an older start. The memory's end at the click is kept, and matters for the same reason.

## A press across the two buttons in a page's `<label>`

RD-227 doesn't name this case. In a `<label>`, the click that the parent gets activates the label, and the label activates the split button, so the page still hears a `click` on the split button. Two native buttons in a `<label>` do the same in the three engines: the label clicks its first button. It follows from property 2, by which an ancestor does what it does by itself on a click, and it is also what the split button did before. Nothing was changed for it, and no row reads it. The input chip isn't form-associated, so no label activates it.

## What was run

In Chromium, unless it says otherwise.

- **The rows:** the 248 rows of the two files pass, and 29 of them fail without the two calls. The other new rows hold there too, as #945 says of properties 4 and 5.
- **Mutations:** each of the plan's seven fails a row, and so do seven others.
- **The neighbours:** the behavior rows of `tests/chip`, `tests/list`, `tests/button`, `tests/button-group` and `tests/tooltip`, and those of axe, the press targets, the disabled fieldsets and the parent–child protocol: 2167 pass and 13 are skipped.
- **The probe** of the right button and the `<label>` ran in the three engines.
- **Format, lint and typecheck** pass on the changed files. ESLint has no configuration for the sheet and ignores it. `.mdx` files have no formatter.
- **Size:** `mx-split-button` grows by 213 bytes, `mx-input-chip` by 158, and the whole by 35. The form that RD-227 states had 127, 96 and 39.
- **Baselines:** none is expected to change, because nothing here draws. The visual rows weren't run.

## Not read

Touch and pen input, and Safari itself. The new rows ran in Chromium alone, and CI runs them in Firefox and WebKit.
