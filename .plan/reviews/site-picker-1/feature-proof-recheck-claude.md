# #732, the site's seed picker (S6): feature proof, recheck

**Files read at `100a421e6`**, the head of `repo/site-picker-1` and of #732, from `origin`, in slot b. The remediation is `1eb8db7b4..100a421e6`, one commit, which changes `picker.ts`, `picker.styles.css`, `apply-stored-theme.ts` and `picker.node.test.ts`, with the report and [`checks/remediation-732.txt`](../../site-picker-1/checks/remediation-732.txt). Written by the reviewer on 2026-12-14, on the coordinator's task. It rechecks the [feature proof](feature-proof-claude.md) at `aaecb81b7`.

**Governing records:** [`repo:RD-170`](../../decisions/RD-170.md), its [plan](../../site-picker-1/site-picker-plan.md) and the implementer's [report](../../site-picker-1/site-picker-report.md), as the feature proof reads them.

**Verdict: not accepted at `100a421e6`.** `verify` passes, and the feature proof's `reviewer-1` and `reviewer-2` are repaired. The remediation adds one finding of tier A, and the recheck finds two of tier B:

- **`recheck-1`, tier A:** the seeds' `.keyed` class outlives the popover. After an arrow key, a press outside and a press of the palette icon, the swatch that the popover focuses on opening draws the focus ring in the three engines, where no engine matches `:focus-visible`.
- **`recheck-2`, tier B:** no row observes the head script's count of names. Without it, PK8 passes in the three engines, and an entry whose last role is missing is applied and kept.
- **`recheck-3`, tier B:** PK3's Escape row says that it fails in Chromium without the picker's `palette.focus()`. At the head the row passes without that call in Chromium, Firefox and WebKit. So no row witnesses the call, and the row's comment and the report's line are false. The feature proof's `reviewer-3` read a Chromium failure that doesn't occur at this head.

## Scope

- **Read:** the remediation's diff, and `palette.ts` as PK3's mechanism.
- **Ran,** in slot b at `100a421e6`, one engine at a time, with nothing else running:
  - **unmutated, in Chromium:** `picker.node.test.ts`, 35 passed, and then the site's whole suite, 12 files and 331 rows passed ([transcript](checks/recheck-unmutated-chromium.txt)). `apply-stored-theme.ts` reaches every page through `Page.astro`, so the whole suite covers the files that test the changed source;
  - **six mutations in the three engines** ([script](probes/recheck-mutations.ts.txt); [Chromium](checks/recheck-mutations-chromium.txt), [Firefox](checks/recheck-mutations-firefox.txt), [WebKit](checks/recheck-mutations-webkit.txt));
  - **P11 in the three engines,** and **P12 in Node** ([probe](probes/recheck-probe.node.test.ts.txt), [P12](probes/recheck-r5.ts.txt), [readings](checks/recheck-probes.txt)).
