# #1084, the site's heading font: recheck

**Files read at `e9500e2fc`**, the head of `repo/site-heading-font-1` and of #1084, which contains `main` at `8bbc48fc7`, in slot h. Written by the reviewer on 2026-12-25, on the coordinator's task.

**Governing records:** the [plan](../../site-heading-font-1/site-heading-font-plan.md) with its _Rulings on the feature proof, 2026-12-25_, [`repo:RD-139`](../../decisions/RD-139.md) property 7, and the [feature proof](feature-proof-claude.md) at `d836adf3f`.

**Verdict: both findings are repaired, the link preview's picture meets property 7, and there is no new finding.** The `chromium`, `firefox` and `webkit` jobs of CI passed on this head. The result of the run's last job, `verify`, was still open when this was written, and nothing is accepted before it passes.

| Asked | At `e9500e2fc` |
| --- | --- |
| `reviewer-1` (B), no row read the font of the display text | **Repaired.** FN11 fails in each of the four places, at both widths and in the three engines, when the place loses its font family. It also fails when the definition names Roboto first. |
| `reviewer-2` (C), the reason for FN2's widths | **Repaired,** in the plan and in the row's comment. The movements that they give were read again in the three engines, and are the same. |
| The link preview's picture, new | **Right.** See below. |
| `main` at `8bbc48fc7` | **Merged,** with no conflict and no edit of its own. |

## The link preview's picture

- **It has the pages' letters.** A [probe](probes/picture-letters.ts.txt) drew the same heading as an `<h1>` of the built Home, at the picture's size and in its colors. No pixel differs. Without the tracking, with a tracking of −0.015em or in Roboto, at least 12,506 pixels differ.
- **It is the picture that the owner accepted.** The build here gives the committed [`link-preview.png`](../../site-heading-font-1/screenshots/link-preview.png), byte for byte: 1200 by 630px and 69,373 bytes. It was also looked at. The heading takes four lines, and nothing is cut off or overlaps.
- **SD4 reports the wrong letters.** The heading is 510px wide without the tracking and 497px in Arial, against 493px, and the row fails for both. Arial is only 1px past the row's limit of 3px.
- **The plan is right that the weight in the code can't be read from the picture.** Weights 100, 400, 680 and 1000 give the same file ([probe](probes/weights.mjs.txt)).

## The pages after the merge

The fonts, the recipe and the styles are as at `d836adf3f`, but for a comment. The feature proof's probe ran again in Chromium on all 113 pages, at 360px and 1280px: every place has the owner's setting, and no page scrolls sideways.

## Runs

All readings are in [`checks/recheck.txt`](checks/recheck.txt).

- **CI:** [run 51798933875](https://github.com/ausginer/material-x/actions/runs/51798933875), on this head. `fonts`, `descriptions` and `home` pass in its `chromium`, `firefox` and `webkit` jobs.
- **Local, unmutated:** the same three files in Chromium, 173 of 173. In Firefox, 167 of 173. The other six read the output of builds that this run left out, and they pass in CI.
- **Mutations repeated in the three engines:** the font family removed in the four places, and the definition with Roboto first.
- **Mutations in Chromium alone,** because the build always draws the picture with Chromium: the picture without the tracking, and the picture in Arial, which is the reviewer's own.
- **Read from the implementer's record:** the font family removed in one place at a time, and the trackings of `spec.styles.css` and the weight of Home's figures put back on the changed row. The feature proof repeated the last two in the three engines.

## Scope

- **Covered:** what changed since `d836adf3f`.
- **Not covered:** how a chat or a social network shows the picture, and real Safari.
- **Baselines:** the unit changes no visual row, so there is no proposal to inspect.
