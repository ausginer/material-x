# #726's feature proof: a pointer's press ends when the browser starts a drag from the control

The reviewer's feature proof of pull request #726, for #722 r1, against [`repo:RD-166`](../../decisions/RD-166.md) and the [link drag press plan](../../link-drag-press-1/link-drag-press-plan.md). It reads branch `material-x/link-drag-press-1` at **`fd7be3629`**, with the implementer's [report](../../link-drag-press-1/report.md). The implementation is `b83338a13`, and `fd7be3629` adds `RD-166`'s status sentence. The base is #721's head at the plan, `49256110c`, and the plan's commit is `f025872b1`.

**Verdict: not accepted at `fd7be3629`, because `verify` has no run and the merge of #721's new head hasn't landed.** The behaviour meets `RD-166` in the three engines, and each of #722's four witnesses fails its row where #722 says it does.

- **The behaviour meets `RD-166`.** A drag of a link that no listener cancels ends the press, and removes the press's document listeners, in each engine. A cancelled drag keeps the press until the release. The press adds no `dragstart` listener to the document.
- **Blocked: `verify` has no run on #726.** The pull request conflicts with its base, `material-x/spring-list-press-1`, which is at `2b4291cc6` now, so GitHub starts no `pull_request` run. The coordinator says the implementer will merge #721's new head into this branch. That merge, and a `verify` run on it, are still to come, and the Firefox and WebKit verdict waits for that run.
- **`reviewer-1`, tier B, to the architect:** no row covers `RD-166` property 2's touch clause, "A touch still in the ripple's delay presses nothing". The mutation that drops it survives in each engine, and under it such a touch becomes a press that never ends. #722 names four witnesses and none of them is this clause, so the implementer delivered what #722 asks. Whether #722 adds a witness is the architect's call.
- **Size:** I read the report's [readings](../../link-drag-press-1/checks/size.txt) without measuring again. The largest growth is `button/link-icon-button`, +82 B Brotli, under the plan's stop of 100 B.
- **Baselines:** the unit changes nothing that a visual row draws, and records no proposal, so no baselines inspection is owed.

## Scope

- **Read:**
  - the diff from `49256110c` to `fd7be3629`: `press.ts`, the two row files, the supersession paragraphs in `RD-156` and `RD-164`, and `RD-166`'s status sentence;
  - #722 r1 through `node .scripts/finding.ts 722 r1`, `RD-166`, the plan, the report and its `checks/`.
- **Runs, in slot d at `fd7be3629`, after material-x's `just build`, one engine at a time with nothing else running:**
  - **The affected files, unmutated, in Chromium:** `tests/list` (every file but the visual ones), `tests/button/press.browser`, `press.spec.browser`, `press-wave.spec.browser`, `button-disabled-press.browser` and `press.node`, `press-target`, `reduced-motion.browser` and `private-properties`. 22 files gave 1891 passing rows and 11 skips ([`checks/unmutated-chromium.txt`](checks/unmutated-chromium.txt)).
  - **Mutations:** six, applied by [`probes/mutate.py`](probes/mutate.py) and run by [`probes/run.sh`](probes/run.sh) over the two row files, in Chromium, Firefox and WebKit ([`checks/mutations.txt`](checks/mutations.txt)).
  - **A probe of the touch clause:** [`probes/touch-drag.browser.test.ts`](probes/touch-drag.browser.test.ts.txt), copied into `tests/list/` to run and removed afterwards. It ran unmutated and under M5, in Chromium and WebKit ([`checks/touch-drag.txt`](checks/touch-drag.txt)).
- **CI:** no run of `verify` exists for #726's branch. See the blocker above.
- **Not covered:**
  - the merge of #721's new head into this branch, which hasn't landed;
  - Safari outside Playwright, and a real drag by a pen or by touch, as the plan says;
  - a cancel by a listener on the host rather than on the document. That listener also runs after the module's own listener, and the module reads `defaultPrevented` in a later task either way. I didn't run it.

## The required properties

Counts are the rows that fail, in `tests/button/press.browser.test.ts` and `tests/list/list-item-press.browser.test.ts`.

