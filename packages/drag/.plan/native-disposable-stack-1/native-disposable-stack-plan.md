# Plan: drag uses the engine's `DisposableStack`

**Decision:** `drag:DRD-82`, which supersedes `drag:DRD-80`. **Issue:** #803. **Branch:** `drag/native-disposable-stack-1`, from `origin/main` `5c8e2e5b8`. The decision and this plan are on the branch, and the implementation goes on the same branch and pull request. **Size:** small. **Evidence for Safari:** [`sources.md`](sources.md).

## The change

Each item names the property of `DRD-82` that it meets.

1. **Delete the polyfill and the interface** (properties 1 and 2). Delete `src/kernel/disposable-stack-polyfill.ts` and `src/kernel/disposable-drag-stack.ts`. In `src/kernel/gesture.ts` and `src/kernel/session.ts`, construct `#disposers` with `new DisposableStack()`, and remove the import. No other source imports either module.
2. **Keep the two rules at the owners** (property 3). At each `#disposers` or `use`, the comment says that no callback throws, because `use` wraps each disposer, and that the owner decides whether the list is closed, so `use` runs a late disposer at once. Keep the existing comments at the two `dispose()` calls. Don't copy record text.
3. **Change nothing else in `use` or the walks** (property 4). The conditions that decide between running and deferring stay as they are.
4. **Remove the rows of the polyfill** (property 5). Delete `tests/disposable-drag-stack.browser.test.ts`, `tests/support/stack-substitute.ts`, and the `vi.mock` of `disposable-drag-stack.ts` in `tests/support/oracles.source.ts`, with its comment. Before deleting the file, map each row of `drag:DRD-80 the owners over DisposableStackPolyfill` to the row that asserts the same property over the engine's stack. Candidates are in `release.browser.test.ts`, `callbacks.browser.test.ts`, `destruction.browser.test.ts` and `faults.browser.test.ts`. The construction-count row exists only for the substitute and needs no witness. Keep a row that has no witness, without the substitute, in the file that tests that owner. The architect found no witness for a controller `use` made by a disposer during teardown, which runs at once. Check it first. Put the map in the report.
5. **Size** (property 7). Remove the two modules from the list in "should bring no lift, box-quad, sortable, cache or landing code with draggable alone" in `tests/size.node.test.ts`. Run `aube exec just size` in `packages/drag`, move each ceiling and the control to its reading under `DRO-20`, and give each row's change, before and after, in the report.

## Verification

- `handoff.md`'s order on every changed `.ts` file: `fmt`, `lint-fix`, `fmt`, `lint`, then `aube exec just typecheck` in `packages/drag`.
- `git grep -n 'DisposableStackPolyfill\|DisposableDragStack\|disposable-drag-stack\|disposable-stack-polyfill\|stackSubstitute' packages/drag/src packages/drag/tests` finds nothing.
- drag's browser, consumer and shipped projects in Chromium, and its node projects, the size rows included. CI's `verify` reads Firefox and WebKit.
- **One discriminating check** for the row that item 4 keeps or names for the controller: make the controller's `use` defer during teardown instead of running the disposer, and see that row fail on the engine's `ReferenceError` or on the order. Then revert the change.

## Merge condition

`DRD-82` property 6: a `safari.yml` run on the pull request's head reads Safari 27.3 or later in "macOS and Safari versions", and `shipped/drag/safari`, `browser/drag/safari` and `consumer/drag/safari` each pass. The runner had Safari 27.2 on 2026-12-16, and on 27.2 these projects fail. A run that reads 27.2 is a reading of the runner and not of the change, so the pull request waits and the run is repeated later. Only the owner can waive the condition.

## Report and status

- The report is `native-disposable-stack-report.md` in this directory: the commits, the row map of item 4, the discriminating check, the size readings, the checks run and their limits, and the `safari.yml` run with its Safari version.
- After the pull request opens, add **Implemented** by #N to `DRD-82`'s status sentence in a commit of its own.
- The pull request says `Closes #803`.

## Out of scope

`contract.md` doesn't change: no behavior or public surface changes. The README states no browser support. drag's `browserslist` is owed by its first release and isn't part of this unit.
