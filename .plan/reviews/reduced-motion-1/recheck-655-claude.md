# #646, reduced motion through the build's multiplier: recheck of `reviewer-6` under #655 r1

**Files read at `2d9ae5565`**, the head of `material-x/reduced-motion-1` and of #646, from `origin`, detached in slot c. The diff reviewed is `93104ece0..2d9ae5565`:

- the implementer's reading `78908535c`;
- the architect's rulings `b87ea0592` and `20ad5c7e0`;
- the static skips `e105b22ea`;
- the run-time check `e91a1f516`, which replaces those skips;
- the records `2d9ae5565`.

The last record is [`recheck-rd149-claude.md`](recheck-rd149-claude.md), which didn't accept `afce1b57b` for `reviewer-6` alone.

Written by the reviewer on 2026-12-09.

**Governing records:** #183 r2 and #655 r1, decisions at `2d9ae5565`: [`repo:RD-148`](../../decisions/RD-148.md) with its dated notes, [`repo:RD-149`](../../decisions/RD-149.md) and [`repo:RD-8`](../../decisions/RD-8.md). The plan's [_`reviewer-6`: ruled again_](../../reduced-motion-1/reduced-motion-plan.md) and the report's [_#655 r1: a row skips itself in WebKit only on #655's state_](../../reduced-motion-1/reduced-motion-report.md#655-r1-a-row-skips-itself-in-webkit-only-on-655s-state).

**Verdict: accepted at `2d9ae5565`.** `reviewer-6` is resolved as #655 r1 requires. #655 r1 property 2 is met, and so are the five items the plan says #646 owes. Two new findings, both tier C, go to the architect. Neither blocks acceptance. `verify` passed on the head ([CI](#ci)).

## Scope

- **Read:**
  - `skipOnStaleMediaResult` and every reading under `reduce` in `tests/reduced-motion.browser.test.ts`;
  - the file's header;
  - #401's listener in `src/core/utils/useCore.ts`;
  - `setReducedMotion` and the file's `afterEach`, which resets the preference after a row that skipped;
  - the records' changes and `RD-148`'s note.
- **Ran,** in slot c, one engine at a time, with nothing else running. Transcript: [`checks/655-recheck.txt`](checks/655-recheck.txt). Script: [`probes/655-recheck.sh`](probes/655-recheck.sh).
  - **Setup.** After the switch, the slot's built packages were stale, and the file failed 57 rows in Chromium with no change at all. The material-x project declares no build dependency of its `test` target. After `aube exec nx run-many -t build` of the material-x project's dependencies, the readings below hold. Readings taken before that build are discarded.
  - The implementer's two witnesses, with [`655-witnesses.sh`](../../reduced-motion-1/655-witnesses.sh), in WebKit.
  - Two mutations of my own, in the engines named below.
  - The clean file 10 times in WebKit, and once in Chromium.
  - The select's motion file in WebKit, without #401's listener.
- **Firefox and WebKit, clean:** read from CI.
- **Not covered:** Safari; the cause of #655; size, which the check doesn't touch.

## #655 r1 property 2

