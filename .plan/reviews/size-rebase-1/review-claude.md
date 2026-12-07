# The three sortable ceilings move down to their readings after #620's shrink (#637, `drag:DRD-76`): review

**Files were read at:** `2283b0810`, the head of `drag/size-rebase-1`, detached in slot `e`, clean, after the packages were built. **Diff reviewed:** `ac309bf46..2283b0810`, three commits.

- `drag:DRD-76`, new.
- `drag:DRD-68`'s status paragraph.
- `packages/drag/bench/size/measure.ts`: three `budget` figures and the `budget` docblock.
- The implementer's [report](../../../packages/drag/.plan/size-rebase-1/report.md) and its [readings](../../../packages/drag/.plan/size-rebase-1/checks/size.txt).

**Lens:** the new ceilings against a fresh measurement, the docblock against `DRD-76` property 5, the records' form, and `verify`. Nothing is repaired, and no decision is amended. The evidence is in [`checks/`](checks/).

**Verdict: accepted at `2283b0810`.**

- **Every ceiling and the control equals its reading.** The three moves down are #620's shrink.
- **The docblock states `DRD-76` property 5's rule,** and `DRD-76`'s status names #637.
- **`verify` run 47929184551 passes,** and CI's size report reads the same figures.
- **`reviewer-1`, tier C:** `DRD-68` property 3's text carries no mark of `DRD-76`'s amendment. It doesn't block.

## The readings

`aube exec just size` in `packages/drag` at the head exits 0 ([transcript](checks/size.txt)):

| Row | Ceiling on `main` (`ac309bf46`) | Reading | Ceiling at the head |
| --- | --: | --: | --: |
| draggable alone (control 2189) | 2189 | 2189 | 2189 |
| draggable + lift | 4054 | 4054 | 4054 |
| example: resize handle | 3265 | 3265 | 3265 |
| example: drop zone | 4694 | 4694 | 4694 |
| example: canvas group | 3261 | 3261 | 3261 |
| freeDrag | 5115 | 5115 | 5115 |
| freeDrag + bounds + landing | 5583 | 5583 | 5583 |
| sortable + y | 6822 | 6782 | 6782 |
| sortable + xy | 6768 | 6727 | 6727 |
| complete | 7678 | 7647 | 7647 |

- **My figures equal the implementer's** in Brotli, gzip and module counts, row for row.
- **The moves down are #620's.** The unit changes no source. `main` has moved to `a73c67d11` (#629, records only), and `git diff ac309bf46 a73c67d11 -- packages/drag` is empty, so these readings are `main`'s. The three moves, −40, −41 and −31, are the shrink that `DRD-76`'s question records from #620 for those rows. That makes the drift attributable to a named landed change, as `DRD-76` property 3 asks.
- **No row is over its ceiling,** so `DRD-76` property 1 applies and `DRD-68` property 4 doesn't stop the unit. #635 is still open, so this unit merges first, and #635 re-measures on the merged tree, as `DRD-76` says.
- **The ceiling still catches a growth of one byte.** With _sortable + y_'s ceiling set to 6781, `measure.ts` prints _"VIOLATION: over its 6781 B ceiling by 1 B"_ and exits 1. The file was restored afterwards.
- **Drag's browser tests in Chromium:** 614 of 614 pass.

## The records

- **The `budget` docblock** now says: _"each change the owner approves moves every ceiling, and the control, to its reading (`drag:DRD-68`), and a change that grows no row moves each ceiling above its reading down to it (`drag:DRD-76`). After release, a reading over its ceiling is a decision again."_ That is property 5's rule, and it names both decisions.
- **`DRD-76`'s status** gives the date, the architect, the cause (#620's recheck, whose relative link resolves) and the number's source. It says that it amends `DRD-68` property 3 and nothing else, and ends with _"**Implemented** by #637."_ The earlier sentence, _"Not implemented yet: the pull request that implements it names itself here."_, stays as the status at decision, which is how `repo:RD-125`'s status adds _Implemented_ after _unimplemented_.
- **`DRD-68`'s status** ends with _"**Property 3 is amended on 2026-12-07 by [`DRD-76`](DRD-76.md):** …"_, and the link resolves.

## CI

`verify` run 47929184551 on `2283b0810`, event `pull_request`, concluded **success**, read after it completed ([CI](checks/ci.txt)).

- **Mode and engines.** `scope` chose _"mode: full, because the range changes paths that are neither records nor Markdown"_. Chromium ran 312 files, Firefox 217 with 1 skipped, and WebKit 216 with 2 skipped, all passing.
- **The size report comment** gives each drag row the same Brotli and gzip figures as above, a zero change against `main`, and a limit equal to the reading. Each `drag:DRI-18` row of ceiling and control passed.

## Findings

### `reviewer-1`: `DRD-68` property 3's text carries no mark of `DRD-76`'s amendment (tier C)

- **Finding.** `DRD-76` says that it _"amends `DRD-68` property 3"_, and `DRD-68`'s status says so. Property 3 itself still reads only _"A unit that lands a change the owner approved re-measures every row … and moves each ceiling, and the control, to its reading."_ It has no amendment mark and no pointer to `DRD-76`.
  - Elsewhere, an amended property carries its mark inline, as `repo:RD-125`'s properties do.
  - The sentence that `DRD-76` appends to the status follows _"(§Disposition of the size acceptance cleanup report)"_, which has no full stop.
- **Why it is a problem.** A reader who cites property 3 alone reads a rule that `DRD-76` has since widened. No consumer and no instrument sees a difference.
- **Required property.** A reader of `DRD-68` property 3 learns there that `DRD-76` amends it.
