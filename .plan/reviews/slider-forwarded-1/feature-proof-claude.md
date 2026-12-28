# A slider keeps its `<label>`'s name while a wrapper forwards an empty label: feature proof

**Files read at `5d9e8e8c2`,** the head of `material-x/slider-forwarded-1` (#1166), against `8c5457c5d`. Written by the reviewer on 2026-12-26, on the coordinator's task.

**Contract:** [#1139](https://github.com/ausginer/material-x/issues/1139) r3, and the order of the name's sources in [`slider.mdx`](../../../packages/material-x/src/slider/slider.mdx). The implementer's [report](../../slider-forwarded-1/slider-forwarded-report.md) was read as a claim.

**Verdict: accepted.** The four properties hold in Chromium, Firefox and WebKit, and I found no defect in the code or its rows. Both findings are on the contract's words. The code does what the first one asks for, neither is caused by the unit, and neither holds it back.

**`verify` passed on this head:** [run 51993968759](https://github.com/ausginer/material-x/actions/runs/51993968759), with Chromium alone.

| Finding | Tier | Whose |
| --- | --- | --- |
| `reviewer-1`: a forwarded label with white space alone leaves the slider without a name beside its `<label>` | A, on the contract, older than the unit | the architect |
| `reviewer-2`: by property 1's words, an empty `<slot>` in a forwarded slot's fallback content names the slider | C, on the contract | the architect |

## Findings

### White space in a forwarded label takes the name away: `reviewer-1`, tier A, on the contract

- **Current behavior.** In a wrapper, `<label for="s">Page</label><mx-slider id="s"><slot name="label" slot="label"> </slot></mx-slider>` gives a control without a name in each engine's accessibility tree ([readings](checks/readings.txt), section 1). Without the space, the name is _Page_.
- **It is the contract.** Property 1 says _"A text node counts, whitespace included"_. The code does that and a row reads it. The slider did the same before the unit.
- **Why it is a problem.** It is the loss that #1139 describes, and nothing on the screen shows it: the slider is 44px high, as without a label. A template that breaks the line inside the `<slot>` is enough. The same function already reads an `aria-label` of white space alone as absent, and uses the `<label>`.
- **What may justify it.** For the marks of #1108, white space counts because the standard's `:has-slotted` counts it. That is about whether a slot has content, and not about a name.
- **Required property.** The architect's: either white space alone doesn't take the name from a `<label>`, or the contract says why it does.

### An empty `<slot>` in the fallback content: `reviewer-2`, tier C, on the contract

Property 1 calls a slot forwarded when it is _"assigned to another slot"_. In `<slot name="label" slot="label"><slot name="alt"></slot></slot>`, the inner slot isn't assigned, and the outer one shows it as its fallback content. By the letter it counts, and the slider's empty container names the control. The code doesn't count it and uses the `<label>`, in the three engines, which is what the finding is for. #1108 has the same words.

## What holds

- **Property 1.** With an empty forwarded `label`, the name in each engine's own accessibility tree is the `<label>`'s, for a `<label for>` and a `<label>` around the slider. An `aria-label` or an `aria-labelledby` comes before it, in the documented order. The height stays 44px.
- **Property 2.** A forwarded element and fallback text alone name the control, also before an `aria-label`.
- **Property 3.** The name follows 34 changes one after another, through one and two wrappers, with and without an `aria-label`, and no step focuses the slider. They cover content, fallback content, renamed and removed slots, and moves, also with `moveBefore()`. Slots that a script assigns are right too.
- **Property 4.** It holds for a slider that is built outside the document or in it, with each kind of content.
- **In numbers.** 1913 readings beside an oracle that doesn't use the flattened read: none is wrong, and the three engines print the same. With the old read, 848 are wrong (section 2).
- **The rows.** Each witness is there. The seven that the report names fail before the repair, in each engine.
- **The report and the description.** The mutation counts are right. `forwarded content left out` fails five rows in mine and six in the report, because I wrote it so that a page's own `<slot>` still counts. The sizes, +37 B and −37 B, are CI's.

## What ran

- **Mutations repeated in the three engines:** 13, the report's six and seven of mine (section 3). Each fails at least one row, and the same rows in each engine, except rows that read Chromium's accessibility tree. `aria-label-first` fails only the slider's own rows, which is enough, because the order doesn't depend on a wrapper.
- **Mutations read from the implementer's record:** none.
- **Unmutated, in the three engines:** the 10 behavior and spec files of the package that render a slider. All pass (section 4).
- **My probes:** [the references](probes/names.browser.test.ts.txt) and [the accessibility trees](probes/accessibility-names.ts.txt), in the three engines.
- **Images:** the unit has no baselines proposal and draws nothing else, and the `chromium` job passed. No inspection is owed.
- **Lint, types and size:** `static` and `measurements` passed in the same run.
- **Not read:** a screen reader, Safari itself, a framework, and the site's rows that name the slider, which passed in `verify`.
- **Other sessions used the machine at the same time.** Some mutation runs were repeated for that reason, and WebKit's for a mistake of mine. Section 3 names them.
