# PR #817, the picker's two rows of a press outside: feature proof

**Files were read at:** `d3af71d2c`, the head of `repo/site-picker-press-1` and of PR #817, in slot d. **Diff reviewed:** `3b6e73927...d3af71d2c`, all of it.

**Governing record:** finding [#814](https://github.com/ausginer/material-x/issues/814) r0, its two required properties and its witness.

**Lens:** feature proof. Each claim below is my own reading or run, unless it names the implementer's record.

**Verdict: accepted at `d3af71d2c`.** Both rows meet #814 r0's two properties in Chromium, Firefox and WebKit, each mutation fails its row at the row's own assertion in all three, and nothing else changes. **No findings:** no Tier A, B or C defect.

## Scope

- **Read:** the diff, the finding, the two rows and their helpers, the introduction's markup and style, the picker's `beforetoggle` listener, and the PR's title and description.
- **Run locally, one engine at a time:**
  - `picker.node.test.ts` unmutated in each engine, and the finding's two mutations in each engine ([transcript](checks/witnesses-three-engines.txt));
  - my own [probe](probes/zz-review-press.ts.txt) in each engine, 20 runs of each case ([transcript](checks/press-three-engines.txt));
  - `fmt-check` and `lint` on the changed test file, and `git diff --check` on the diff. All are clean.
- **Read from CI:** `verify` run [50013678990](https://github.com/ausginer/material-x/actions/runs/50013678990), on the reviewed head.
- **Not isolated:** other slots ran tests on the machine during the local runs. The rows passed under that load.
- **Not read:** why CI failed in Firefox alone on `main`. The finding leaves that open, and its properties don't depend on it.
- **Not applicable:** baselines. The unit changes no visual row and no source, and has no proposal.

## Property 1: the pressed element

**Holds.** Each row calls `page.locator('.components-intro').click()`.

- The locator names the Components page's introduction, a `<p>` directly under the page's content. It contains text and one `<code>`, and no link or control.
- In the probe, the press hit that paragraph itself in 120 of 120 runs: two rows, three engines, 20 runs each. No element in the event's path was a link, a control, the picker, or an element with `role` or `tabindex`.

## Property 2: the same document

**Holds.** The probe marks the document after the picker opens, and reads the mark 500 ms after the row's last step.

| Press | Engines | Runs | Document after the press | Navigations in a run |
| --- | --- | --- | --- | --- |
| `.components-intro` | all three | 120 | the one that opened the picker | 0 |
| the point 400, 600, as on `main` | all three | 120 | `/components/buttons/` | 1 |

The second line is the control. It shows that the probe detects the navigation that the finding describes.

## The witness

| Run | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| Unmutated, the whole file | 41 of 41 pass | 41 of 41 pass | 41 of 41 pass |
| `popover="manual"` in `Page.astro` | PK3's row fails at line 462 | the same | the same |
| `keyed` not removed on `beforetoggle` in `picker.ts` | PK10's row fails at line 913 | the same | the same |

- **PK3's row** fails at its one assertion: the picker is open where the row expects it closed.
- **PK10's row** fails at its last assertion: `outlineStyle` is `solid` where the row expects `none`. It discriminates in every engine because none of them matches `:focus-visible` on the swatch at this reopening.
- **`popover="manual"` also fails PK10's row,** at its check that the press closed the picker (line 902). The finding doesn't ask for that, and it is correct.
- **Repeated in the three engines:** both mutations. **Read only from the implementer's record:** none. My Chromium results agree with that record.

## CI

`verify` passed on `d3af71d2c`. `picker.node.test.ts` passed with 41 tests in each of the `chromium`, `firefox` and `webkit` jobs.

## Nothing else changes

- The diff has one file outside `.plan/`: `picker.node.test.ts`, with the two presses and one comment. The comment is true of the page.
- No site source changes, so a press on a link still closes the popover and follows the link. The control shows this in all three engines.
- No press at a fixed point of the window remains in `packages/site/tests`. The one other press by coordinates, in `components.node.test.ts`, computes its point from an element's box and means to navigate, as the finding says.
- The PR's title and description match the diff, and the description has `Closes #814`.
