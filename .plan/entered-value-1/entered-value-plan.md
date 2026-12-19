# The value of a prerendered text field or slider, in the markup and as the reader entered it

For #742 and #778, on `material-x/entered-value-1`, from `main` at `3b6e73927`. The owner approved the two as one unit and one pull request, with #742's part first. The decision is [`repo:RD-189`](../decisions/RD-189.md), and the findings have the witnesses. This plan has the design, the readings and the work.

**Start after #794's unit has merged,** and merge `main` into this branch first.

## What was read

| Record | What it is |
| --- | --- |
| [`entered-value.browser.test.ts`](probes/entered-value.browser.test.ts.txt), [`2026-12-15`](checks/entered-value-2026-12-15.json.txt) | #778's probe and its readings on `main`: 45 cases in each of the three engines |
| [`entered-more.browser.test.ts`](probes/entered-more.browser.test.ts.txt), [`slider-page.browser.test.ts`](probes/slider-page.browser.test.ts.txt), [`touch.node.ts`](probes/touch.node.ts.txt), [`2026-12-17`](checks/entered-value-2026-12-17.txt) | The cases that the findings hadn't read, the first probe again on the prototype, the existing tests and the size |
| [`prototype.patch`](checks/prototype.patch.txt) | The scratch code that the second readings ran on. It isn't the design, and nobody owes its form |

To run a browser probe, copy it into a directory of its own under `packages/material-x/tests/` without `.txt`, and run Vitest with `--silent=false`: each reading is a console line that starts with `@@`. `touch.node.ts` takes a JSON file that maps a name to a slider's serialized markup, which `slider-page.browser.test.ts` prints.

**What the second readings changed in the two findings:**

1. **The range's `value` attribute moves its step base.** #778 asked for the attribute, and `SL-D2` had ruled it out for this reason. With a `min` on the range, a slider reads what it reads on `main` in each case that was read.
2. **Writing the default value before the value moves the caret** of an unedited field from the end of its value to the start, because the second write changes nothing. Written after it, the caret stays as on `main`.
3. **A field of the type `email` or `number` has no selection to read.** With the value written before the field has its type, the caret is at the start, and the next key goes before the text that the reader typed. With the type first, it is at the end. _(Corrected 2026-12-19 by the architect, on #865's feature proof ([ruling](review-ruling.md)): the cause is the default value written before the value, as in reading 2, and not the type. The prototype wrote both before the value. With the value written while the field has the template's type, and the default value after it, the caret is at the end in Chromium, Firefox and WebKit ([report](entered-value-report.md), and the proof's M12).)_
4. **A finger that scrolls the page from a prerendered slider moves it** in Chromium, from 50 to 21. #778 alone would have kept that number.
5. **The `value` attribute before `max` in a serialized range** parses to the right number in the three engines, so the order of the attributes needs no care.
6. **`RD-143` property 4 doesn't stand as it reads.** Its first clause says that the upgrade leaves the tree that the script builds without a prerendered root, and an edited slider's tree has its value in it.

## The design

- **What tells an edit.** Before the new root is attached, the element reads the old control's value and selection, writes the control's default value to its value, and compares. The engine sanitizes the default as it did at the parse, so it is the same test for a text, an `email` with spaces around it, a range at its midpoint and a value with line breaks. The old control is discarded next, so the write costs nothing. A plain comparison with `defaultValue` is wrong for a range without a `value`.
- **One place for it.** The text fields' core and the slider need the same reading, so it is one internal helper in `packages/material-x/src/core/utils/`. What each does with the result is its own: the field writes its control and is dirty, and the slider takes the number as the one asked for last.
- **When.** In the constructor, so that `value` is right as soon as the definition has run. The focus comes after it, in `useShadowDOM`'s microtask, and keeps the selection, a backward one included.
- **The restored state.** Whether the element was upgraded with an edited value decides it, and not whether the value is dirty: a script may have written the value before the browser gives the state, and the state then wins, as on `main`.
- **The slider before its upgrade.** A rule in its own sheet, on the range of a host that isn't defined, for a coarse primary pointer. The site's snapshot carries it as it carries the rest of the sheet.

## The work

In this order, with a commit or more for each.

1. **#742.** The default value of the text fields' control, in `TextFieldCore.ts`. A new page of the snapshot's fixture, `packages/site/tests/fixture/pass/pages/values.astro`, with the two fields of the witness. It is a page of its own, because the rows of #748 count the roots of `fields.astro`. It joins the paths of the PL-2 and PL-3 rows.
2. **#778, the slider's default value,** with the range's own `min`, in `slider.ts` and `slider.tpl.html`. A slider joins the fixture's page. The row _should never write the value attribute of the input_ in `slider.browser.test.ts` states the superseded rule, and the new rows replace it.
3. **#778, the edited value** in the text fields and the slider, with the restored state, the selection and the rule for a coarse pointer. Then the doc comments of the three elements.
4. **#778, the filter,** in `packages/site/src/spec/tree-filter.ts`: its first query is the field's value. No other script of the site reads a text field or a slider, at `3b6e73927` and at `95aaec64e`.
5. **The status sentence of `RD-189`,** once the pull request has its number, and the size of the three entries and of `complete` in the report.

**The unit owes a feature proof.** Forms, restoration, focus, the caret and touch are the mechanisms that engines implement differently.

**No visual row changes,** so the pull request needs no `record-baselines` label. If an image changes, stop and report it.

## The open findings on the fields' styles

#766, #784 and #795 change `field.styles.css`, `outlined.styles.css` and the notched outline. This unit changes none of these files, so it can merge before or after each of them. The three add rows to `text-field.browser.test.ts`, as this unit does, so a merge there may need a hand.

## Not in this unit

- **A label over the reader's text,** which is #819. Before the upgrade, a text field's label goes up while the field has the focus, and comes down again when the focus leaves, over the text that the reader typed. Its repair is in the fields' styles, and it needs #742. Its [probe](probes/prerendered-label.browser.test.ts.txt) and its [readings](checks/prerendered-label-2026-12-17.txt) are here, and this unit owes nothing of it.
- **`mx-search-view`,** whose field can't take the focus on a page at rest.
- **The checkable elements and the select,** whose state is the page's.

## Not read

- Safari, a physical phone and a pen.
- A drag of the slider in progress at the upgrade, and text that an input method is composing at it.
- The spec page's filter in a browser.
