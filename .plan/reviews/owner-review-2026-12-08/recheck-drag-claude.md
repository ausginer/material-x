# #653, `@ydinjs/drag`: recheck

**Files read at `89e95ecdb`**, the head of `owner-review-2026-12-08` and of #653 when the coordinator's task was sent, from `origin`, in slot d with a detached head. The remediation is `8a6049baf` (rows and one JSDoc paragraph), `33aaa733d` (the implementer's record) and `a320b8b56` (the architect's records). `89e95ecdb` merges `origin/main` at `833250ec8`.

Written by the reviewer (Mx Reviewer D) on 2026-12-09, on the coordinator's task. The [feature proof](feature-proof-drag-claude.md) at `b9e5f62d1` is mine.

**Governing records,** at `89e95ecdb`:

- [`drag:DRD-77`](../../../packages/drag/.plan/decisions/DRD-77.md) with its notes, [`drag:DRD-78`](../../../packages/drag/.plan/decisions/DRD-78.md), [`drag:DRO-22`](../../../packages/drag/.plan/decisions/DRO-22.md), and [`repo:RD-150`](../../decisions/RD-150.md).
- The [contract](../../../packages/drag/.plan/contract.md): the public surface, `DRI-9`, `DRI-10`, `DRI-13`, `DRI-19`, and its change record.
- The implementer's [report](../../owner-review-2026-12-08/owner-review-report.md), §_The drag feature proof's remediation (2026-12-09)_, with its [witness script](../../owner-review-2026-12-08/drag-rows-witnesses.sh) and its readings in Chromium, Firefox and WebKit.
- `documentation.md` §6, _A decision's status_.

**Verdict: the drag part of #653 is accepted at `89e95ecdb`.** `reviewer-1` to `reviewer-6` are resolved. The merge left drag's rows, contract and size consistent, and didn't touch core. One new finding, `reviewer-7` (tier C), is a JSDoc line that the remediation left unwrapped. It changes no behavior, and it doesn't hold the acceptance. With the core recheck's acceptance at `9d742bd6b`, this accepts #653's two parts. It doesn't arm or merge it.

