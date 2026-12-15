# PR #726, a pointer's press ends when the browser starts a drag from the control: recheck of the merges after the accepted head

**Files were read at:** `ff4e0a834`, the head of `material-x/link-drag-press-1` and of PR #726, in slot h, clean and equal to `origin`. **Reviewed:** `5876d06aa...ff4e0a834`:

- `ddda2bda2`, a merge of `origin/main` at `3a8f000fd` (#725), which brings in #721's squash merge `315654595`, #727 and the commits between them;
- `1c259584f`, a merge of `origin/main` at `2488572dd`, which brings in #730 (`repo:RD-168`);
- `ff4e0a834`, records: the report's _The merge of #730_.

Each mutation was reverted after its run, and `git status` was clean before this record was written.

**Governing records:** #722 r2, read with `node .scripts/finding.ts 722 r2`, and its five witnesses. [`repo:RD-166`](../../decisions/RD-166.md). [The recheck](recheck-claude.md) at `96b17f991`, which accepted #726 at `5876d06aa`. The implementer's [report](../../link-drag-press-1/report.md), _The merge of #730_.

**Lens:** feature proof, recheck of merges. Every claim comes from my own reading or from a run I made.

**Verdict: #726 is accepted at `ff4e0a834`.**

- **Both merges resolve correctly.** #726's diff against `main` in `packages/` is, line for line, the diff that the recheck accepted. Only hunk offsets and context lines from `main` differ.
- **#722's witnesses still discriminate after #730.** Every mutation fails the same rows in each engine as at `5876d06aa`.
- **`verify` passed on `ff4e0a834`.** It is a full run, and the affected files pass in its `firefox` and `webkit` jobs.
- **No findings.**

## Scope

- **Read:**
  - both merges, by `git show --remerge-diff`, which shows each conflict and how it was resolved;
  - `git diff 2488572dd ff4e0a834`, #726's diff against the merge base, which is `origin/main` now, compared with the accepted `git diff 8544a03b6 5876d06aa`;
  - `press.ts` at `ff4e0a834`, the three `usePress` calls, and the helpers that #726's rows read the press value with;
  - the supersession paragraphs in `RD-156.md` and `RD-164.md`;
  - the report's new section.
- **Ran, in slot h at `ff4e0a834`, after material-x's `just build`, one engine at a time.** Two other slots' `node`-project vitest runs were alive and idle, at about 1% CPU.
  - **The affected files, unmutated, in Chromium:** 32 files. That is the recheck's 22, and ten that test `press.ts` on `main` since #727 and #730: the switch's four press files, and the six press files that #730 changed and the implementer ran. All 32 pass: 2127 rows and 11 skips ([`checks/merge-recheck-unmutated-chromium.txt`](checks/merge-recheck-unmutated-chromium.txt)).
  - **Mutations:** the recheck's six, M0 to M5, over the two row files, in Chromium, Firefox and WebKit ([script](probes/merge-recheck-mutate.py.txt), [runner](probes/merge-recheck-run.sh.txt), [output](checks/merge-recheck-mutations.txt)). M0 is now `press.ts` on `main` at `2488572dd`. M1 to M5 apply to `ff4e0a834`'s file unchanged.
- **CI:** `verify` run `49053890992` on `ff4e0a834`, a `pull_request` run with every job green ([`checks/merge-recheck-ci.txt`](checks/merge-recheck-ci.txt)). It is a full run of 266 files in each engine. The 28 affected browser files pass in its `firefox` and `webkit` jobs. The four `node` files run in neither job.
- **Not covered:**
  - as before: Safari outside Playwright, a real drag by a pen or by touch, and a cancel by a listener on the host;
  - the switch's own drag. `switch.ts`'s target is a `<button>`, which starts no drag, so the new listener never ends its press.
- **Baselines:** the unit changes nothing that a visual row draws, and records no proposal. No baselines inspection is owed.

## The merges

### `ddda2bda2`, the merge after #725

It has seven conflicts, which the report doesn't list. Each comes from #721 reaching `main` as a squash merge after this branch had merged #721's head:

- `press.ts`, `list-item-press.browser.test.ts`, `list-item-press.spec.browser.test.ts` and `interactive-box.styles.css`;
- `RD-164.md`, `.plan/spring-list-press-1/report.md` and `.plan/spring-motion-1/spring-motion-plan.md`.

Each is resolved to `main`'s text, with #726's additions kept where they apply:

- `press.ts`: `main`'s `Source` doc and `RD-165` citation, #726's `repo:RD-166` citation and its `dragstart` sentence;
- `list-item-press.browser.test.ts`: #726's comment on the button item's row, and the shared `watchDocument` and `LISTENED` once, at file level;
- `RD-164.md`: both supersession paragraphs, `RD-166`'s and then `RD-167`'s.

`git diff 2488572dd ff4e0a834` doesn't list the other four files, so they are `main`'s.

### `1c259584f`, the merge of #730

It has two conflicts, as the report says:

- **`RD-156.md`** keeps `RD-166`'s supersession paragraph and then `RD-168`'s, each as written on its own branch.
- **`usePress`'s doc in `press.ts`** takes `main`'s text, with `element` and the `RD-168` paragraph, and keeps `repo:RD-166` in the citation.

**No `usePress` call needed a change.** #726's listener is on `target` and uses `pointerId`, `forget` and `stop`, and #730 changed none of them. The three calls, in `ButtonCore.ts`, `ListInteractiveItemCore.ts` and `switch.ts`, are `main`'s. For a link button, #730's `element` is the `<a>`. The button rows' `pressesOf` reads that element since #730, and the list rows' reads the host, which is the list item's `element`.

### #726's diff against `main`

With hunk headers and index lines removed, `git diff 2488572dd ff4e0a834 -- packages` and `git diff 8544a03b6 5876d06aa -- packages` differ only in context lines:

- `usePress`'s doc around the changed citation, which is #730's text;
- the `keydown` line after the new listener, which no longer calls `isDisabled()` on `main`.

The added and removed lines are the same in `press.ts`, `tests/button/press.browser.test.ts` and `tests/list/list-item-press.browser.test.ts`. Outside `packages/`, the diff adds only records: `RD-166.md` unchanged since `5876d06aa`, the two supersession paragraphs, the plan, the report and the reviews.

## The required properties, at `ff4e0a834`

Counts are the rows that fail in the two row files, now 66 rows: #730 added two.

| `RD-166` | Mutation | Chromium | Firefox | WebKit | Rows that fail |
| --- | --- | --- | --- | --- | --- |
| 2, the start of a drag ends the press | M0, the module on `main` | 1 | 1 | 5 | Witness 1's three rows and witness 2, WebKit only; witness 5 |
| 2, at the start, not the end | M1, the end at `dragend` | 1 | 1 | 5 | As M0 |
| 2, a cancelled `dragstart` keeps the press | M2, the end at every `dragstart`, read in the module's own listener | 2 | 2 | 2 | Witness 3's two rows |
| 3, the listener on the target | M3, the listener on the document | 1 | 1 | 1 | Witness 4 |
| 2, the document's listeners removed | M4, the press ends but its document listeners stay | 1 | 1 | 2 | Witness 2, WebKit only; witness 5 |
| 2, a touch in its delay presses nothing | M5, the touch's delay left running at the drag's start | 1 | 1 | 1 | Witness 5 |

- **Every count is the recheck's, row for row.** The merges changed none of them.
- **Witness 3 fails M2 in each engine for `mx-link-button`.** That row reads a press value of 1 after the move, so the button rows read a live press value on #730's `element`, not an absent one.
- **The implementer's Chromium readings agree.** M5 fails witness 5's row alone, M2 the two witness 3 rows, and M3 witness 4. Witnesses 1 and 2 fail only in WebKit.
- **All six were repeated in the three engines,** so none is read from the implementer's record alone.

## Findings

None. The recheck found no defect at `ff4e0a834`.

## Next

#726 is accepted at `ff4e0a834`, and `verify` passed there. `main` is still at `2488572dd`, the merge base, and GitHub reports the pull request as mergeable and clean. #722 r2's closure acceptance goes to the architect. A later head that changes more than records owes a recheck of what it changes.
