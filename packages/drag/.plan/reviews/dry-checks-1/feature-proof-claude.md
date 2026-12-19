# drag's node tests run the benchmark's two dry checks: feature proof

**Lens:** `reviewer`, feature proof of [#843](https://github.com/ausginer/material-x/pull/843), for #827. The contract is #827, revision 1. It names no decision. Requested by the coordinator on 2026-12-17.

**Commit read:** `567ec8a50` on `drag/dry-checks-1`, from `main` at `cbf54f978`.

**Verdict:** accepted at `567ec8a50`. No findings.

## Scope

**Covered:** the whole diff, the four required properties, the three witnesses of property 1, both tests' times on the CI runner, what happens to the started commands when a test times out, and the pull request's description.

**Not covered:** a `--prove` or `--floors` run in a browser. The issue leaves that out. The local times in the report were read and not repeated.

**Engines:** the tests are in drag's node project, which has no browser, so no mutation is owed in Firefox or WebKit. `verify` run `50070028070` passed on the reviewed head. Its `firefox` and `webkit` jobs select only their engine's projects and don't run the new file. The unit has no baselines proposal, because it changes nothing that is drawn.

**Mutations:** the three witnesses and the removal of `signal` were run here. None was read from the implementer's record in place of a run.

## Results

### Property 1: the two tests

- **Each command has its test,** without `--only`, and the test passes only on exit 0. All 51 tests of drag's node project pass.
- **The witnesses repeat.** The implementer's script gave the issue's result in each cell, and left the tree clean:

  | Change | `--prove` test | `--floors` test |
  | --- | --- | --- |
  | None | Passes | Passes |
  | `MOVE_SITE`'s text in `move()` | Fails, names `sortable/operation.ts` and the text | Fails, names `sortable/operation.ts` and the text |
  | The quiet injection's text in `requestStep` | Fails, names `kernel/gesture.ts` and the text | Passes |
  | The alias of `@ydinjs/macros/bind.js` | Fails, the import doesn't resolve | Fails, the import doesn't resolve |

- **The `chromium` job runs both tests.** The `measurements` job, which selects the `measurement` tag, skips them.
- **No browser is launched.** With `PLAYWRIGHT_BROWSERS_PATH` and `CHROME_EXECUTABLE` set to a path that doesn't exist, the commands apply 9 and 14 injections and exit 0.

### Property 2: the time limit

| Test | On the CI runner | Longest local reading, from the report | Limit |
| --- | --: | --: | --: |
| `--prove --dry` | 1.53 s | 7.1 s | 120 s |
| `--floors --dry` | 1.65 s | 10.4 s | 120 s |

The CI times are from the `chromium` job of run `50070028070`. The limit is more than 70 times either of them, and more than 11 times the longest local reading. The property asks for four times.

**A test that times out stops its command.** A copy of the test file with a limit of 700 ms ran as it is, and then without `signal` ([probe](feature-proof-claude-probes/timeout.mjs), [output](feature-proof-claude-probes/timeout.txt)):

- **As it is,** the `--prove` command is gone before the `--floors` command starts, and the `--floors` command is gone before Vitest ends.
- **Without `signal`,** the two commands overlap, and the `--floors` command outlives Vitest by about 0.2 s. So `signal` is what stops them.

Two effects of a timeout break no property. A stopped command can leave its scratch copy of `src` in the system's temporary directory. The failure says only that the test timed out, without the command's output, which the property asks for when the command exits non-zero.

### Properties 3 and 4

- **The header comment of `bench/compare.ts`** says, right after its description of `--prove --dry`, that drag's node tests run both commands and that the change that makes an injection stale repairs it.
- **Nothing under `.github/` changes,** and nothing under drag's `src` does.

### The description and the report

The pull request's description is true at `567ec8a50`. Its _1.9 to 3.3 s_ is the difference between the two wall times in runs 1 to 3 of the report's table. The report's account of the witnesses matches its log and the runs here.

`oxfmt --check` and `just lint` on the two changed code files, and drag's `just typecheck`, pass.

## Findings

None.

## Cleanup

The probe removes its copy of the test file and its temporary directories. No tracked file was edited except this review and its evidence.
