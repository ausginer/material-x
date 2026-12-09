# #650: rows that emulate reduced motion or forced colours run only under Playwright

The implementer's note for #650 r0, which implements `repo:RD-12` properties 4 and 5 for material-x's rows that call `emulateReducedMotion` or `emulateForcedColors`. It reads the finding and `RD-12` at `origin/main` `bb27707ac`, which includes #646. The branch is `material-x/reduced-motion-safari-1`, from `bb27707ac`.

## The change

Each of these rows calls a command that throws under any provider but Playwright (`RD-12` property 4). Each row is now limited to the Playwright engines, in one form: `skipIf(server.provider !== 'playwright')` on its `describe` or `it`. A forced-colours row already left out WebKit, whose Playwright build has no emulation. It now reads `skipIf(server.browser === 'webkit' || server.provider !== 'playwright')`.

A file that resets the setting in a top-level `afterEach` resets it only under Playwright: `if (server.provider === 'playwright') { await commands.emulate…(false); }`. Under another provider no row turns the setting on, so there is nothing to reset. Before the change, that reset threw after every row of the file, so every row of the file failed in Safari, including rows that don't read the setting. Those rows now run in Safari.

`switch-motion.browser.test.ts` kept its rows out of Safari with `server.browser === 'safari'`. It takes the provider form, and the same three rows are skipped. `reduced-motion.browser.test.ts`, the sortable list's and the slider's files already had the provider form, and are unchanged. Every row of `reduced-motion.browser.test.ts` is inside its limited `describe`, so its `afterEach` reset runs only beside a Playwright row.

| File | Rows newly limited, and the command each needs | Top-level reset made conditional |
| --- | --- | --- |
| `loading-indicator/loading-indicator.browser.test.ts` | 18, `reduced motion`: `emulateReducedMotion` | `emulateReducedMotion` |
| `progress-indicator/circular-progress-indicator.browser.test.ts` | 9, `reduced motion`: `emulateReducedMotion`; 1, the forced-colours track row: `emulateForcedColors` | `emulateReducedMotion` |
| `progress-indicator/linear-progress-indicator.browser.test.ts` | 8, `reduced motion`: `emulateReducedMotion` | `emulateReducedMotion` |
| `navigation/navigation-item-reduced-motion.browser.test.ts` | 1: `emulateReducedMotion` | — |
| `navigation/navigation-rail-reduced-motion.browser.test.ts` | 1: `emulateReducedMotion` | — |
| `select/select-motion.browser.test.ts` | 4: `emulateReducedMotion`, through `setReducedMotion` in `tests/browser.ts` | — |
| `forced-colors/forced-colors.spec.browser.test.ts` | 213: `emulateForcedColors` | — |
| `badge/badge.spec.browser.test.ts` | 2, `forced colors`: `emulateForcedColors` | `emulateForcedColors` |
| `card/interactive-card.spec.browser.test.ts` | 2, `forced colors`: `emulateForcedColors` | `emulateForcedColors` |
| `divider/divider.spec.browser.test.ts` | 1, `forced colors`: `emulateForcedColors` | `emulateForcedColors` |
| `loading-indicator/loading-indicator.spec.browser.test.ts` | 2, `forced colors`: `emulateForcedColors` | `emulateForcedColors` |
| `progress-indicator/circular-progress-indicator.spec.browser.test.ts` | 2, `forced colors`: `emulateForcedColors` | `emulateForcedColors` |
| `progress-indicator/linear-progress-indicator.spec.browser.test.ts` | 2, `forced colors`: `emulateForcedColors` | `emulateForcedColors` |
| `search/search-view.spec.browser.test.ts` | 1, docked results in forced colours: `emulateForcedColors` | — |
| `switch/switch.spec.browser.test.ts` | 1, the focus indicator in forced colours: `emulateForcedColors` | — |

41 rows that need `emulateReducedMotion` and 227 that need `emulateForcedColors` are newly limited for Safari (`RD-12` property 5). [`checks/safari-proxy-head.txt`](checks/safari-proxy-head.txt) names each one. It also names the 65 rows of `reduced-motion.browser.test.ts` and the 3 of `switch-motion.browser.test.ts`, which were already kept out of Safari. No row is disabled. Each limited row runs in Chromium and Firefox, and a reduced-motion row also runs in WebKit.

## More files than the finding names

The finding's _What happens_ names six files of `browser/material-x/safari`, with 29 rows. In the same run, 47867734885 at `614c22266`, `spec/material-x/safari` also exits 1, and its log has 58 error blocks reading _"emulateForcedColors needs Playwright"_. They come from nine spec files, six of them through a top-level `afterEach` reset, so every row of those files failed. The reading is in [`checks/safari-run-47867734885.txt`](checks/safari-run-47867734885.txt). The finding's required property, that no row of the Safari run fails with such an error, covers them, so the unit repairs all fifteen files. The finding's _What happens_ undercounts them, and that is proposed to the architect.

`tests/browser.ts`'s `setReducedMotion` is the helper that a search for the command's name misses. `select-motion.browser.test.ts` and `reduced-motion.browser.test.ts` call it. The visual files that call `emulateForcedColors` run only in Chromium, so they are unchanged.

## Witnesses

**Every engine that the gate runs** ([`checks/engines.txt`](checks/engines.txt)). In `packages/material-x`, the 17 files that set either setting run with `MX_TEST_ENGINES=<engine> aube exec just test <files>`:

