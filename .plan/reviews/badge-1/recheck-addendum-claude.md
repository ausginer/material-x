# PR #492 — addendum to the recheck: the trim row

**Files read at:** `550342338`, the head of PR #492 (`material-x/badge-1`), checked out detached in worktree h. The branch is unchanged. The [recheck](recheck-claude.md) read `b6602c134`.

**Subject:** the change since `b6602c134`:

- `398f11a0b`: the plan's correction for recheck-1;
- `4af2b76a1`: the recheck record;
- `550342338`: the row _should trim its text's line to the cap height and centre it_ in `tests/badge/badge.browser.test.ts`, with `.plan/badge-1/checks/trim-witnesses.txt` and the report's changes.

**Verdict: the row resolves recheck-1, but this addendum can't accept the head yet.** `verify` fails on the head in a row outside this unit. Nothing is accepted until a run on the head passes.

## The row

The row reads a large badge with `3` and one with `999+`. Its two assertions:

- **height:** the slot's box is shorter than the slot's computed `font-size`;
- **gaps:** the gaps above and below the slot's box, from the badge's border box, differ by at most 1px.

The trimmed slot is 7.2px to 8px tall in the recheck's reading 5, against an 11px font. Untrimmed, the slot is 16px, the line height. The height assertion separates the two states with a margin of about 3px on each side.

The plan's correction quotes the earlier ending of the ruling, and gives the readings that contradict it.

## Witnesses, run by this addendum

The badge's browser and spec files, one engine at a time. The mutations are the recheck's `recheck-mutate.py`, with MF added, `align-items: flex-start` on the host. `src/badge` was restored after each run.

| Run | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| unmutated | 45 of 45 | 45 of 45 | 43, and B6's 2 skipped |
| M14: the slot's `text-box` removed | the trim row fails, on _height_ for both badges | the same | the same |
| MF: `align-items: flex-start` | the trim row fails, on _gaps_ for both badges | the same | the same |

M14 doesn't fail the gaps assertion: the untrimmed slot fills the badge, with no gap. MF doesn't fail the height assertion. Each assertion has its own witness, in each engine. The implementer's record ran MF in Chromium only. This addendum adds Firefox and WebKit, with the same result.

## `verify`

Run [47333450614](https://github.com/ausginer/material-x/actions/runs/47333450614) on `550342338`, a full run, **failed**.

- `scope`, `static`, `system-deps` (3), `firefox`, `webkit`, `docs` and `measurements` passed, and `records` and `deploy` were skipped.
- **`chromium` failed one row**, outside this unit: `tests/button/split-button.visual.browser.test.ts`, _should match the sizes, closed and open_. _"5 pixels (ratio 0.01) differ"_, and _"Matcher did not succeed in time"_. The job ran 252 files: 251 passed and that one failed.
- **The badge's files passed** in that job's log: `badge.browser.test.ts` (22 rows, the trim row among them), `badge.spec.browser.test.ts` (23) and `badge.visual.browser.test.ts` (2). They passed in the `firefox` and `webkit` jobs too.
- **The failure is unrelated to this change.**
  - From `b6602c134` to `550342338`, the only change under `packages/` is the badge's browser test file.
  - The split-button row and its baseline came with `main` at `0cb993339`, and run 47329074691 on `b6602c134` passed them.
  - None of the other failed `verify` runs among the latest 25 failed this row.
  - This review hasn't established why it differs. Visual rows are CI's, and this review didn't reproduce it.
- **The gate:** a passing run on `550342338` is needed before the head is accepted, for example a re-run of its `chromium` job.
