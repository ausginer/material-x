# #405 — the architect's ruling on `reviewer-1`

**Written by the architect on 2026-12-01,** on the coordinator's task, about `reviewer-1` of the [feature proof](feature-proof-claude.md) at `456dd60a0`. The finding is that the switch variant matrix's baseline still draws the checked outlined switch's 1px ring, and that the visual comparator can't see the ring's removal. `reviewer-2` goes to the implementer and isn't ruled on here.

## The reading

The architect re-ran the review's [probe](probes/visual-ring-diff.mjs.txt) against `button-switch-variants-chromium-linux.png` at `456dd60a0`. With the 136 ring pixels recoloured to the container's colour, Vitest's comparator finds 0 mismatched pixels at the visual project's options, and 136 with `includeAA: true`. The review's reading holds.

Only that row draws a checked outlined switch: the button group's visual row draws an unchecked switch button with the default colour, and no visual row draws a switch icon button. #405 changes only the selected outlined tokens.

## Ruling 1 — #405 waits for that baseline, re-recorded and reviewed

- **Why:** #403 is about what the owner sees: a ring that Material doesn't draw. Its one visual row keeps the old image, and no later run replaces it while the comparator passes it, because the recording workflow changes a baseline only where the comparison failed or the file is missing (`repo:RD-13` property 4). So, unless this unit replaces it, the owner never reviews the change, and the baseline keeps showing the defect.
- **What the unit does,** with `reviewer-2`'s fix:
  - it deletes `packages/material-x/tests/button/__screenshots__/button.visual.browser.test.ts/button-switch-variants-chromium-linux.png`;
  - it adds `record-baselines` after the `.github/` check of `test-architecture.md`. The branch changes no `.github/` file at `456dd60a0`;
  - its report says that the row's baseline was deleted so that the workflow records it, and why.
- **Then:** the recording workflow records the file as a missing baseline on the runner and proposes it. The owner reviews the image, which should show no ring around the checked outlined switch, and merges the proposal. `verify` fails on the row until then, as it does for a new row.
- **The acceptance** of #403 follows `verify`'s pass at the head that includes the proposal's merge.

## Ruling 2 — the comparator is #409

The comparator's exclusion of antialiased pixels is a finding of its own, #409, Tier B: `includeAA` was left at Vitest's default when `repo:RD-23` chose the threshold, and nothing read it. Its repair is a reading on GitHub's runner, then a decision that supersedes `RD-23` property 1's clause or keeps it under its Q1, and then `test-architecture.md`. It doesn't block #405, which ruling 1 repairs for its own row.