| Engine   | Files                | Rows                    |
| -------- | -------------------- | ----------------------- |
| Chromium | 17 passed            | 905 passed              |
| Firefox  | 17 passed            | 905 passed              |
| WebKit   | 16 passed, 1 skipped | 677 passed, 228 skipped |

So no limited row is skipped in Chromium or Firefox. In WebKit, the 16 changed files give the same status for every row at the head as at `bb27707ac`: 613 passed and 227 skipped, which are the forced-colours rows that were already limited.

**A local stand-in for the Safari run** ([`witnesses.sh`](witnesses.sh)). The script runs in Chromium. It makes both commands throw as they do under any other provider, and makes every `server.provider` condition in the 17 files read as some provider other than Playwright. That is Safari's case for these rows, except that the browser is Chromium.

| Tests | Result | Error lines naming a command that needs Playwright |
| --- | --- | --- |
| head ([`checks/safari-proxy-head.txt`](checks/safari-proxy-head.txt)) | 569 passed, 0 failed, 336 skipped of 905 | none |
| as at `bb27707ac` (`base`, [`checks/safari-proxy-base.txt`](checks/safari-proxy-base.txt)) | 190 passed, 650 failed, 65 skipped | 54 blocks of `emulateForcedColors` and 32 of `emulateReducedMotion` |

At the base, two more rows of `forced-colors.spec.browser.test.ts` fail an assertion after an earlier reset threw. Vitest's JSON reporter gives a command's error as _"Error: empty"_, so the script reads the messages from the default reporter's output.

**Owed: the Safari run.** The finding's witness of property 5 is the Safari workflow dispatched on the unit's head. The implementer can't dispatch a workflow, so the owner dispatches it. Expected result: no row of `browser/material-x/safari` or `spec/material-x/safari` fails with _"emulateReducedMotion needs Playwright"_ or _"emulateForcedColors needs Playwright"_. The rows of the table above are skipped. The other rows of those files run, including the rows of the six spec files and three browser files that failed only on the reset. Rows that fail in Safari for reasons of their own, as #210 reports, can still fail.

## Checks

fmt, lint-fix, fmt and lint are clean on the 17 test files changed, and `just typecheck` in `packages/material-x` is clean. `nx run-many -t build` ran first.

**An overwritten file, repaired.** A `vitest list --json <files>` probe took the first file as its output path and wrote its listing over `badge.spec.browser.test.ts`, and `f2f036f18` committed that file. `95a9945d8` restores it from `bb27707ac` with this unit's two edits. It passes in Chromium (23 rows), Firefox (23) and WebKit (21, and 2 skipped), and the runs in _Witnesses_ were taken after it.

## #650 r3: RD-149's row runs in Safari

r3 adds one check to property 5's witness. In `browser/material-x/safari`, `reduced-motion.browser.test.ts`'s `repo:RD-149` property 1 row, _"should keep the time of mx-button’s border radius under a div that sets the multiplier to 0"_, has to run and not be skipped. No row of that file may fail on its reset.

The change, at `bcd4812d5`, in `packages/material-x/tests/reduced-motion.browser.test.ts`:

- RD-149's `describe` moves out of the Playwright-only `#183 reduced motion` block to the top level, unchanged. It emulates no preference.
- The top-level `afterEach` calls `setReducedMotion(false)` only when `server.provider === 'playwright'`, in the form the other files use. Every other row of the file is still inside the limited block.

After `nx run-many -t build`, the file passes in each Playwright engine, and the RD-149 row runs in each ([`checks/r3-engines.txt`](checks/r3-engines.txt)):

| Engine   | Rows      | RD-149's row |
| -------- | --------- | ------------ |
| Chromium | 65 passed | passed       |
| Firefox  | 65 passed | passed       |
| WebKit   | 65 passed | passed       |

The Safari stand-in is the reviewer's [`stand-in.sh`](../reviews/reduced-motion-safari-1/probes/stand-in.sh), run in Chromium over the 17 files of [`witnesses.sh`](witnesses.sh):

| Case | All files | `reduced-motion.browser.test.ts` | Errors naming a command | Check |
| --- | --- | --- | --- | --- |
| head | 570 passed, 0 failed, 335 skipped | 1 passed, 0 failed, 64 skipped | none | [`r3-stand-in-head.txt`](checks/r3-stand-in-head.txt) |
| base, the files as at `bb27707ac` | 190 passed, 650 failed, 65 skipped | 0 passed, 0 failed, 65 skipped | 54 `emulateForcedColors`, 32 `emulateReducedMotion` | [`r3-stand-in-base.txt`](checks/r3-stand-in-base.txt) |
| reset: each top-level reset's guard reads as true | 190 passed, 380 failed, 335 skipped | 0 passed, 1 failed, 64 skipped | 6 `emulateForcedColors`, 5 `emulateReducedMotion` | [`r3-stand-in-reset.txt`](checks/r3-stand-in-reset.txt) |

At the head, the RD-149 row is the one row of the file that runs, and the 64 rows that emulate are skipped. At the base, the row is skipped. Under the reset mutation, it fails on the reset. Before this change, head counted 569 passed and 336 skipped; the difference is this row.

fmt, lint-fix, fmt and lint are clean on the file, and `just typecheck` in `packages/material-x` is clean.

**Still owed:** the owner-dispatched Safari run on the head, which r3's witness reads.
