# The sortable list asks each item for its handle (#607, #593 r2): recheck of `reviewer-1` and `reviewer-2`

**Files were read at:** `019433077`, the head of `material-x/sortable-handle-1`, detached in slot `e`, clean. The last commit with source changes is `6018fd423`. **Diff rechecked:** `733b54aa2..019433077`, the [feature proof](feature-proof-claude.md)'s head to this head:

- `7199c795d`, the architect's ruling on `reviewer-1`, in `RD-125`;
- `47d328eaa`, the merge of `origin/main` at `97793cc7f`;
- `019433077`, the implementer's [report](../../sortable-handle-1/sortable-handle-report.md), with [`checks/chromium.txt`](../../sortable-handle-1/checks/chromium.txt) and [`checks/size-rows.tsv`](../../sortable-handle-1/checks/size-rows.tsv).

**Governing records:** #593 r2, read with `.scripts/finding.ts`, with decisions at `7199c795d`, as the coordinator pinned them. It names [`repo:RD-125`](../../decisions/RD-125.md) properties 1, 2 and 6, and `repo:RD-31` property 4's handle.

**Lens:** a recheck under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). The remediation changes records only, but the merge brings `@ydinjs/core`'s focus code (`useRovingTabindex.ts`, `linkable.ts`) under the list. So the feature proof's affected files and its three mutations were run again at the head. Nothing is repaired, and no record but this one is written. The runs are in [`checks/`](checks/), under the `recheck-` prefix.

**Verdict: accepted at `019433077`.**

