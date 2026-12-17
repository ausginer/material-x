# The node tests run the benchmark's two dry checks: report

**Date:** 2026-12-17. **Base:** `cbf54f978`. **Branch:** `drag/dry-checks-1`. **Contract:** #827, revision 1. It names no decision. **Status:** complete.

## What changed

- `tests/compare.node.test.ts` has one test for `node bench/compare.ts --prove --dry` and one for `--floors --dry`, each without `--only`. A test passes only when its command exits 0, and its failure message is everything that the command printed. Neither test has a tag.
- The header comment of `bench/compare.ts` says that drag's node tests run both commands, and that a change of `src` that makes an injection stale repairs the injection.

Nothing under `.github/` or `src/` changed.

## Witnesses

[The script](probes/witness.mjs) made each change alone, ran the two tests and restored the file, at `a84ee914c`. [The log](checks/witnesses.txt) has each change and the whole output.

| Change | `--prove` test | `--floors` test |
| --- | --- | --- |
| None | Passes | Passes |
| `MOVE_SITE`'s text in `move()`, in `src/sortable/operation.ts` | Fails, and shows the file and the text | Fails, and shows the file and the text |
| The quiet injection's text in `requestStep`, in `src/kernel/gesture.ts` | Fails, and shows the file and the text | Passes |
| The alias of `@ydinjs/macros/bind.js`, in `bench/compare.ts` | Fails: the import doesn't resolve | Fails: the import doesn't resolve |

**No browser is launched.** Both commands exit 0 with `PLAYWRIGHT_BROWSERS_PATH` set to an empty path and `CHROME_EXECUTABLE` to a file that doesn't exist, and both print "no browser launched".

## Time

Seconds per test in runs of drag's whole node project, on a machine with 12 logical cores. Other sessions' work put the one-minute load average at about 10 in the first three runs. The last two also ran beside 24 busy loops.

| Run | `--prove` | `--floors` | The project's wall time | The same without the new file |
| --- | --: | --: | --: | --: |
| 1 | 2.1 | 2.5 | 7.0 | 3.7 |
| 2 | 1.7 | 2.2 | 5.6 | 3.7 |
| 3 | 2.2 | 3.5 | 8.5 | 6.4 |
| 4, with the busy loops | 7.1 | 8.8 | 23.1 | Not read |
| 5, with the busy loops | 6.8 | 10.4 | 24.5 | Not read |

- **The new tests add 1.9 to 3.3 s** to the node project's wall time in runs 1 to 3.
- **Each test's limit is 120 s.** Four times the longest reading is 28.3 s for `--prove` and 41.8 s for `--floors`.

## Checks

- `just fmt`, `just lint-fix`, `just fmt` and `just lint` on the changed code files, and `just typecheck`, in `packages/drag`: clean. ESLint ignores the probe script by its configuration.
- `just test --project node` in `packages/drag`: 51 of 51 pass.
- The browser projects weren't run: no file that they load changed.

## Not read

- The time of either test on a CI runner.
- Whether an injection that applies still costs what it should. Only a `--prove` run in a browser shows that.
