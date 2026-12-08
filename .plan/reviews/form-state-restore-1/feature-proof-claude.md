# #621, text fields and the slider restore their value after a navigation: feature proof

**Files read at `7e0da2ab7`**, the head of `material-x/form-state-restore-1` and of #621, from `origin`, detached in slot f. Core was rebuilt there first. Diff reviewed: `origin/main...7e0da2ab7`, all of it. #619 hasn't merged: #621 merges cleanly with its head, `25a2260e7`, and with `main` at `356799acc`.

Written by the reviewer on 2026-12-07.

**Governing records:**

- #214 r2, decisions at `e2d372ee9`: properties 1 to 4 and their witnesses. The body names [`repo:RD-55`](../../decisions/RD-55.md), whose _Costs_ name this finding as the slider's limit, `repo:RD-20`'s floor and `repo:RD-125` property 1. All three were read at `e2d372ee9`.
- The implementer's [report](../../form-state-restore-1/form-state-restore-report.md) and his [probe readings](../../form-state-restore-1/checks/restore-probes.txt).

**Verdict: not accepted at `7e0da2ab7`,** because `verify` failed on the head. There are two findings: `reviewer-1` (tier B) and `reviewer-2` (tier C).

- **`verify` run [47845019315](https://github.com/ausginer/material-x/actions/runs/47845019315) failed** ([CI](checks/ci.txt)).
  - `static` fails on the format of a record file (`reviewer-2`).
  - In `webkit`, property 1's first row for `mx-text-field` fails (`reviewer-1`). The other 11 rows of its file pass in that job.
  - `chromium` and `firefox` passed. Each of the 55 affected files passed in both, and so did the other 54 in `webkit`.
- **What holds.**
  - The repair meets properties 1 to 4 as the body states them.
  - Each mutation that removes a mechanism fails its rows in each engine that shows the property, and only there. The contract explains each engine where a mutation passes ([Mutations](#mutations)).
  - My probe of 16 forms with two elements of one tag, in the three engines, found no element with another element's value ([probe](#the-owner-check-and-two-elements-of-one-tag)).
- **No baselines proposal is owed.** The unit changes no visual row. #621 carries no `record-baselines` label, and `chromium` passed its visual project.

## Scope

- **Read:**
  - `packages/core/src/element.ts`, and the core row in `element.browser.test.ts`.
  - The restore controllers in `TextFieldCore.ts`, `slider.ts`, `CheckableCore.ts`, `SwitchCore.ts` and `select.ts`, and how `#isDirty` and `#requested` are set.
  - `tests/form-state-restore.browser.test.ts`.
  - The three `.mdx` pages, for property 4.
  - The implementer's report, his probe and its readings.
  - `verify`'s jobs on the head, from their logs.
- **Ran,** in slot f, one engine at a time with nothing else running ([transcript](checks/mutations.txt), [script](probes/mutate.py)):
  - In Chromium, unmutated: the 54 material-x test files that import a changed source, and core's `element.browser.test.ts`. 54 files passed, with 3867 tests passed and 13 skipped. Core's 13 tests passed.
  - In WebKit, unmutated: `form-state-restore.browser.test.ts` 13 times. Every run passed all 12 rows.
  - Five mutations in the three engines.
  - My own probe, in the three engines ([probe](probes/zz-review-214.browser.test.ts.txt), [readings](checks/same-tag-probe.txt)). The probe was removed from `tests/` after it ran.
- **Not read:**
  - Autofill, with `'autocomplete'`. The body doesn't ask for it either.
  - Why `mx-select`'s form value survives a restore without its controller.
  - Why the WebKit row failed in CI (`reviewer-1`).

## Properties

### Property 1, the user's value comes back, and no other element's

- **Text fields.** `#sync` saves `<tag name>:<value>` as the state once the value is the user's or a script's (`#isDirty`), and `null` before that. The restore controller writes the value only from a string state with the element's own prefix, and marks it dirty. It then calls `#sync` on every restore, so the form value and `:state(populated)` follow `value`. It fires no event.
- **Slider.** The slider does the same with `#requested`, then calls `#write`, which draws `--_fraction` and writes the form value.
- **Rows.** The first row has a checked `mx-checkbox` defined last. It reads the native field, `value`, the form entry, the drawing and the events. The second row defines `mx-checkbox` first, and expects the user's or the attributes' value, a form value equal to `value`, and a drawing that agrees.
- **At `e2d372ee9`** (mutation SRC), each first row fails in the three engines. Each second row fails in Chromium and Firefox and passes in WebKit, the engine that doesn't write the state it hands over. This is as the body expects.

#### The owner check and two elements of one tag

The owner check reads the tag name, not the element. So I asked whether Firefox can hand one `mx-text-field` the state of another.

The probe builds forms with two elements of one tag beside a third element, all defined after parsing, in both orders of definition. It reads each element after a navigation back:

- two text fields with a multiline field, in three layouts;
- two text fields with a checkbox, in two layouts;
- two sliders with a checkbox, and two sliders with a text field.

In Firefox, in 7 of the 16 cases, one element comes back with its attributes' value: a text field `""`, or a slider `50`. In none does an element take another element's value. Chromium and WebKit give every element its own value in every case. So within these layouts, the limit that property 4 documents is the only effect.

### Property 2, core passes the arguments

`ControlledElement.formStateRestoreCallback(state, mode)` passes both to each controller. The `ElementController` and `CustomElement` types carry them as `FormStateRestoreState` and `FormStateRestoreMode`. The core row passes a `FormData` and `'restore'` and expects both. With core's `element.ts` as at `e2d372ee9` (mutation CORE), it fails in the three engines.

### Property 3, a restore changes no controlled element's state, and its form value follows its state

`CheckableCore`, `SwitchCore` and `mx-select` register a `formStateRestore` controller. It writes the form value from `checked` and `value`, or from the selected option. It changes no state and fires no event.

- **Rows.** There is one row each for `mx-checkbox`, `mx-radio`, `mx-switch`, `mx-switch-button`, `mx-switch-icon-button` and `mx-select`. The page sets the state by property, and the markup doesn't set it. Each row expects the markup's state, no form entry and no event.
- **Without the controllers** (mutation CTL), the five checkable rows fail in Chromium and Firefox. In WebKit they pass, because WebKit doesn't write the state it hands over. At `e2d372ee9` the checkbox's row fails in Chromium and Firefox, as the body expects.
- **`mx-select`'s row passes under every mutation, in the three engines.** So nothing shows that its controller is needed today, as the report says. The body asks a row of it and requires no failure, so this isn't a finding.

### Property 4, the limit is documented

`text-field.mdx` and `multiline-text-field.mdx` each have a section, _After a navigation_. `slider.mdx` has a bullet under _Value and events_. Each page says three things:

- the value comes back after a Back navigation that the back/forward cache doesn't serve;
- it isn't restored when the browser hands the element another element's saved state, and Firefox does so when the elements are defined after the page is parsed, depending on the order of definition;
- the element then keeps its `value` attribute's value.

This is what property 4 asks.

## Mutations

All five were repeated in the three engines, on `tests/form-state-restore.browser.test.ts`, or on core's `element.browser.test.ts` for CORE.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| SRC: the five changed sources as at `e2d372ee9` (properties 1 and 3) | 11 of 12 fail | 11 of 12 fail | the 3 first rows of property 1 fail |
| CORE: core's `element.ts` as at `e2d372ee9` (property 2) | the core row fails | fails | fails |
| TAG: any string state restored, its prefix stripped when present (property 1's owner check) | passes | the second row fails for both text fields | passes |
| REWRITE: the form value written only when the state is the element's own (property 1's form value) | passes | the second row fails for the three elements | passes |
| CTL: the controlled elements' controllers removed (property 3) | the 5 checkable rows fail | the 5 checkable rows fail | passes |

- **Where a mutation passes, the contract says why.** Only Firefox hands an element a state that isn't its own, so TAG and REWRITE change nothing in Chromium and WebKit. WebKit doesn't write the state it hands over into the form value, so CTL passes there, and so do SRC's second rows and property 3's rows.
- **TAG passes the slider's second row in Firefox,** and I didn't read why. The text fields' second rows show the owner check, and REWRITE fails the slider's second row.
- **From the implementer's record:** the same SRC, TAG (Firefox), CTL and CORE (Chromium) results, which these runs repeat. REWRITE is mine.

## Findings

### `reviewer-1`

**Tier B. Property 1's first row for `mx-text-field` failed in `verify`'s `webkit` job on the head, waiting for the frame's navigation away.**

- **Current behavior.**
  - In job 146718700589, _"a restore after a navigation (#214) > should give mx-text-field back the value that the user gave it"_ failed after 10.3 s. `whenAt(frame, otherURL)` at line 100 timed out: _"Matcher did not succeed in time"_, `expected false to be true`. It is the file's first row, and the job's one failed test.
  - The trace shows the hover, the native field's keyboard and the element's keyboard, and then nothing until the timeout.
  - Locally in WebKit, the unmutated file passed 13 runs of 13. The failure isn't reproduced.
  - The row passed in the `chromium` and `firefox` jobs on the same head.
- **Evidence:** [checks/ci.txt](checks/ci.txt), _webkit, the failed row_; [checks/mutations.txt](checks/mutations.txt), the WebKit runs.
- **Why it is a problem.**
  - A row that fails intermittently in CI on unchanged code stops the merge gate, as #552 did.
  - #214 property 1 requires the result _"in each engine at `repo:RD-20`'s floor"_. Its witness can't show that in WebKit while the row doesn't reach its assertion there.
  - Nothing is accepted until `verify` passes on the head.
- **Not read:** whether the frame's `location.href` didn't change, or the read in `whenAt` kept throwing.
- **Required property.** Each row of `form-state-restore.browser.test.ts` reaches its assertion and passes on every run of an unchanged head in `verify`'s `webkit` job, as in the other two.

### `reviewer-2`

**Tier C. `verify`'s `static` job fails, because `.plan/form-state-restore-1/probes/restore-order.mjs` isn't formatted.**

- **Current behavior.** `oxfmt --check . '!packages/**'` reports the file in job 146718552742, and `aube exec oxfmt --check` on it fails locally at the head.
- **Evidence:** [checks/ci.txt](checks/ci.txt), _static, the failure_.
- **Why it is a problem.** The gate fails on a record file, and #621 can't be accepted until `verify` passes.
- **Required property.** Every file that the branch adds passes the repository's format check.

## Limits

- Property 1's rows define the elements after parsing, so they show Firefox's case. They don't show a page that defines the elements before parsing. The implementer's probe reads that case, in which each engine hands each element its own state.
- My probe's layouts are 16. They don't prove that no layout swaps two elements of one tag in Firefox.