- **`reviewer-1` is closed by #593 r2.** Property 1 now excepts drag's keeping of focus, and each read that the feature proof found is within that exception. Drag doesn't change.
- **`reviewer-2` is repaired.** The report is on the branch, with the head, `verify`'s state, the rows, the mutations and a size reading that this recheck read again at the head.
- **The merge broke nothing.** It is the clean merge, the list's rows pass in Chromium, and the three mutations fail the same rows in each engine as at `6018fd423`.
- **`verify` run 47827133241 passes on the head**, in full mode ([CI](#ci)).
- **One tier C finding, `recheck-1`, is routed to the architect.** `RD-125` property 2 says that drag's focus keeping _"reads nothing else of those elements"_, and drag also reads the focused element's `isConnected` and `ownerDocument`. #593's body, which governs, covers those reads. It doesn't block the unit.

No baselines proposal exists for the unit, and none is owed: it changes no visual row.

## Scope

**Covered.**

- #593 r2's properties 1 to 3, against `RD-125` at `7199c795d`.
- The ruling's text against drag's code at the head, which is drag's code at `6018fd423`: `git diff 6018fd423 019433077 -- packages/drag/src` is empty.
- The merge: `git merge-tree --write-tree 7199c795d 97793cc7f` gives `260d0fa7b`, the tree of `47d328eaa`. `git diff 97793cc7f 019433077` changes, outside records, only the unit's four files of `src/list` and its test file.
- **Unmutated, in Chromium:** material-x's `tests/list`, `Test Files 9 passed (9)`, `Tests 1002 passed (1002)`.
- **m1 to m3,** in Chromium, Firefox and WebKit, one engine at a time, with the feature proof's [`probes/run.sh`](probes/run.sh) ([transcript](checks/recheck-mutations.txt)).
- **The report's size reading:** `just size-reading` at the head, compared with the report's _after_ column ([reading](checks/recheck-size.txt)).
- `verify` on the head ([CI](#ci)).

**Not covered.**

- Safari. It needs macOS.
- The report's _before_ column of the size reading, and why material-x's `complete` is 79 bytes smaller. The report says that it doesn't know why, and no limit applies (`repo:RD-24`).
- The core changes that the merge brings, beyond the list's rows. They are their own units', reviewed on `main`.

## `reviewer-1`: #593 r2 excepts drag's focus keeping

- **#593 r2 property 1** excepts _"drag's keeping of focus through its operation under `drag:DRD-9`, which reads the focused element inside the item and its ancestors and focuses it again"_. Its witness accepts a read that is one of the two exceptions that `RD-125` property 2 names.
- **`RD-125` property 2 at `7199c795d`** names `drag:DRD-9` (`DRI-12`) as its third exception: drag reads the focused element through the document's and each open shadow root's `activeElement`, walks its ancestors through `parentNode` and `host`, and focuses it again or blurs the element that the promotion focused. `drag:DRD-9`'s file exists at that path.
- **The reads that the feature proof found** ([`checks/reads.txt`](checks/reads.txt)) are that exception, read again at the head:
  - `deepActiveElement` (`shared/focus.ts:2-10`) reads `document.activeElement` and each `shadowRoot.activeElement`;
  - `focusedWithin` (`kernel/session.ts:24-37`) walks `parentNode` and `host` up to the item, called at `:453` and `:563`;
  - `restoreFocus` (`:44-52`) focuses the element, called at `:599` and `:605`;
  - `showKeepingFocus` (`lift.ts:184-198`) reads the deep active element around `showPopover()` and focuses or blurs it.
- **Drag doesn't change,** as the ruling says, and #593 r2 asks for no code change.

So property 1 holds as r2 states it: every read of an assigned item or of its descendants is the item's own `lead` and `trail` read, the `[data-drag-ignore]` test or the focus keeping. `recheck-1` is about `RD-125`'s wording of the exception, not about the code.

Properties 2 and 3 hold as the feature proof found. Neither the merge nor the records change their code, and the rows and mutations below repeat its results.

## `reviewer-2`: the unit's report

[`sortable-handle-report.md`](../../sortable-handle-1/sortable-handle-report.md) is on the branch, and carries what the feature proof asked for:

- **Heads:** the repair's `6018fd423`, the records-only `733b54aa2` and `7199c795d`, and the merge `47d328eaa`, which names `97793cc7f`.
- **`verify`:** run 47810018747 on `6018fd423`, and pending on its own commit. It has passed since ([CI](#ci)).
- **Rows:** the two new rows, named, and that no row pins the in-place toggle.
- **Mutations:** the implementer's m1 at `47d328eaa` in Chromium ([`chromium.txt`](../../sortable-handle-1/checks/chromium.txt)): the two new rows fail and 228 pass. That matches this recheck's m1 in Chromium.
- **Size:** Brotli rows before and after, with the full table. This recheck read `just size-reading` at `019433077`: all 54 rows equal the report's _after_ column, `list/list-item` 2886, `list/list-button-item` 5404, `list/list-link-item` 5655, `list/sortable-list` 10425 and `complete` 44413 ([reading](checks/recheck-size.txt)).
- **#593 r2's exceptions,** with the commits of both rulings.

## Mutations

**Repeated in the three engines, at `019433077`.** Focus, pointer and keyboard admission differ between engines, and the merge changed core's focus code, so all three were run again in each engine.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| m1: the receiver gives drag the handle that the item had when it joined | 2 rows fail | 2 rows fail | 2 rows fail |
| m2: the receiver gives no handle, so drag gets the item | 3 rows fail | 3 rows fail | 3 rows fail |
| m3: drag gets a disabled item's handle | 10 rows fail | 10 rows fail | 10 rows fail |

In each engine, each mutation fails the same rows as at `6018fd423` ([feature proof](checks/mutations.txt), [recheck](checks/recheck-mutations.txt)). **From the implementer's record:** m1 in Chromium at `47d328eaa`, which matches. No mutation survived, and none was caught in one engine and missed in another. The sources were restored after each run, and `git status` was clean afterwards.

## CI

`verify` run 47827133241 on `019433077`, event `pull_request`, concluded **success**, with `scope`'s _"mode: full"_. [Transcript](checks/recheck-ci.txt).

- **`chromium`** (job 146656611718): `Test Files 310 passed (310)`. `tests/list/sortable-list.browser.test.ts` passes, 230 tests.
- **`firefox`** (job 146656611487): `Test Files 215 passed | 1 skipped (216)`. The same file passes, 230 tests and 14 skipped.
- **`webkit`** (job 146656611417): `Test Files 214 passed | 2 skipped (216)`. The same file passes, 230 tests and 14 skipped.

The other files of `tests/list`, the spec files included, pass in each engine.

## Findings

### `recheck-1`: `RD-125` property 2 says that drag's focus keeping reads nothing else of the focused element, and drag reads its `isConnected` and `ownerDocument` (tier C, routed to the architect)

- **Finding.** `RD-125` property 2's third exception, at `7199c795d`, ends _"It reads nothing else of those elements"_. Drag's `restoreFocus` (`packages/drag/src/kernel/session.ts:44-52`) also reads `focused.isConnected` and `focused.ownerDocument`, where `focused` is the element that `focusedWithin` found inside the item.
- **Current behavior.** The ruling's own bullet bounds the exception by _"the focused element's identity, its ancestors' identities up to the item, its `isConnected`, and `focus()` or `blur()` on it"_. That bullet names `isConnected` and not `ownerDocument`, and the property names neither.
- **Why it is a problem.** A review that reads the property alone, as #593's witness asks, finds two reads that it says drag doesn't make. #593 r2's body, which governs, words the exception more broadly, so property 1 holds and nothing is owed of this branch. No consumer observes it.
- **Evidence.** `RD-125.md` property 2 and the ruling of 2026-12-07 at `7199c795d`. `session.ts:45-49` at `019433077`.
- **Required property.** `RD-125` property 2 names each read that drag's focus keeping makes of the focused element. Whether to amend the property's text is the architect's call. It doesn't block #607.
