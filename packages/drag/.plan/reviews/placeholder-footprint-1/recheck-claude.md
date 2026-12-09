# #635, the placeholder takes the lifted visual's margins with its size: recheck of reviewer-1

**Files read at `9ea4a8b14`**, the head of `drag/placeholder-footprint-1` and of #635, from `origin`, in slot d. Diff read: `18fb76568..9ea4a8b14`, the architect's commit only. The [feature proof](feature-proof-claude.md) read `d0734da8d`, and `18fb76568` added only its records.

Written by the reviewer on 2026-12-09.

**Governing records:** #289 r1, with decisions at `9ea4a8b14` on the branch: [`drag:DRD-74`](../../decisions/DRD-74.md), whose property 4 the architect amended in place with a dated note.

**Verdict: accepted at `9ea4a8b14`.** `reviewer-1` is resolved, the recheck finds nothing new, and `verify` run [48191492300](https://github.com/ausginer/material-x/actions/runs/48191492300) passed on the head. With the feature proof, the unit meets #289 r1.

## What changed

`9ea4a8b14` changes three files:

- **`DRD-74`.** Property 4 now holds _"when every item has the lifted visual's vertical margins"_, and says that a column whose items' margins differ from the visual's stays outside the term. A dated note says what property 4 said before, why the condition is needed, and which rows agree. Property 4 and the note say that the code doesn't change. Under `documentation.md` §6 _A decision is atomic_, an amendment that doesn't change what the decision requires of the code is made in place, so the decision keeps its number.
- **`contract.md`.** `DRI-14`'s **Geometry** sentence and the #289 change-record row now have the same condition.
- **`src/sortable/y.ts`.** The module comment has the condition. Only comment lines change in `packages/drag/src`. No line outside a comment is added or removed.

## reviewer-1, resolved

- **The required property holds.** `DRI-14`, the change-record row, `y.ts`'s module comment and `DRD-74` property 4 now state the same condition: every item has the lifted visual's vertical margins. `y()`'s JSDoc already stated it, as _"a column whose rows have the visual's margins"_. The five texts agree.
- **The rows agree with the texts.** The two negative rows, in `y-geometry.browser.test.ts` and `equivalence-check.browser.test.ts`, drag a row with no margins among rows with `6px` and `10px`. That column doesn't meet the condition, and the rows assert that it is outside the term. Witness 4's column, `margin: 8px 0` on every row, meets the condition, and the term holds there.
- **#289 r1 stays true.** The body names `DRD-74` properties 1 to 5, and witness 4 uses a column with the same margins on every row. So the amendment makes no sentence of the body false, and #289 needs no new revision. The coordinator relays the same reading from the architect.
- **Nothing is owed by the implementer.** No code and no row changes.

## Checks

- **Formatting.** `oxfmt --check` passes on the three changed files.
- **Size.** `aube exec just size` in `packages/drag` at `9ea4a8b14`: `sortable + y` 6785, `sortable + xy` 6736, `complete` 7653, and the control 2189 ([reading](checks/size-recheck.txt)). These are the readings at `d0734da8d` and the ceilings. The build drops comments, so the change has no size effect.
- **No local test run.** No code and no row changes, so the feature proof's runs and mutations still apply to the head.
- **CI.** `verify` run [48191492300](https://github.com/ausginer/material-x/actions/runs/48191492300) on `9ea4a8b14` passed ([jobs](checks/ci-recheck.txt)). Its `static`, `measurements`, `chromium`, `firefox` and `webkit` jobs passed.
- **Baselines.** No proposal is owed, as the feature proof says. The amendment changes no visual row.

## Findings

None. `reviewer-1` is resolved at `9ea4a8b14`, and the recheck found nothing new.
