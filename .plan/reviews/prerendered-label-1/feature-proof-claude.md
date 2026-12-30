# PR #1283, a text field's label follows the text that its control shows (#819): feature proof

**Files were read at** `886a4bef5`, the head of `material-x/prerendered-label-1`, against the merge base `413bec902`. Mutations and probes ran in the worktree, and each was reverted.

**Governing records:** [#819](https://github.com/ausginer/material-x/issues/819) revision 2 and the [plan](../../prerendered-label-1/prerendered-label-plan.md). The [report](../../prerendered-label-1/prerendered-label-report.md) was read as a claim.

**Verdict: the four properties of #819 are proved in Chromium, Firefox and WebKit, and the branch can't merge yet.** `verify` fails on this head, because a new file isn't formatted (proof-1). Property 4's text is wider than what the repair does in one case, where the repair is right (proof-2). The report's sizes are wrong (proof-3). An older defect of the form value is proposed as a new finding (proof-4).

## Findings

### The new fixture page isn't formatted, and `verify` fails

**proof-1, tier C. It blocks the merge.**

- **Current behavior:** the `static` job of [run 52658449513](https://github.com/ausginer/material-x/actions/runs/52658449513) stops at `fmt-check`, on `packages/site/tests/fixture/pass/pages/typed.astro`. The job then skips lint, both typechecks and `m3-spec-check`.
- **Why it is a problem:** nothing is accepted until `verify` passes on its head, and four checks have no result there.
- **Evidence:** [readings](checks/readings.txt). The formatter changes the line breaks of one tag and nothing else. Lint of the unit's `.ts` files and the typechecks of both packages pass here.
- **Required property:** `verify` passes on the branch's head.

### An upgraded field whose `type` empties its value also changes, and property 4 says that it doesn't

**proof-2, tier C, on the contract and the plan. It doesn't block.**

- **Current behavior:** in `<mx-text-field value="abc" type="number">`, the control drops `abc` when it gets its type, so the value and the shown text are both empty. With `main`'s rules the label is up over the empty field, and the prefix and the suffix show. With the repair the label is at rest and they are hidden. A `type` that is set later does the same.
- **What the texts say:** property 4 keeps the drawing of each _"upgraded text field whose control's value is the text that it shows"_, and this field is one. The plan says _"An upgraded field changes in the `12e` cases alone"_.
- **Why it is a problem:** only the texts are wrong. The new drawing is the right one.
- **Evidence:** [readings](checks/readings.txt), the same in the three engines, and the [probe](probes/agree.browser.test.ts.txt).
- **Required property:** property 4 leaves out a field whose `:state(populated)` doesn't agree with its control's value.

### The report and the pull request give wrong sizes

**proof-3, tier C.**

- **Current text:** `text-field` +29, `multiline-text-field` +31, `select` +28, `complete` −6.
- **What was read:** +46, +49 and +22, in `verify`'s size table and in a build of both sources here. `complete` grows by 84 bytes in `verify` and by 27 here. The report's sizes after the change are right, and its sizes before it are not.
- **Why it is a problem:** the description says that the library gets smaller, and it gets larger. The sizes have no limit, so nothing fails.
- **Required property:** both texts give the change against `413bec902`.

### A form submits a text that the field has already dropped, when `value` comes before `type`

**proof-4, tier A, older than this branch. It is proposed as a new finding and doesn't block.**

- **Current behavior:** `<mx-text-field name="f" value="abc" type="number">` has the value `""`, submits `abc` and matches `:state(populated)`. With `value=" a@b.c " type="email"`, the value is `a@b.c` and the form submits it with the spaces. With `type` before `value`, both are right.
- **Why it is a problem:** the order of two attributes decides what the server gets. A native input submits its value in each order. The element's documentation says that `type` sets the native sanitization of the text.
- **Evidence:** [readings](checks/readings.txt), in the three engines, and the [probe](probes/sanitized-value.browser.test.ts.txt). It ran at `886a4bef5`. This unit doesn't change the code that writes the form value.
- **Required property:** after a change of `type`, the form value and `:state(populated)` agree with the field's value.

## What holds

- **Properties 1 and 2.** The 16 rows pass in the three engines, with scripts off and with the definitions held.
- **Property 3.** The rows for `12e` pass in the three engines, filled and outlined. The value, the form value and the state stay as they were.
- **Property 4.**
  - **The committed images** pass unchanged in `verify`'s `chromium` job. So the unit has no baselines proposal, and there was no image to inspect.
  - **The select.** Its compiled sheets have the same selectors and declarations as at `413bec902`. Only their form and their place in the sheet differ, and no rule that they moved past sets the same properties on the same parts. Its rows pass in the three engines.
  - **The control's background** is painted over the container in the three engines.
  - **The name** is read in Chromium and WebKit, and the description in Chromium alone. For the rest, only the plan's probe has a reading, and the report says so.
- **The label's place in 21 further cases** of each element, filled and outlined, agrees with the shown text in the three engines. They include a form reset, a value that a script sets or clears, a removed `value`, a clone, and a disabled and a read-only field.
- **The two PL-7 rows pass on this head.** They took 67.5 s and 70.1 s of their 240 s in `verify`, and 65 s and 60 s here. The implementer's two timeouts didn't come back, which fits the load of about 60 that the report gives.
- **The empty placeholder is enough at `repo:RD-20`'s floor.** WebKit bug 311002 is fixed, and Safari 27's release notes list it.

## Affected files

- **Chromium:** `verify`'s `chromium` and `site-chromium` jobs, and `snapshot-fixture` here.
- **Firefox and WebKit:** here, one at a time. All pass: 2348 rows of material-x in Firefox and 2118 in WebKit, and 169 of the site's snapshot rows in each.

## Mutations

**Repeated in the three engines,** each with the [script](probes/mutate.mjs.txt): no placeholder, `:state(populated)` alone, `:state(populated)` beside the control, the gap opened by the state, the outline before the control, the suffix left out, `order: 0`, `populated` for a text that isn't a number, and a placeholder of one space. The same rows fail in each engine, with one exception. The placeholder of one space fails only in WebKit: Chromium gives such a control no name, and Firefox exposes none to a test. The plan's readings say both.

**Added, in Chromium:** the select raised by the text fields' condition. Five of its rows fail.

**Read from the implementer's record alone:** none.

## Not covered

- `typecheck-declarations` and `m3-spec-check`, which `verify` skipped, and lint of files outside the unit.
- `verify` in Firefox and WebKit, which a pull request doesn't run. The site's rows outside the three snapshot files, and `traits-baseline` and the other files that only use a text field, were read in Chromium alone.
- Safari itself, a screen reader, and a text that the browser fills in or previews.
- What the upgrade does with a `12e` that was typed before it. Properties 1 to 3 don't name it.

## Evidence

[Readings](checks/readings.txt), and the probes [`agree`](probes/agree.browser.test.ts.txt), [`sanitized-value`](probes/sanitized-value.browser.test.ts.txt) and [`mutate`](probes/mutate.mjs.txt).
