# #803, drag uses the engine's `DisposableStack`: feature proof

**Files read at `e471c0479`**, the head of `drag/native-disposable-stack-1` and of #869, in slot b. Diff reviewed: `5c8e2e5b8...e471c0479`, all of it. Code changes are in `6e99451b3` and `2440722c6`. `f84f88091` and `e471c0479` change only records.

Written by the reviewer on 2026-12-19.

**Governing records:**

- #803, decisions at `17fb4d9a8`. #803 has no `tier:` label, so it isn't a finding and has no revision (`node .scripts/finding.ts 803` says so). Its contract is [`drag:DRD-82`](../../decisions/DRD-82.md) as at `17fb4d9a8`, which supersedes `DRD-80`. At the head, the only change to `DRD-82` is the status sentence, which now names #869.
- The [plan](../../native-disposable-stack-1/native-disposable-stack-plan.md) and its [sources](../../native-disposable-stack-1/sources.md).
- The implementer's [report](../../native-disposable-stack-1/native-disposable-stack-report.md): the row map, the discriminating check and the size readings.

**Verdict: the unit is accepted at `e471c0479` for `DRD-82` properties 1 to 5 and 7. The merge still waits for property 6.** This review has no findings. The plan's verification, run again here, gives the same result as the implementer's record.