- **From CI:** `verify` run [49057459539](https://github.com/ausginer/material-x/actions/runs/49057459539) on `100a421e6` ([readings](checks/recheck-ci-verify.txt)).
- **Not read:** the head script's size after the new comparison, which the report doesn't measure again either. No record sets a limit for it. Also not read: what the remediation leaves unchanged, which the feature proof covers.

## `verify`

**Passed on `100a421e6`:** run [49057459539](https://github.com/ausginer/material-x/actions/runs/49057459539). `records` and `deploy` were skipped. In the `firefox` and `webkit` jobs, `picker.node.test.ts` passed with 35 rows, and no file failed. So the affected files pass unmutated in Firefox and WebKit.

## Mutations

All six are repeated in Chromium, Firefox and WebKit. The number of rows that fail:

| Mutation | Rows | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| M-keyed: the arrow key's `keydown` doesn't add `.keyed` | PK10 | 0 | 0 | 1 |
| M-pointer: the `pointerdown` doesn't remove `.keyed` | PK10 | 1 | 1 | 1 |
| M-compare: the names compared joined by commas, as at `aaecb81b7` | PK8 | 1 | 1 | 1 |
| R5: the count of names not compared | PK8 | **0** | **0** | **0** |
| R1: Escape returns no focus to the palette icon | PK3 | **0**, in 4 of 5 runs | **0** | **0** |
| R3: `aria-expanded` not updated on `toggle` | PK3 | 1 | 1 | 1 |

- **M-keyed, M-pointer and M-compare are the remediation's,** and the results match its record. M-keyed fails in WebKit alone. The PK10 row says why: Chromium and Firefox match `:focus-visible` on the radio after the arrow key. The feature proof's P10 shows that on a page with no site code. So that difference isn't a finding.
- **R3 is the feature proof's, repeated** because PK3's Escape row now polls `aria-expanded`. The row that opens the popover still catches it in the three engines.
- **R1 is the feature proof's, repeated** because the row's new comment is about it. In the first Chromium run, the file failed with no row run, and the script kept no output. The next four runs passed. That is `recheck-3`.
- **R5 is the recheck's,** because the count is part of property 5's check. That is `recheck-2`.
- **No mutation is read from the implementer's record alone.** The remediation names no other mutation.

## The feature proof's findings

- **`reviewer-1`, repaired.** PK10's ring row passes in the three engines, in CI and locally. Without `.keyed` it fails in WebKit, the engine that lacks `:focus-visible` after an arrow key. The new row, that a swatch chosen with the pointer after an arrow key has no ring, fails without the `pointerdown` removal in the three engines. The seeds are still a native radio group, so property 8 asks nothing of the architect. The mechanism has a defect of its own, which is `recheck-1`.
- **`reviewer-2`, repaired.** `applyStoredTheme` compares the names one by one, and PK8's _"two roles in one name"_ entry fails the comma-joined comparison in the three engines. The count that the comparison also reads is `recheck-2`.
- **`reviewer-3`, answered with a claim that doesn't hold.** That is `recheck-3`.

## Findings

### The seeds' `.keyed` outlives the popover: `recheck-1`, tier A

- **Current behavior.** An arrow key's `keydown` in `.seeds` adds `.keyed`, and only a `pointerdown` in `.seeds` removes it. A press outside the popover, or of the palette icon, leaves the class. `.keyed .swatch:has(:focus)` then draws the ring on whichever swatch has focus, including one that the popover's opening focuses after a press. P11, the same in Chromium, Firefox and WebKit:
  1. a press of the palette icon opens the popover. Green has focus, `:focus-visible` false, no ring, `.keyed` false;
  2. ArrowRight: blue has focus and its ring. `.keyed` is true;
  3. a press outside closes the popover, and the focus goes to the body. `.keyed` stays true;
  4. a press of the palette icon opens the popover again. Blue has focus with `:focus-visible` **false**, and its label's `outline-style` is **`solid`**.

  The first opening of a visit draws no ring after the same press (step 1). So after a press, the ring depends on whether an arrow key was used in an earlier opening.

- **Not a finding:** Escape instead of the press outside in step 3. The reopened swatch then matches `:focus-visible` in the three engines, so its ring is each engine's own (P11 _Escape_).
- **Why it is a problem.** The feature proof's required property for `reviewer-1`: _"A swatch that a pointer focuses keeps having none."_ The remediation's comment says the same: _"the group notes that an arrow key moved the focus, until the next press"_. Step 4's swatch is focused because of a press, and no engine marks it as keyboard focus. The site draws a ring that the visitor's last input didn't call for. That changes how the picker looks for any visitor who used an arrow key and then the pointer. It is within PK10's ring, so its priority is low within tier A.
- **Evidence.** P11 in [`recheck-probes.txt`](checks/recheck-probes.txt). No row covers it: the new PK10 row presses a swatch inside `.seeds`, which removes the class.
- **Required property.** A swatch that has focus after a press draws no ring, unless the engine matches `:focus-visible` on it. This holds whatever the visitor did in an earlier opening. A row observes a reopening after a press outside, as in P11.

### No row observes the head script's count of names: `recheck-2`, tier B

- **Current behavior.** `applyStoredTheme` refuses an entry whose `names.length` differs from the build's role count, or whose names differ from the roles at any index. Without the count (R5), the index check reads only the entry's names. An entry whose names are the build's roles in order, less the last one or more, passes it. PK8's _"a missing role"_ entry deletes `surface`, from the middle of the list, so the index check refuses it, and PK8 passes under R5 in the three engines.
- **R5 isn't equivalent.** P12 runs the function and its R5 copy in Node, against a build with three roles and an entry that lacks the last. Unmutated, the entry is removed and no property is set. Under R5 it is kept, and two of the three roles are set (`"entryKept":true`). The page would then show a mix of the picked scheme and the default theme, which is what `reviewer-2` found for a comma in a name.
- **Why it is a problem.** `RD-170` property 5: _"an entry with another version, a missing role, or any other name or value is removed whole"_. The count is the only part of the check that refuses an entry that lacks the last role, and no row would see it removed. At the head the program behaves correctly, so this is tier B, an instrument that doesn't witness its property.
- **Evidence.** R5's lines in the three [mutation](checks/recheck-mutations-chromium.txt) transcripts, and P12 in [`recheck-probes.txt`](checks/recheck-probes.txt).
- **Required property.** An entry with a missing role that the index check alone accepts fails PK8 when the count isn't compared.

### PK3's Escape row doesn't witness the picker's return of focus: `recheck-3`, tier B

- **Current behavior.** The remediation answers `reviewer-3` with a comment on PK3's Escape row: _"Firefox's and WebKit's popovers return focus to the icon themselves, so without the picker's `palette.focus()` the row fails in Chromium alone."_ The report says the same. At `100a421e6`, R1 removes `palette.focus()` and the row passes in Firefox, WebKit and in 4 of 5 Chromium runs. The fifth, the first, failed at file level with no row run. So no row witnesses `palette.focus()` in any engine, and the comment states a result that the head doesn't give.
- **The earlier Chromium failure.** The feature proof's R1 run at `aaecb81b7` failed the Escape row in Chromium. Its transcript doesn't keep the failing assertion, and this recheck didn't read it. At `aaecb81b7` the row read `aria-expanded` once, right after Escape. The remediation's record says that read failed in 3 of 8 Chromium runs for a reason unrelated to focus. The recheck didn't establish whether that is why R1 failed then. `reviewer-3`'s premise, that Chromium needs the site's call in the row's flow, doesn't reproduce at the head.
- **Why it is a problem.** [Engines in development and in review](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review): a mutation that survives is a finding unless it is equivalent. The row's comment tells a maintainer that the row witnesses `palette.focus()` in Chromium, and the row doesn't. Escape returns focus to the icon in the three engines at the head, so no visitor sees a difference.
- **Evidence.** R1's lines in the [Chromium](checks/recheck-mutations-chromium.txt), [Firefox](checks/recheck-mutations-firefox.txt) and [WebKit](checks/recheck-mutations-webkit.txt) transcripts. The feature proof's P8 shows a plain popover that returns focus on Escape in the three engines.
- **Required property.** The row and the report say what R1 does at the head. Either a row witnesses `palette.focus()` in an engine where the call has an effect, or the record says that no engine needs the call in that flow.

## Baselines

**No proposal exists at `100a421e6`, and none is owed.** The remediation changes the site's picker only. The site has no visual row, and no material-x visual row reads what changed. #732 has no `record-baselines` label. The `baselines` pass wasn't launched.

## Next

`recheck-1`, `recheck-2` and `recheck-3` return to the implementer on this branch. None needs a decision. A second recheck reads that remediation, repeats its mutations and R1, R5 and P11 in the three engines, and reads `verify` on the new head.
