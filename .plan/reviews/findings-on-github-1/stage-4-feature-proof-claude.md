# #353, `RD-56` stage 4, the cut-over: feature proof

**Verdict: the cut-over is as the plan's stage 4 says, and nothing blocks the merge.** The documents carry `RD-63`'s words on `main`'s text with ruling 5's three changes, and each work-list item is where the plan puts it. The frozen paragraphs name the highest numbers on every branch on `origin`. `--frozen` reads them there and runs in `verify`. #60's list holds: 26 entries are closed in the register with their merges, and the 8 owed ones have issues #354 to #361, which match the architect's list word for word. **`verify` passed on the head. Four findings, each tier C:**

- `fp-1` is the implementer's: no witness tells a per-series limit from one shared by the series.
- `fp-2` goes to the architect: after the merge, the documents say an open frozen entry changes only in its issue, and ruling 2 writes a ruling on `RF-158` to `RF-160` into the register on their branches, two of which are open.
- `fp-3` is the implementer's: `documentation.md`'s change record is out of date order.
- `fp-4` is the implementer's: #353's description says that no entry is closed here.

**`verify` on the head:** run [46266745094](https://github.com/ausginer/material-x/actions/runs/46266745094). It passed: `scope`, which runs `--frozen`, `static`, `chromium`, `firefox`, `webkit`, `docs` and `measurements`. `records` and `deploy` were skipped, as in a full run.

- **Reviewed:** `repo/findings-cutover-1` at `f89a0e9a6` (#353), from `b8b21286f`, in slot c, read and not changed.
- **Contract:** [the plan](../../findings-on-github-1/findings-on-github-plan.md)'s _Stage 4: the cut-over_, its rulings 1 to 5, work list 1 to 13 and order; [`RD-56`](../../decisions/RD-56.md), with its note of 2026-11-29; [`RD-63`](../../decisions/RD-63.md); [`stage-3-documents.patch.txt`](../../findings-on-github-1/checks/stage-3-documents.patch.txt). [The list](../../findings-on-github-1/stage-4-open-entries.md), with the architect's ruling, which upholds Implementer C's two calls.
- **Not merged with `origin/main`.** The pull request is behind. Nothing here depends on that: the documents were compared with `main`'s text at `b8b21286f`, the base that the plan names.

## Scope

**Covered:** the diff `b8b21286f..f89a0e9a6`: the nine documents, `entry.ts`, its rows and `verify.yml`, the two frozen paragraphs, the three supersession notes, the status sentences of `RD-56` and `RD-63`, the list and its ruling, the 26 closures, issues #354 to #361 and the pull request's description. Also every ref on `origin`, for the numbers.

**Not covered:**

- **The 142 closed verdicts, one by one.** I checked them mechanically ([below](#60s-list)) and read 11 by hand.
- **Links outside the diff.** `.plan/00-index.md` has 14 relative links that don't resolve: drag2's retired reviews, an anchor `#the-stop`, `checkbox-error-1/checks/error-blocks.css`, `handle-focus-1/checks/remediation-witnesses-repeat.txt` and three links to `o`. The branch adds none of them, and they are in the frozen archive.
- **Browser engines.** No browser is involved: the unit changes Markdown, a node script, its node rows and a workflow step.

## The documents against the plan

- **`findings.md`** ([comparison](checks/stage-4-findings-vs-patch.diff.txt)). `git apply` of `RD-63`'s part onto `b8b21286f`'s file passes, and the head differs from the result only by these:
  - item 1's new opening paragraph: _"Every new finding is such an issue"_. The trial's sentence and _"Every other finding is registered in its scope's register"_ are gone;
  - _A frozen entry_, which states ruling 3's five bullets;
  - _Registering_: any slot's architect registers, and the search covers the frozen register's open entries;
  - _What isn't a finding_: ruling 4;
  - ruling 5's two phrases: _"its file in the scope's `.plan/decisions/`"_ and _"a decision, in its scope's `.plan/decisions/`"_;
  - call 1: the retrieval line also covers _"a prompt … about an open frozen entry"_.

  No other phrase places a decision in a register.

- **`agent-workflow.md`:** the patch's sentence follows _"Use SHAs and ranges to pin prompts and reviewed trees."_ unchanged, after the line that `RD-64` rewrote. _Who runs where_ names the exception, and the series paragraph says `RF-` and `RQ-` are frozen.
- **`review-findings.md` and `consolidator.md`:** no pass or summary numbers a finding. The mapping is `Local → #N`. `RD-` and `RI-` are allocated, and `RF-` and `RQ-` are frozen. Neither names a number. The consolidator proposes `I-` ids and decisions, and keeps a high-water mark per prefix that it proposes.
- **`documentation.md`:**
  - §5.2 allows _"a finding's `(#228)`"_;
  - §6 has _A finding is an issue_ (see `fp-2` for its last sentence);
  - §8 changes the `.plan/` and `packages/*/.plan/` rows, and leaves the GitHub Issues row as it was;
  - §9 has a row for each changed section, with `repo:RD-56` and `repo:RD-63` (`fp-3`).
- **`coordinator.md`, `work-queue.md` and `handoff.md`:** each states items 5, 6 and 7. In `work-queue.md`, the title rule keeps the address for a frozen finding, a finding's issue has none, and `unregistered` points to `findings.md`.
- **`CONTRIBUTING.md`:** a finding is `#N`, read with `node .scripts/finding.ts`. The `awk` idiom reads a frozen finding, and the change record has the row, in date order.
- **Unchanged and still true:** `AGENTS.md`'s sentence on `#N rM` (item 13). No other role definition names a finding series: a search of `.claude/agents/` at the head finds `consolidator.md` alone, and `architect.md`'s and `consolidator.md`'s _`D-*`_ concern decisions.
- **No workflow but item 10's step.** `entry.ts`'s JSDoc gains `repo:RD-56`, and `verify.yml`'s comment gains `` `repo:RD-56` ``. Both files cited records this way before (`repo:RD-64`, `repo:RD-6`), so I read item 13's _"no citation in code or tests"_ as not covering these two.
- **Supersessions and statuses:** `RD-1`, `RD-22` and `drag:DRD-23` each have a dated note that takes effect at the merge. `RD-56` and `RD-63` each add _"**Implemented** by #353."_ after their status sentence, which stays as written (`documentation.md` §6).

## The frozen paragraphs and the numbers

- **The highest numbers on `origin`** ([reading](checks/stage-4-last-numbers.txt), 21 refs after `git fetch --prune`): `RF-160` on `material-x/visual-input-settle-1`, and `RQ-3` and `DRF-58` on `main` and every other branch. No branch has a `DRQ-`. No package other than drag has an index on any ref.
- **The paragraphs:** `.plan/00-index.md`'s names `RF-160` and `RQ-3`, and drag's names `DRF-58`. Each is the first paragraph of `## Findings` and opens with _Frozen by `repo:RD-56`_. The labels that they and the documents name exist: `repo`, `pkg:drag`, `tier:A` to `tier:C` and `unregistered`.
- **The check reads the paragraph.** `checkFrozen` collects each code span `` `<prefix>-<n>` `` in the document's own frozen paragraph, and compares each claim of a frozen family with its own prefix's number. A claim whose prefix the paragraph doesn't name fails as unnamed. No code has a copy of the numbers. `verify`'s `scope` job runs `.scripts/entry.sh --frozen` after `--duplicates`, and that job passed on the head.

## The tool's rows and the mutations

**Unmutated** ([runs](checks/stage-4-runs.txt)):

- `--frozen` and `--duplicates` pass.
- `repo:RF-157` and `drag:DRF-58` print with their register's paragraph last. `repo:RD-56`, a decision, prints without one.
- `entry.node.test.ts` passes, 31 of 31 rows.

**Mutations:** [`stage-4.mutations.ts`](stage-4.mutations.ts), run with `@ydinjs/mutator` at `f89a0e9a6`, in its own temporary worktree, which it removed. Slot c was unchanged after the run. The [summary](checks/stage-4-mutations.md) and the [report](checks/stage-4-mutations.json) are saved. A node row reads no engine, so the file runs in one. Each expectation was written before the run, and every outcome is as expected:

| Mutation | Group | Rows that fail |
| --- | --- | --- |
| `k1`, the check reads the real registers' numbers as constants (the implementer's) | mechanism | 2: the entry above the number, and the register with no paragraph |
| `k2`, an entry at the frozen number fails | mechanism | 2, the register at the number among them |
| `k3`, each entry is checked against the highest number of any series | doubted | **none: survives** (`fp-1`) |
| `k4`, a paragraph that names other series passes the entry | doubted | **none: survives** (`fp-1`) |
| `k5`, a frozen entry is printed without the paragraph | mechanism | 2: both printing rows |
| `k6`, the paragraph is its first line only | other | 1: the fixture's printing row, whose paragraph has two lines |

I dropped one mutation as equivalent before the run: a paragraph printed after an entry of any family. The only other family in an index or contract that the scopes read is drag's `DRI-`, in `contract.md`, which has no frozen paragraph.

## #60's list

- **The split** ([reading](checks/stage-4-open-entries.txt), the probe beside it): 218 entries at the head. 50 have an open issue whose title opens with their address, which is the list's 42 plus #354 to #361. 168 have none, which is the list's 176 less the 8 owed.
- **Each of the 168 has a closing statement.** Read last-first, 11 seemed to end on an open statement. By hand, each one's last status statement closes it: `RF-76`, `RF-95`, `RF-132`, `RF-149`, `RF-151` to `RF-153`, `RF-156`, `DRF-48`, `DRF-53` and `DRF-54`. `RF-95`'s status line says _"closed 2026-11-27"_, and its last note corrects a witness.
- **The 26 closures:** `f89a0e9a6` changes in the register only the 26 done entries and `RQ-1`'s note. Each entry now ends with _"**Closed 2026-11-29 by the architect**"_ naming the row's pull request. Each of those pull requests is merged, at the row's commit, which is an ancestor of `b8b21286f`.
- **The owed verdicts I spot-checked:**
  - `test-architecture.md` line 71 still has the old selection rule (`RF-110`);
  - `button.browser.test.ts` still marks the Firefox row as an expected failure (`RF-33`);
  - `RQ-1`'s new note narrows it to `TE-D12` to `TE-D21`.
- **The issues:** #354 to #361 are open, by `Lodin`, and stamped `— COORDINATOR`.
  - Each title is the architect's final title, and each description is his text, character for character. `Record:` is the address alone, since each entry is on `main`.
  - Labels: `repo` for `RF-67`, `RF-110` and `RQ-1`; `pkg:material-x` for `RF-33`; `pkg:drag` for the four `DRF-`.
  - None has a `tier:` label, and #354 and #361 are unlocked. That is ruling 3's revision 0, where the lock comes with Revision 1.
- **The two calls,** which the architect upheld, stand as he ruled them. `fp-2` is about the documents' text, which call 2 leaves as it is.

## Findings

### `fp-1` — tier C: no row tells a per-series frozen limit from one shared by the series

- **Finding:** two mutations of `checkFrozen` survive every row. `k3` checks each claim against the highest number that the paragraph names for any series. `k4` passes a claim whose series the paragraph doesn't name, when the paragraph exists.
- **Current behaviour / contract:** the code is right. Each claim is compared with its own prefix's number, and a prefix that the paragraph doesn't name fails. The plan's item 10: _"a check fails when a register claims an `RF-`, `DRF-` or `RQ-` above the last number that its frozen paragraph names"_. `entry.ts`'s JSDoc and #353 say _"or claims one with no paragraph that names the series"_.
- **Why it is a problem:** in the repository's register, `RQ-3` and `RF-160` share one paragraph. Under `k3`, an `RQ-4` passes, because 4 is below 160. Under `k4`, a paragraph edited down to `RF-160` passes every `RQ-` entry. Both checks are `verify`'s, and no row would fail an edit that makes either change.
- **Evidence:** [mutations](checks/stage-4-mutations.md), `k3` and `k4`. In the rows, the fixture at the numbers has `RF-4` and `RQ-1`, and the entry above them is an `RF-`. The register without a paragraph has none at all.
- **Required property:** a row fails when a series' entry is above its own series' number and below another series' number. Another row fails when a register whose paragraph names other series claims an entry of a series that the paragraph doesn't name.

### `fp-2` — tier C, routed to the architect: after the merge, the documents say that an open frozen entry changes only in its issue, and ruling 2 writes a ruling on `RF-158` to `RF-160` in the register on their branch

- **Finding:**
  - `documentation.md`'s new _A finding is an issue_ ends: _"The registers' findings are frozen: their entries are the archive, and an open one changes only in its issue."_ Item 4 lists §6's content without that sentence.
  - The repository register's frozen paragraph says _"a change to the entry goes into that issue"_, and `findings.md`'s _A frozen entry_ says the register gets no entry.
  - Ruling 2, in `RD-56`'s note, says otherwise for the entries that open branches carry: _"A ruling on one of those entries before its branch merges is written in the register on that branch."_
- **Current behaviour / contract:** #338 (`RF-158`) and #346 (`RF-159`) are open, and `material-x/visual-input-settle-1` (`RF-160`) has no pull request. When one of those branches merges `main` after the cut-over, its register has the frozen paragraph and its own open entry. Two texts then send a ruling on that entry to two places. The architect's ruling on call 2 keeps ruling 2 out of every current-state document, and names one limit: `entry.sh` on `main` doesn't print such an entry. It doesn't name this one.
- **Why it is a problem:** an architect who rules on `RF-158` before #338 merges follows either the documents or the note, and the other one is then false for that entry. The case ends when the three branches merge. §6's sentence also restates `findings.md`'s rule in a third document, where the plan asked for none.
- **Evidence:** `.agents/docs/documentation.md` §6 and `.plan/00-index.md`'s frozen paragraph at `f89a0e9a6`. `RD-56`'s note of 2026-11-29, second bullet. `gh pr view 338` and `gh pr view 346`: open. [The list](../../findings-on-github-1/stage-4-open-entries.md)'s _The architect's ruling_, call 2.
- **Required property:** for an entry that an open branch carries, the documents in force and `RD-56`'s ruling 2 name the same place for a ruling on it.

### `fp-3` — tier C: `documentation.md`'s change record puts three 2026-11-29 rows before a 2026-11-27 row

- **Finding:** §9's table runs in date order on `main`. The branch inserts its three rows for §5.2, §6 and §8 between the 2026-11-26 row for §8 and the 2026-11-27 row for _A decision's status_.
- **Current behaviour / contract:** a scan of §9's dates finds one inversion at the head, _2026-11-29 then 2026-11-27_, and none at `b8b21286f`. `CONTRIBUTING.md`'s row for the same unit is appended in order.
- **Why it is a problem:** a reader who reads §9 for what the document said on a date finds the newest rows before an older one, and the next row added after the last one breaks the order again.
- **Evidence:** `awk '/^## 9\. /{f=1} f' .agents/docs/documentation.md`, then the dates of its rows, at `f89a0e9a6` and at `b8b21286f`.
- **Required property:** §9's rows are in date order.

### `fp-4` — tier C: #353's description says _"No entry is closed here"_, and its last commit closes 26

- **Finding:** the description's _#60's list_ says _"No entry is closed here. The architect ruled on the list, and the coordinator opened the eight owed issues."_ The pull request's `f89a0e9a6` closes the 26 done entries in `.plan/00-index.md`.
- **Current behaviour / contract:** the description says `Closes #60` and names #354 to #361, as the plan's checks ask. The closures are the architect's step 2, on this branch.
- **Why it is a problem:** a reader of the pull request is told that the merge closes no register entry, and 26 entries close with it.
- **Evidence:** `gh pr view 353 --json body`, at the time of this review. `git show --stat f89a0e9a6`, and [the closures](checks/stage-4-open-entries.txt).
- **Required property:** the description says which entries the pull request closes in the register.

## Next

- **`fp-1`, `fp-3` and `fp-4`:** to Implementer C.
- **`fp-2`:** to the architect, with step 5 of the order: reading the numbers again.
- **Acceptance** waits for the architect's step 5. None of the four findings blocks the merge in my reading. Each is tier C, and `fp-2` ends when #338, #346 and `material-x/visual-input-settle-1` merge.