- **`verify` run [48270474141](https://github.com/ausginer/material-x/actions/runs/48270474141) on `89e95ecdb` passed every job** ([CI](checks/drag-recheck-ci.txt)). In its `firefox` and `webkit` jobs, `callbacks` (18), `input` (18), `landing` (57) and `displacement` (140) pass: the 233 rows that pass locally in Chromium. The `static` job's root lint and typecheck pass, and `measurements` passes.
- **No baselines proposal is owed, so this recheck inspects none.** #653 has no `record-baselines` label, and drag has no visual rows.

## Scope

- **Read:** the three remediation commits in full, the six findings, the merge `89e95ecdb` against git's own merge of its parents, and the files it changed in `packages/drag`.
- **Ran,** in slot d at `89e95ecdb` after `nx run-many -t build`:
  - `callbacks`, `input`, `landing` and `displacement` unmutated in Chromium: 233 rows pass ([reading](checks/drag-recheck-chromium.txt));
  - drag's `just typecheck` and `just lint`, which exit 0, and `oxfmt --check packages/drag`, which is clean;
  - drag's `just size` on a clean `src` ([reading](checks/drag-recheck-size.txt));
  - nine mutations on `callbacks` and `input`, and the reversal of #639's source change on `landing` and `displacement`'s #632 rows, each in Chromium, Firefox and WebKit, one engine at a time ([transcript](checks/drag-recheck-mutations.txt), [script](probes/drag-recheck.sh.txt), and the [one mutation](probes/drag-recheck-mutations.diff.txt) added to the implementer's [`drag-mutations.py`](../../owner-review-2026-12-08/drag-mutations.py)).
- **One overlap.** While the Firefox mutation run was in progress, I ran `just size`, which rebuilt drag's output from a mutated `src`. I discarded that reading and measured again on a clean `src` after the runs. The rows import `src` and not the built output, and Firefox's results match the other two engines row for row.
- **Not run again:** the feature proof's mutations that the remediation doesn't touch, which are read from that review's record, and the whole suite, which is CI's.

## The findings

### reviewer-1, tier B: the controller's teardown order and its totality. Resolved

- **Rows.** _"should run controller cleanup last in first out at teardown, once per call, and a late one at once"_ now registers `a`, the adder, `c` and `a`, and expects `a`, `c`, the adder, `b`, `a`. First in first out reads differently. Two rows are new:
  - _"should continue the teardown walk past a throwing disposer, and call each with no receiver"_ registers `a` and then a disposer that throws. It expects the throw reported, `a` run, and the thrower called with no receiver;
  - _"should cancel the landing before it retires the sink at destruction"_ spies on `Lifter.prototype.cancelLanding` and the sink's `retire`, destroys a `sortable` with that sink, and expects `cancelLanding` first.
- **Mutations,** each in the three engines:
  - `walk-teardown-fifo` fails the cleanup row and the landing-first row;
  - `teardown-throw-stops` fails the throwing-disposer row, with `[]` for `['a']`;
  - `cancelLanding-first` fails the landing-first row;
  - `teardown-throw-unreported`, my own: the walk catches the throw and doesn't raise it. It fails the throwing-disposer row, with no fault reported.

### reviewer-2, tier B: no receiver at teardown or at a late `use`. Resolved

- **Rows.** The throwing-disposer row above reads the teardown receiver. _"should call a late controller disposer with no receiver"_ (`DRI-10`) and _"should call a late disposer with no receiver"_ (`DRI-9`) each register a `function` after the release or the destruction, and expect `undefined` as its receiver.
- **Mutations,** each in the three engines:
  - `teardown-receiver` fails the throwing-disposer row: the receiver is the disposer array;
  - `late-use-receiver-controller` fails the late controller disposer row;
  - `late-use-receiver-operation` fails the late operation disposer row: the receiver is the `Session`.

### reviewer-3, tier B: `#endPending`'s binding. Resolved

- **Row.** _"should admit a primary press while a press whose release was missed is pending"_ also expects no fault. Its comment says why.
- **Mutation.** `unbound-endPending` fails it in each engine with the `DragFault` that the feature proof named. Each engine words the `TypeError` its own way: `reading '#motion'`, `can't convert undefined to object`, and `evaluating 'this.#motion'`.

### reviewer-4, tier B, the architect's: the contract's sketch. Resolved

The sketch declares `this: void` on the step and the disposer that `requestStep` and `use` take, on a `Drag` and on the controller. The change record's row of 2026-12-09 says what it declared before, and names `DRD-77` property 1. The sketch now matches `src/kernel/drag.ts`, `gesture.ts` and the declaration rows.

### reviewer-5, tier C: `SortableBehavior`'s class JSDoc. Resolved, with reviewer-7

The phrase about the axis's method passed with the axis is gone. The paragraph now says that each step is the same function on every request, so the kernel coalesces it. That is how `invalidate` and the per-operation function are requested.

### reviewer-6, tier C, the architect's: two status sentences. Resolved

- `DRD-78`: _"**Implemented** by #653."_ follows the unimplemented sentence. The clause saying that property 3 is owed is gone.
- `DRO-22`: _"**Implemented** by #653."_ follows its unimplemented sentence.
- Each earlier sentence stays as written, and the addition follows it, as `documentation.md` §6 asks.

## The merge `89e95ecdb`

- **It is git's own merge, except the size ceilings.** `git merge-tree` of `6a0a37820` and `833250ec8` conflicts only in `bench/size/measure.ts`. Within `packages/drag` and `packages/core`, the committed merge differs from that tree only in the three sortable ceilings it resolves.
- **Core:** the merge changes nothing in `packages/core`, `packages/macros` or the root ESLint configuration. Nothing there differs from `9d742bd6b`, where the core part was accepted, so nothing in core is rechecked.
- **`src/sortable/operation.ts`** is `main`'s, #639's skip of a home landing whose gap's anchor left the list. The branch didn't change that file.
- **The contract:** `DRI-13` carries #639's clause, and the change record has its row of 2026-12-07 below the branch's rows of 2026-12-08 and 2026-12-09. Nothing in the clause names a receiver, and `DRI-13`'s `cancelLanding` at destruction is what `reviewer-1`'s landing-first row shows.
- **The rows:**
  - `landing.browser.test.ts` passes `() => lifter.cancelLanding()` to `use` at each of the branch's sites. `main`'s new #632 rows pass no method detached;
  - `displacement.browser.test.ts` keeps the branch's `unbound-method` suppression on the native `getBoundingClientRect`, with its reason, and takes #639's rewrite of #265's row, now _"should skip a landing with no report when the home gap's neighbor left the container (#632)"_.

  Drag's `just lint` passes, so no detached method is left without its reason.

- **#639's rows on the merged tree.** With `operation.ts` put back to `f6f07551d`, before #639, the seven #632 rows fail in each engine, with `sortable/anchor-outside-container` reported. Unmutated, the 8 rows that `-t '#632'` selects pass in each.

## Size

On a clean `src` at `89e95ecdb`, every reading is at or under its ceiling, and drag's `just size` exits 0. `sortable + y`, `sortable + xy` and `complete` read 6730, 6678 and 7593 B brotli, equal to the merge's ceilings. `main`'s ceilings are 6792, 6741 and 7658. The branch's saving of 62 to 65 B on each stays after the merge. The merge's readings are recorded in the merge commit's ceilings and its message, and not in the report. That is no finding: `verify`'s `measurements` job reads them.

## Findings

### reviewer-7 — tier C: the JSDoc paragraph that the remediation changed has a 124-column line

- **Current behavior.** In `src/sortable/behavior.ts`, line 86 of `SortableBehavior`'s class JSDoc reads _"coalesces a step requested again before it runs. A function it creates to hand elsewhere is created once per instance, or"_, which is 124 columns. The rest of the paragraph and the file wrap at 80, the repository's `printWidth`. `oxfmt` doesn't rewrap comments, so `fmt-check` passes.
- **Why it is a problem.** It is the line `reviewer-5`'s fix rewrote, and it reads unlike its neighbours. `SortableBehavior` isn't exported, so no consumer reads it.
- **Required property.** The paragraph wraps as the file's other comments do.

## Mutations

**Repeated in the three engines** (this recheck, [transcript](checks/drag-recheck-mutations.txt)). Each fails the same rows in Chromium, Firefox and WebKit:

| Mutation | Rows that fail |
| --- | --- |
| unmutated | none: 36 pass in `callbacks` and `input` |
| `walk-teardown-fifo` | the cleanup row, and the landing-first row |
| `teardown-throw-stops` | the throwing-disposer row |
| `teardown-throw-unreported` (mine) | the throwing-disposer row |
| `cancelLanding-first` | the landing-first row |
| `teardown-receiver` | the throwing-disposer row |
| `late-use-receiver-controller` | the late controller disposer row |
| `late-use-receiver-operation` | the late operation disposer row |
| `unbound-endPending` | the pending-press row |
| `operation.ts` at `f6f07551d` | the seven #632 rows in `landing` and `displacement` |

These match the implementer's readings for the seven mutations that both of us ran.

**Read from the feature proof's record:** the mutations that the remediation doesn't touch. These are the release walk's order, receiver and totality, the coalescing, the step order, the receivers of a step, and the `@bind` and wrapper mutations other than `#endPending`'s. The remediation changes no source they mutate, except the comment in `behavior.ts`.

## Next

- `reviewer-7` is the implementer's, and it doesn't hold the acceptance.
- #653's two parts are accepted: core at `9d742bd6b`, and drag at `89e95ecdb`, where `verify` passed. The coordinator arms it, and this recheck doesn't.
