# #639, a home landing whose gap's anchor left the list is skipped with no report (#632 r1): recheck after the merge of `main`

**Files read at `f992c3b30`**, the head of `drag/home-landing-neighbour-1` and of #639, detached in slot c. The last record is [`recheck-claude.md`](recheck-claude.md), which accepted `dd2e0c6a7` (recorded at `0f1c9dd48`). The diff since then:

- `405d1e6db` merges `origin/main` at `9b9f2a769`, which carries #635 (#289, `drag:DRD-74`, `f6f07551d`) and #654;
- `a0f6bdb9d` adds the report's section on the merge and [`checks/size-9b9f2a769.txt`](../../home-landing-neighbour-1/checks/size-9b9f2a769.txt);
- `f992c3b30`, `[noci]`: `DRD-75`'s status names the owner's approval of 2026-12-09.

Written by the reviewer on 2026-12-09.

**Governing records:** #632 r1, read with `node .scripts/finding.ts 632 r1`, and [`drag:DRD-75`](../../decisions/DRD-75.md) read at `f992c3b30`. The size rule is `drag:DRD-68` property 3, with `drag:DRD-76`.

**Verdict: accepted at `f992c3b30`.**

- The merge keeps both units' code and texts.
- #632's witnesses and mutations read as at `dd2e0c6a7` in Chromium, Firefox and WebKit.
- Every size row reads its ceiling, and the three changed ceilings are the owner's approved figures.

There is no finding. `verify` passed on the head ([CI](#ci)).

## The merge

Both sides changed only two files, `packages/drag/.plan/contract.md` and `packages/drag/bench/size/measure.ts`. Every other file that either side changed is identical in the merge to the side that changed it. The check diffed each such file against its parent.

- **`operation.ts`,** the unit's only source change, is the branch's. `main` changed no line of it since the merge base `1a39fad2c`. #635 changed `behavior.ts`, `placement.ts` and `y.ts`, and those are `main`'s. Neither change reaches the other's path:
  - #635 writes the visual's margins on the placeholder at activation;
  - #632's `try` surrounds the placeholder's move home in `#landingTarget`.
- **`contract.md`.** The branch changed the `DRI-13` landing paragraph and added its change-record row. `main` changed the _Geometry_ paragraph, the placeholder's paragraph and the footprint limit, and added its `DRI-14`, `DRI-15`, `DRI-22` row. The two sets of paragraphs are disjoint. The merge holds each side's text verbatim: against the branch it differs only by `main`'s lines, and against `main` only by the branch's. In the change record, this unit's `DRI-13` row and #635's row both sit below the 2026-12-08 `DRI-13` row, which was already in the merge base.
- **`measure.ts`.** Only the three `budget` lines differ from `main`.

## Size

| Row | Merge base | Branch at `dd2e0c6a7` | `main` at `9b9f2a769` | The merge's ceiling | Reading |
| --- | --: | --: | --: | --: | --: |
| sortable + y | 6772 | 6777 (+5) | 6785 (+13) | 6792 | 6792 |
| sortable + xy | 6719 | 6722 (+3) | 6736 (+17) | 6741 | 6741 |
| complete | 7637 | 7641 (+4) | 7653 (+16) | 7658 | 7658 |

The two units' growths add up to 6790, 6739 and 7657. The combination reads 2, 2 and 1 B above that sum. The owner approved 6792, 6741 and 7658 on 2026-12-09, and `DRD-75`'s status records the approval after its sentence. The other seven rows read `main`'s ceilings, and the control _draggable alone_ reads 2189. `aube exec just size` exits 0 ([transcript](checks/merge-9b9f2a769-runs.txt)).

## Rows and mutations

In slot c, after `aube install --frozen-lockfile --force` and a build of the dependencies, one engine at a time ([transcript](checks/merge-9b9f2a769-runs.txt)):

- **Chromium, unmutated:** `landing`, `displacement` and #635's `placeholder-footprint`, in the browser and shipped projects: 430 of 430 pass.
- **The implementer's [`witnesses.sh`](../../home-landing-neighbour-1/witnesses.sh), in Chromium, Firefox and WebKit:**
  - clean: 16 pass;
  - `base`, `operation.ts` without the `try`: 14 fail and 2 pass;
  - `either`, which also skips a home landing that keeps its anchor: 2 fail, the middle-item rows.

  This is identical in each engine to the [readings at `dd2e0c6a7`](checks/recheck-runs.txt).

- **My [`mutations.sh`](probes/mutations.sh), in the three engines:**
  - `m1`, `operation.ts` as at `1a39fad2c`: the six `DRI-13` #632 rows and the displacement #632 row fail;
  - `m2`, the catch, with the landing still measuring the placeholder: the six `DRI-13` rows fail.

  No row is caught in one engine and missed in another.

**From CI:** the unmutated `landing` and `displacement` in Firefox and WebKit, below.

## CI

- **`a0f6bdb9d`:** `verify` run 48206310116 was cancelled by the push of `f992c3b30`, before its engine jobs ran.
- **`f992c3b30`:** run 48206426237 is a full run, and every job passed. `landing` (57 tests), `displacement` (140) and `placeholder-footprint` (18) passed in the `firefox` and `webkit` jobs, in the browser and consumer projects.

## Next

- #639 is accepted at `f992c3b30`. The owner merges it.
