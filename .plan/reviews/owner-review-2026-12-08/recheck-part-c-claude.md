# #653, Part C (`drag.outcome` and the disposer stack): recheck

**Files read at `0c334019c`**, the head of `owner-review-2026-12-08` and of #653 when the coordinator's task was sent, from `origin`, in slot d with a detached head, after `nx run-many -t build`. The remediation is `0926d4558` (code, rows, records' status sentences, size ceilings) and `0c334019c` (the implementer's record). The decisions are at `c602af7e3`, which `0c334019c` contains unchanged except for the three status sentences.

Written by the reviewer (Mx Reviewer D) on 2026-12-09, on the coordinator's task. The [feature proof](feature-proof-part-c-claude.md) at `90ef06878` is mine.

**Governing records,** at `0c334019c`:

- [`drag:DRD-79`](../../../packages/drag/.plan/decisions/DRD-79.md), [`drag:DRD-80`](../../../packages/drag/.plan/decisions/DRD-80.md) with its note of 2026-12-09, and [`drag:DRO-23`](../../../packages/drag/.plan/decisions/DRO-23.md). [`drag:DRO-20`](../../../packages/drag/.plan/decisions/DRO-20.md) for the ceilings.
- The [plan](../../owner-review-2026-12-08/owner-review-plan.md#part-c-the-outcome-field-and-the-disposer-stack-dro-23-2026-12-09), items 20 to 24.
- The implementer's [report](../../owner-review-2026-12-08/owner-review-report.md#part-cs-remediation-and-plan-item-24-2026-12-09), §_Part C's remediation and plan item 24_, with its [script](../../owner-review-2026-12-08/part-c-mutations.sh), [mutations](../../owner-review-2026-12-08/part-c-mutations.py), [transcript](../../owner-review-2026-12-08/checks/part-c-mutations.txt) and [size and lint reading](../../owner-review-2026-12-08/checks/part-c-remediation-size-lint.txt).
- `documentation.md` §6, _A decision's status_, and `test-architecture.md`, _Engines in development and in review_.

**Verdict: Part C of #653 is accepted at `0c334019c`.** `reviewer-1` to `reviewer-4` are resolved, and plan item 24 is implemented as `DRD-80`'s note of 2026-12-09 says. One new finding, `reviewer-5` (tier C), is a status sentence that the remediation shortened against `documentation.md` §6. It changes no behavior and doesn't hold the acceptance. With the core recheck's acceptance at `9d742bd6b` and the drag recheck's at `89e95ecdb`, every part of #653 is now accepted. Since `9d742bd6b`, `packages/core` and `packages/macros` are unchanged. Since `89e95ecdb`, only `packages/drag`, `.plan` and `.scripts/vitest-config.ts` changed, and all of it is Part C. This recheck doesn't arm or merge the pull request.

- **`verify` run [48290607651](https://github.com/ausginer/material-x/actions/runs/48290607651) on `0c334019c` passed every job** ([CI](checks/part-c-recheck-ci.txt)). `records` and `deploy` were skipped. In its `firefox` and `webkit` jobs, `disposable-drag-stack` (11 rows, 1 skipped), `release` (16) and `callbacks` (18) pass in the source project. `release` and `callbacks` also pass in the `consumer` project. Every drag file in those jobs passes, and so does `static`.
- **No baselines proposal is owed, so this recheck inspects none.** #653 has no `record-baselines` label, and drag has no visual rows.

## Scope

- **Read:** `0926d4558` and `0c334019c` in full: the two kernel modules, `gesture.ts`, `session.ts`, the setup file `tests/support/oracles.source.ts`, `tests/support/stack-substitute.ts`, `disposable-drag-stack.browser.test.ts`, `release.browser.test.ts`, `.scripts/vitest-config.ts`'s source-only list and project wiring, `measure.ts`, the three status sentences and the report's section.
- **Ran,** in slot d at `0c334019c` after `nx run-many -t build` ([reading](checks/part-c-recheck-local.txt)):
  - drag's whole suite in Chromium, unmutated: 74 files, 1375 tests, 1 skipped, and no type errors;
  - drag's `just lint`, `just typecheck` and `just size`, and the root `just lint` and `just fmt-check`. Each exits 0;
  - 16 mutations against the stack file and the release file, in Chromium, Firefox and WebKit, one engine at a time ([transcript](checks/part-c-recheck-mutations.txt), [script](probes/part-c-recheck-mutations.sh.txt), [mutations](probes/part-c-recheck-mutations.py.txt)). They are the implementer's twelve, from `part-c-mutations.py`, and four of my own.
- **Not run again:** the feature proof's mutations of code that the remediation doesn't change (`outcome-none`, `outcome-after-dispose`, the receiver mutations, `cancelLanding-first`), which are read from that review's [transcript](checks/part-c-mutations.txt). The whole suite in Firefox and WebKit is CI's.

## The findings

### reviewer-1, tier C: drag's lint. Resolved

`release.browser.test.ts` imports `Drag` from `../src/draggable.ts` before the other `src` imports. drag's `just lint`, the root `just lint` and the root `just fmt-check` exit 0 locally. `static` passes in 48290607651. The report's _Checks_ now say which lint ran on the committed tree.

### reviewer-2, tier B: `drag.outcome` before `drag.signal` aborts. Resolved

- **Row.** _"should write drag.outcome before drag.signal's abort listeners run"_ (`release.browser.test.ts`, line 217) adds an `abort` listener on `drag.signal` in `activate`. It reads `drag.outcome` there, and expects `[{ type: 'skipped' }]`.
- **Mutation.** `outcome-after-abort` swaps the write and `#presentation.abort()`. It fails that row and no other in Chromium, Firefox and WebKit. In the feature proof, it survived.

### reviewer-3, tier B, and plan item 24: the owners over the polyfill. Resolved

- **`Stack`.** `disposable-drag-stack.ts` exports `Stack: new () => DisposableDragStack`. It is `DisposableStack` when `'DisposableStack' in globalThis`, and `DisposableStackPolyfill` otherwise, chosen at the module's evaluation. `createDisposableDragStack` is gone, and `Gesture` and `Session` build their stacks with `new Stack()`. The polyfill's `TODO` names _"the test for `DisposableStack` in `Stack`'s definition"_. This is the note's property 2.
- **The substitution.** The setup file of the source projects registers a mock of `disposable-drag-stack.ts` before it imports `Gesture`. The mock's `Stack` is a `Proxy` over the module's own `Stack`. Its `construct` trap builds `stackSubstitute.Stack` when a row sets it, and the module's own `Stack` otherwise. The `shipped` project has no setup file, and the `consumer` project's setup is `tests/support/oracles.build.ts`, so neither sees the mock. Every row that sets no substitute builds the engine's stack, as before.
- **The rows** in `disposable-drag-stack.browser.test.ts` set a subclass of `DisposableStackPolyfill` that counts its constructions, and reset it after each row:
  - the controller and the session build their stacks from it, 2 in all;
  - for the session's release and the controller's teardown, one row each for: last in first out; every disposer runs when one throws, and the throw is reported once; a disposer used in the walk, and one used after release or teardown, runs at once.

  These are the note's three assertions, for each owner.

- **The `Stack` row** reads the module's own `Stack` through `vi.importActual`, because the mock replaces the import. Its native case runs in the three engines, and its polyfill case is skipped in each, as in the feature proof's engine table.
- **Mutations,** each in the three engines (_Mutations_ below):
  - `polyfill-fifo` now fails the six owner rows besides the unit row for order. In the feature proof it failed only the unit row. `polyfill-dispose-nothing`, the implementer's, fails the two unit rows and the six owner rows;
  - removing an owner's defer, wrap, `dispose()` or closed condition fails one or more of that owner's rows over the polyfill;
  - `substitute-ignored`, mine, makes the mock build the module's own `Stack` whatever the row sets. It fails the row that counts constructions, and only that row: the other six owner rows pass over the native stack too. So that row is the one witness that the six reach the polyfill, and it holds;
  - `stack-always-native`, mine, deletes the polyfill branch from `Stack`'s definition. It survives in the three engines, as `factory-always-native` did. The note says that the `Stack` row _"isn't the polyfill's witness"_, and no engine that the suite runs lacks `DisposableStack`. The owner rows are the polyfill's witness, through the mock. So this survivor is the one that the note expects, and isn't a finding.

### reviewer-4, tier C: the stale comment on the source-only list. Resolved

`tests/callbacks.browser.test.ts` and its comment are off `DRAG_SOURCE_ONLY_BROWSER_TESTS`. The file now runs in the `consumer` project too. It passes there in 48290607651, with 18 rows in each engine.

### What else holds

- **Size.** `just size` reads every row at its ceiling, and exits 0: `2142` (control `2142`), `3997`, `3213`, `4636`, `3211`, `5068`, `5543`, `6758`, `6707` and `7644`. These match the report's table and `measure.ts`. `complete` is 1 B over its ceiling at `6781d1412`, and the others are under theirs. `DRO-20` moves ceilings to the readings after a change that the owner approves, with no further approval, and Part C is the owner's direction `DRO-23`.
- **The rows of `DRI-9` and `DRI-10`** pass unchanged in Chromium locally, and in Firefox and WebKit in CI.

### reviewer-5, tier C: three status sentences lost the sentence that _"Implemented"_ follows

- **Current behavior.** At `90ef06878`, `DRD-79`, `DRD-80` and `DRO-23` each read _"… at `6d737fb4e`. **Unimplemented.** **Implemented** by #653."_. `0926d4558` deletes _"**Unimplemented.**"_ from each, and the report calls it stale.
- **The governing requirement.** `documentation.md` §6: _"The implementer adds "**Implemented** by #N" after the sentence … The sentence that it follows stays as written."_. The feature proof read the earlier form as meeting §6. `RD-26`, `RD-70`, `RD-89` and `RD-112` keep both sentences. No record at `0c334019c` directs the deletion.
- **Why it is a problem.** The record no longer shows that the decision was unimplemented when it was recorded, which §6 keeps. Nothing at runtime depends on it.
- **Required property.** Each of the three status paragraphs keeps the sentence that _"**Implemented** by #653"_ follows, as written, or §6's own text says that the earlier sentence is deleted when the decision is implemented. Choosing between those two is the architect's.

## Mutations

**Repeated in the three engines** (this recheck, [transcript](checks/part-c-recheck-mutations.txt)), against `disposable-drag-stack.browser.test.ts` and `release.browser.test.ts`. Each mutation fails the same rows in Chromium, Firefox and WebKit.

| Mutation | What it removes | Rows that fail |
| --- | --- | --- |
| none | — | none: 26 pass and 1 is skipped in each engine |
| `outcome-after-abort` | the order of `DRD-79` property 2 | the new `DRI-9` row |
| `polyfill-fifo` | the polyfill's order | the unit row for order, and the six owner rows |
| `polyfill-dispose-nothing` | the polyfill's run | the two unit rows, and the six owner rows |
| `polyfill-no-empty` (mine) | the polyfill's emptying: it runs its callbacks and keeps them | the unit row for a second `dispose()` |
| `session-defer-runs-now` / `gesture-defer-runs-now` | the owner's defer | the session's three owner rows and six `DRI-9` rows / the controller's three owner rows |
| `session-unwrapped` / `gesture-unwrapped` | the owner's wrap | that owner's throw row |
| `release-no-dispose` / `teardown-no-dispose` | the owner's `dispose()` | as the defer mutation |
| `session-late-defers` | the session's closed condition | the session's late row, and the two `DRI-9` late-use rows |
| `gesture-late-defers` | the controller's closed condition | the controller's late row, and the `DRI-9` row for a late use on a destroyed controller |
| `stack-always-polyfill` (mine) | native first | the `Stack` row's native case |
| `stack-always-native` (mine) | the polyfill branch | **none**: unreachable where the engine has a native stack, and the note says the `Stack` row isn't the polyfill's witness |
| `substitute-ignored` (mine) | the mock's substitution | the row that counts the polyfill's constructions |

The implementer's [transcript](../../owner-review-2026-12-08/checks/part-c-mutations.txt) of the same twelve, in the same engines, agrees with mine row for row.

**Read from the feature proof's record:** `outcome-after-dispose`, `outcome-none`, the receiver mutations and `cancelLanding-first`, whose code and rows the remediation doesn't change. The declaration mutation, `DragDisposer` with an argument again, is read from there too.

## Next

- **#653 is accepted in every part:** core at `9d742bd6b`, drag at `89e95ecdb`, and Part C at `0c334019c`. Arming it is the coordinator's.
- `reviewer-5` goes to the architect, to say which of its two readings of §6 holds. It doesn't hold the acceptance. If the sentences are restored, that commit changes only records.
