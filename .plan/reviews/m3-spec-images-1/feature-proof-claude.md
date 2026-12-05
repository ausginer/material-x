# PR #549 — feature proof of the repair of #540, the spec copy's image tool counting a file that isn't an image as fetched

**Files read at:** `c16f48d59`, the head of PR #549 (`repo/m3-spec-images-1`), in worktree c. The branch's base is `863c09c7b`. The review changes no file outside this record.

**Subject:**

- #540 r0, read with `node .scripts/finding.ts 540 r0`: properties 1 and 2 and their witnesses. The body names no decision;
- the evidence on `main`, `.plan/m3-spec-images-1/checks/shape-images.txt`;
- the change: `.scripts/m3-spec/images.ts`, five rows in `.scripts/m3-spec/tools.node.test.ts`, and the implementer's record `.plan/m3-spec-images-1/checks/repair.txt`.

**Verdict: findings.** #540's properties 1 and 2 hold, at the rows, in the mutations and on the live shape page. `verify` fails on the head: the new rows break `just lint`, finding reviewer-1. One mutation of property 1's mechanism survives the rows, finding reviewer-2.

## Readings

1. **The affected file, unmutated:** `aube exec vitest run --project repo .scripts/m3-spec/tools.node.test.ts` passes 34 of 34 rows, the five new `fetchImage (#540)` rows among them ([`checks/mutations.txt`](checks/mutations.txt)).
2. **Mutations,** each applied to `images.ts` and restored ([`checks/mutations.txt`](checks/mutations.txt)):

   | Mutation | Rows that fail |
   | --- | --- |
   | M1, property 1's mechanism: the body taken on its content type, as on `main` | `:397` (the witness of property 1), `:453` |
   | M2, property 2's mechanism: any cached file kept, as on `main` | `:418` (the witness of property 2) |
   | M3: no exit status | `:397` |
   | M4: the address left out of the error output | `:397` |
   | M5: the file written before the check | `:397` |
   | M6: any format's signature accepted, whatever the name states | `:453` |
   | M7: a body accepted when one byte of the signature is at its place (`every` → `some`) | none: finding reviewer-2 |
   | M8: the entry point no longer calls `fetchImage` | none: see _Notes_ |

   M1 and M2 restore each of `main`'s two checks alone. The implementer's witness restores both together and reports `:397`, `:418` and `:453` failing ([`repair.txt`](../../m3-spec-images-1/checks/repair.txt)); this review's results agree with it.

3. **The live shape page, with an empty cache.** A probe calls `fetchImage` for the 16 images that `m3-spec/pages/styles/shape.md` names, into an empty scratch directory, twice ([`checks/live-shape.txt`](checks/live-shape.txt)):
   - the first run fetches 6, names the 10 addresses that answer `200`, `image/png` and 2 bytes, with each file's name, and sets the exit status to 1. The directory holds the 6 PNG files only, with the sizes that `shape-images.txt` records;
   - the second run fetches 0, names the same 10 addresses again, and sets the exit status to 1.

   The 10 names are the 10 that #540 lists.

4. **`static`'s other steps, locally:** `just fmt-check` passes; `tsrs -p tsconfig.json --noEmit` exits 0; `node .scripts/m3-spec/build.ts --check` reports _"The copy matches the store."_ CI skipped these three after the lint step failed.
5. **No file of the copy changed:** the branch changes `images.ts`, `tools.node.test.ts` and `repair.txt` only. `.claude/skills/use-m3-spec/SKILL.md` is unchanged.

## Engines and `verify`