- **`verify` run [50500266916](https://github.com/ausginer/material-x/actions/runs/50500266916) passed on the head** ([CI](checks/ci.txt)). It was a full run, without the measurement tag. In the `firefox` and `webkit` jobs, all 65 of drag's file lines pass in `browser`, `consumer` and `shipped`, and the affected files are among them.
- **Property 6 isn't met, and this proof doesn't read it.** No `safari.yml` run has read the change or Safari 27.3 ([Safari](#safari)). Until a run on the head reads Safari 27.3 or later and passes drag's three Safari projects, the pull request isn't armed, unless the owner waives the condition.
- **No baselines proposal is owed, so no inspection is pending.** #869 has no `record-baselines` label, and no pull request has `drag/native-disposable-stack-1` as its base. The unit changes no image and no visual row, and drag has no `.visual.browser` file.

## Scope

- **Read:**
  - `Gesture.use`, `#teardown` and `#disposers` in `src/kernel/gesture.ts`, and the `Drag`'s `use`, `#release` and `#disposers` in `src/kernel/session.ts`.
  - The deleted `src/kernel/disposable-stack-polyfill.ts`, `src/kernel/disposable-drag-stack.ts`, `tests/disposable-drag-stack.browser.test.ts` and `tests/support/stack-substitute.ts` as at `17fb4d9a8`, and the module mock that was removed from `tests/support/oracles.source.ts`.
  - Each witness in the report's row map, in `release.browser.test.ts`, `callbacks.browser.test.ts` and `faults.browser.test.ts` at the head.
  - `tests/size.node.test.ts` and `bench/size/measure.ts`.
  - The record changes to `DRD-77`, `DRD-80`, `DRD-82` and `DRO-23`, only to check that `DRD-82` didn't change after `17fb4d9a8` except for its status sentence.
- **Ran,** in slot b, one engine at a time, with nothing else of this review running:
  - drag's whole suite in Chromium, unmutated: `aube exec just test` runs `browser`, `consumer`, `shipped`, `node` and `declaration`. 74 files and 1367 tests pass, with no type errors ([readings](checks/size-and-chromium.txt)). The affected files are every file that runs `Gesture` or the session, which in practice is all of drag's browser suite, so this review ran all of it.
  - four mutations, each in Chromium, Firefox and WebKit ([transcript](checks/mutations.txt));
  - `aube exec just size` and `aube exec just typecheck` in `packages/drag` ([readings](checks/size-and-chromium.txt));
  - the plan's `git grep`, which finds nothing in `packages/drag/src` or `packages/drag/tests`.
- **Not read:**
  - Safari ([Safari](#safari)).
  - The "before" column of the report's size table. This review didn't measure `17fb4d9a8`. That column equals the ceilings that `2440722c6` replaces, and `DRO-20` puts each ceiling at its reading.
  - Formatting and lint of the changed files. `static` passed in `verify`.

## Properties

### Property 1, no polyfill

`disposable-stack-polyfill.ts` is deleted. `git grep` finds `DisposableStack` in `src` only in the two `new DisposableStack()` lines, and finds no `globalThis.DisposableStack` test or other stack class.

### Property 2, no `DisposableDragStack` and no `Stack`

`disposable-drag-stack.ts` is deleted. `Gesture` (`gesture.ts:107`) and the session (`session.ts:151`) each declare `readonly #disposers = new DisposableStack()`, so the field's type is the engine's. Both files call only `#disposers.defer` (`gesture.ts:275`, `session.ts:210`) and `#disposers.dispose` (`gesture.ts:375`, `session.ts:565`). Neither file reads `disposed` or calls `use`, `adopt` or `move`.

### Property 3, each owner states the two rules

Each `#disposers` has a JSDoc saying that no callback throws, because `use` wraps each disposer to report its throw, and that whether the list is closed is the owner's state, so `use` runs a late disposer at once instead of deferring it. The rule appears once per owner and quotes no record. The comments at the two `dispose()` calls are unchanged.

### Property 4, `DRD-80` properties 4 to 7 hold unchanged

- **Code.** The diff changes only the `#disposers` declarations, their comments and the imports. `use` and both walks are the same as at `17fb4d9a8`, and so are their conditions: the controller runs a disposer at once when `this.#destroyed && !this.#resolveDestroyed`, and the session when `this.#presentation.signal.aborted`. Allocation doesn't change: one stack per owner, from a field initializer, and one wrapper per `use` call.
- **Mutations,** each in the three engines ([transcript](checks/mutations.txt)). Each one fails the same rows in every engine:
  - **M1, the controller always defers.** This is the implementer's discriminating check. Three rows fail. The teardown row fails on the order `['a', 'c', 'adder before', 'a']`. "should call a late controller disposer with no receiver" and `release`'s "should run a late use on a destroyed controller at once" fail on the engine's `ReferenceError` from `defer` after `dispose`.
  - **M2, the session always defers.** Four rows fail. "should run a late disposer at once, inside the walk that adds it" fails on the order. "should call a late disposer with no receiver", "should run a late use at once with the outcome" and "should report a throw from a late use" fail on the `ReferenceError`.
  - **M3, the controller defers the disposer without the wrapper.** Two rows time out: "should continue the teardown walk past a throwing disposer, and call each with no receiver" and "should report disposer throws during destruction once each". The engine's `dispose` rethrows the error after the walk, so `#teardown` exits before `resolveDestroyed()`.
  - **M4, the session defers the disposer without the wrapper.** Two rows fail: "should report two faults in one pass once each, and let the first decide" and "should report disposer throws during destruction once each".
- **Order and totality over the engine's stack** are the engine's own, last in first out, and the rows in the map assert them for each owner. Every row in the map passes, unmutated, in Chromium here and in `verify`'s `firefox` and `webkit` jobs.

### Property 5, the rows

- **The deletions** are complete. The polyfill's unit rows, the rows on `Stack`, the owners' block, `stack-substitute.ts` and the module mock are gone, and the setup file no longer imports `vi`.
- **The row map,** checked row by row against the tests at the head. Each witness exists under the name the report gives, and asserts the property of the deleted row it replaces, for the same owner:
  - the session's order: `release.browser.test.ts:193` and `callbacks.browser.test.ts:252`;
  - the session's throw: `release.browser.test.ts:193`, with a disposer on each side of the throw, the log `['last added', 'first added']` and one fault;
  - the session's late `use`, during the walk and after release: `callbacks.browser.test.ts:303`;
  - the controller's order, and its late `use` during teardown and after it: `callbacks.browser.test.ts:361`. Lines 369 to 373 hold the `use` from a disposer during teardown, and line 380 the `use` after teardown. That covers the open case named in the plan, and M1 shows that the row catches it;
  - the controller's throw: `callbacks.browser.test.ts:384` and `faults.browser.test.ts:77`.
- **The construction count row** has no witness, as plan item 4 says. Its subject, the substitute, no longer exists.
- **No row names an engine.**

### Property 7, size

- `size.node.test.ts`'s list for "draggable alone" no longer includes the two modules. It now has 5 modules, which matches the reading.
- `aube exec just size` at the head reads every composition exactly as the report's "after" column, Brotli and gzip ([readings](checks/size-and-chromium.txt)). Each ceiling in `measure.ts` and the control of "draggable alone" (2092) equal their readings, as `DRO-20` says. Each row shrinks, by 27 B (`sortable + xy`) to 63 B (`complete`).

## Safari

Property 6 makes the merge wait for real Safari. Here is the evidence the unit has, and the evidence it lacks.

**What it has:**

- **Two documentary sources,** read by the architect into [`sources.md`](../../native-disposable-stack-1/sources.md):
  - Apple's Safari 27.3 release notes ("Explicit Resource Management", for macOS and iOS) together with WebKit's Safari Technology Preview 250 notes, which name `DisposableStack`;
  - MDN's browser-compat-data 8.1.14, which gives Safari 27.3 and Safari on iOS 27.3 for the constructor, `defer` and `dispose`.

  This review didn't fetch them again.

- **Playwright's WebKit** in `verify`'s `webkit` job, and in this review's mutation runs, has `DisposableStack` and passes drag's suite. M1 to M4 fail the same rows there as in Chromium and Firefox. That is a WebKit engine build and not Safari. It shows nothing about Safari 27.2 or 27.3, or about iOS.
- **`safari.yml`'s earlier runs,** on the code before this change. Scheduled run 49402212210 on 2026-12-14 passed `shipped/drag/safari`, `browser/drag/safari` and `consumer/drag/safari` with the polyfill, and its Safari version wasn't read. Runs 49605566105 (`main`) and 49820021429 (`repo/safari-triage-1`) read Safari 27.2 on 2026-12-15 and 2026-12-16.

**What it lacks:**

- **No `safari.yml` run has read this change.** As of this review, `gh run list --workflow safari.yml` shows no run on `drag/native-disposable-stack-1` and none after 2026-12-16.
- **No run has read Safari 27.3.** The coordinator reports that GitHub's `macos-26` image still has 27.2. On 27.2, every drag row that builds a controller throws a `ReferenceError`, as `DRD-82` states as a cost.
- **No reading of Safari on iOS** exists, by any instrument. `safari.yml` runs macOS Safari, and `DRD-82`'s claim for iOS rests on the two sources alone.

## Engines

- **Repeated in the three engines** by this review: M1 to M4. Each removes the mechanism of one owner's half of property 4: late-run versus deferral, and the wrapper. `DisposableStack` is a built-in that each engine implements separately, with its own `ReferenceError` and its own rethrow of errors after `dispose`. So all four ran in each engine, and each fails the same rows in each engine.
- **Read from the implementer's Chromium record:** none beyond M1, which this review repeated in all three engines with the same result in Chromium.
- **The unmutated pass in Firefox and WebKit** is from `verify` run 50500266916 on the head.

## Findings

None. This proof found no defect against `DRD-82` properties 1 to 5 and 7, the plan or the report.

## Not findings

- **`release.browser.test.ts:193` doesn't catch M4.** Neither does `callbacks.browser.test.ts`'s "should continue the walk past a throwing disposer". Over the engine's stack, `dispose` keeps walking after a throw, and the single unwrapped throw reaches the gesture's `raise` from outside, so the log and the one fault are unchanged. The deleted row over the polyfill would have failed, because the polyfill stopped at a throw. The session's wrapper is still caught, in each engine, by the two `faults.browser.test.ts` rows named under M4. So property 4's first bullet keeps a row that catches its mechanism for each owner, and the row map is still right that row 193 asserts the property.
- **`DRD-82`'s status sentence** keeps "**Unimplemented:** … implements it." and adds "**Implemented** by #869.", in the same form as `DRD-80`'s sentence. That is the form that `documentation.md` §6 _A decision's status_ prescribes, and it was committed separately after the pull request opened, as the plan says.
