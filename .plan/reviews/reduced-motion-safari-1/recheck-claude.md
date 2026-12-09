# #656's recheck against #650 r3: `repo:RD-149`'s row runs in Safari

The reviewer's recheck of pull request #656 (`Refs #650`) against [#650 r3](https://github.com/ausginer/material-x/issues/650), with decisions at `833250ec8` ([`repo:RD-12`](../../decisions/RD-12.md) properties 4 and 5). Files read at **`37f8af522`**, the head of `material-x/reduced-motion-safari-1`, from `origin`, in slot d with a detached head. The change is `12259c9bc`. `37f8af522` adds only the implementer's record to it.

Written by the reviewer (Mx Reviewer D) on 2026-12-09, on the coordinator's task. The [feature proof](feature-proof-claude.md) accepted #656 at `3c7f48361` against r2. That review was another reviewer's, and this recheck reads it as written.

**Verdict: accepted at `37f8af522`.** No finding. r3 adds two requirements to the witness of property 5: `RD-149`'s row runs in Safari, and no row of `reduced-motion.browser.test.ts` fails on its reset. `12259c9bc` meets both, and each is shown in the three engines under the stand-in. Whether #650 closes is decided on the owner's Safari run on `37f8af522`, which is still owed (_Owed_). On the logs, no failure of Safari run 48269620143 is shown to be caused by #656 (_The Safari runs_).

