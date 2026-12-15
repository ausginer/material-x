# PR #726, a pointer's press ends when the browser starts a drag from the control: recheck of the feature proof

**Files were read at:** `5876d06aa`, the head of `material-x/link-drag-press-1` and of PR #726, in slot d. **Remediation reviewed:** `d1969ab57...5876d06aa`:

- `6db13f9b8`, the merge of #721's head `8544a03b6`;
- `5876d06aa`, the row for witness 5 and its report section;
- `4a7fd1429`, which renames my probe to `.ts.txt`.

Each mutation was reverted after its run, and `git status` was clean before this record was written.

**Governing records:** #722 r2, read with `node .scripts/finding.ts 722 r2`, and its witness 5. [`repo:RD-166`](../../decisions/RD-166.md) property 2. [The feature proof](feature-proof-claude.md) of `fd7be3629`, its blocker and its `reviewer-1`. The implementer's [report](../../link-drag-press-1/report.md), _Witness 5 (#722 r2)_.

**Lens:** feature proof, recheck. Every claim comes from my own reading or from a run I made.

**Verdict: #726 is accepted at `5876d06aa`.**

- **`reviewer-1` is fixed.** Witness 5's row passes unmutated in the three engines. It fails under M5, which leaves the touch's delay running at the drag's start, in each engine.
- **The blocker is cleared.** The merge of #721's head has landed. `verify` passed on `5876d06aa`, and the affected files pass in its `firefox` and `webkit` jobs.
- **The merges brought in no regression.** #726's diff against its base is the diff that the feature proof read, plus witness 5's row.
- **No new findings.**

## Scope

- **Read:**
  - the merge `6db13f9b8` and its one conflict, in `RD-164.md`;
  - the diff `8544a03b6...5876d06aa` in `packages/`, compared with `49256110c...fd7be3629`;
  - witness 5's row and the fixtures that it uses;
  - the report's new section, with its `checks/witness-5.txt` and `checks/suites-r2-*.txt`.
- **Ran, in slot d at `5876d06aa`, after material-x's `just build`, one engine at a time with nothing else running:**
  - **The affected files, unmutated, in Chromium:** the 22 files of the feature proof. They gave 1896 passing rows and 11 skips ([`checks/recheck-unmutated-chromium.txt`](checks/recheck-unmutated-chromium.txt)).
  - **Mutations:** the feature proof's six, M0 to M5, over the two row files, in Chromium, Firefox and WebKit ([script](probes/recheck-mutate.py.txt), [runner](probes/recheck-run.sh.txt), [output](checks/recheck-mutations.txt)). M0 is now `press.ts` at `8544a03b6`, which is the same file as at `49256110c`.
- **CI:** `verify` run `48917398327` on `5876d06aa`, a `pull_request` run with every job green ([`checks/recheck-ci.txt`](checks/recheck-ci.txt)). It is a full run of 249 files in each engine. The affected files, 19 browser files in each job, pass in its `firefox` and `webkit` jobs. The three `node` files run in neither job.
- **Not covered:**
  - #721's later head, `52fad3c55`. It changes L-10's check and records only. `git merge-tree` merges it with `5876d06aa` without a conflict.
  - #726's conflict with #727, in `press.ts` and `RD-164.md`, which is for whichever lands second, as the coordinator says.
  - As before: Safari outside Playwright, a real drag by a pen or by touch, and a cancel by a listener on the host.
- **Baselines:** the unit still changes nothing that a visual row draws, and records no proposal. No baselines inspection is owed.

## `reviewer-1`: witness 5 now reads the touch clause

- **The row,** _"should not press for a touch in its delay when the drag of the link starts, nor after its cancel"_, in `tests/list/list-item-press.browser.test.ts`, does what #722 r2's witness 5 asks:
  - it mounts `mx-list-link-item` in an `mx-list` with `mountItem`, and fakes `setTimeout` and `clearTimeout`;
  - it dispatches a primary touch `pointerdown` on the `<a>`, then an uncancelled `dragstart` on it 50 ms later, inside the 150 ms delay, then advances 200 ms;
  - it reads that no press animation exists after the delay, and still none after the pointer's `pointercancel` on the document;
  - `afterEach` restores real timers.
- **The faked timers run the module's later task.** The module defers its read of `defaultPrevented` with `setTimeout`, so the 200 ms advance runs that task at 50 ms, before the delay would end at 150 ms.
- **It discriminates in each engine.** It fails under M5 in Chromium, Firefox and WebKit, and passes unmutated in each. The implementer's [`checks/witness-5.txt`](../../link-drag-press-1/checks/witness-5.txt) shows the same.
- **It also fails M0, M1 and M4 in each engine.** The row dispatches no `pointercancel` after the drag's start, so in Chromium and Firefox nothing else ends the touch's delay:
  - under M0 and M1, the delay ends in a press;
  - under M4, the press starts and its `pointercancel` no longer matches the forgotten pointer.

  That is the clause's own failure, in an engine-independent row, so it is expected.

**Fixed.**

## The required properties, at `5876d06aa`

Counts are the rows that fail in the two row files.

| `RD-166` | Mutation | Chromium | Firefox | WebKit | Rows that fail |
| --- | --- | --- | --- | --- | --- |
| 2, the start of a drag ends the press | M0, the module at #721's head | 1 | 1 | 5 | Witness 1's three rows and witness 2, WebKit only; witness 5 |
| 2, at the start, not the end | M1, the end at `dragend` | 1 | 1 | 5 | As M0 |
| 2, a cancelled `dragstart` keeps the press | M2, the end at every `dragstart`, read in the module's own listener | 2 | 2 | 2 | Witness 3's two rows |
| 3, the listener on the target | M3, the listener on the document | 1 | 1 | 1 | Witness 4 |
| 2, the document's listeners removed | M4, the press ends but its document listeners stay | 1 | 1 | 2 | Witness 2, WebKit only; witness 5 |
| 2, a touch in its delay presses nothing | M5, the touch's delay left running at the drag's start | 1 | 1 | 1 | Witness 5 |

- **Witnesses 1 to 4 fail where they failed in the feature proof.** The counts for those witnesses are the feature proof's, row for row. The merges changed none of them.
- **M0 to M3 are also the report's four mutations.** M4 and M5 are mine. All six were repeated in the three engines, so none is read from the implementer's record alone.

## The merges

- **`6db13f9b8`** conflicted in `RD-164.md` only. It keeps both supersession paragraphs: `RD-166`'s, for property 3, and `RD-167`'s, for property 5. Each stands as written on its own branch.
- **#726's diff against its base is unchanged.** `git diff 8544a03b6 5876d06aa -- packages` equals `git diff 49256110c fd7be3629 -- packages`, apart from witness 5's row. That covers `press.ts`, `tests/button/press.browser.test.ts` and the rest of `list-item-press.browser.test.ts`. `press.ts` is the same at `8544a03b6` as at `49256110c`.
- **The base's changes are #721's:** `press.runtime.ts` and `list-item-press.spec.browser.test.ts`, for `RD-167`. They pass in the unmutated runs above and in CI, and #721's own reviews own them.
- **`RD-166`'s status sentence** still reads _"**Implemented** by #726"_.

## Findings

None. The recheck found no defect at `5876d06aa`, and `reviewer-1` is fixed.

## Next

#726 is accepted at `5876d06aa`, and this review leaves nothing open. A later head that brings in #721's `52fad3c55`, or that resolves the conflict with #727, owes a recheck of what it changes.
