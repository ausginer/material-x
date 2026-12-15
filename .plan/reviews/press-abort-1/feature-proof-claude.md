# PR #757, a press releases its document listeners through an `AbortController`: feature proof

**Files were read at:** `c245198bd`, the head of `material-x/press-abort-1` and of PR #757, in slot e, clean and equal to `origin`. **Change reviewed:** `c245198bd` against the merge base `e1be99747`. Each mutation was reverted after its run.

**Governing records:** #751 r1, with its decisions read at `e1be99747`: `repo:RD-164` property 9, and `repo:RD-156`, `RD-165`, `RD-166` and `RD-168`, which stay as they read. The implementer's [report](../../press-abort-1/press-abort-report.md).

**Lens:** feature proof. Every claim comes from my own reading or from a run I made.

**Verdict: #757 is accepted at `c245198bd`, with no findings.** The four properties of #751 r1 hold. #751 is tier A, so the architect's closure acceptance is still owed.

## The properties

| Property | Established | How |
| --- | --- | --- |
| 1. The listeners are released from the document that they were added to | Yes, in the three engines | The row passes at the head, and fails at `e1be99747` (M0) and under the issue's mutation (M1) in each engine, always as `[1, 0, 0]`. My _move_ probe counts the listeners that run: none is left on the first document after the move, and none on the iframe's after the second press ends |
| 2. An `AbortController` made at the `pointerdown`, and release only by aborting it | Yes | Reading of `press.ts`: one `new AbortController()` in the `pointerdown` listener, its signal in both `addEventListener` calls, one `abort()`, and no `removeEventListener`. Without the signal (M2) or the abort (M3), the same four rows fail in each engine |
| 3. One state, the controller; the `dragstart` check compares it; one reset for every end | Yes | Reading of `press.ts`, below. `RD-166` properties 2 and 3's rows pass in the three engines. My probes cover the two parts that no row reads |
| 4. The three rows read the release through the signal | Yes | Reading of the diff: the rows read `pointerup` and `pointercancel` added with `{ capture: true, signal }`, and the signal aborted at the release, at the disconnection and at the drag's start. The first two also read it not aborted during the press. The three rows that the property says stay unchanged are unchanged |

**Property 3, as read:**

- `pointerPress` is the only state of a pointer's press in progress. The `pointerId` variable of `e1be99747` is gone, and the id is a constant of the press's own `pointerdown`. `touchTimer` is the touch delay's state, not a second copy of this one.
- `resetPointer` is the only place that aborts the controller and clears the state. Its four callers are `onPointerEnd`, for the release and the cancel, the `dragstart` task, `end` and `disconnected`.
- The `dragstart` task ends the press only when `pointerPress === press`. At `e1be99747` it compared pointer ids, so a `dragstart` of one press ended a later press of the same pointer that started before the task ran. My probe reads that at the base, and reads the later press held at the head.

**The decisions that stay.** The order of effects at each end is the one at `e1be99747`: a touch released in its delay starts and ends its press at once, and one cancelled then presses nothing. The suites of every element that `usePress` serves pass.

## Scope

- **Read:** the whole diff; `press.ts` at both commits; its three callers, in `ButtonCore.ts`, `ListInteractiveItemCore.ts` and `switch.ts`, which pass its arguments by position; the report and its witnesses.
- **The owner's edit:** the parameter `boxOwner` is renamed in the signature, the `Spring` call and the JSDoc, with no mention of `element` left for it. `host.ownerDocument` is inlined at its one use, the `pointerdown`. Neither changes behaviour.
- **Ran, in slot e:**
  - the files of `tests/button`, `tests/list`, `tests/switch` and `tests/button-group`, without the visual rows, unmutated in Chromium: 50 files and 2487 rows pass ([output](checks/unmutated-chromium.txt));
  - the mutations below and my probes in Chromium, Firefox and WebKit, one engine at a time ([runner](probes/run.sh.txt), [probes](probes/press-probe.browser.test.ts.txt), [output](checks/mutations.txt));
  - the size rows at the head and with `press.ts` at `e1be99747` ([output](checks/size.txt)).
- **CI:** `verify` run `49321530648` on `c245198bd` passed. Its `firefox` and `webkit` jobs pass the browser files of the same four directories ([extract](checks/ci.txt)).
- **Not covered:**
  - Safari itself. WebKit is Playwright's;
  - whether a real pointer's release can reach the first document while the iframe's press holds that pointer, and the first document's heap, which #751 also leaves unread. The probe shows the listeners gone, not the host collected;
  - the tree merged with `origin/main` at `cbb7c627d`, in a run. It merges without a conflict, and `main` changed nothing in the press, its callers' directories or `packages/core/src` since the merge base.
- **Baselines:** the unit changes nothing that a visual row draws, has no `record-baselines` label and records no proposal. No inspection is owed.

## Mutations

All were repeated in the three engines, so none is read from the implementer's record alone. M0 and M1 are also in that record, with the same Chromium result.

| Mutation of `press.ts` | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| none | 85 pass | 85 pass | 85 pass |
| M0: the file at `e1be99747` | 4 fail | 4 fail | 4 fail |
| M1: no signal, and a removal from `host.ownerDocument` read at the press's end | 4 fail | 4 fail | 4 fail |
| M2: the listeners without the signal | 4 fail | 4 fail | 4 fail |
| M3: the reset without the abort | 4 fail | 4 fail | 4 fail |
| M4: the `dragstart` check without the controller's comparison | survives; my probe fails | survives; my probe fails | survives; my probe fails |
| M5: the `dragstart` without the reset | 1 fails | 1 fails | 2 fail |
| M6: the disconnection without the reset | 2 fail | 2 fail | 2 fail |
| M7: `end` without the reset | survives; 2 probes fail | survives; 2 probes fail | survives; 2 probes fail |

- **The four rows** of M0 to M3 are property 1's and property 4's three.
- **M5 fails one more row in WebKit,** the one that reads the listeners at the drag's start. Chromium and Firefox dispatch a `pointercancel` then, which releases the listeners anyway, and WebKit doesn't, as `RD-166` says.

**M4 and M7 survive the rows, and neither is a finding.** #751 gives property 3 a reading and `RD-166`'s rows as its witness, and asks for no row of either. The gap is older than the unit: at `e1be99747`, with its own rows, the same two mutations also survive in Chromium. What they would break is real, though:

- M4: a stale `dragstart` ends a later press of the same pointer;
- M7: a button disabled during a touch's delay is pressed when the delay ends, and its document listeners stay until the release.

The two probes are in the probes file if the architect wants rows for them.

## Size

My reading equals the report's table in every row: `complete` is 54477 B at the base and 54448 B at the head, −29 B, and the other 11 rows that differ move by −84 to +20 B.

## Findings

None.

## Next

The architect's closure acceptance of #751. A head that merges `main` or changes more than records owes a recheck of what it changes.
