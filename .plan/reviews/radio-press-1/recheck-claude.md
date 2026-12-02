# PR #367, `mx-radio`'s press wave (#339): recheck of `reviewer-1` and `reviewer-2`

**Files were read at:** `630ba8e60`, the head of `material-x/radio-press-1` and of PR #367, detached in slot h. **Diff rechecked:** `d5e4a7d50...630ba8e60`. That is `radio.spec.browser.test.ts`, the implementer's report, and its new readings and script.

**Governing record:** the [feature proof](feature-proof-claude.md) at `dcc646180`, its `reviewer-1` and `reviewer-2`, and #339 at revision 1.

**Lens:** feature proof, recheck. Every claim comes from my own reading or from a run I made, one engine at a time.

- **Runs:** in [`checks/recheck/`](checks/recheck/).
- **Scripts:** in [`probes/recheck/`](probes/recheck/). The probe files sat in `packages/material-x/tests/radio/` while they ran, and are removed. Each mutation was restored with `git checkout HEAD`, and slot h's `git status` is clean.

**Verdict:** both findings are fixed.

- **`reviewer-1` is fixed:** the pointer rows now fail when a pointer press runs no wave, in Chromium, Firefox and WebKit.
- **`reviewer-2` is fixed:** the file leaves no button down, and the next file starts with none.
- **The `.catch`** is inert, and it isn't a finding.
- **The witness** still fails each row at `29f5597d6`'s styles, in each engine that runs it, on the drawn values.

`verify` passes on `630ba8e60`, so the recheck accepts both findings as fixed.

## What changed

- **The pointer rows** (`radio.spec.browser.test.ts:121` to `:135`) assert `{ runs: waveRuns(element), ...waveOf(element) }` against `{ runs: true, ...stateLayer(state) }`, as the keyboard rows do.
- **An `afterEach`** (`:80` to `:83`) awaits `commands.pointerRelease().catch(() => {})`. Its comment: _"A pointer row leaves the button down, and so does a row that fails mid-press."_
- **The `describe`'s comment** adds that each row asserts that the wave runs, because the rule sets the `::after` style whether or not it does.
- **No source file changes.** `630ba8e60` changes nothing under `src/` against `dcc646180`.

## reviewer-1: fixed

**Mutations** ([mutations](checks/recheck/mutations.txt)). Columns: keyboard unselected, keyboard checked, pointer unselected, pointer checked.

| Mutation | Chromium | Firefox | WebKit | Result |
| --- | --- | --- | --- | --- |
| `head` | `✓↓✓✓` | `✓✓✓✓` | `✓↓✓✓` | — |
| `pointer-no-wave`: a pointer press starts no wave | `✓↓××` | `✓✓××` | `✓↓××` | **killed** in all three. Each failure is `expected { runs: false, … } to strictly equal { runs: true, … }` |

- **This is my own run**, with my own edit of `ripple.ts`. The implementer's [`pointer-no-wave.txt`](../../radio-press-1/checks/pointer-no-wave.txt) reads the same in each engine.
- **The keyboard rows pass under it,** as they should: a keyboard activation starts its wave from `click`, not from `pointerdown`.
- **The witness, rerun at `29f5597d6`** with the implementer's unchanged `witness.sh` ([witness](checks/recheck/witness.txt)):
  - It fails each row in each engine that runs it, the same rows as the implementer's `witness-2.txt`.
  - All 10 failures read `expected { runs: true, … } to strictly equal { runs: true, … }`. So at `29f5597d6` each wave runs, and each row fails on the colour or the opacity that it draws, which is what properties 1 to 3 need.

## reviewer-2: fixed

- **The next file** ([next file](checks/recheck/next-file.txt)): in one sequential run after `radio.spec.browser.test.ts`, the reading file's first `pointermove` reads `buttons: 0` in Chromium, Firefox and WebKit. At `dcc646180` it read `buttons: 1` in Chromium and Firefox, and nothing in WebKit. The control alone reads 0 ([held button](checks/held-button.txt)).
- **The release is load-bearing,** and the new `runs` assertion now sees what it fixes. `no-after-each` removes the `afterEach` ([mutations](checks/recheck/mutations.txt)):
  - In WebKit, the checked pointer row fails with `runs: false`. That is the second press on a held button that the feature proof's [second-press reading](checks/second-press.txt) found runs no wave.
  - In Chromium and Firefox, the row passes. Chromium's second press still runs the wave, though the host isn't `:active`.

| Mutation        | Chromium | Firefox | WebKit |
| --------------- | -------- | ------- | ------ |
| `no-after-each` | `✓↓✓✓`   | `✓✓✓✓`  | `✓↓✓×` |

- **The `afterEach` doesn't only fix the leak:** it is what lets the checked pointer row observe a fresh press in WebKit.

## The `.catch(() => {})`

**It is inert, and it isn't a finding.**

- **What it can catch** is only a rejection of `commands.pointerRelease()`. The release resolved in every case in all three engines ([release](checks/recheck/release.txt)): with no button down, twice in a row, after a press, and after that release. The repository's Playwright provider calls `page.mouse.up()`, which doesn't reject for a button that isn't down.
- **Removing it** (`no-catch`) changes no result in any engine ([mutations](checks/recheck/mutations.txt)).
- **It is the repository's pattern:** the same line ends an `afterEach` in nine other test files, among them the checkbox's spec at `:191`, which the comment's wording follows.
- **What it would do if a release ever rejected:** hide the rejection and leave the button down, which is `reviewer-2`'s failure, without a report. No engine does this today. Whether the pattern should stay is a question for all ten files, for a cleanup lens, and not for this unit.

## CI

`verify` run [46281384396](https://github.com/ausginer/material-x/actions/runs/46281384396), `pull_request`, on `630ba8e6036bee4dc1e692bf3727311c4d3e2073`: **success** ([CI](checks/recheck/ci.txt)).

- **`radio.spec.browser.test.ts` passes in each job:** 4 rows with 1 skipped in `chromium` and `webkit`, and 4 rows in `firefox`.
- **`radio.browser` passes in all three,** and `radio.visual` passes in `chromium`.
- **The totals:** `chromium` has 201 files passed, and `firefox` and `webkit` each have 142 passed and 1 skipped.

## Findings

**None.** `reviewer-1` and `reviewer-2` are fixed. This recheck adds no finding.

## Queue

- **#367** is ready for the architect's acceptance of #339, with `verify` passing on `630ba8e60`.
- **The implementer's report** describes the remediation as I read it. Its readings agree with mine.