- **Engines:** the affected file is a node row of the `repo` project, which runs in no browser. `verify` runs it in its `chromium` job, which runs every project (`verify.yml` line 250). The `firefox` and `webkit` jobs run the `*/firefox` and `*/webkit` projects only. No mutation was repeated in Firefox or WebKit, and the engine rule doesn't apply to this file.
- **Run [47544143977](https://github.com/ausginer/material-x/actions/runs/47544143977) on `c16f48d59`:** `static` failed at `just lint` ([`checks/lint.txt`](checks/lint.txt)), finding reviewer-1. `scope`, `system-deps`, `docs` and `measurements` passed. `chromium`, `firefox` and `webkit` were in progress when this review was written, so the affected file's result in CI is pending. `verify` can't pass on this head.
- **Run 47539209216 on `fc6d59a30`** failed at `static` too; `chromium`, `firefox` and `webkit` passed there.

## Findings

### reviewer-1 — Tier C: the new rows fail the repository's lint, so `verify` fails on the head

- **Finding:** `.scripts/m3-spec/tools.node.test.ts` at `c16f48d59` has three lint errors, and `verify`'s `static` job fails on the first.
- **Current behaviour:** oxlint reports `typescript(require-await)` at `389:18`, the `async` arrow that `answer` returns. ESLint, which the root `lint` recipe runs after oxlint, reports `@typescript-eslint/prefer-destructuring` at `400:11` and `456:11`, the two `const exitCode = process.exitCode;` lines. CI reached the oxlint error only; the ESLint errors are this review's local run.
- **Why it is a problem:** nothing is accepted or proposed for merging until `verify` passes on its head (`repo:RD-15`, [test-architecture.md](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review)). `c16f48d59` was committed to repair `static`'s failure on `fc6d59a30`, and `static` fails again on the next step. A fix of the oxlint error alone leaves the two ESLint errors for the next run.
- **Evidence:** [`checks/lint.txt`](checks/lint.txt): the local oxlint and ESLint runs, and the `##[error]` lines of job 145748949711 in run 47544143977.
- **Required property:** `just lint` passes on the pull request's head, and `verify`'s `static` job passes there.

### reviewer-2 — Tier C: the rows accept a check that compares one byte of the signature

- **Finding:** with `isImageOf` comparing `signature.some(…)` instead of `signature.every(…)`, every row passes (M7).
- **Current behaviour:** under that mutation, a body is taken as a PNG when any one of its first eight bytes equals PNG's signature at the same place. The rows' non-image body is `{}`, which matches no byte of the PNG signature, and their image bodies match every byte, so neither distinguishes the two checks.
- **Why it is a problem:** #540's property 1 says _"a PNG body starts with PNG's signature, and a GIF body with GIF's"_. The rows witness that a body which shares nothing with the signature is refused, not that a body which shares part of it is. A body that begins with `0x89` and is not a PNG, or `GIF8` followed by anything, would pass the mutated tool and its rows.
- **Evidence:** [`checks/mutations.txt`](checks/mutations.txt), M7.
- **Required property:** a row fails when the tool takes, under a PNG name, a body that starts with part of PNG's signature and not all of it.

## Notes

- **The coordinator's account** says the live run _"counts 6 fetched"_. `repair.txt`'s run reports `0 fetched`, and its first line says the six PNG files were already in the cache. This review's empty-directory run (reading 3) fetches 6. The record and the code agree; the account doesn't match the record.
- **M8**, the entry point no longer wired to `fetchImage`, survives every row. #540's witnesses name _"the tool's fetch step"_, which the rows test, and the implementer's live run in `repair.txt` runs the entry point. Not a finding.
- **A cached file that isn't an image stays when the second fetch also fails.** `repair.txt` shows `overview-principles-2.png` holding `{}` before the run, and `fetchImage` doesn't remove it when the address answers `{}` again. The run names that address and exits 1 each time (reading 3), which is what properties 1 and 2 require. The file remains for an agent that opens it without reading the run's output. Not a finding against #540.
- **The error line for a failed response** reads `<status>, <type>, 0 bytes, not an image of the format that <name> states`: the body isn't read, so `0 bytes` isn't the response's length. The address is named, as property 1 requires.
- **`use-m3-spec`'s SKILL.md** says to run the command once and open the named file, and says nothing about a run that exits 1. #540 owes no text there.

## Scope

**Covered:**

- #540 r0's properties 1 and 2 and their witnesses;
- `images.ts` and the five new rows, at the head;
- eight mutations, in the `repo` project;
- a live run of `fetchImage` over the shape page, twice, into an empty scratch directory;
- `static`'s lint, format, root typecheck and `m3-spec-check`, locally, and `verify`'s run on the head.

**Not covered:**

- the other pages of the copy, which #540's _Not read_ leaves unknown;
- the entry point as a process from an empty `.m3-spec-cache/`: the review didn't clear worktree c's cache, which the implementer's run filled;
- the `chromium` job's result for the affected file on the head, pending when this review was written.

**Left behind:** none in the tree. The probe and its scratch directory are in this session's scratchpad, outside the repository.
