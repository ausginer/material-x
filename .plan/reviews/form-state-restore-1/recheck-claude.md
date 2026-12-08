# #621, text fields and the slider restore their value after a navigation: recheck

**Files read at `6ef386d91`**, the head of `material-x/form-state-restore-1` and of #621, from `origin`, detached in slot b. Core was rebuilt there first. Diff reviewed: `8cef36057..6ef386d91`, the repair `09df4a5d8` and its records `6ef386d91`, against the [feature proof](feature-proof-claude.md) at `7e0da2ab7`. #621 merges cleanly with `main`.

Written by the reviewer on 2026-12-08.

**Governing records:**

- #214 r2, decisions at `e2d372ee9`, as in the feature proof.
- [_The architect's ruling on `reviewer-1`_](../../form-state-restore-1/form-state-restore-report.md#the-architects-ruling-on-reviewer-1-2026-12-07), at `8cef36057`.
- The implementer's [_The ruling applied_](../../form-state-restore-1/form-state-restore-report.md#the-ruling-applied-2026-12-07), with [`checks/webkit-project.txt`](../../form-state-restore-1/checks/webkit-project.txt) and [`checks/mutation-src.txt`](../../form-state-restore-1/checks/mutation-src.txt).

**Verdict: accepted at `6ef386d91`.** The ruling is applied as recorded, and `reviewer-1` and `reviewer-2` are closed. There is no new finding.

- **`verify` run [47938556156](https://github.com/ausginer/material-x/actions/runs/47938556156) passed on the head** ([CI](checks/recheck-ci.txt)). The witness file's 12 rows pass in its `chromium`, `firefox` and `webkit` jobs, and `static` passes.
- **No baselines proposal is owed,** as in the feature proof. The repair changes one test file and records.

## Scope

- **Read:**
  - The ruling, and the implementer's report sections since `f54039503`.
  - `tests/form-state-restore.browser.test.ts` at the head: `startURL`, `whenAt` and `navigateAndBack`, and the two calls of `navigateAndBack`.
  - The implementer's two scripts and their transcripts.
  - `verify` on the head, and the `webkit` jobs of the two runs before the repair.
- **Ran,** in slot b, one engine at a time with nothing else running ([transcript](checks/recheck-mutations.txt), [script](probes/recheck-mutate.py)):
  - the witness file unmutated in Chromium: 12 rows pass;
  - SRC and REVERT on the witness file in the three engines;
  - material-x's whole browser project in WebKit, with file parallelism on as configured, 5 runs unmutated and 5 runs with REVERT, alternated.
- **Not read:**
  - How WebKit records the frame's first navigation, as the ruling says.
  - The source, which the repair doesn't change. The feature proof's reading of properties 1 to 4 stands.

## The ruling, item by item

1. **The frame's first navigation isn't the form page.** `navigateAndBack` sets `frame.src` to a blob page of the row's own, `startURL()`. That page marks its body in a task after its `load` event, and `whenAt(frame, start)` waits for the mark. Then the row sets the frame's `location.href` to the form page and waits for it. Met.
2. **The navigation away starts from a completely loaded document.** It's unchanged, as the ruling allows. It follows the native field's keyboard input and the row's `act`. The form page's mark is set at the end of its module script, so the row doesn't itself wait for the form page's `load` event. In none of the runs did a row fail there.
3. **`history.back()` stays,** with no retry and no repeated row. The optional `history.length` check isn't made. Met.
4. **All 12 rows use the change.** `navigateAndBack` is the only place that navigates the frame. Its two callers are `restoreValue`, for property 1's six rows, and property 3's `it.each`, for the six controlled elements. Each row passes in the three engines in `verify` and in Chromium locally. Met.

**The implementer's evidence, as the ruling asks:**

- **The whole WebKit project, 8 runs.** No #214 row failed. Run 1 failed `button-disabled-press.browser.test.ts`'s _"should start no ripple when pressed"_, which the report names as #627.
- **The first mutation run again,** with `packages/material-x/src` as at `614c22266`: 11 of 12 rows fail in Chromium and Firefox, and property 1's 3 first rows in WebKit. That's the feature proof's result.
- **The report's paragraph on parallel files is corrected.** Its observations stay, and its mechanism refers to the ruling.

## `reviewer-1`, closed

The feature proof required each row of the file to reach its assertion and pass on every run of an unchanged head in `verify`'s `webkit` job.

- **Before the repair,** the row failed in each `webkit` job that finished: at `7e0da2ab7`, at `f54039503` and at `8cef36057`. Each time it was the first row, for `mx-text-field`.
- **At the head,** it passes in `verify`'s `webkit` job.
- **Locally, the repair is what makes the difference** ([transcript](checks/recheck-mutations.txt), _project_):

  | Whole WebKit project, 5 runs each | #214 rows that fail |
  | --- | --- |
  | Head, unmutated | none, in 5 runs of 5; each run passes whole |
  | REVERT: the witness file as at `8cef36057` | the `mx-text-field` first row, in 4 runs of 5, at the wait after `history.back()` |

  With REVERT, the witness file alone passes in the three engines. So the failure needs the earlier files in the tab, as the ruling reads.

- **Correction to the feature proof.** `reviewer-1` there says that `whenAt(frame, otherURL)` timed out at line 100. In the file at `7e0da2ab7`, line 100 is `await whenAt(frame, formURL);`, the wait after `history.back()`, as the implementer's report says. The finding's required property didn't depend on which wait it was.

One passing `verify` run and 13 local runs (the implementer's 8 and these 5) don't prove that the row never fails. They show that the defect the ruling names, which failed 4 runs of 5 here, doesn't fail in 13.

## `reviewer-2`, closed

`.plan/form-state-restore-1/probes/restore-order.mjs` is formatted at `57757bd34`, and `verify`'s `static` job passes on the head.

## Mutations

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| SRC: the five changed sources as at `e2d372ee9` (properties 1 and 3) | 11 of 12 fail | 11 of 12 fail | property 1's 3 first rows fail |
| REVERT: the witness file as at `8cef36057` (the ruling's repair), the file alone | passes | passes | passes |
| REVERT, the whole WebKit project, 5 runs | not run | not run | the `mx-text-field` first row fails in 4 runs |

- **SRC repeats the feature proof's result** in each engine, with the repaired navigation. Where SRC passes a row, the feature proof's contract reading explains it: WebKit doesn't write the state it hands over, and `mx-select`'s row doesn't discriminate.
- **REVERT is run in WebKit's whole project only,** because the defect was only WebKit's and only beside earlier files. Chromium and Firefox passed the row in every CI run before the repair.
- **From the implementer's record:** SRC with `packages/material-x/src` as at `614c22266`, in the three engines, with the same result. The feature proof's CORE, TAG, REWRITE and CTL aren't repeated: the repair changes no source, and SRC shows that the rows still catch the defect through the new navigation.

## Limits

- The ruling's item 2 holds by the row's order, not by a wait. The form page is marked before its `load` event, and the navigation away follows keyboard input. No run read a navigation away from an incompletely loaded form page.
- The feature proof's limits stand: Firefox's case only, with the elements defined after parsing, and 16 layouts in the probe.
