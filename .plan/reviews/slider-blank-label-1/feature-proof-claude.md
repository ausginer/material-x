# A slider keeps its `<label>`'s name while its label slot has nothing to read: feature proof

**Files read at `d93f3a0b1`,** the head of `material-x/slider-blank-label-1` (#1193), against `24ce67d9d`. Written by the reviewer on 2026-12-28, on the coordinator's task.

**Contract:** [#1184](https://github.com/ausginer/material-x/issues/1184) r3, with the [ruling](../../slider-blank-label-1/slider-blank-label-ruling.md). The implementer's [report](../../slider-blank-label-1/slider-blank-label-report.md) was read as a claim.

**Verdict: accepted.** The five properties hold, as they are worded, in Chromium, Firefox and WebKit. Three findings are on the contract and need the architect's answer. One is a missing row.

**`verify` passed on this head:** [run 52200536679](https://github.com/ausginer/material-x/actions/runs/52200536679), with Chromium alone.

**Rechecked at `da914b111`: accepted,** and the four findings are answered ([below](#recheck-at-da914b111)).

| Finding | Tier | Since | Whose |
| --- | --- | --- | --- |
| `reviewer-1`: an `mx-icon` in the slot takes the `<label>`'s name away, and the documentation doesn't say so | A, on the contract | before the unit | the architect |
| `reviewer-2`: a `<label>` around the slider repeats the name of an image in the slot, as in "Own Page Own" | A, on the contract | this unit | the architect |
| `reviewer-3`: a no-break space in the slot takes the `aria-label`'s name away | A, on the contract | before the unit | the architect |
| `reviewer-4`: no row has text beside a node without text | C | this unit | the implementer |

## Findings

### An icon in the slot takes the name away: `reviewer-1`, tier A, on the contract

- **Current behavior.** `<label for="s">Page</label><mx-slider id="s"><mx-icon slot="label">volume_up</mx-icon></mx-slider>` gives a control without a name in the three engines, before and after the repair. So does an element with `aria-hidden="true"` and a text ([readings](checks/readings.txt), section 1).
- **It is the contract.** The glyph's name is text, so the content isn't blank, and property 2 lets it name the control alone. The contract and the ruling speak of text that _isn't rendered_. This text is rendered, and is only hidden from assistive technology.
- **Why it is a problem.** It is the loss that #1184 describes. The package's own [`icon.mdx`](../../../packages/material-x/src/icon/icon.mdx) says that an icon's content is hidden from assistive technology, so for a reader the slot has "nothing to read". The new sentence of `slider.mdx` and of the JSDoc says that such a slot counts as empty, and the new limit names only text that isn't rendered. A page that follows both expects the `<label>`'s name.
- **Required property.** The architect's: either content that is hidden from assistive technology leaves the name to the `<label>`, or the contract and the documentation name it as a limit, beside the text that isn't rendered.

### A `<label>` around the slider repeats the slot's name: `reviewer-2`, tier A, on the contract

- **Current behavior.** `<label>Page <mx-slider><img slot="label" alt="Own"></mx-slider></label>` gives "Own Page Own" in Chromium and WebKit, and "Own Page" in Firefox. Before the repair it was "Own" in each. It is the same for text in an element's own shadow tree and for an element with an `aria-label`.
- **It also happens without another source.** A `<label slot="label" for="s">` with an image alone gives "Own Own" in Chromium and WebKit, and "Own" before the repair. The control refers to the container and then to the same `<label>` inside it.
- **It is the contract.** Property 2 says that the `<label>`'s text _may follow_ that of such content, and the name starts with the slot's. Neither the contract, the ruling nor the report names the repetition: their cases have `<label for>` beside the slider, where the name is "Own Page".
- **Why it is a problem.** Assistive technology gets the same words twice, where it got them once. No name is lost.
- **Required property.** The architect's: either the content's name is in the control's name once, or the contract accepts the repetition.

### A no-break space takes the `aria-label` away: `reviewer-3`, tier A, on the contract

- **Current behavior.** `<mx-slider aria-label="Aria"><span slot="label">&nbsp;</span></mx-slider>` beside a `<label for>` has the name " ", a no-break space, in the three engines, before and after the repair. With an ordinary space the name is "Aria". Without the `aria-label`, the `<label>` names the slider, as property 1 requires.
- **The contract leaves it out.** Property 1 is about a host without an `aria-label`, and the issue says that a slider with one keeps its name. The report says that the browser takes the `aria-label` when the container has no name. For the browser, a no-break space is a name.
- **Why it is a problem.** `slider.mdx` and the JSDoc now say that a slot with white space counts as empty, and that the `aria-label` comes after the slot. The code takes a no-break space for white space too. `&nbsp;` is a common way to write an empty cell or label in a template.
- **Required property.** The architect's: either a slot that counts as empty leaves the name to the `aria-label` for each white space that the code recognizes, or the contract says which it means.

### No row has text beside a node without text: `reviewer-4`, tier C

- **Current behavior.** The code is right: an empty element and a text give "Own", and an image and a text give "Pic Own". No row reads such content. With the mutation `every-node`, where content has text only when each of its nodes has some, all rows pass in the three engines, and the names become "Own Page" and "Pic Own Page".
- **The requirement.** The first half of property 2: content with text names the control alone. The contract's witnesses don't ask for this row, so the unit owes nothing by the letter.
- **Required property.** A row fails when a node without text beside a text brings the `<label>` into the name.

## What holds

- **Property 1.** An empty element, a space, a no-break space, a line break with a comment, nested empty elements, a `<br>`, an image with an empty `alt`, and forwarded white space through one and two slots leave the name to the `<label>`. It holds for a `<label for>`, a `<label>` around the slider, two `<label>`s, and a blank `aria-label`. Before the repair, each had no name, or a no-break space for one.
- **Property 2.** Text names the control alone. A name from an image, a shadow tree or an `aria-label` in the slot comes first, also before a host `aria-label`. A host `aria-labelledby` comes before everything.
- **Property 3.** Text that comes later in place is the name without a focus, also when the element had no text node. The report says that no mutation fails this row. Mine, `own-label-lost`, does, so the row can fail.
- **Property 4.** Both changes are read at the focus, also in the fallback content of a forwarded slot. No observer is added.
- **Property 5.** `slider.mdx` and the JSDoc say the three things. The report has the text for `accessibility.md`, and the two sentences that it is placed by are in that file.
- **In numbers.** 197 cases in each engine, before and after the repair. No case loses a name that it had.
- **The rows.** Each witness is there, and seven rows fail before the repair, as the report says. The two rows of #1139 changed as the contract names them.
- **The report's numbers.** The ten mutation counts and the two size changes, +17 B and +52 B, repeat exactly. "The three engines agree" is right for the report's 42 cases, and not for a `<label>` around the slider (`reviewer-2`).

## What ran

- **Mutations repeated in the three engines:** 14, the report's ten and four of mine ([readings](checks/readings.txt), section 2). 13 fail at least one row in each engine, and each row that fails in one engine fails in every other that runs it. `every-node` survives (`reviewer-4`).
- **Mutations read from the implementer's record:** none.
- **Unmutated, in the three engines:** the 10 behavior and spec files of the package that render a slider. All pass (section 3).
- **My probe:** [the names](probes/names.ts.txt), in the three engines' own accessibility trees.
- **Images:** the unit has no baselines proposal and changes nothing that is drawn, and the `chromium` job passed. No inspection is owed.
- **Lint and types:** `static` passed in the same run.
- **Not read:** a screen reader, Safari itself, and a framework.
- **Other sessions used the machine at the same time.** No run was repeated.

## Recheck at `da914b111`

**Files read at `da914b111`,** `2323205a6..da914b111`, against [#1184](https://github.com/ausginer/material-x/issues/1184) r4 and the [ruling](../../slider-blank-label-1/slider-blank-label-ruling.md#ruling-on-the-feature-proof) on this review. Written on 2026-12-28, on the coordinator's task.

**Verdict: accepted, with no new finding.** `verify` was still running on this head, [run 52218321126](https://github.com/ausginer/material-x/actions/runs/52218321126), with its `chromium` and `site-chromium` jobs unfinished. The unit isn't accepted for merging before it passes.

### What was checked

- **The slider's code is unchanged since `d93f3a0b1`.** In the package, only `slider.mdx`, the JSDoc in `slider.ts` and `slider.browser.test.ts` differ.
- **Text that isn't rendered, or is hidden from assistive technology, gives no name** beside a `<label>`, in the three engines: with `hidden`, `display: none`, `visibility: hidden` and `aria-hidden`, and in an `mx-icon`, also inside another element. A text beside it still names the control.
- **The way out works in the three engines.** An `mx-icon` with `role="img"` and `aria-label` names the control, also inside another element and when it gets both attributes later. Without the icon, the `<label>` names the control.
- **A no-break space takes the `aria-label`'s name away** in the three engines, with and without a `<label>`, and also when it is forwarded. With an ordinary space the name is the `aria-label`'s.
- **The new row fails under `every-node`** in the three engines, and no other row of the file does. In Chromium it reads "S L" in place of "S".
- **`slider.mdx`, the JSDoc and the report's text for `accessibility.md`** say what property 5 of r4 asks. The sentences that place the text are in that file on `main`.

### The architect's answers

| Finding      | Answer             | The reviewer |
| ------------ | ------------------ | ------------ |
| `reviewer-1` | A documented limit | Agrees       |
| `reviewer-2` | Accepted as it is  | Agrees       |
| `reviewer-3` | A documented limit | Agrees       |
| `reviewer-4` | The row is owed    | Repaired     |

- **`reviewer-1`:** the documentation now names the case and a way out that works. A test for `mx-icon` alone would miss an icon inside another element, which loses the name in the same way.
- **`reviewer-2`:** no name is lost, and both simpler references lose one. One case is nearer than the ruling's "we know no page that has both": an `mx-icon` with an SVG that takes the documented `role="img"` and `aria-label`, in a slider with a `<label>` around it, gives "Own Page Own" in Chromium and WebKit. Both parts are documented use, but no page is known that has them together, and the answer stays right.
- **`reviewer-3`:** the documentation told the page before this unit not to use an `aria-label` with the slot, so this isn't correct use (`CONTRIBUTING.md` §1.1). The new sentence stops "white space counts as empty" from being read as allowing it.

### What ran in the recheck

- **Unmutated, in the three engines:** `slider.browser.test.ts`, the only affected file. Chromium 312 rows, Firefox 240 and WebKit 249 pass, and the others are skipped there.
- **Mutations repeated in the three engines:** `every-node`. The others weren't repeated, because the code they change is the same.
- **Names:** 97 cases in each engine's own accessibility tree, on built packages ([readings](checks/readings.txt), section 5, with [the cases](probes/limits-cases.ts.txt)).
- **Images:** nothing that is drawn changed. No inspection is owed.
- **Not read:** a screen reader, and Safari itself.
