# Feature proof, recheck: property 4 and the baselines proposal #874

- **Reviewed:** `820ea3539d5fd7c5d5dda8dafc88841d7535a1a0`, on `material-x/filled-label-room-1` (#829). The diff read is `8ef7e7325..820ea3539`. It adds three records and changes no code and no row. The last commit that changed more than records is `f6ef3044d`, which the earlier review read.
- **Proposal:** #874, `baselines/material-x/filled-label-room-1` at `5d9419a579036c770daba16eaabb9be8da352aa2`, recorded at `820ea3539` by `baselines` run [50508419240](https://github.com/ausginer/material-x/actions/runs/50508419240). It changes one image.
- **Contract:** #828 r0, read with `node .scripts/finding.ts 828 r0`. It names no decision.
- **The earlier review:** [feature-proof-claude.md](feature-proof-claude.md), at `8ef7e7325`. It found properties 1 to 3 met and left property 4 open. This recheck reads only property 4 and the proposal. `reviewer-1` is the architect's, and this recheck doesn't read it again.
- **Verdict: property 4 is met, and the inspection approves #874's one image. The unit isn't accepted at `820ea3539`,** because `verify` fails there on V8, and only the merge of #874 into the branch clears that row. It is accepted once #874 has merged and `verify` passes on the resulting head (`repo:RD-15`), unless the architect rules otherwise on `reviewer-1` or `reviewer-2`. No other reading by this review is owed. There is one new finding, `reviewer-2`, tier C, for the architect.

## Property 4

| Part of property 4 | Reading |
| --- | --- |
| The height of each element | Met. No visual row changes a field's geometry. V8's one change is the antialiasing of two labels' glyphs, at the same place and in the same colour. |
| Each filled element without a label, and each outlined element, drawn as before | Met. No image changes other than V8, whose fields are filled and have labels. |
| The other rows of the text fields, the select and forced colors, and the site's rows | Met at `f6ef3044d` in the earlier review. In `verify` at `820ea3539` they pass in the three engines. |
| Witness: _"the committed images … pass unchanged"_ | Not met for V8, and the property doesn't name the change: `reviewer-2`. |

- **What changes in V8.** The labels _Location_ and _Starts_ of the first two fields under the header are drawn with subpixel antialiasing at the head, and with grayscale antialiasing in the baseline. 782 pixels differ, all in x 40..104 and y 65..148. No other pixel differs. Read at 4x, the glyphs are the same at the same place and in the same colour ([readings](checks/recheck-v8.txt)).
- **The repair causes it, deterministically.** Locally in Chromium, with the implementer's fontconfig asking for subpixel text, the head draws an image byte-identical to #874's. The same image is also CI's actual image at `f6ef3044d`, in run 50500348421, and at `820ea3539`, in run 50508399133. With the four sheets at `66437f1e8`, the row passes against the baseline. That repeats the implementer's [reading](../../filled-label-room-1/checks/v8-forced-colors-2026-12-19.txt). This review didn't repeat its layer probe, which says why: the filled label is now in the grid, and Chromium's layer for the labels that overlap starts two labels later.
- **The earlier review's reading is corrected here.** It said that property 4 requires a filled field in a flex column to be drawn as before. The property lists the height of each element, each filled element without a label and each outlined element. V8's fields are filled and have labels, so the property's list doesn't name them. Only its witness does.
- **`verify` at `820ea3539`:** run [50508399133](https://github.com/ausginer/material-x/actions/runs/50508399133). `chromium` failed on V8 alone, with 780 pixels different, in 1 of 387 files. `firefox` and `webkit` passed, so the affected files pass in them on this head.
- **Chromium locally:** the remediation changes no code and no row, so the earlier review's unmutated pass at `f6ef3044d` stands. This recheck ran only the V8 row, twice, as above.
- **Mutations:** none is owed. The remediation removes and adds no mechanism. The earlier review's six mutations, each repeated in the three engines, stand.

## Baselines proposal #874

The `baselines` pass inspected #874's one image, `packages/material-x/tests/dialog/__screenshots__/dialog.visual.browser.test.ts/dialog-full-screen-scrolled-forced-colors-chromium-linux.png`, at `5d9419a57` against the base.

- **The pass's verdict: approve.** It saw no defect in the image: no clipping, collision, overflow, truncation, misalignment, missing part or wrong state. It found no difference in place or size from the base image.
- **Its scope:** it read the image against `m3-spec/pages/components/dialogs.md`, for the full-screen dialog's header and its content that scrolls under it. It read the image against no text field page. Forced colors aren't something that page states, so the image's forced-colors rendering is approved on the visible-defect check alone.
- **This review viewed the image and the base,** with the two labels at 4x. The change is that of [Property 4](#property-4), and it is no defect: Chromium chooses subpixel or grayscale text for each layer that it paints. The header's text was already subpixel in the baseline.
- **The image is the one the head draws.** It is byte-identical to CI's actual image at `820ea3539` and at `f6ef3044d`, and to this review's local image at the head.

The owner reviews and merges the proposal (`repo:RD-13`). This inspection informs that review and doesn't replace it (`repo:RD-112`).

## Not covered

Safari, as before. Visual rows other than V8 weren't run locally, and CI read them.

## Findings

### `reviewer-2` (tier C): #828's witness of property 4 says that every committed image passes unchanged, and the repair changes one

- **Finding:** #828 property 4's witness is _"the committed images … pass unchanged"_, and its _Not read_ says that none is expected to change. At the head, V8's image changes. The property itself lists only the height of each element, each filled element without a label and each outlined element, and V8's change is in filled fields that have labels.
- **Current behavior / contract:** the repair moves the filled label into the grid, as #828's prototype does. With that change, Chromium paints the labels of two fields in a different layer, and their glyphs get subpixel antialiasing instead of grayscale antialiasing. Their place, size and colour don't change. Judged by the property, property 4 is met. Judged by its witness, it isn't, until #874 changes the image.
- **Why it is a problem:** the body's witness asks for something that the repair it describes doesn't give. A reader of #828 can't tell from it whether a change in a filled field's text rendering is allowed. The image changes on the proposal's merge, so no instrument is affected, and the record alone is.
- **Evidence:** [the readings](checks/recheck-v8.txt), and the implementer's [reading](../../filled-label-room-1/checks/v8-forced-colors-2026-12-19.txt) with its [layer probe](../../filled-label-room-1/probes/v8-layers.diff.txt).
- **Required property:** #828's witness of property 4 requires nothing that property 4 doesn't. Or property 4 states whether the rendering of a filled field's label text may change.
- **Route:** the architect, who rules whether #828 is amended before the acceptance, with `reviewer-1`. Nothing in the unit's code or rows changes for it.
