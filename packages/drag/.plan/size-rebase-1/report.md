# Size re-base after #620 (`drag:DRD-76`)

**Input:** `drag/size-rebase-1` at `4160b2756`, which carries `drag:DRD-76`, merged with `origin/main` at `ac309bf46` (#620). The merge brought nothing new: the branch already held `ac309bf46`. **Governing records:** `drag:DRD-68` properties 3 and 4, `drag:DRD-76`, CONTRIBUTING §18.

**Outcome.** No row grew, so `drag:DRD-76` property 1 applies. The three ceilings above their readings move down to them, in `packages/drag/bench/size/measure.ts`, and its `budget` docblock states both rules and names `drag:DRD-68` and `drag:DRD-76` (property 5). This unit changes no source, so every reading equals the reading on `main` at `ac309bf46`.

## Each row against `main`

Brotli bytes, from `aube exec just size` in `packages/drag` after the last change ([`checks/size.txt`](checks/size.txt)). _Ceiling on `main`_ is the `budget` at `ac309bf46`.

| Row | Ceiling on `main` | Reading | New ceiling | Move | Landed change |
| --- | --: | --: | --: | --: | --- |
| draggable alone (control) | 2189 | 2189 | 2189 | 0 | — |
| draggable + lift | 4054 | 4054 | 4054 | 0 | — |
| example: resize handle | 3265 | 3265 | 3265 | 0 | — |
| example: drop zone | 4694 | 4694 | 4694 | 0 | — |
| example: canvas group | 3261 | 3261 | 3261 | 0 | — |
| freeDrag | 5115 | 5115 | 5115 | 0 | — |
| freeDrag + bounds + landing | 5583 | 5583 | 5583 | 0 | — |
| sortable + y | 6822 | 6782 | 6782 | −40 | #620 (`drag:DRD-75`) |
| sortable + xy | 6768 | 6727 | 6727 | −41 | #620 (`drag:DRD-75`) |
| complete | 7678 | 7647 | 7647 | −31 | #620 (`drag:DRD-75`) |

The control `draggable alone` equals its figure, 2189, as `drag:DRD-68` property 4 requires. Each move down is the shrink that #620's report recorded for the same three rows, so every drift is attributable to that landed change, and none is a finding (`drag:DRD-76` property 3). No row is over its ceiling.

**With #635.** #635 (`drag:DRD-74`, open) moves the same three ceilings. Whichever of the two merges second merges `main` and re-measures on the merged tree, as `drag:DRD-76` says.

## Verification

- `aube exec just size` exits 0 on the edited tree, every row at its ceiling.
- `just fmt`, `just lint-fix`, `just fmt` and `just lint` on `bench/size/measure.ts`: clean. `just typecheck` in `packages/drag`: clean.
- No test is owed: the unit changes no source and no test.
