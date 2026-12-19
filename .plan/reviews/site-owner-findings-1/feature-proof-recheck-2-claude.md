# #861 (Closes #848, #849, #850), the site's small repairs: second recheck of the feature proof, for `recheck-1`

**Files read at `4ac1f5849`**, the head of `repo/site-owner-findings-1` and of #861, in slot e. The repair `96ed9ff24..4ac1f5849` is read against `recheck-1` of the [recheck](feature-proof-recheck-claude.md) at `848312908`, and nothing else. Written by the reviewer on 2026-12-19, on the coordinator's task.

**Governing records:** #848 r0, #849 r0 and [#850](https://github.com/ausginer/material-x/issues/850) r1, with decisions at `45b1ae626`, as the task pins them. The implementer's [report](../../site-owner-findings-1/small-repairs-report.md), _Repair of the recheck's recheck-1_, its [transcript](../../site-owner-findings-1/checks/close-button.txt) and its [picture](../../site-owner-findings-1/checks/close-repaired-chromium.png).

**Verdict: accepted at `4ac1f5849`.** `recheck-1` is repaired:

- The close button of a failed copy's message draws Material's close icon on a standard icon button, with no fill, in Chromium, Firefox and WebKit.
- The two rows of #850 property 6 now read what the button draws, and they fail on `96ed9ff24`'s drawing in each of the three engines.
- `verify` passed on this head.

The repair adds no finding.

| Finding | Tier | Whose |
| ------- | ---- | ----- |
| none    |      |       |

## Scope

- **Read:** the diff `96ed9ff24..4ac1f5849` of `packages/site`: `status.ts` (one line), `Page.astro` (two lines) and `spec-page.node.test.ts` (`readMessage` and `CLOSE`). Also the report's repair section and its transcript.
- **From CI:** `verify` run [50504757677](https://github.com/ausginer/material-x/actions/runs/50504757677) on `4ac1f5849`. Every job passed, except `records` and `deploy`, which were skipped. The run is a `pull_request` run, so it tests `4ac1f5849` merged with `main` at `7b7887074`. In its `firefox` and `webkit` jobs, `spec-page.node.test.ts` (63 rows) and `components.node.test.ts` (120 rows) pass. The counts are larger than the local 62 and 113 because `main` added rows to both files after the branch's merge base `7850fc2e6` (#864, #865).
- **The affected files** are `spec-page.node.test.ts`, which the repair changes, and `components.node.test.ts`. The second file is affected because the repair changes the font request in `Page.astro`, and that file's `CG4` rows read the request on every page.
- **Ran locally** ([transcript](checks/recheck2-rows.txt)):
  - **Chromium, unmutated.** The two affected files read 175 of 175 rows.
  - **`96ed9ff24`'s sources** in the three engines, below.
  - **One probe** in the three engines: the drawing with the icon font loaded, which the rows don't load ([code](probes/recheck2-close.ts.txt)).
- **The machine was shared.** The Chromium run started with no other vitest run going on. The probes and the runs of `96ed9ff24`'s sources ran beside other slots' runs. No row timed out, and each failure is an assertion of the row's reading.
- **Baselines:** no proposal is owed. The site has no baselines, and the repair changes no file of `material-x`. Nothing was inspected.
- **Not covered:**
  - the close button on the Snackbars page's playground. A refused copy of the code there calls the same `announceFailure`, and `Page.astro` makes the same request on each page, so that drawing was not read separately;
  - PR #857, which changes how the icon font is served. The rows read `link[href*="icon_names="]`, so whichever pull request merges second has to adapt them, as the implementer notes. This is not read here;
  - Safari, and a screen reader's announcement.

## What had to hold

| What | Reading |
| --- | --- |
| The close button draws Material's close icon on a standard icon button, in the three engines | **Holds.** The button has `color="standard"`. Its `impl` part is 40×40px with fill `rgba(0, 0, 0, 0)`, and its icon is `rgb(241, 242, 230)` on the snackbar's dark container. The font request names `close`. In the loaded font, "close" is one glyph 24.5px wide, the same as "check", and `document.fonts.check` is true. The pictures show an X with no disc beside the message ([Chromium](checks/recheck2-close-chromium.png), [Firefox](checks/recheck2-close-firefox.png), [WebKit](checks/recheck2-close-webkit.png)). |
| The rows fail on `96ed9ff24`'s drawing | **Holds.** With `packages/site/src` as at `96ed9ff24` (3 lines removed), both rows of property 6 fail in Chromium, Firefox and WebKit. Each reads `container: rgb(177, 209, 138)` where `rgba(0, 0, 0, 0)` is expected, and `requested: false` where `true` is expected. `label` and `icon` read the same in each case. |
| The repair keeps the rest | **Holds.** Both affected files pass in Chromium locally and in CI's three engines. The repair changes only what `readMessage` returns about the close button, and the expected message and `open` of each row are unchanged. |

**How the rows read the drawing.** The rows refuse the icon font, so a row can't measure the glyph. `requested` reads whether the page's font request names the icon, which decides whether the font has the ligature. `container` reads the button's fill. The probe reads the glyph with the font loaded, and it agrees with the rows' reading in the three engines.

**Repeated in the three engines:** one run that removes both mechanisms of the repair together, which is `96ed9ff24`'s sources. The color and the request are independent, and each one changes its own field of the row's reading (`container` and `requested`). So each run shows both fields failing, and each field is attributed to one mechanism.

**Read from the implementer's record (Chromium):** each mechanism removed alone. Without `color="standard"`, only `container` fails. Without `close` in the request, only `requested` fails.

## Next

The coordinator may arm #861 once its gate is met. The pull request that merges second of #861 and #857 adapts the rows' reading of the font request.
