# #821, the text fields' `inputmode` in the manifest (#747): feature proof

**Files read at `571289a00`**, the head of `material-x/manifest-inputmode-1` and of #821, in slot e. Written by the reviewer on 2026-12-17, on the coordinator's task. **Change reviewed:** `3b6e73927..571289a00`, one commit and three files.

**Governing record:** #747, revision 3. Its body names no decision. The site's page is read against [`repo:RD-172`](../../decisions/RD-172.md) properties 7, 8, 12 and 14.

**Verdict: the change meets #747 at `571289a00`. `verify` failed on that head, so the merge waits for a run that passes.** Both required properties hold with their witnesses, and nothing else of the package changes. The playground's Inputmode control works as the other controls do. The change also gives the Text fields page a _Variants_ section that #821 doesn't mention (`reviewer-1`, for the architect). The run's one failure is #814's, in Firefox ([below](#verify-on-the-head)).

## The required properties

| Property | State | Evidence |
| --- | --- | --- |
| 1. Each of the two fields lists one `inputmode`, with its type and description | holds | The built manifest has the type and the description that the finding gives, for both. With the two old comments back, the row fails for both fields. With the multiline field's old comment alone, it fails for that field |
| 2. No attribute of any declaration is without a name | holds | None of the manifest's 178 attributes is. With the two old comments back, the row fails and names the two fields and no other. With the name of the switch's `checked` moved to its tag's second line, it names the switch |

**Mutations.** The three above are the review's own runs ([transcript](checks/rows-and-mutations.txt)). The rows are in material-x's node project, which has no engine, so each mutation ran once. None is read from the implementer's record.

**Nothing else of the package changes.** I packed the package with the two files of `main` and at the head, and compared every file ([comparison](checks/package-and-site-diff.txt)):

- `custom-elements.json` differs in the two attributes alone;
- the `.js` and `.d.ts` files of the two fields differ in the moved comment alone, and their source maps in the source text that they hold;
- every other file is the same.

## The Text fields page

I used the page in Chromium, Firefox and WebKit, on a site built at the head ([probe](probes/inputmode-control.ts.txt); readings in [Chromium](checks/probe-chromium.txt), [Firefox](checks/probe-firefox.txt) and [WebKit](checks/probe-webkit.txt)). In each engine:

- **The choices** are _Default_ and the attribute's eight values, with _Default_ selected at first.
- **Each press** selects its choice, and sets the attribute on the field, on the `<input>` inside it and in the code. _Default_ removes it from the three.
- **With the other controls:** _Outlined_ and _Numeric_ hold together, and the copy button copies both. Text typed in the field stays after a change.
- **By keyboard,** the right arrow and the space bar select the next choice.
- **At 360px, 600px, 840px and 1280px,** the page doesn't scroll sideways. The row of choices stays on one line, and its last choice can be scrolled into view. At 360px I also pressed the last choice, and it works.

Built with the two files of `main`, the page has no such control and no _Variants_ section ([reading](checks/probe-base-chromium.txt)). It is the only page of the site that changes.

## `verify` on the head

Run [50019604562](https://github.com/ausginer/material-x/actions/runs/50019604562) failed, because its `firefox` job did. Every other job that ran passes. In the `firefox` job, one test of 10956 failed: PK3's _"should close on a press outside it"_ in `packages/site/tests/rows/picker.node.test.ts`, at line 460, with _"Execution context was destroyed, most likely because of a navigation"_.

That is the row, the line and the error that #814 records for two runs of `main`. The row opens the Components page, which is the same in the builds with and without this change. The file isn't one of this review's affected files, so I didn't run it.

## Findings

### reviewer-1

**Tier A. The Text fields page gets a _Variants_ section that shows the same field nine times, with its label cut off.** For the architect.

- **Current behavior.** The section has one row, _Inputmode_, with an instance for each choice. `inputmode` changes the on-screen keyboard and nothing that is drawn, so the instances look alike: in Chromium and WebKit their nine screenshots are identical. Each field is 33px wide, 32px in Firefox, and its area cuts the label _Email_ to _Em_. The page had no such section before, and its section bar now has a _Variants_ tab.
- **Why it is a problem.** The section tells a visitor nothing about the choices, and the cut label looks like a defect of the component. The site shows it from the first deployment after the merge.
- **The contract.** `RD-172` property 8 asks for this row as long as the playground controls the attribute, so the page follows the decision. Property 12 lets the component's entry leave an attribute out, as the Text fields entry already does with `type`. #821 names the control and not the section.
- **Evidence.** The `variants`, `variant boxes` and `distinct variant drawings` lines of the three readings.
- **Required property.** The architect says whether the Text fields page shows _Inputmode_ in _Variants_, and whether that is settled in #821 or after it. If it does, each instance shows its label whole.

### reviewer-2

**Tier A, already on `main`. The playground of the Text fields page draws its field 33px wide, so the label runs out of it.** For the architect.

- **Current behavior.** The empty field is 33px wide in Chromium and 32px in Firefox, with and without the change. The label _Email_ is 42px wide and starts 16px inside the field, so it ends outside it.
- **Why it is a problem.** `RD-172` property 7 gives a component that takes its width from its container a width at which a visitor can use it. The site's rule covers the slider and the linear progress indicator alone. Whether the sentence covers a text field, whose width comes from its text, is the architect's to say.
- **Evidence.** The `subject box` line of the readings with `main`'s files, in [Chromium](checks/probe-base-chromium.txt) and [Firefox](checks/probe-base-firefox.txt); the `variant boxes` line at the head, for the label; and `packages/site/src/styles/components.styles.css` at line 152.
- **Required property.** The playground draws the text field at a width that holds its label.

This is the cause of the cut labels in `reviewer-1`. #821 doesn't make it worse in the playground. I found no open issue for it.

## Scope

- **From CI:** `verify` run [50019604562](https://github.com/ausginer/material-x/actions/runs/50019604562), whose head is the reviewed head ([readings](checks/ci-verify.txt)). `manifest-exports.node.test.ts` runs once, in the `chromium` job, and passes. The text fields' files and the site's `components.node.test.ts` pass in its `firefox`, `webkit` and `chromium` jobs.
- **Ran in slot e, on fresh builds:** `manifest-exports.node.test.ts`, 60 of 60; the site's `components.node.test.ts` in Chromium, 109 of 109; the three mutations; the two packs and the two sites; and the probe, one engine at a time. The sources are restored, and the slot's package and site were built again without mutations.
- **Not run locally:** the text fields' own files. The change to their source is a comment, and the built code is the same.
- **Viewed:** the playground in Chromium at 1280px and 360px, and the _Variants_ section in Chromium and Firefox.
- **Baselines:** the branch changes no visual test and no baseline. None is owed, and the `baselines` pass wasn't launched.
- **Not covered:** the on-screen keyboard on a real device; a screen reader; the other component pages, whose HTML is the same in both builds; widths under 360px.
