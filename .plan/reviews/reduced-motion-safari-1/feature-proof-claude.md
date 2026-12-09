# #656's feature proof: rows that emulate reduced motion or forced colours run only under Playwright

The reviewer's feature proof of pull request #656 (`Refs #650`). It reviews branch `material-x/reduced-motion-safari-1` at **`3c7f48361`** against [#650 r2](https://github.com/ausginer/material-x/issues/650) and [`repo:RD-12`](../../decisions/RD-12.md) properties 4 and 5. The coordinator first pinned r1 and then corrected the pin to r2 during the review (Amendment 2, 2026-12-09T09:23:13Z). Everything below is read against r2. r2's required property is the same as r1's. Its witness of property 5 adds that the other rows of the 15 files run in Safari and aren't skipped. The merge base is `bb27707ac`. `main` has since moved to `833250ec8` (#647, documentation only), and the pull request is mergeable.

**Verdict: accepted at `3c7f48361`.** No finding. The Safari run that r2's property-5 witness names is owed by the owner and isn't evidence here (_Owed_).

## Scope

- **Read:**
  - the diff of the 15 test files from `bb27707ac`, and `f2f036f18`, `95a9945d8` and `b454d95a8` one by one;
  - the implementer's [report](../../reduced-motion-safari-1/report.md), [`witnesses.sh`](../../reduced-motion-safari-1/witnesses.sh) and checks;
  - `tests/browser.ts`'s `setReducedMotion`, `tests/support/input-commands.node.ts`, and the visual project's routing in `.scripts/vitest-config.ts` (Chromium only).
- **Static coverage:** every one of material-x's 121 `*.browser.test.ts` files that isn't visual went through an AST probe. The probe follows local helpers to a fixpoint.
- **Runs:**
  - `verify` 48220917139 on the head;
  - the Safari run 47867734885 at `614c22266`, read for the files that already had the provider form;
  - the affected files unmutated in Chromium;
  - a Safari stand-in and two mutations, each in all three engines.
- **Not read:**
  - drag's rows. They use their own `canEmulateReducedMotion` (`engine !== 'safari'`) through drag's `playwrightOnly` commands, and the unit doesn't touch them.
  - commands other than the two emulation commands that throw under another provider (`touch`, `pen`, `requestGC`). The finding doesn't cover them, and Safari run 47867734885 has no error that names them.
- **Baselines:** the unit changes no visual row and records no baselines proposal, so the `baselines` pass doesn't apply.

## Required property and how it holds

**Every row that emulates is limited** ([`checks/emulation-guards.txt`](checks/emulation-guards.txt), [probe](probes/emulation-guards.ts.txt)).

- **What the probe found.** 19 files reach `emulateReducedMotion`, `emulateForcedColors` or `setReducedMotion`, directly or through a local helper: the 15 files r2 names, plus `reduced-motion`, `sortable-list`, `slider` and `switch-motion`.
- **Guards.** In those files, every reference to an emulating name sits in one of two places:
  - under a `describe`, `it` or `test` whose `skipIf` includes `server.provider !== 'playwright'`;
  - inside a helper's own definition.

  Each top-level `afterEach` reset sits in `if (server.provider === 'playwright')`.

- **The one exception** is `reduced-motion.browser.test.ts`:151, a top-level `afterEach` that calls `setReducedMotion(false)`. The unit leaves it unchanged: `b454d95a8` restores the file as at `bb27707ac`, and its net diff is empty. The file has one top-level block, line 749's `describe.skipIf(server.provider !== 'playwright')`, which holds all its rows. Under another provider every row is skipped, so the hook never runs.
- **Helpers that a search for the command's name misses:**
  - `setReducedMotion`, which `select-motion` and `reduced-motion` call;
  - `reduceMotion`, `withoutPreference` and `createReducedMotionIndicator`;
  - `createAfterReducedMotionChange`;
  - forced-colors.spec's `force`, `readAssigned`, `readState` and `read`.

  All of them are reached only from a guarded scope.

**No row that doesn't emulate is skipped** (same check).

- In the 15 files of the unit, every row under a provider guard reaches an emulating name in its own callback.
- The probe found one other guarded row that doesn't emulate. It is in `reduced-motion.browser.test.ts`, which isn't one of the 15 files and which the unit doesn't change (_Observation_ below).
- Per file, the stand-in's skipped rows match the report's table: 18, 10, 8, 1, 1, 4, 3, 2, 2, 1, 213, 2, 2, 2, 1 and 1. That is 41 rows that need `emulateReducedMotion` and 227 that need `emulateForcedColors`. The switch-motion file's 3 rows were already kept out by `server.browser === 'safari'`.

**The other rows of those files run in Safari's case** ([`checks/stand-in-runs.txt`](checks/stand-in-runs.txt), [probe](probes/stand-in.sh)).

- **What the stand-in does.** It is the implementer's Safari stand-in, parameterized by engine. Both commands throw as under any provider but Playwright, and every provider condition in the 17 files reads as another provider.
- **Head.** In Chromium, Firefox and WebKit alike, 569 rows passed, 0 failed and 336 were skipped of 905. No error line names a command. In the nine files with a top-level reset, the rows that don't emulate all run and pass. That is r2's "the other rows of those files run and aren't skipped".

**The rows are limited, not disabled:** `verify` 48220917139 on `3c7f48361` passed. Its jobs:

- `chromium` 148020846514: 10947 passed, 25 skipped;
- `firefox` 148020846492: 8517 passed, 1 expected fail, 373 skipped;
- `webkit` 148020846450: 8285 passed, 3 expected fail, 603 skipped.

The 17 affected files pass in each job:

- In Chromium and Firefox, none of them skips a row.
- In WebKit, the only skipped rows are the 227 forced-colours rows that the `server.browser === 'webkit'` condition already limited: forced-colors.spec 213, plus 2, 2, 1, 2, 2, 2, 1, 1 and 1 in the others. Every reduced-motion row runs in WebKit. The log is read in each job's per-file lines.
- Locally, in Chromium, unmutated: 17 files passed, 905 rows passed.

**Property 4** is unchanged: `input-commands.node.ts` isn't in the diff, and both commands still throw under another provider.

**In real Safari, the provider form skips.** In run 47867734885, `sortable-list.browser.test.ts` calls `emulateReducedMotion` at lines 546 and 566, and the slider's file calls it at 2150. Both calls sit under `skipIf(server.provider !== 'playwright')`, and neither file has an error that names the command. So `server.provider` doesn't read `'playwright'` under the WebdriverIO provider. `switch-motion` reports `5 tests | 3 skipped` there.

## Mutations

**Repeated in the three engines by the reviewer**, each under the stand-in. Every mutation was caught in each engine.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `base`: the 17 files as at `bb27707ac`, which removes every condition the unit adds (property 5's mechanism) | 650 failed; 54 `emulateForcedColors`, 32 `emulateReducedMotion` error lines | 650 failed; 60 and 35 | 423 failed; 7 and 32 |
| `reset`: the top-level resets' guards read as true, so the reset runs beside every row (the mechanism of r2's "the other rows run") | 379 failed; 6 and 4 | 379 failed; 7 and 5 | 379 failed; 7 and 4 |

- **`base`.**
  - WebKit's `base` fails fewer rows because forced colours' existing `server.browser === 'webkit'` conditions skip 227 rows there. That is the engine condition the unit keeps, not a gap.
  - In each engine, `base` also fails 2 rows of `forced-colors.spec` with an assertion after an earlier reset threw, as the implementer recorded.
- **`reset`.** In each engine, `reset` fails 379 rows. Those are exactly the rows that don't emulate in the nine files with a top-level reset: 29, 41, 37, 21, 112, 57, 26, 30 and 26.

**Read from the implementer's record:**

- the stand-in at head and at base in Chromium ([`safari-proxy-head.txt`](../../reduced-motion-safari-1/checks/safari-proxy-head.txt), [`safari-proxy-base.txt`](../../reduced-motion-safari-1/checks/safari-proxy-base.txt)). It agrees with the reviewer's Chromium runs.
- the 17 files in three engines at `95a9945d8`, and WebKit's per-row status at `b454d95a8` against `bb27707ac` ([`engines.txt`](../../reduced-motion-safari-1/checks/engines.txt)).

No mutation shows "a limited row is also skipped under Playwright". No test fails when a row is skipped, so that property is read from `verify`'s per-file skip counts above, not from a mutation.

## badge.spec's history

`f2f036f18` overwrote `badge.spec.browser.test.ts` with a `vitest list --json` listing: its content begins with a JSON array of rows. `95a9945d8` restores it. `git diff bb27707ac 3c7f48361` on the file, and against `main` `833250ec8`, has two changes:

- the top-level `afterEach` reset is wrapped in `if (server.provider === 'playwright')`;
- `describe.skipIf(server.browser === 'webkit')` on `forced colors` becomes `skipIf(server.browser === 'webkit' || server.provider !== 'playwright')`.

Nothing else differs. In `verify`, the file runs 23 rows in Chromium and Firefox, and 21 in WebKit with 2 skipped. `f2f036f18` also changed `reduced-motion.browser.test.ts`, and `b454d95a8` restores that file to `bb27707ac`, so its net diff is empty. No other file of `f2f036f18` holds anything but TypeScript.

## Owed

**The owner's Safari run on `3c7f48361`.** It is r2's witness of property 5, and a reviewer can't produce it. Expected:

- in `browser/material-x/safari` and `spec/material-x/safari`, no row fails with an error that names `emulateReducedMotion` or `emulateForcedColors`;
- the 268 limited rows, and switch-motion's 3, are skipped;
- the other rows of the 15 files run.

Rows that fail in Safari for their own reasons, as #210 reports, can still fail. This review doesn't block on that run. Whether the finding closes is decided on it.

## Observation, outside the unit

`reduced-motion.browser.test.ts`'s row _"should keep the time of mx-button's border radius under a div that sets the multiplier to 0"_ (line 808) sets no preference itself. It reaches the command only through the file's top-level `afterEach` (line 148), so outside Playwright it is skipped with the rest of its `describe`.

That came from #646, not from this unit, and the file isn't among r2's 15. Under another provider the reset would throw after it, so it reaches the instrument through its hook. Whether `RD-12` property 5 counts such a row as limited or disabled is the architect's reading. It is noted, not raised.

## Records

The implementer's report calls the finding _"#650 r0"_ and reads its _What happens_ as undercounting. r2 now adopts that count. This is record wording only, not a defect of the unit.