- **`verify` run [48274267971](https://github.com/ausginer/material-x/actions/runs/48274267971) on `37f8af522` passed every job** ([CI](checks/r3-ci.txt)). `reduced-motion.browser.test.ts` runs 65 rows and skips none in its `chromium`, `firefox` and `webkit` jobs, so its limited rows still run under Playwright.
- **No baselines proposal is owed, so this recheck inspects none.** The unit changes no visual row.

## Scope

- **Read:**
  - `12259c9bc` in full;
  - the implementer's [report](../../reduced-motion-safari-1/report.md), §_#650 r3_, with `checks/r3-*.txt`;
  - #650 r3 and its amendments 2 and 3;
  - `reduced-motion.browser.test.ts` at `37f8af522`: the top-level hook, the moved `describe`, and the helpers it calls (`durationsOf`, `mount`, `keysOf`, `readDurations`);
  - the two Safari logs the coordinator named.
- **Ran,** in slot d at `37f8af522`, after `nx run-many -t build`, one engine at a time with nothing else running:
  - `reduced-motion.browser.test.ts` unmutated under Playwright in Chromium: 65 passed, and `RD-149`'s row passed;
  - the stand-in's `head`, `prior` and `reset` cases on that file in Chromium, Firefox and WebKit ([reading](checks/r3-stand-in.txt), [script](probes/r3-stand-in.sh));
  - `just typecheck` in `packages/material-x`, which exits 0. `oxlint`, `eslint` and `oxfmt --check` on the file exit 0.
- **Not run again:** the 16 other files of the feature proof's stand-in. `12259c9bc` doesn't change them, and the feature proof's runs on them stand.

## r3's two requirements

**`RD-149`'s row runs outside Playwright.**

- `12259c9bc` moves `describe('repo:RD-149 property 1: an ancestor’s multiplier')` out of `describe.skipIf(server.provider !== 'playwright')('#183 reduced motion')` to the top level, unchanged. A comment says that the row emulates no preference.
- The row mounts `mx-button` under `--_motion: 0` and reads its computed durations. `durationsOf` calls `nextFrame`, `readDurations` and `commands.pointerRelease().catch(() => {})`, and no emulation command. `pointerRelease` runs under the WebdriverIO provider (`input-commands.node.ts`, line 199).
- Under Playwright, the row now runs before the limited block. The preference is unset then, and the row passes in Chromium locally, and in Chromium, Firefox and WebKit in the implementer's [`r3-engines.txt`](../../reduced-motion-safari-1/checks/r3-engines.txt).

**No row of the file fails on its reset.** The top-level `afterEach` calls `setReducedMotion(false)` only when `server.provider === 'playwright'`, the form the nine other files use. Outside Playwright it releases the pointer and empties the body, which needs no command that Safari lacks.

**The stand-in,** with both commands throwing and `server.provider` reading as another provider:

| Case | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `head` | 1 passed, 64 skipped; the row passes; no error line | the same | the same |
| `prior`: the file as at `bcd4812d5`, before `12259c9bc` | 65 skipped; the row is skipped | the same | the same |
| `reset`: the reset's guard reads as true | 1 failed, 64 skipped; the row fails with _"emulateReducedMotion needs Playwright"_ | the same | the same |

`prior` removes the mechanism of the first requirement, and `reset` the mechanism of the second. Each is caught in every engine. These match the implementer's Chromium readings: head 570 passed with this row, against 569 before.

## The Safari runs

[Reading](checks/r3-safari-logs.txt), [parsers](probes/r3-safari-parse.py.txt).

- **Run [48269620143](https://github.com/ausginer/material-x/actions/runs/48269620143)** was dispatched from `main` with `ref: material-x/reduced-motion-safari-1`. The log shows that branch checked out, at `bcd4812d5`. Its runner image is the same as scheduled run [47867734885](https://github.com/ausginer/material-x/actions/runs/47867734885)'s on `main` at `614c22266`: `macos-26-arm64` 20261130.0538.1.
- **r2's witness holds on `bcd4812d5`,** whose code is `3c7f48361`'s.
  - No line names a command that needs Playwright, against 993 in 47867734885.
  - Each of the 15 files skips exactly its limited rows: 18, 10, 8, 1, 1, 4, 213, 2, 2, 1, 2, 2, 2, 1 and 1. Switch-motion skips its 3.
  - The other rows run.
  - `reduced-motion.browser.test.ts` skips 65 of 65, which is what r3 found at that commit.
- **No row fails on #656 that passed on `main`.** Run 48269620143 has 185 failing rows. Every one of them also fails in 47867734885.
- **34 of those rows fail with an error that main's run didn't give them:**
  - 33 with _"InvalidStateError: The object is in an invalid state."_, raised in `capture`, the screenshot helper in `tests/browser.ts`. All 100 rows that had the error on `main` still have it. The 33 new ones are 27 in `circular-progress-indicator.browser.test.ts`, and 2 each in `divider.spec`, `circular-progress-indicator.spec` and `interactive-card.spec`. On `main` they failed only on the top-level reset;
  - 1 in `select.browser.test.ts`, which #656 doesn't change. The same assertion fails on `main` with another number.
- **The judgment: the evidence shows no failure caused by #656, and I hold the InvalidStateErrors inherited from `main`. This isn't proven.** The four files are files that #656 changes, so I read the change against each:
  - **What #656 changes there:** the top-level reset is guarded, and the forced-colours or reduced-motion `describe` gains the provider condition. No row's body changes, and neither does `capture` or the component's source.
  - **In the circular indicator's file,** every row that captures fails, and every row that doesn't passes. The first that fails is _"should draw the clamped progress for a max of 2"_, the tenth row of the first `describe`. It precedes every row that #656 skips. Before it, the only difference #656 makes is that the reset no longer throws after each of the nine rows. The reset threw in the Node process, before any command reached the page.
  - **On `main`, the throwing reset didn't stop the error:** in run 47867734885, `linear-progress-indicator.browser.test.ts`'s capturing rows failed with this error and on the reset.
  - **Between the two runs, `main` took 31 commits** (`614c22266..bb27707ac`). Three of them change the circular indicator's source, styles or tests: #646, #624 and #617.
  - **What would decide it** is a Safari run on `main` at `833250ec8`. On `main` a capturing row still fails on its reset, but the row's own error is reported with it, as the linear file's rows show.

## Mutations

- **Repeated in the three engines by this recheck:** `prior` and `reset` above.
- **Read from the feature proof's record:** `base` and `reset` over the 17 files, at `3c7f48361`.
- **Read from CI:** the file unmutated in Firefox and WebKit, `verify` 48274267971.
- **Read from the implementer's record:** the stand-in's `head`, `base` and `reset` in Chromium at `37f8af522`, which agree with the cases above.

## Owed

**The owner's Safari run on `37f8af522`.** It is r3's witness of property 5. Expected:

- in `browser/material-x/safari` and `spec/material-x/safari`, no row fails with an error that names `emulateReducedMotion` or `emulateForcedColors`;
- the limited rows of the 15 files are skipped, and their other rows run;
- `reduced-motion.browser.test.ts` runs 1 row and skips 64, and `RD-149`'s row isn't skipped and doesn't fail on the reset.

Rows can still fail for Safari's own reasons, as #210 reports. This includes the capture failures above. This recheck doesn't block on that run. Whether #650 closes is decided on it.

## Next

- No owed work in the unit.
- `verify` passed on `37f8af522`. The coordinator arms #656, and this recheck doesn't.
