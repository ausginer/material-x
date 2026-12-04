# PR #380, `RD-78`'s host defaults and `preflight-restore.css`: feature proof recheck

**Files were read at:** `029e275cd`, the head of `material-x/divider-2` and of PR #380, in slot h, detached. **Rechecked:** the [feature proof](feature-proof-claude.md)'s `reviewer-1` to `reviewer-4`, read at `fb0b9280c`, against what changed since:

- `1fa756acb`, the architect's plan note [_D4 and R1 after the feature proof_](../../host-defaults-1/host-defaults-plan.md#d4-and-r1-after-the-feature-proof);
- `a695a2060`, the merge of `origin/main` at `bcc15498e`;
- the implementer's `a6347af2e` and `55573728a`;
- the merge `b1597a7f0`;
- `029e275cd`, `CONTRIBUTING.md`'s change record as `oxfmt` formats it.

**Verdict: accepted.** Each of the four findings is repaired as the architect ruled, and `verify` passes on the head ([run 46615023970](https://github.com/ausginer/material-x/actions/runs/46615023970), [reading](checks/recheck-ci.txt)). Nothing is left open.

| Finding | Was | Now |
| --- | --- | --- |
| `reviewer-1` (A) | The file had no `mx-select` and `mx-option`, which `main` defines, so R1 failed on the merge | **Repaired.** Each of the three lists names 25 tags, `mx-option` and `mx-select` among them. `main`'s `files.json` and `src/` define the same 25. R1 passes on the head and on CI's merge |
| `reviewer-2` (B) | D4 couldn't fail | **Repaired by the architect's ruling:** D4 is removed with no row in its place. It is gone from `divider.spec`, `mutate.py` (`D3-D6`), `witnesses.txt` and the report. The plan names the unedited rows on the tokenized thickness |
| `reviewer-3` (B) | No check read the `::before` selector, and R1's title said one did | **Repaired.** R1 matches each `:where()` with the pseudo-element that follows it. It compares the list of `{ pseudoElement, tags }` against `''`, `::before` and `::after` in that order. Its title now says what it reads. The architect ruled that no browser row reads `::before` (`mx-option`'s state layer has nothing that a reset changes) |
| `reviewer-4` (C) | The report's search hits missed `static-box.styles.css:28` | **Repaired.** _Remaining search hits_ lists it, as `RF-68`'s structure that property 1 keeps |

## Runs

- **R1's three witnesses,** with the implementer's `mutate.py R1-removed R1-added R1-before`, in Node ([run](checks/recheck-r1.txt)): R1 fails under each of the three mutations, `mx-slider` removed, `mx-nothing` added and `)::before,` made `),`.
- **My own mutation:** `)::before,` made `)::after,`, so `::after` appears twice and `::before` not at all. R1 fails ([run](checks/recheck-swap.txt)). Under the first review's R1, a file like that passed.
- **Unmutated, Chromium:** `divider.spec`, `card.spec`, `preflight-restore.browser` and `preflight-restore.node` pass, 113 tests ([run](checks/recheck-unmutated.txt)).
- **Packaging on the merged tree:** `publint` reports _All good!_ after `nx run-many -t build`, and `git status` stays clean after the build. The tarball holds `preflight-restore.css`, byte-identical to the source, beside `select/` ([run](checks/recheck-unmutated.txt)).
- **CI:** `verify` passes every job on `029e275cd` ([reading](checks/recheck-ci.txt)).
  - The `firefox` and `webkit` jobs pass the affected files: `divider.browser`, `divider.spec`, `card.browser`, `card.spec` and `preflight-restore.browser`.
  - The `chromium` job passes those and `preflight-restore.node`.

## What I didn't repeat

- **The other witnesses (D1–D3, D5, D6, C1–C6, R2, R3) in three engines.** I ran them at `fb0b9280c`'s tree, and the merge doesn't change the divider's, the card's or the file's rule. Their source files are the same at `029e275cd`, apart from the file's two new tags. The implementer reread them after the merge in Chromium ([`witnesses.txt`](../../host-defaults-1/checks/witnesses.txt)). The only row edit is D4's deletion.
- **The merge's resolutions:**
  - `CONTRIBUTING.md` keeps both 2026-11-30 rows, `RD-78`'s and `RD-81`'s.
  - `package.json`'s `files` keeps `preflight-restore.css` and `select`.
  - `029e275cd` only changes the end of the file to the formatter's.
  - I read these and didn't review them further.
- **`main` after the merge:** `main` has moved by one commit since the merge, `50abedc89` (#377, traits). It defines no new tag, so `main` still defines 25, and the file stays in step.
