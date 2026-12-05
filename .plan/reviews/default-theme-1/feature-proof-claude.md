# #458 / PR #469 — feature proof of `RD-97`, the default theme

**Files read at:** `f77d01c29`, the head of PR #469 (`repo/default-theme-1`), from `origin`, in a detached scratch worktree, since removed. Slot e is untouched. The base is `7b665eb77`, `main`.

**Subject:**

- `repo:RD-97`;
- `.plan/default-theme-1/default-theme-plan.md` at `dd4b9788e`;
- the commits `6cb5043f8` (step 1), `74064bd4b` (step 2), and `6a50d2682` and `f77d01c29` (the records).

The owner's export was read only, at `/workspaces/material-x/.coordinator/material-theme.json`.

**Verdict: no findings.**

## Readings

1. **The theme files.**
   - `packages/tproc/src/default-theme.json` is byte-identical to `.plan/default-theme-1/checks/material-theme.json` (`cmp`).
   - The owner's export has sha256 `40f74d0ba2e0c9baf1ac020e8b1a97ee81c0da64d52a2050f33e9b03113068f9`, and parses to the same JSON as the committed file, key order included.
   - Against the old theme (`7b665eb77`), the seed, core colours, extended colours and palettes are the same.
2. **The regenerate probe,** the record's `probes/regenerate.mjs.txt`, run as its header says, in a scratch directory with `@material/material-color-utilities` 0.4.0 added by `aube add`, with Node v26.13.1.
   - **The committed file and the owner's original export:** `TonalSpot 2021` gives 49/49 in all six schemes. `TonalSpot 2025` gives 5, 13, 15, 4, 4 and 9. `Content 2021` gives 11, 19, 23, 7, 12 and 18.
   - **The old theme:** `Content 2021` gives 49/49 in all six, and `TonalSpot 2021` gives 11, 19, 23, 7, 12 and 18.
   - These equal `checks/regenerate.txt` and `checks/regenerate-implemented.txt`. The variants' different counts show that the probe tells them apart.
3. **The root copy** (`RD-97` property 3).
   - `git ls-files packages/tproc/default-theme.json` prints nothing at the head.
   - At the base, the tracked root copy equalled `src/`'s.
   - **The build writes it.** After the packages' build, the root copy equals `src/default-theme.json`, and `git check-ignore -v` names `.gitignore:29`. `git status` stays clean.
   - **The built package reads it.** The built `theme.js` resolves it, and gives export 2026-12-03 with light `primary` `#4C662B`. With the copy moved away, `theme.js` fails with `ERR_MODULE_NOT_FOUND`, so the copy is what the built package reads.
   - **The source reads `src/`.** `src/theme.ts` gives the same theme.
   - **`just clean-build` removes it,** with `theme.js`. `git status` stays clean, and `src/default-theme.json` stays tracked.
   - **`files.json`** lists it under `clean.extras` and `theme` under `runtime`. tproc is `private` and declares no `files`, so its package is the workspace's build, where the copy sits beside `theme.js`.
   - **Nothing else names the root copy.** Outside the records, only `.gitignore`, the `Justfile`'s `cp`, `files.json` and `theme.ts`'s comment and URL do. The `use-tokens-db` skill names `default-theme.json` generically, which stays true.
4. **No hand copy of an old value remains.**
   - The old schemes have 102 hex values that the new schemes don't have; this is the plan's 102. 95 of them are in no part of the new file.
   - A case-insensitive search of every tracked file, outside the records, the images and the theme itself, finds no `#RRGGBB` and no bare `RRGGBB` of the 102.
   - The `R, G, B` forms of the 95 occur only in records: `.plan/00-index.md` and drag's `.plan/` measurements, probes and review checks. They are history, and nothing reads them.
   - `preview-frame.css` has `#282b24`, and `variable.ts`'s example has `#4C662B` in both places.
5. **Rows, in Chromium, after the packages' build:** material-x's `spec` and `browser` projects pass, 79 files, 4592 passed and 4 skipped. That equals the implementer's 2220 and 2372, with 1 and 3 skipped.
6. **The pull request.**
   - The description says `Closes #458`, names the two hand copies, the probe, the contrast change and the baselines, and carries no session link. It isn't a draft.
   - `record-baselines` was added by the owner's account at 17:35:04Z, and the `baselines` workflow removed it at 17:36:28Z, as its last job does.
   - **The proposal:** run 47164067933 on `f77d01c29` succeeded, and proposal #470 (`baselines/repo/default-theme-1`, into the branch) changes 38 images: button 7, button group 2, card 1, checkbox 3, divider 1, loading indicator 1, menu 2, progress indicator 2, radio 3, select 2, slider 8 and switch 6, `switch-hovered-selected` included. The plan expects about 53 and allows an image that doesn't change. The images are the owner's to read, and I didn't judge them.

## `verify`

Run 47164069337 on `f77d01c29` was in progress when read:

- passed: `scope`, `static` and `system-deps` (3);
- skipped: `records`;
- running: `chromium`, `firefox`, `webkit`, `docs` and `measurements`.

The run on `6a50d2682` was cancelled. The plan expects the visual rows to fail until #470 merges.

## Scope

**Covered:** the theme's bytes and source, the probe, the root copy's build, ignore, resolution and clean, the hand copies, material-x's rows in Chromium, the PR and the baselines proposal's file list.

**Not covered:**

- the images;
- Firefox and WebKit, which wait on `verify`. The change is data, which the spec rows resolve through tproc.
- `docs-build`, whose new colour the implementer read in the built preview CSS.
