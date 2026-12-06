# PR #549 — recheck of reviewer-1 and reviewer-2 (#540 r0's repair)

**Files read at:** `7ef8e00fd`, the head of PR #549 (`repo/m3-spec-images-1`), pulled into worktree c. The remediation is one commit after the feature proof at `baa9950c9`, and it changes `.scripts/m3-spec/tools.node.test.ts` only.

**Subject:** reviewer-1 and reviewer-2 of [the feature proof](feature-proof-claude.md), with their required properties; #540 r0's properties 1 and 2 again, for the rows that the remediation changed.

**Verdict: reviewer-1 holds locally, and CI is pending; reviewer-2 is open.** The new row catches M7. A tool that compares the signature's first four bytes only still passes every row.

## Readings

All in [`checks/recheck.txt`](checks/recheck.txt).

1. **The affected file, unmutated:** 35 of 35 rows pass.
2. **Lint and format:** the root oxlint run over the files outside `packages/` exits 0, the root ESLint run exits 0, and `oxfmt --check` passes on `tools.node.test.ts`. The two `const { exitCode } = process;` lines and `answer`'s `Promise.resolve(…)` replace the three sites that the feature proof named.
3. **Mutations:**

   | Mutation | Rows that fail |
   | --- | --- |
   | M7: any one byte of the signature at its place (`every` → `some`) | `:420`, the new row |
   | M9: the signature's first byte only | `:420` |
   | M10: the signature's first four bytes only, `\x89PNG` | none |
   | M1, property 1's mechanism, again | `:399`, `:420`, `:473` |
   | M2, property 2's mechanism, again | `:438` |

## `verify`

**Run [47545183655](https://github.com/ausginer/material-x/actions/runs/47545183655) on `7ef8e00fd`** was in progress when this recheck was written. `scope` and the three `system-deps` jobs passed. In `static`, `fmt-check` passed and `just lint` was running. `chromium`, `firefox`, `webkit`, `docs` and `measurements` were running. Nothing is accepted until `verify` passes on the head.

## Findings

### reviewer-1 — closed locally, pending CI

- **Required property:** `just lint` passes on the pull request's head, and `verify`'s `static` job passes there.
- **Status:** the lint tools that `just lint` runs outside `packages/` report nothing on the head (reading 2). The `static` job hasn't finished. The finding closes when it passes.

### reviewer-2 — Tier C, open: the rows accept a check of the signature's first four bytes

- **Required property:** a row fails when the tool takes, under a PNG name, a body that starts with part of PNG's signature and not all of it.
- **Current behaviour:** the new row, _"should refuse a body that has only the first byte of the PNG signature"_, sends `0x89` followed by seven zero bytes. That body differs from the signature at its second byte, so it catches a check that compares fewer than two bytes (M7, M9). It doesn't catch a check that stops at any later byte: with `isImageOf` comparing the first four bytes only, a common shortened PNG check, every row passes (M10). Such a tool takes `\x89PNG` followed by anything as a PNG.
- **Why it is a problem:** #540's property 1 says that _"a PNG body starts with PNG's signature"_, which is eight bytes. The rows still don't witness that every byte of the signature is required.
- **Evidence:** [`checks/recheck.txt`](checks/recheck.txt), M10.

## Notes

- **The _"6 fetched"_ claim.** PR #549's description now says that the run counts 0 fetched because the 6 PNG files were already cached, and that it fetches those 6 from an empty cache. That agrees with `repair.txt` and with the feature proof's reading 3.

## Scope

**Covered:** the remediation commit; the affected file's rows; five mutations; the root oxlint and ESLint runs outside `packages/`; the format check of the changed file; `verify`'s state on the head.

**Not covered:** `verify`'s result on the head, pending; the entry point and the live page, which the remediation doesn't change.

**Left behind:** none.
