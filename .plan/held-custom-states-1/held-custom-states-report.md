# Custom states that WebKit collects — report

**The repair of [#627](https://github.com/ausginer/material-x/issues/627) r0** (tier A, small), by the implementer on 2026-12-07, on `material-x/held-custom-states-1` from `origin/main` at `5a751bd06`. The body names no decision, so it is the whole contract.

## The change

- **`@ydinjs/core`'s `ControlledElement` holds its element's `states` set** in a private field, `#states`, for the element's life. It is read once, from the internals that the element attaches. WebKit keeps a set wrapper while something holds it, so every later `internals.states` returns that set. This covers every read through the set, the ripple's `isHostDisabled` and `TextFieldCore`'s `isPopulated` included, and needs no change in material-x.
- **Nothing reads the field.** `@typescript-eslint/no-unused-private-class-members` reports it, and a disable comment gives the reason: the field is held and never read.
- **The size:** core's `element.js` is 289 B Brotli, against 280 B at `5a751bd06` (+9), under its 340 B limit. The bundler keeps the field.

## The row

`packages/material-x/tests/custom-states-collected.browser.test.ts`, the witness that the body requires. Each row keeps only a `WeakRef` to the element's `internals(…).states`. Then, at most 100 times, it allocates 100,000 small objects and yields a task, stopping early when the `WeakRef` is empty. Then it reads:

- `isPopulated` of an `mx-text-field` whose `value` is `'text'`, which must be `true`;
- the `::after` animations in the shadow root of an `mx-button` in a disabled `mx-button-group`, after a pointer press at the centre of its `.host`, which must be none.

## Witness and runs

Read on 2026-12-07 in Playwright's engines. The figures are copied from each run's summary.

| Code | Engine | The row's file | With `button-disabled-press.browser.test.ts` |
| --- | --- | --- | --- |
| `#states` removed, core rebuilt | WebKit | both rows fail: `isPopulated` `false`, and 2 animations | not run |
| As committed | WebKit, three runs | 2 pass | 194 of 194 pass, each run |
| As committed | Chromium | 2 pass | 194 of 194 pass |
| As committed | Firefox | 2 pass | 194 of 194 pass |

- Without the field, the row fails in WebKit on its first run, as the body predicts. Chromium and Firefox keep the set, and the loop ends at its bound.
- _"should start no ripple when pressed"_ is unchanged, and passed in each of the three WebKit runs. Three runs don't show that the intermittent failure has gone; the witness reads the cause.

## Checks run

- `just fmt`, `just lint` and `just typecheck` pass on the changed files in `packages/core` and `packages/material-x`. Core is rebuilt.
- Core's tests, 584 passed. material-x's `just test-behavior` in Chromium, 3,270 passed and 12 skipped.
- WebKit's and Firefox's other rows are CI's.

## Not read

Safari. Elements whose internals don't come from `ControlledElement`: none in material-x reads a custom state through such internals.

## `reviewer-1`: each reading fails without the held set on every run

The repair of `reviewer-1` of #634's [feature proof](../reviews/held-custom-states-1/feature-proof-claude.md), at `ca4ed21b8` merged with `main`.

**Cause.** The rows' loop allocated garbage and yielded until the `WeakRef` to the set was empty, for at most 100 rounds. Allocation drives the engine's young-generation collections, and a set that has survived one of them waits for a full collection, which 100 rounds don't always bring. Then the loop reached its bound, the row read a set that was never collected, and it passed under the mutation.

**The change.**

- **A browser command, `requestGC`** (`packages/material-x/tests/support/memory-commands.node.ts`), calls Playwright's `page.requestGC()`, which asks the engine for a full collection. Playwright only. Safari runs through WebDriver, which can't request one, so the file is skipped there.
- **`collect` requests a full collection a task apart,** until the `WeakRef` to the set is empty or for 3 rounds. A target stays alive until the job that read it ends, hence the task.
- **Each row fails when no collection could take the set.** It makes a `WeakRef` to an object that nothing holds before it creates its element, so the object is at least as old as the set. After the loop, the row requires that object to be gone. A row whose control is still there observed no collection that could take the set, and fails on the control instead of reading a set that was never at stake. The control holds in every engine, so the check is the same in each one.
- There are no repeated runs and no retry (`591-Q1` (c)).

**Runs** ([`witness-m1.sh`](witness-m1.sh), [`checks/witness-webkit.txt`](checks/witness-webkit.txt)), in WebKit. In each run the script runs each row alone, the whole file, and the file beside `button/button-disabled-press.browser.test.ts`.

| Code | Runs | The text-field row (`isPopulated`) | The ripple row (`isHostDisabled`) |
| --- | --: | --- | --- |
| m1: `#states` removed, core rebuilt | 5 | failed 15 of 15: `expected false to be true` | failed 15 of 15: 2 `::after` animations |
| As committed | 3 | passed 9 of 9 | passed 9 of 9 |

- Under m1, each row fails on its reading. Its control was gone each time.
- At the head, in Chromium and in Firefox, the file passes, controls included, in one run each. CI runs Firefox and WebKit on the head.
- `just fmt`, `just lint` and `just typecheck` are clean on the four changed files in `packages/material-x`.
