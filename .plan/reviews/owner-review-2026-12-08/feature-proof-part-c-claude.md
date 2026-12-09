# #653, Part C (`drag.outcome` and the disposer stack): feature proof

**Files read at `90ef06878`**, the implementation of [Part C](../../owner-review-2026-12-08/owner-review-plan.md#part-c-the-outcome-field-and-the-disposer-stack-dro-23-2026-12-09) (items 20 to 23), from `origin/owner-review-2026-12-08`, in slot d with a detached head, after `nx run-many -t build`. The decisions are at `d4748dbcd`. While this review ran, the architect pushed `c602af7e3`, which changes only `owner-review-plan.md` and `DRD-80.md`: it adds plan item 24 and `DRD-80`'s note of 2026-12-09. This review reads that note where a finding meets it, and doesn't review item 24, which has no implementation yet.

Written by the reviewer (Mx Reviewer D) on 2026-12-09, on the coordinator's task.

**Governing records:**

- [`drag:DRO-23`](../../../packages/drag/.plan/decisions/DRO-23.md), [`drag:DRD-79`](../../../packages/drag/.plan/decisions/DRD-79.md), [`drag:DRD-80`](../../../packages/drag/.plan/decisions/DRD-80.md), and the notes of 2026-12-09 on [`DRD-7`](../../../packages/drag/.plan/decisions/DRD-7.md), [`DRD-16`](../../../packages/drag/.plan/decisions/DRD-16.md) and [`DRD-77`](../../../packages/drag/.plan/decisions/DRD-77.md).
- The [contract](../../../packages/drag/.plan/contract.md): the public surface, `DRI-9`, `DRI-10` and the change record's row of 2026-12-09.
- The implementer's [report](../../owner-review-2026-12-08/owner-review-report.md), §_Part C_, with [`part-c-size.txt`](../../owner-review-2026-12-08/checks/part-c-size.txt) and [`part-c-polyfill-probe.txt`](../../owner-review-2026-12-08/checks/part-c-polyfill-probe.txt).
- `documentation.md` §6, _A decision's status_, and `test-architecture.md`, _Engines in development and in review_.

**Verdict: Part C is not accepted at `90ef06878`.** `verify` fails on that head (`reviewer-1`). Apart from that, the code meets items 20 to 23: the field, the stack and its polyfill, the two owners and the size readings hold, and the `DRI-9` and `DRI-10` rows pass unchanged in the three engines. Two rows are missing: `reviewer-2`, the order of `DRD-79` property 2, and `reviewer-3`, the owners over the polyfill, which plan item 24 now asks for. All three findings are the implementer's.

- **`verify` [48281579080](https://github.com/ausginer/material-x/actions/runs/48281579080) on `90ef06878` failed.** Its `static` job fails drag's lint, and the engine jobs were cancelled. [48283051300](https://github.com/ausginer/material-x/actions/runs/48283051300) on `c602af7e3` has the same source tree. Its `static` fails on the same line, and its `chromium`, `firefox` and `webkit` jobs pass. The affected files pass in its `firefox` and `webkit` jobs ([CI](checks/part-c-ci.txt)). That is this review's Firefox and WebKit evidence for the unmutated rows. It isn't a passing `verify`.
- **No baselines proposal is owed, so this review inspects none.** #653 has no `record-baselines` label, and drag has no visual rows.

## Scope

- **Read:** `d4748dbcd`'s records and `90ef06878` in full: the two kernel modules, `drag.ts`, `gesture.ts`, `session.ts`, the README, the fixture, the ten changed test files, `measure.ts`, `size.node.test.ts` and `.scripts/vitest-config.ts`. I also searched `packages/` and `.agents/` for a disposer that still reads an argument. Outside `callbacks.declaration.test.ts`'s two refused rows, none does.
- **Ran,** in slot d:
  - drag's whole suite in Chromium, unmutated: 73 files, 1348 tests, 1 skipped (the factory's polyfill row), and no type errors ([reading](checks/part-c-chromium-size-lint.txt));
  - drag's `just size` on a clean `src`, `just typecheck`, which exits 0, and `just lint`, which fails ([reading](checks/part-c-chromium-size-lint.txt));
  - 18 mutations over the seven disposer files, in Chromium, Firefox and WebKit, one engine at a time ([transcript](checks/part-c-mutations.txt), [script](probes/part-c-mutations.sh.txt), [mutations](probes/part-c-mutations.py.txt)). The survivor ran against the whole suite in Chromium;
  - the declaration row's mutation, `DragDisposer` with an argument again;
  - two probes on the polyfill's path, in the three engines ([reading](checks/part-c-polyfill-substitution.txt)): which stack each engine has, and where a module mock reaches `Gesture` and `Session`.
- **Not run:** the old scripts [`drag-mutations.py`](../../owner-review-2026-12-08/drag-mutations.py) and [`drag-rows-witnesses.sh`](../../owner-review-2026-12-08/drag-rows-witnesses.sh). Their walk, use, receiver and throw mutations target code that Part C replaced, and this review's mutations cover the new code. The rest, the steps, coalescing and `@bind`, mutate code that Part C doesn't change, and are read from the drag [feature proof](feature-proof-drag-claude.md) and [recheck](recheck-drag-claude.md). The whole suite in Firefox and WebKit is CI's.

## What holds

- **Item 20.**
  - `Drag` has `outcome?: Outcome | null` inside its `Readonly<…>`, with the JSDoc that `DRD-79` property 2 asks for. `Outcome`'s parameter defaults to `unknown`.
  - `#release` writes the field right before `#presentation.abort()`, and only once: a second release returns on the aborted signal. `#releasedWith` is gone. `DragDisposer` and `Drag.use` take `(this: void) => void`.
  - The README and `canvas-group` read `drag.outcome`. The sites in six files read it with the same expectations.
  - `callbacks.browser.test.ts`'s `Cleanup` now reads the `drag` that its three `DRI-9` rows assign, and logs only its name when it has none. The rows' expectations are unchanged, and `outcome-none` fails all three in each engine.
  - The new declaration row fails as an unused `@ts-expect-error` when `DragDisposer` takes `(outcome: Outcome | null)` again.
- **Item 21.**
  - The interface has `defer` and `dispose` only. Its JSDoc says the three things that property 1 names.
  - The constructor is chosen once, at the module's evaluation. The polyfill pops last in first out until the array is empty, catches nothing, and carries the `TODO` that names Safari.
  - No published entry exports either module. `size.node.test.ts` lists both modules in `draggable alone`'s graph.
  - The new test file is on the source-only list, because it imports two modules that no entry publishes. The `consumer` project resolves `src` to the published entries, so it couldn't import them.
- **Item 22.**
  - Each `use` wraps its disposer once in a `try`/`catch` that reports through `raise`. It runs the wrapper when its own condition says closed, and defers it otherwise. The session's condition is an aborted presentation. The controller's is destruction applied with the slot cleared.
  - `#teardown` clears the slot before `terminate()` and before `dispose()`, so no `defer` reaches a disposed native stack, which would throw a `ReferenceError`.
  - `raise` ends in `reportError`, which doesn't throw, so the native `dispose()` never builds a `SuppressedError`.
- **Item 23.** `just size` reads every row at its ceiling, and exits 0: `2156` (control `2156`), `4016`, `3224`, `4656`, `3220`, `5080`, `5553`, `6774`, `6718` and `7643`. These match the report's table and `measure.ts`. The sortable rows are under `main`'s `6792`, `6741` and `7658`, and every other row is under `main`'s ceiling too.
- **Status sentences.** `DRD-79`, `DRD-80` and `DRO-23` each end _"**Unimplemented.** **Implemented** by #653."_, and each sentence before it stays as written (`documentation.md` §6). `DRD-80`'s note of 2026-12-09 is a later amendment, and item 24 implements it.
- **`reviewer-7` of the drag recheck is fixed.** `6d737fb4e` rewrapped `SortableBehavior`'s class JSDoc, and the paragraph now wraps at the file's width (`src/sortable/behavior.ts`, lines 83 to 89).

## The engine question: which stack the suite's engines have

The probe logs `'DisposableStack' in globalThis` in each engine of the local suite ([reading](checks/part-c-polyfill-substitution.txt)):

| Engine | `DisposableStack` | `SuppressedError` | Browser |
| --- | --- | --- | --- |
| WebKit | `true` (`function`) | `function` | Playwright 1.65.0's `webkit-2388`, UA _Version/27.2 Safari/605.1.15_ |
| Firefox | `true` (`function`) | `function` | Firefox 159.0 |
| Chromium | `true` | — | the factory's native row runs, and its polyfill row is skipped |

The root `package.json` pins `playwright` at 1.65.0, and a Playwright version pins one WebKit build. `verify` installs that build. CI confirms it: in 48283051300's `webkit` job, `disposable-drag-stack.browser.test.ts` reports _4 tests | 1 skipped_, and the skipped row is the one that runs only without `DisposableStack`. So no engine that `verify` runs constructs the polyfill through the factory. The owner's report that shipping Safari has `DisposableStack` only behind a flag is his. This review didn't run Safari.

## Findings

### reviewer-1, tier C: `verify` fails at `90ef06878` on drag's lint, and the report says that lint is clean

- **Current behavior.** In `tests/release.browser.test.ts`, line 6, `import type { Drag } from '../src/draggable.ts'` comes after the imports of `../src/lift.ts`, `../src/sortable/landing.ts` and `../src/sortable.ts`. drag's `just lint` reports `import-x/order` there and exits 1, locally and in `static`, in both 48281579080 and 48283051300. The report's _Checks_ says _"Lint is clean"_.
- **Why it is a problem.** Nothing is accepted until `verify` passes on its head (`repo:RD-15`). The cancelled engine jobs left `90ef06878` with no run of its own in Firefox and WebKit. No consumer sees the error.
- **Evidence.** [CI](checks/part-c-ci.txt), [local lint](checks/part-c-chromium-size-lint.txt).
- **Required property.** drag's `just lint` exits 0, and `verify` passes on the head that is offered for acceptance. The report's checks state what ran on that head.

### reviewer-2, tier B: no row witnesses that `drag.outcome` is written before `drag.signal` aborts

- **Current behavior.** `DRD-79` property 2: _"The release writes it right before `drag.signal` aborts, so an `abort` listener, every disposer and `end` read it."_ The contract's `DRI-9` step 3 and `Drag.outcome`'s JSDoc say the same. Mutation `outcome-after-abort` swaps the write and `#presentation.abort()`. It survives the seven disposer files in Chromium, Firefox and WebKit, and the whole suite in Chromium, where only the six size rows fail because the bytes moved. Every row reads `drag.outcome` from a disposer or later, so both orders pass.
- **Why it is a problem.** An `abort` listener on `drag.signal` would read `undefined` under the mutation, which is a value a consumer observes. The rows don't hold the order the decision requires.
- **Evidence.** [Mutation transcript](checks/part-c-mutations.txt), the `outcome-after-abort` blocks and the whole-suite block.
- **Required property.** A row reads `drag.outcome` from `drag.signal`'s `abort` listener at release, and fails when the write follows the abort, in the three engines.

### reviewer-3, tier B: no row runs `Gesture` or the session over the polyfill. Plan item 24 now asks for those rows

- **Current behavior.** At `90ef06878`, two rows exercise the polyfill: the unit rows for order and a second `dispose()`. Every engine that the suite runs has a native stack (above), so `Gesture` and `Session` always defer onto a native `DisposableStack`.
  - `polyfill-fifo` and `polyfill-no-empty` fail only the unit rows.
  - `factory-always-native`, which deletes the polyfill branch, survives in the three engines.
  - The implementer's run with the factory forced to the polyfill ([`part-c-polyfill-probe.txt`](../../owner-review-2026-12-08/checks/part-c-polyfill-probe.txt)) was a one-off in Chromium, and was reverted.
- **The governing requirement.** `DRD-80`'s note of 2026-12-09 (`c602af7e3`, after the reviewed head), and plan item 24 ask for _"the owners over the polyfill, with `Stack` replaced by `DisposableStackPolyfill` through a module mock, in every engine"_. The rows are to assert last in first out at teardown and at release, every disposer running when one throws with each throw reported once, and a late `use` running at once. The owner chose that shape, and no CI project or Safari run is needed for it.
- **Why it is a problem.** The polyfill is the path that an engine without `DisposableStack` runs. No standing row runs the owners' wrap, `defer` and `dispose()` through it.
- **The substitution point** ([reading](checks/part-c-polyfill-substitution.txt), [probe](probes/part-c-polyfill-owners-probe.browser.test.ts.txt)):
  - **A mock that the row file registers doesn't reach the owners.** `vi.mock('../src/kernel/disposable-drag-stack.ts', …)` in a row file of the `browser` project fails the file before any row: _"Cannot mock … because the browser kept its original URL. The module was already imported before vi.mock was registered, for example by a setup file"_. The project's setup file, `tests/support/oracles.source.ts` (`DRAG_SOURCE_SETUP_FILES`), imports `Gesture`, which evaluates the stack module first.
  - **A mock registered in that setup file does reach them.** In the probe, the setup file registered a pass-through mock of the module ([diff](probes/part-c-oracles-source-mock.diff.txt)), and the row file replaced the factory's implementation with the polyfill for its own rows only. That ran a session's release and a controller's teardown through `DisposableStackPolyfill` in Chromium, Firefox and WebKit. Every stack that was built was a polyfill. The rows saw last in first out, a nested `use` run at once, each throw reported once, and a late `use` run at once.
  - **Item 24 makes `Stack` a constant.** The module is still evaluated by the setup file before any row file runs. So a per-row choice has to be made inside what the mock exports, or in a project whose setup doesn't import `src/kernel`.
- **Required property.** Plan item 24's rows exist, and in the three engines they fail when the polyfill or an owner's use of it breaks order, totality or the late `use`.

### reviewer-4, tier C, outside Part C: a stale comment on the source-only list

- **Current behavior.** `.scripts/vitest-config.ts`'s `DRAG_SOURCE_ONLY_BROWSER_TESTS` gives `tests/callbacks.browser.test.ts`'s reason as _"`src/kernel/callbacks.ts`, which no entry publishes."_ That module is gone: `f640c43c8` removed it, in #653's earlier parts, under `DRD-77` property 5. Part C added the entry right below it.
- **Why it is a problem.** The list's own comment says each file is there because it reads an internal member. The reason given for this file names a module that no longer exists. Nothing at runtime depends on it.
- **Required property.** The comment names what makes `callbacks.browser.test.ts` source-only, or the file leaves the list if nothing does.

## Mutations

**Repeated in the three engines** (this review, [transcript](checks/part-c-mutations.txt)). Each mutation fails the same rows in Chromium, Firefox and WebKit. The transcript lists at most 25 failing rows per block, so `use-skip-operation` and `release-no-dispose`, which fail more, show 25 in each.

| Mutation | What it removes | Rows that fail |
| --- | --- | --- |
| none | — | none: 84 pass and 1 is skipped in Chromium, and 82 pass and 3 are skipped in Firefox and WebKit |
| `outcome-after-abort` | the order of `DRD-79` property 2 | **none** (`reviewer-2`) |
| `outcome-after-dispose` | the write before the disposers | 12, in five files |
| `outcome-none` | the write | 16, among them `Cleanup`'s three `DRI-9` rows |
| `use-skip-controller` / `use-skip-operation` | `defer` | 7 / 25 or more |
| `unwrapped-controller` / `unwrapped-operation` | the wrapper's report: the raw disposer is deferred | 2 / 2 |
| `receiver-controller` / `receiver-operation` | the call with no receiver | 2 / 2 |
| `late-defers-controller` / `late-defers-operation` | the owner's closed condition | 3 / 7 |
| `teardown-no-dispose` / `release-no-dispose` | `dispose()` in the walk | 7 / 25 or more |
| `polyfill-fifo` | the polyfill's order | the unit row for order only |
| `polyfill-no-empty` | the polyfill's emptying | the unit row for a second `dispose()` only |
| `factory-always-polyfill` | native first | the factory's native row |
| `factory-always-native` | the polyfill branch | **none**: unreachable where the engine has a native stack (`reviewer-3`) |
| `cancelLanding-first` | `cancelLanding`'s place, last registered | the landing-first row |

The declaration mutation runs in no browser: `DragDisposer` taking `(outcome: Outcome | null)` fails the new row as an unused `@ts-expect-error`.

**Read from the implementer's record:** the Chromium run with the factory forced to the polyfill, at 81 tests in six files. It doesn't stand as a row (`reviewer-3`).

**Read from the drag feature proof's and recheck's records:** the step, coalescing and `@bind` mutations, whose code Part C doesn't change.

## Next

- `reviewer-1` to `reviewer-3` are the implementer's. `reviewer-3` is plan item 24, and `reviewer-2` adds one row. `reviewer-4` is the implementer's and doesn't hold acceptance.
- A recheck reads the fix of `reviewer-1`, `reviewer-2` and item 24 at one head where `verify` passes. It doesn't arm or merge the pull request, which is the coordinator's.