| `RD-166` | Mutation | Chromium | Firefox | WebKit | Rows that fail |
| --- | --- | --- | --- | --- | --- |
| 2, the start of a drag ends the press | M0, the module at `49256110c` | 0 | 0 | 4 | Witness 1's three rows, witness 2 |
| 2, at the start, not the end | M1, the end at `dragend` | 0 | 0 | 4 | Witness 1's three rows, witness 2 |
| 2, a cancelled `dragstart` keeps the press | M2, the end at every `dragstart`, read in the module's own listener | 2 | 2 | 2 | Witness 3's two rows |
| 3, the listener on the target | M3, the listener on the document | 1 | 1 | 1 | Witness 4 |
| 2, the document's listeners removed | M4, the press ends but its document listeners stay | 0 | 0 | 1 | Witness 2 |
| 2, a touch in its delay presses nothing | M5, the touch's delay left running at the drag's start | 0 | 0 | 0 | None (`reviewer-1`) |

- **M0 to M3 are the report's four mutations, and my counts are its counts.** M4 and M5 are mine.
- **M0, M1 and M4 are caught in WebKit only, and #722 says why.** In Chromium and Firefox, `pointercancel` follows an uncancelled `dragstart` and ends the press through its own listener, so the press ends and its listeners go in either case. #722's witnesses 1 and 2 expect to fail only under WebKit.
- **None of the implementer's mutations were left unrepeated.**

## Other checks

- **The listener reads the right pointer.** It notes `pointerId` at the `dragstart` and, in the later task, ends the press only if the same pointer still holds it. Where `pointercancel` has already ended the press, as in Chromium and Firefox, the task finds no pointer and does nothing. A `dragstart` while no pointer holds the press returns at once. A `Space` press keeps its own source, because the end stops only the pointer's.
- **`RD-166`'s status sentence** follows [`documentation.md` §6](../../../.agents/docs/documentation.md#a-decisions-status): _"**Implemented** by #726"_ after the unimplemented sentence, which stays as written.
- **The comment above _"a pointer held off mx-list-button-item"_** now says that a link's drag ends the press, as the plan's work item 3 asks.
- **The unit adds no listener outside its host.** M3 shows that witness 4 would catch one.

## Findings

### `reviewer-1`, tier B: no row covers a touch still in its delay when a drag starts

- **Finding:** `RD-166` property 2 says that, at the start of a drag, "a touch still in the ripple's delay presses nothing". No row reads it, and the mutation that drops it survives in each engine.
- **Current behaviour:** the head behaves as the property says. In my probe, a dispatched touch `pointerdown` on `mx-list-link-item`'s `<a>`, then a dispatched `dragstart` 50 ms later, then 200 ms of faked timers, leave the item with no press, and its `pointercancel` changes nothing. The read is `[null, null]` in Chromium and WebKit. Under M5, where the end calls `releasePointer()` in place of `forget()`, the touch's delay keeps running. The press starts when the delay ends, and nothing ends it, because its document listeners are gone: the read is `[1, 1]` ([`checks/touch-drag.txt`](checks/touch-drag.txt)). M5 passes every row of the two files in each engine ([`checks/mutations.txt`](checks/mutations.txt)).
- **Why it is a problem:** a defect in this clause would leave a touch's press stuck with no end, which is the failure #722 exists to remove, and no row of the repository would catch it. #722's four witnesses don't include the clause, and the plan's work asks only for #722's rows, so this isn't the implementer's omission. Playwright drives no touch drag. The probe shows that dispatched events and faked timers can still reach the clause, as L-6's touch rows reach the delay.
- **Evidence:** [`probes/touch-drag.browser.test.ts`](probes/touch-drag.browser.test.ts.txt), [`checks/touch-drag.txt`](checks/touch-drag.txt), M5 in [`checks/mutations.txt`](checks/mutations.txt).
- **Required property:** for the architect to decide. Either #722 names a witness for the clause, or the record says why it has none.

## Next

The implementer merges #721's new head into this branch, as the coordinator says. A recheck then reads the merge and `verify`'s run on it, and the affected files' results in its `firefox` and `webkit` jobs. `reviewer-1` goes to the architect.
