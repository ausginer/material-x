# #591, the menu's divider row in WebKit (#585 r1): feature proof

**Files read at `93bf92b14`**, the head of `material-x/menu-divider-flake-1` and of #591, detached in slot e. **Diff reviewed:** `d7c9010ae..93bf92b14`, three commits. `874422fde` changes `finishEntry` in `tests/menu/menu.browser.test.ts` and adds the report, the witnesses and the probe. `20b62d418` and `93bf92b14` change only the record. Written by the reviewer on 2026-12-07.

**Governing record:** [#585](https://github.com/ausginer/material-x/issues/585) r1, tier B, read with `.scripts/finding.ts`, with its Amendment 1. Its body names no decision. The coordinator pins decisions at `93bf92b14`, and none governs this unit. The implementer's record: [`menu-divider-flake-report.md`](../../menu-divider-flake-1/menu-divider-flake-report.md), [`checks/witnesses.txt`](../../menu-divider-flake-1/checks/witnesses.txt) and the [probe](../../menu-divider-flake-1/probes/finish-entry-timing.browser.test.ts.txt).

**Verdict: property 1 holds, with each of its witnesses repeated locally. One Tier C finding in the report ([`reviewer-1`](#reviewer-1)). I accept the unit at `93bf92b14`.** The head and `20b62d418` change only records, so their tree under `packages/` is `874422fde`'s:

- `verify` run [47787705357](https://github.com/ausginer/material-x/actions/runs/47787705357) on `93bf92b14` passed, with its engine jobs skipped.
- `verify` run [47711156742](https://github.com/ausginer/material-x/actions/runs/47711156742) on `20b62d418` passed. Its `chromium`, `firefox` and `webkit` jobs each passed `tests/menu/menu.browser.test.ts`, 44 tests.

## Readings

1. **The fix.** `finishEntry` finishes the menu's animations until `menu.getAnimations()` lists none, where it finished one list. `open` and `showMenu`, the file's helpers that open a menu, call it. The one row that calls `showPopover()` itself cancels the opening and measures nothing. The menu's source doesn't change.
2. **Property 1, full scale, by the probe** ([transcript](checks/proof.txt)).
   - **In WebKit, with `d7c9010ae`'s `finishEntry`:** the three forced orders fail (`frameBeforeToggle`, `busyBeforeToggle` and `timeoutBeforeFinish`). Two of them read the divider at 0.7999954, the value that run 47703990429 read first. The third reads 0.973, part of the way through the transition. The other two orders pass.
   - **In WebKit, with the head's `finishEntry`:** all five orders pass.
   - So the probe tells the repaired head from the unrepaired one, as Amendment 1 requires.
3. **Property 1, every run.** 20 consecutive local whole-file runs in WebKit on the head pass, 44 tests each. The record's own 20 runs agree.
4. **The other engines.**
   - With `d7c9010ae`'s `finishEntry`, the probe passes in Chromium and in Firefox: finishing the entry starts no transition in either.
   - So reverting the fix is caught in WebKit alone. The issue asks the property of the `webkit` job alone, and the report gives the cause, so the difference isn't a finding.
   - The report names Chromium as starting no transition. The proof adds Firefox.
5. **#429's witness.** With `::slotted(*) { flex-shrink: 0 }` changed to `1`, the divider row fails in Chromium, Firefox and WebKit, with the divider at 0, and no other row fails.
6. **Unmutated, in Chromium:** the menu file passes, 44 tests.
7. **The record.** Amendment 1 asks the record to name how the runs were made. `witnesses.txt` names the container, the engine, the file and the count, and the report's dated note states the amended witness.
8. **Baselines.** The unit changes a browser test's helper and no visual row, so no baselines proposal is owed, and none exists.

## Findings

### reviewer-1

**Tier C. The report's first _Witnesses_ bullet still says that the 20 CI runs are owed and that the owner starts them.**

- **Current behaviour.** The bullet ends: _"**The 20 runs in CI's WebKit environment are not made.** No role can dispatch a workflow, and the owner starts them, as the closing message says."_ The dated note below it says that r1 no longer owes those runs. The bullet doesn't say that it was superseded.
- **Contract.** `documentation.md` §6: _"a superseded entry is amended in place with its supersession named rather than rewritten."_ #585 r1's witness owes no CI runs.
- **Why it is a problem.** A reader who stops at the first bullet reads a pending action for the owner that no longer exists. The next bullet answers it, so the cost is small. The implementer noted this too.
- **Required property.** The first bullet names its supersession by the note of 2026-12-07, and its text stays as written.

## Mutations

[Script](probes/proof.py), [transcript](checks/proof.txt). Each run was made one engine at a time, from a clean tree, and the tree was clean afterwards.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| **`d7c9010ae`'s `finishEntry`,** with the probe | passes | passes | 3 of the probe's 5 orders fail |
| **`::slotted(*) { flex-shrink: 1 }`** | the divider row fails | the divider row fails | the divider row fails |

Both mutations are repeated in the three engines. The first removes the mechanism of property 1, which depends on animation timing. The second is the #429 witness. None is read from the implementer's record alone.

## Scope

**Covered:** the diff `d7c9010ae..93bf92b14`; #585 r1's property 1 and each of its witnesses, in the three engines, and 20 WebKit runs; the report and the witnesses' file; `verify` on the head and on the last commit that changed more than records.

**Not covered:** the other helpers that finish a menu's animations in one pass, `menu.spec.browser.test.ts`'s `createMenu` and the visual helpers. The report's _Limits_ names them, and the issue leaves other rows unread. Safari on macOS. CI's WebKit itself, which Amendment 1 no longer asks for.

## Routing

- **The implementer:** `reviewer-1`, if it is repaired on this branch.
- **The coordinator:** whether `reviewer-1` is repaired before #591 is armed. If it isn't, it outlives the branch, and the architect registers it as an issue ([`findings.md`](../../../.agents/docs/findings.md#registering)).
