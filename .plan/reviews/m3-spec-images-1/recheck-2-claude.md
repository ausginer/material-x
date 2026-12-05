# PR #549 — second recheck of reviewer-2 (#540 r0's repair)

**Files read at:** `d1a96722d`, the head of PR #549 (`repo/m3-spec-images-1`), pulled into worktree c. The remediation is one commit after [the recheck](recheck-claude.md) at `7d0899771`. It changes `.scripts/m3-spec/tools.node.test.ts` and adds `.plan/m3-spec-images-1/checks/signature-prefix.txt`. No source changed.

**Verdict: reviewer-1 and reviewer-2 are closed. Accepted at `d1a96722d`.**

## Readings

1. **The new rows.** The single first-byte row is a table of seven rows, _"should refuse a body that has the first N bytes of the PNG signature and not the next"_, for N from 1 to 7. Each body is the PNG fixture with its byte at index N set to 0. No byte of the signature is 0, so each body differs from the signature first at byte N.
2. **The affected file, unmutated:** 41 of 41 rows pass.
3. **Mutations of `isImageOf` in `.scripts/m3-spec/images.ts`,** each restored after its run:

   | Mutation | Rows that fail |
   | --- | --- |
   | M7: any one byte of the signature at its place (`every` → `some`) | the seven new rows |
   | M9: the first byte only | the seven new rows |
   | M10: the first four bytes only | the rows for N = 4 to 7 |
   | the first seven bytes only | the row for N = 7 |

   These agree with the implementer's witness, `.plan/m3-spec-images-1/checks/signature-prefix.txt`.

## `verify`

**Run [47546796818](https://github.com/ausginer/material-x/actions/runs/47546796818) on `d1a96722d`: success,** `static` included.

## Findings

### reviewer-1 — closed

`verify`'s `static` job passes on the head, `just lint` included.

### reviewer-2 — closed

- **Required property:** a row fails when the tool takes, under a PNG name, a body that starts with part of PNG's signature and not all of it.
- **Status:** for each proper prefix of the signature, from one to seven bytes, a row fails when `isImageOf` compares only that prefix (reading 3).

## Scope

**Covered:** the remediation commit, the affected file's rows, four mutations of the signature check, and `verify` on the head.

**Not covered:** the entry point and the live page, which the remediation doesn't change.

**Left behind:** none.
