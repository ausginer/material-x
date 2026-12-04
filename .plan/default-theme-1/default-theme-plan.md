# tproc's default theme replaced by the owner's TonalSpot export — plan

Written by an architect on 2026-12-03, on the coordinator's task for #458, on `repo/default-theme-1` from `origin/main` at `7b665eb77`. It implements [`repo:RD-97`](../decisions/RD-97.md), minted here. The coordinator added the owner's direction on the package root's tracked copy to the same task. Nothing waits on the owner before implementation. The owner reads the re-recorded baselines in the unit.

## The answer in short

- **The theme:** `packages/tproc/src/default-theme.json` becomes the owner's export of 2026-12-03, seed `#63A002`, Color match off. It equals `SchemeTonalSpot`, spec 2021, in all 49 roles of all six schemes (`RD-97` property 1).
- **Reproducible:** a probe in this record regenerates the schemes from the seed, and its reading is committed. It isn't a test (`RD-97` property 2).
- **The root copy:** `packages/tproc/default-theme.json` stops being tracked and is ignored. It stays a build output, which `just build` writes and `just clean-build` removes (`RD-97` property 3). It is the unit's first commit.
- **The baselines:** the pull request opens with `record-baselines`. About all 53 of `material-x`'s visual baselines change, and the owner reads them, the switch's `switch-hovered-selected` first (`RD-97` property 4).
- **Order:** take it now. No open pull request carries a baseline. A branch that records baselines before this unit merges re-records them after merging `main` ([Order](#order)).
- **Size:** _medium_. One branch and pull request, with nothing left to decide.

## Readings

On `origin/main` at `7b665eb77`. The probe's output and the files' comparison are in [`checks/regenerate.txt`](checks/regenerate.txt).

1. **The export.** [`checks/material-theme.json`](checks/material-theme.json) is the owner's export, formatted with `oxfmt`. The export as delivered, held outside git in the main checkout, has sha256 `40f74d0ba2e0c9baf1ac020e8b1a97ee81c0da64d52a2050f33e9b03113068f9`, and 4-space indentation, which the repository's formatter rewrites. Both parse to the same JSON. The formatted copy is the one that the unit commits as the source.
2. **What it reproduces.** With [the probe](probes/regenerate.mjs.txt) and `@material/material-color-utilities` 0.4.0, the current theme equals `SchemeContent`, spec 2021, in 49 of 49 roles of each of the six schemes. The export equals `SchemeTonalSpot`, spec 2021, in 49 of 49. Spec 2025 reproduces at most 15 roles of any scheme of either file. This repeats, at this base, the reading that the coordinator relayed from another architect session.
3. **What changes.** The two files have the same seed, core colours, extended colours and tonal palettes, and the same 49 roles in each scheme. Changed roles per scheme: light 38, light medium contrast 30, light high contrast 26, dark 42, dark medium contrast 37, dark high contrast 31. The description's date changes too.
4. **The defect.** Light `primary` against `primary-container`: `#3E6700` against `#4F8200`, 1.44:1, becomes `#4C662B` against `#CDEDA3`, 5.01:1. Dark: 1.86:1 becomes 5.49:1.
5. **Where the theme is read.**
   - `src/theme.ts` loads `./default-theme.json` relative to its own module. `src/resolve.ts` gives `md.sys.color.*` its values from it.
   - `material-x`'s token packages write those values as the fallbacks of `var(--md-sys-color-…, <value>)`.
   - `.scripts/storybook-theme.ts` writes `.storybook/theme.css` from the light and dark schemes. That file is ignored.
   - The `use-tokens-db` skill names the theme as a Theme Builder export, which stays true.
6. **Values copied by hand** (coordinator's O1). The current theme has 102 hex values that the export doesn't have. In tracked files outside the two theme files, the records and the images, they occur twice:
   - `.storybook/preview-frame.css:75`, the docs' code block background `#272b21`, the current dark `surface-container-high`;
   - `packages/tproc/src/variable.ts:17`, the JSDoc example `ref('md.sys.color.primary', '#3E6700', true)`.

   No test, fixture or snapshot has one of them in hex, or in the `R, G, B` forms that a computed style or a row writes. The spec rows resolve every colour through tproc, so they follow the theme.

7. **The root copy.** `df8442878` moved `packages/material-x/src/.tproc/default-theme.json` to `packages/tproc/default-theme.json`. It added `src/default-theme.json` and the `build` recipe's `cp src/default-theme.json default-theme.json`. The moved file stayed tracked, and the two files are identical at this base. `.gitignore` ignores `/packages/**/*.js` and `*.d.ts`, not this JSON file. `files.json` lists it in `clean.extras`. `.scripts/package-files.ts` cleans with `git clean -fx`, which leaves tracked files. tproc is `private`, so the root copy reaches no registry, only the workspace's built package. Nothing outside the `Justfile`, `files.json` and `theme.ts`'s comment names it.
8. **The baselines.** `packages/material-x/tests/**/__screenshots__/` has 53 images: button 7, button group 4, card 1, checkbox 5, divider 1, loading indicator 1, menu 2, progress indicator 2, radio 4, select 4, slider 10, switch 10, top app bar 2. Each draws `md.sys.color` roles. `axe.browser.test.ts` turns off `color-contrast`, so no accessibility row reads the colours.
9. **Open pull requests** at this reading: #467 (`material-x/button-height-1`), #466 (`repo/touch-target-record-1`) and #425 (`repo/fmt-final-newline-1`). None changes an image under `__screenshots__/` or a file under `packages/tproc/`.

## The unit

Commits are scoped `tproc:`. The record's commits are `repo:`.

### Step 1 — the root copy

- `git rm --cached packages/tproc/default-theme.json`.
- `.gitignore` gains `/packages/tproc/default-theme.json`, beside the built files' patterns. Its comment says that `just build` copies it from `src/` and that `src/default-theme.json` is the source (`repo:RD-97` property 3).
- **Proofs:**
  - `git ls-files packages/tproc/default-theme.json` prints nothing.
  - After `aube exec just build` in `packages/tproc`, the file is there, equal to `src/default-theme.json` (`cmp`), and `git check-ignore -v` names the new pattern.
  - `aube exec just clean-build` removes it.
  - tproc's node tests pass. They read the source, so `theme.ts` resolves from `src/`. A test run of `material-x`, which builds tproc first, passes, so the built package resolves its copy.
- **For every worktree:** pulling this commit deletes the file from a checkout that had it. A worktree whose tproc is already built rebuilds tproc before its next run. The closing message says so.

### Step 2 — the theme

- Copy `.plan/default-theme-1/checks/material-theme.json` to `packages/tproc/src/default-theme.json`. `cmp` finds the two identical, and `aube exec just fmt src/default-theme.json` in `packages/tproc` leaves it unchanged.
- `.storybook/preview-frame.css`: `#272b21` becomes `#282b24`, the export's dark `surface-container-high` (reading 6).
- `packages/tproc/src/variable.ts`: the example's `#3E6700` becomes `#4C662B`, the export's light `primary`, in both places on the line.
- **Proofs:**
  - The probe, run as its header says on the committed `src/default-theme.json`, prints `TonalSpot 2021` 49/49 for all six schemes. The output is saved as `checks/regenerate-implemented.txt`.
  - tproc's node tests and typecheck pass.
  - `material-x`'s spec and behaviour rows pass in Chromium, unedited. A spec row that fails is a stop: it is a row that the readings say follows the theme.
  - Visual rows aren't run locally (`test-architecture.md`).
  - `aube exec just docs-build` passes. In the docs, the dark theme's code block takes the new colour.

### Step 3 — the baselines

- **The pull request opens with `record-baselines`**, under the rule in [`test-architecture.md`](../../.agents/docs/test-architecture.md#what-screenshots-prove--and-dont): the branch doesn't change `.github/`, which the implementer checks with the command given there.
- **The `baselines` workflow** records on the branch's head and proposes the changed images in a pull request into this branch. The owner reads them and merges the proposal. Expected: about all 53 change. An image that doesn't change is fine, because its row may draw no role whose value changes.
- **The owner reads them against** the new theme, the same layout as before, and `switch-hovered-selected`, whose handle shows apart from its track (#458's acceptance; reading 4).
- **A row that fails after the proposal merges** stops the unit: no row changes for the theme except by its baseline.
- `verify` passes on the head after the proposal's merge.

## Order

- **Now.** No open pull request carries a baseline or changes tproc (reading 9). #467 changes a button's height cap. If it comes to change what a visual row draws, whichever of the two merges second merges `main` and records again.
- **After this pull request opens,** a branch that records baselines for a unit of its own records them against the old theme. Once this unit merges, such a branch merges `main`, and its visual rows fail until it records again. That costs a second recording, not a conflict in its code. The coordinator should start no new visual recording between this unit's recording and its merge, or accept the second recording.
- **A merge of `main` into this branch** after its recording records again only if the merged commits change what a visual row draws.

## What the unit delivers

- `repo:RD-97` implemented. Its status sentence gains _"**Implemented** by #N"_ in a commit after the pull request opens ([`documentation.md` §6](../../.agents/docs/documentation.md#a-decisions-status)).
- The pull request says `Closes #458`.
- The implementer adds an _Implemented_ section here: the commits, the proofs of each step, the proposal's pull request, and `verify`'s state on the final head.

## Out of scope

- **A theming page or note for consumers** (the coordinator's P3). `RD-97` rejects it.
- **A test of the theme's reproduction** (P2). `RD-97` property 2 keeps it a reading.
- **The use-tokens-db skill's sentence** on the theme, which stays true.
- **A changelog entry.** Neither package's version changes in this unit. The release that first includes it names the change in its own section ([`releasing.md`](../../.agents/docs/releasing.md)).

## Implemented

**Implemented 2026-12-03 by the implementer, in slot e,** on `repo/default-theme-1` from `dd4b9788e`, on the coordinator's task. `origin/main` hadn't moved from the plan's base when the branch was pushed.

- **Step 1, `6cb5043f8`:** `packages/tproc/default-theme.json` is untracked, and `.gitignore` ignores `/packages/tproc/default-theme.json` beside the built files' patterns, with a comment naming `src/default-theme.json` as the source.
  - `git ls-files packages/tproc/default-theme.json` prints nothing.
  - After `aube exec just build` in `packages/tproc`, the file is there, `cmp` finds it equal to `src/default-theme.json`, and `git check-ignore -v` names `.gitignore:29`, the new pattern. `aube exec just clean-build` removes it, and the next build writes it again.
  - tproc's node tests pass, 359 of 359, from `src/`.
- **Step 2, `74064bd4b`:** `src/default-theme.json` is `checks/material-theme.json`. `cmp` finds them identical, and `just fmt` leaves it unchanged. `.storybook/preview-frame.css`'s `#272b21` is `#282b24`, and `variable.ts`'s example's `#3E6700` is `#4C662B` in both places.
  - The probe on the committed file prints `TonalSpot 2021` 49/49 for all six schemes ([`checks/regenerate-implemented.txt`](checks/regenerate-implemented.txt)).
  - tproc's node tests pass, 359 of 359, and its typecheck passes.
  - `material-x`'s rows in Chromium, unedited, after tproc's build: spec, 28 files, 2220 passed and 1 skipped; behaviour, 51 files, 2372 passed and 3 skipped. That run reads the built package, so it also shows step 1's root copy resolving.
  - `aube exec just docs-build` passes. The built preview CSS has `#282b24` and no `#272b21`.
  - Visual rows weren't run locally.
- **Step 3:** `git diff --quiet origin/main...HEAD -- .github/` exits 0, so the pull request, #469, carries `record-baselines`. The `baselines` workflow's proposal and `verify`'s state on the final head are pending when this section is written.
- **For every worktree:** pulling step 1 deletes `packages/tproc/default-theme.json` from a checkout that had it tracked. A worktree whose tproc is already built rebuilds tproc (`aube exec just build` in `packages/tproc`) before its next run.

## Closure acceptance of #469 on 2026-12-03

**Accepted for closure by the architect at `d76217590`,** the head of #469, on the coordinator's task, read from `origin`. The acceptance is on the condition that `verify` passes on #469's final head. Run 47167540121 on `d76217590` was in progress when this was written. The watcher's merge of `main` after it brings #468, which changes only `.claude/settings.json`. #458 has no `tier:` label, so no comment is due on it, and `Closes #458` closes it at the merge.

- **What it rests on:**
  - `repo:RD-97`, and this plan at `dd4b9788e`.
  - The [feature proof](../reviews/default-theme-1/feature-proof-claude.md) at `f77d01c29`, which found nothing.
  - The architect's own readings at `d76217590`, below.
- **Properties 1 and 2:**
  - `src/default-theme.json` is byte-identical to `checks/material-theme.json`.
  - The probe's reading of the committed file, [`checks/regenerate-implemented.txt`](checks/regenerate-implemented.txt), gives `TonalSpot 2021` 49/49 in all six schemes, as the plan's [reading](checks/regenerate.txt) did for the export. The feature proof ran the probe again.
- **Property 3:**
  - `packages/tproc/default-theme.json` is deleted from the tree, and `.gitignore:29` ignores it.
  - The implementer's and the feature proof's runs show that the build writes it, that `clean-build` removes it, and that the built package reads it.
- **The hand copies:** `.storybook/preview-frame.css` has `#282b24`, and `variable.ts`'s example has `#4C662B` in both places.
- **Other files:** besides the images, the branch changes only `.gitignore`, the two theme files, those two files and the record.
- **Property 4:**
  - The owner merged the `baselines` proposal #470 into the branch as `d76217590`. It re-records 38 of the 53 images: button 7, button group 2, card 1, checkbox 3, divider 1, loading indicator 1, menu 2, progress indicator 2, radio 3, select 2, slider 8, switch 6. `switch-hovered-selected` is among them.
  - `verify` 47164069337 on `f77d01c29` failed only in its `chromium` job, on visual rows.
  - The other 15 images keep their baselines. `baselines.yml` rewrites a baseline only where its comparison fails, and their rows passed at the comparator's threshold (`repo:RD-23`). Their roles either didn't change or changed by a few levels. For example, light `surface` goes from `#F7FBEA` to `#F9FAEF`, and the error roles, `on-primary` and `surface-container-lowest` don't change. The forced-colours rows draw system colours.
- **No decision is minted, and no finding.** `RD-97`'s status sentence names #469.

## Revisions

- **2026-12-03** — written, with `RD-97`.
- **2026-12-03** — the implementer's _Implemented_ section.
- **2026-12-03** — the closure acceptance of #469 ([above](#closure-acceptance-of-469-on-2026-12-03)). Nothing replaced.