| What property 2 requires | Reading |
| --- | --- |
| **Each reading under `reduce` is checked first,** in WebKit only. | Every `setReducedMotion(true)` in the file is followed by `skipOnStaleMediaResult` before the reading: `durationsOf`, `motionAfter` and `valuesAfter` with their context, property 3's four rows, the ripple's reduced rows, and property 9's row. `RD-149`'s ancestor row reads without the preference, so it has no check. In Chromium and Firefox the function returns before it reads anything. |
| **The three conditions.** | `matchMedia(REDUCE).matches`. A sheet among the host's root's `adoptedStyleSheets` with a top-level `CSSMediaRule` whose `mediaText` is the query's. The host reads `0` after `insertRule(':host{}')` and `deleteRule(0)` on that sheet. |
| **When all three hold,** the row is skipped at run time, with a note that names #655. | `context.skip('#655: <host>'s root kept …')`. The note appears with `--reporter=verbose` and in the JSON report (`reviewer-8`). |
| **When one doesn't hold,** the row goes on and fails on its own expectations. | Conditions 1 and 2 return before the touch. When condition 3 fails, the host still doesn't read `0` after the touch, so the row reads it in that state and fails. The FAB witness below shows this. |
| **No row skips in Chromium or Firefox, and none is skipped before it runs.** | The static skips and the _(#655)_ in their titles are gone. No `skipIf` is left except the file's provider guard. Chromium, 65 of 65 pass with none skipped, locally and in CI. With #401's listener removed, Chromium and Firefox pass 65 of 65 with none skipped. |
| **The header says so,** and the repair removes the check. | The header describes the check and its three conditions. |
| **Witness: the host sheet's media rule removed.** | WebKit: 57 rows fail, none skips. The implementer's 57. |
| **Witness: `--_motion: initial !important` in the FAB's sheet.** | WebKit: the FAB's 6 rows fail, and none of them skips. In the same run, _"mx-radio, unchecked"_ skipped itself with the #655 note. That row reads no FAB, and no clean run has shown it skip. It is #655's state elsewhere in the run, not a FAB row skipping. |
| **30 runs, the skips by row.** | The implementer's 30 runs: no failure, 7 runs with one self-skip each, all on `mx-text-field`. Mine: 10 runs, 65 of 65 pass, no failure and no skip. |

**Can the check skip a row that has a real fault?** Yes, in one case: a missing or broken #401 repair (`reviewer-7`). A fault that the conditions exclude can't be skipped: a missing rule, a sheet that overrides the multiplier, or a root that doesn't adopt the host sheet. The two witnesses show this.

There is also a narrower masking. The check stops at the first host that doesn't read `0`. When that host has #655's state, the row is skipped, even if a later host in the same trees has a real fault. Property 2's rule allows this, and #655's state is intermittent, so the later fault would fail in the other runs. I record it here and raise no finding.

**Does it read nothing after the touch?** A skipped row reads nothing after it: `context.skip` throws, and `afterEach` empties the body and resets the preference. A row whose touch doesn't bring the host to `0` goes on and reads the element after the touch, with that host still not at `0`. So it can't pass on the touch. The plan's _"it can't pass a run in which the element ran its motion"_ holds. The header's sentence _"It doesn't read the element again after that change"_ is about the skip.

## Findings

### Tier C, reviewer-7: the check can't tell #655's state from a missing #401 repair

- **Finding.** Condition 3 is #401's repair: a rule inserted into the host sheet and deleted. So a root that is stale because #401's listener didn't run meets all three conditions, and the row skips itself as #655.
- **Evidence.** With the listener's `insertRule` and `deleteRule` removed (`no-listener`):
  - in WebKit, the sweep's two rows titled _(#401)_ skip themselves with the #655 note, and 41 other rows fail;
  - Chromium and Firefox pass 65 of 65. #401's repair is needed in WebKit only.
  - With the repair running only while the body has a child (`connected-only`), WebKit shows the same: the two #401 rows skip and 41 rows fail.
  - The select's motion file has two rows of #401's sequence that don't use the check. All four of its rows fail in WebKit without the listener.
- **Why it is a problem.** In the one engine where #401's repair matters, the sweep's two rows that name #401 read a regression of that repair as #655 and skip. The regression is still caught in WebKit, by 41 sweep rows and the select's four, so nothing passes silently. The defect is that the rows named for #401 can't fail for it while #655 is open.
- **Required property.** For the architect, under #655 r1 property 2: whether a regression of #401's repair may skip the rows that witness it. If not, the record names which rows witness #401 in WebKit.

### Tier C, reviewer-8: CI's log shows no #655 skip or note

- **Finding.** CI runs Vitest's default reporters under GitHub Actions (`verify.yml`: _"Vitest's default reporters under GitHub Actions"_). Locally, with `CI=true GITHUB_ACTIONS=true` and the two #401 rows self-skipped, the whole output is _"Test Files 1 passed (1)"_ and _"Tests 65 skipped (65)"_. It shows no row title and no note.
- **Why it is a problem.** CI's log lists each file with its count of tests, such as _"tests/reduced-motion.browser.test.ts (65 tests)"_ in run 48204216052's `webkit` job. A #655 skip shows there at most as a number, with no title and no note. #655 lists _"How often it happens in CI"_ as not read. With this reporter, it can't be read from the log. The note that property 2 requires exists only in the verbose and JSON reporters, which CI doesn't keep.
- **Required property.** For the architect: whether CI must keep a record of the #655 self-skips. Property 2 requires the note, and doesn't say that CI keeps it.

## CI

`verify` run 48204216052 on `2d9ae5565` passed, every job. `tests/reduced-motion.browser.test.ts` (65 tests), `tests/select/select-motion.browser.test.ts` (4) and the two navigation reduced-motion files pass in its `chromium`, `firefox` and `webkit` jobs. The `webkit` line counts no skipped test, so no row skipped itself in that run.

## Next

- The architect rules on `reviewer-7` and `reviewer-8`.
- #646 is accepted for `reviewer-6` at `2d9ae5565`. The owner merges it.
