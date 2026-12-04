# The finding tool checks every edit of a finding's body — feature proof

**Rechecked at `8af1cf7e4`:** fp-1, fp-2 and fp-3 are resolved, and one finding of tier C is new ([_Recheck_](#recheck-at-8af1cf7e4)).

**Read at `repo/finding-body-edits-1` `c20a4f1b1`,** PR #451 for #447, by the reviewer in slot e, at the coordinator's request. The diff read is `f5a134932..c20a4f1b1`, on #446's branch at `f5a134932`.

- **Contract:** #447 r0, read with `node .scripts/finding.ts 447 r0`.
- **Plan:** [the plan](../finding-body-edits-plan.md), with its _Ruling of 2026-12-02 on the live step and the implementer's cases_.
- **Implementer's record:** [the report](../finding-body-edits-report.md), [`checks/body-edits-mutations.py`](../checks/body-edits-mutations.py) and [its output](../checks/body-edits-mutations.txt), [`checks/live-p6.md`](../checks/live-p6.md) and [`checks/live-step-3.md`](../checks/live-step-3.md).
- **CI:** `verify` [46957104231](https://github.com/ausginer/material-x/actions/runs/46957104231) on `c20a4f1b1`.

**Verdict: the plan is implemented, and its rows, mutations and live steps hold. #447 property 3 is not met in two cases:**

- the edit that first saves the finding's form is exempt from the revision test;
- a deleted text moves that boundary later.

Both findings concern the boundary that the plan's item 2.2 sets, so both go to the architect. No open finding is affected today. One finding of tier C concerns the rows.

## Findings

| Id | Tier | Claim | Owner |
| --- | --- | --- | --- |
| fp-1 | B | The edit that first saves a text in the finding's form isn't checked for its revision, though #447 property 3 exempts only the edits before it | architect |
| fp-2 | B | An edit whose text GitHub no longer returns, and that comes before the first text in the finding's form that GitHub still returns, is exempt from property 3. So deleting earlier texts exempts later edits | architect |
| fp-3 | C | No row has a body record posted in the edit's own second. Changing `>=` to `>` in the body's record check passes all 70 rows | implementer |

### fp-1 — the first edit in the finding's form

- **Current behavior:** plan item 2.2 defines the finding's edits as _"those after the first version whose text ends with a `Revision <N>` line and the stamp"_. `finding.ts` checks `saved.slice(first + 1)`. So when the issue opened with a queue text, the edit that saves the first text in the finding's form isn't checked for its revision.
- **Contract:** #447 property 3 says: _"An edit saved after Amendment k saves a body that ends with `Revision k+1` and the stamp"_. It also says: _"Edits saved before the first text that ends with a revision line and the stamp are the issue's text before it was a finding, and are checked for their editor only."_ The edit that saves that first text isn't before it.
- **Evidence:** in probe b3, a queue text has Amendment 1 posted at 09:40, then `Revision 1` saved at 09:50, then `Revision 2` saved at 10:30, then Amendment 2. The tool prints it. The same case opened at `Revision 0` (b3-control) is refused: _"saved at …09:50:00Z as r1 after Amendment 1"_ ([probes](../checks/feature-proof-probes.txt)).
  - A mutation that also checks that edit, but not the opening text, still passes all 70 rows ([mutations](../checks/feature-proof-mutations.txt) §2). So no row tells the plan's boundary from the contract's.
  - That mutation's tool prints the two open findings that opened as queue texts, #326 and #365 ([live](../checks/feature-proof-live.txt) §3). No open finding is affected today.
- **Why B:** the tool is the only check of `RD-56` properties 2 and 5, and it prints a body that #447 refuses. [`findings.md`](../../../.agents/docs/findings.md)'s _Registering_ makes this path ordinary: a finding from an `unregistered` issue is written into it as `Revision 1`, and then Amendment 1 is posted.
- **Required property:** the set of edits that the tool checks for their revision is #447 property 3's set, or #447 states the plan's set.

### fp-2 — a deleted text moves the boundary

- **Current behavior:** `first` is the first version whose `diff` isn't `null` and ends in the finding's form. Any version before it is checked for its editor alone, including a version whose text is `null`.
  - So if the earlier texts in the finding's form are deleted, the first one that GitHub still returns comes later.
  - Every edit before that one is then exempt from property 3, including the edit that saved it (fp-1), and so is property 5's edit with no text.
- **Contract:** #447 property 5 says: _"A listed edit whose saved text GitHub no longer returns fails property 3 unless it is recorded as property 4 says."_ The rule for edits before the first text in the finding's form (property 3) is stated for texts the tool can read.
- **Evidence** ([probes](../checks/feature-proof-probes.txt)):
  - **b1:** a queue text whose `Revision 1` save has no text, followed by an edit with no text after Amendment 1, prints. With the `Revision 1` text present (b1-control), the tool refuses it: _"saved at …10:30:00Z with no text after Amendment 1"_.
  - **b2:** a finding opened at `Revision 0`, whose opening and `Revision 1` texts have none, then saved as r1 after Amendment 1, prints. With both texts present (b2-control), the tool refuses it: _"as r1 after Amendment 1"_.
  - A finding opened in the finding's form keeps its boundary at the opening text unless that text itself has none.
  - No open finding has a version with no text or a `deletedAt` ([live](../checks/feature-proof-live.txt) §2).
  - I deleted no revision on GitHub. The texts with none are stub answers, which property 5 and plan item 2.4 already assume GitHub can return.
- **Why B:** as for fp-1. The deletion this needs is the one that #444's request makes likely. A quotation of the owner removed from a body stays in that body's earlier versions until those versions are deleted.
- **Required property:** an edit whose text GitHub no longer returns doesn't change which later edits property 3 checks, or #447 states how such a text places the boundary.

### fp-3 — the body's record in the edit's own second

- **Current behavior:** the body's record check compares `after.createdAt >= editedAt`, as #447 property 4's _"posted no earlier than the edit"_ requires. The rows have a record posted before the edit (refused) and records posted after it (printed), but none posted in the edit's second.
- **Evidence:** the mutation that changes the body's `>=` to `>` passes 70 of 70 rows. Probe s1, an edit with no text at 11:00:05 recorded by Amendment 2 posted at 11:00:05, prints unmutated and is refused under the mutation ([mutations](../checks/feature-proof-mutations.txt) §2). #446's own `>=` has such a row, _should print an edit that a record posted in the edit's second records_.
- **Why C:** the tool behaves as the contract requires. Only the witness is missing, and neither the plan's table nor #447's witnesses name it.
- **Required property:** a row fails when the body's record must be posted after the edit's second.

## The contract, property by property

| #447 | Result | Evidence |
| --- | --- | --- |
| 1, more versions than read | **Met.** `totalCount` above 100 is refused. The row fails under _the versions limit removed_ | rows; mutations |
| 2, every edit by the owner's account | **Met.** Each edit is checked, including those before the finding's form (probe e1, a queue text edited by `stranger`, is refused), and an absent editor is refused. Both rows fail under _the editor check removed_ | rows; probes e1; mutations |
| 3, each edit saves `Revision k+1` | **Met, except for fp-1 and fp-2.** k counts amendments posted before the edit's second. The same-second row fails under _the k test as `<=`_. The queue-text row prints and fails under _the earlier versions given the revision test_ | rows; mutations; fp-1, fp-2 |
| 4, the record line | **Met.** A record in a later amendment prints. One in an amendment posted before the edit, or in a comment that isn't an amendment, is refused, and each row fails under its mutation. The line must match exactly: CRLF line ends pass (c1), and a line with trailing spaces or a record inside other text is refused (c3, c2). The same-second boundary isn't witnessed (fp-3) | rows; probes c1–c3, s1; mutations |
| 5, an edit with no text | **Met for the edits after the boundary:** refused, and printed with its record. See fp-2 for those before it | rows; probes b1 |
| 6, every open finding prints before the merge | **Met.** The changed tool prints all 12 open findings, #414 at r5 | live §1 |
| The refusal's form | **Met.** Every failing edit is named oldest first, in one refusal, as _"as r`<n>`"_, _"with no text"_ or _"without a revision"_. The last of these fails only under its own mutation | rows; mutations |

## The plan, the rulings and the record

- **The tool's change** follows item 2's order: after the order check and the check of the last edit, before the pinned revision's. `revisionOf` replaces the body check's inline test without changing what it accepts: the 57 rows from #446 pass.
- **`findings.md`** carries the plan's two sentences word for word, in _The amendment_ and in _A fault_'s step 2. `RD-56`'s note for #447 is the architect's, on this branch.
- **The ruling's _"without a revision"_:** it has a row, and that row fails under the seventh mutation alone.
- **The ruling's body with a `lastEditedAt` and no listed versions:** no check was added, as ruled. Every open finding's newest listed version is at its `lastEditedAt` ([`checks/last-edited-versions.txt`](../checks/last-edited-versions.txt)), and I read the same counts ([live](../checks/feature-proof-live.txt) §2).
- **#414's record:** Amendment 5 was posted at `2026-12-02T19:47:29Z` with the two lines `Edited: the body at 2026-12-02T17:58:31Z` and `Edited: the body at 2026-12-02T17:58:47Z`. Both edits are earlier. The body was saved as r5 at `19:47:27Z`, after Amendment 4, so k is 4 ([live](../checks/feature-proof-live.txt) §2, §4).

## The known gap: `origin/main`'s tool and #414

**Correctly scoped.** At `645d9f52a`, `origin/main`'s tool refuses #414 with _"#414's Amendment 1 was edited at 2026-12-02T17:57:40Z"_ and prints the other 11 ([live](../checks/feature-proof-live.txt) §1).

- That refusal is #445's case: Amendment 4's `Edited: Amendment 1 at …` line is accepted only by #446's tool. It doesn't come from Amendment 5. #446's tool at `f5a134932` prints all 12, #414 at r5.
- #447 property 6 asks only that the changed tool print every open finding, and it does.
- This branch merges after #446, as the plan's _Merge order_ says. So when this branch merges, `main`'s tool is #446's.
- _Live_ step 3 of the plan still says that `origin/main`'s tool prints each finding. [`checks/live-step-3.md`](../checks/live-step-3.md) and the report say that this holds only once #446 is on `main`. The plan's sentence isn't amended, and no requirement depends on it.

## Evidence

- **Rows:** `aube exec vitest run --project repo .scripts/finding.node.test.ts` gives 70 of 70 passed. The 13 new cases are the plan's 12 rows, with the ruling's row.
- **Mutations:** I ran `body-edits-mutations.py` unchanged. Its 8 runs fail the same rows as the implementer's record, line for line: the base tool and the seven mutations. Two more of mine are in §2 of [`checks/feature-proof-mutations.txt`](../checks/feature-proof-mutations.txt).
- **Probes:** 11 cases beyond the rows, run through the test file's own stub and helpers ([`checks/feature-proof-probes.txt`](../checks/feature-proof-probes.txt)).
- **Live:** [`checks/feature-proof-live.txt`](../checks/feature-proof-live.txt).
  - Three tools on the 12 open findings.
  - Each body's versions, with no text kept.
  - #414's Amendment 5.
  - The implementer's [`live-step-3.md`](../checks/live-step-3.md) agrees, row for row.
- **Engines:** none applies. `finding.node.test.ts` is a Node test in the `repo` project, which CI runs in the `chromium` job.

## CI

`verify` 46957104231 on `c20a4f1b1` was **pending** when this record was committed:

- `static`, `docs` and `measurements` passed;
- `chromium`, which runs `finding.node.test.ts`, and `firefox` and `webkit` were pending.

Nothing is accepted until `verify` passes on this head.

## Scope

**Covered:**

- the diff `f5a134932..c20a4f1b1`: the tool, the rows, `findings.md`'s two sentences and the `checks/` readings, against #447 r0, the plan and its ruling;
- the implementer's mutations again, and two of mine;
- my probes;
- the live run of three tools;
- each open finding's body versions;
- #414's Amendment 5.

**Not covered:**

- the `RD-56` note, beyond reading that it is the architect's;
- format, lint and typecheck, which CI's `static` job ran and passed;
- whether GitHub lets the opening text's revision be deleted. Probe b2 depends on it, and b1 doesn't.

**Next:** fp-1 and fp-2 go to the architect, who decides #447's boundary. fp-3 goes to the implementer.

## Recheck at `8af1cf7e4`

**Read at `repo/finding-body-edits-1` `8af1cf7e4`,** PR #451's head, by the reviewer in slot e, at the coordinator's request. The diff read is `e5961acca..8af1cf7e4`.

- **Contract:** #447 r1, read with `node .scripts/finding.ts 447 r1`, which prints it. Its Amendment 1 cites this review at `e5961acca`.
- **Plan:** [the plan](../finding-body-edits-plan.md)'s _Ruling of 2026-12-02 on the feature proof's fp-1 and fp-2_, from `62c9f4eb2`, merged as `14cede884`. Its item 2.2, _Witnesses_ and _Live_ step 3 are amended.
- **Remediation:** `4a965d4d8`, fp-3's row and mutation; `8af1cf7e4`, the boundary, four rows, three mutations and [`checks/live-ruling-fp1-fp2.md`](../checks/live-ruling-fp1-fp2.md).
- **My readings:** [`checks/feature-proof-recheck.txt`](../checks/feature-proof-recheck.txt).

**Verdict: fp-1, fp-2 and fp-3 are resolved.** The tool's boundary is #447 r1's property 3 and item 2.2's. Each of the five rows that the ruling and fp-3 owe exists and fails under its mutation. Every open finding prints. One new finding of tier C: the header comment's sentence on the boundary doesn't describe a finding that opened in the finding's form.

### Status of the findings

| Id | Status | Evidence |
| --- | --- | --- |
| fp-1 | **Resolved** | The boundary's own edit is checked: `saved.slice(Math.max(boundary, 1))`. Probe b3, a queue text saved as r1 after Amendment 1, is now refused as _"…09:50:00Z as r1 after Amendment 1"_, as b3-control is. The row _should refuse a queue text saved as Revision 1 after Amendment 1_ is #447 r1's witness, and it fails under _the boundary's own edit exempt_ |
| fp-2 | **Resolved** | An edit with no text places the boundary, and the opening text with none doesn't: `diff === null ? index > 0 : …`. Probes b1 and b2, which printed at `c20a4f1b1`, are now refused and name each edit with no text. The two refusal rows with a `null` save as `Revision 1` fail under _a `null` edit that doesn't place the boundary_. The print row of a queue text with no opening text fails under _a `null` opening text that places it_ |
| fp-3 | **Resolved** | The row _should print a body edit that a record posted in the edit's second records_ has a `null` edit at 10:00:00 and its record in Amendment 1, posted at 10:00:00. It fails under _the body record's `>=` as `>`_ alone, and passes at `f5a134932`. Probe s1 still prints |
| fp-4 | **New**, tier C, implementer | See below |

### fp-4 — the header comment's boundary

- **Current behavior:** `finding.ts`'s header says that _"from the edit that first saves a text in the finding's form on, each edit saves the revision…"_, and that _"An edit whose text GitHub no longer returns counts as one in the finding's form there, and the opening text never does."_ For a finding that opened in the finding's form, the tool checks every edit, including any edit before the first edit that saves a text in that form. Probe n3 shows this: it opens at `Revision 0`, has an edit without a revision at 09:20 and saves `Revision 1` at 09:50. It is refused for the 09:20 edit. The header says that the 09:20 edit isn't checked. Read literally, the second sentence also says that an opening text in the finding's form doesn't count, but it does: it places the boundary at 0.
- **Contract:** #447 r1 property 3 exempts only the edits before the first text in the finding's form, and that text can be the opening text. Item 2.2 says _"the opening text included"_. The code and the comment at the boundary (_"start at the first version in the finding's form, or at the first edit whose text GitHub no longer returns"_) agree with both. The ruling names _"the header comment's sentence on it"_ as one of the changes. Before this remediation, that sentence said _"once the body has had a text in the finding's form"_, which covered this case.
- **Why C:** the tool behaves as #447 r1 requires, and nothing depends on the comment. A reader of the header gets a smaller set of checked edits than the tool checks.
- **Required property:** the header's sentence names the same boundary as item 2.2, the opening text included.

### The ruling, item by item

- **The boundary:** the code is item 2.2's text. It takes the first version that ends in the finding's form, the opening text included, or the first edit after the opening text whose `diff` is `null`, whichever comes first. It checks the edits from that version on, and never the opening text. No other check and no message changed. The rest of the `unsaved` block in `8af1cf7e4`'s diff is indentation only.
- **The four rows** are #447 r1 property 3's four new witnesses, with the stub answers that property describes. At `f5a134932` the three refusal rows fail and the print row passes, as _Witnesses_ says.
- **The three mutations** each fail the rows that the report names, and only those ([recheck](../checks/feature-proof-recheck.txt) §1).
- **_Live_ step 3:** the plan's sentence now says that `main`'s tool prints #414 only once #446 is on `main`, which closes my note on it.
- **Cases beyond the rows** ([recheck](../checks/feature-proof-recheck.txt) §2):
  - n1 is a queue text whose second version has no text. That edit and the later queue edit are both refused, and n2 prints once Amendment 1 records them. This is the ruling's choice: an edit with no text places the boundary, so every later edit is checked.
  - n4, with no opening text and `Revision 1` saved after Amendment 1, is refused as b3 is.
  - n5, with no opening text and a queue edit, prints when `Revision 2` is saved after Amendment 1. Property 3 asks for exactly that.
  - n6, a finding opened at `Revision 0` with two edits with no text, names both edits.
  - e1, a queue text edited by `stranger`, is still refused.

### Evidence

- **Rows:** `aube exec vitest run --project repo .scripts/finding.node.test.ts` gives 75 of 75 passed.
- **Mutations:** I ran `body-edits-mutations.py` unchanged. Once the timings are removed, its 12 runs (the base tool and 11 mutations) fail the same rows as [`checks/body-edits-mutations.txt`](../checks/body-edits-mutations.txt), line for line.
- **Probes:** 14 cases through the test file's own stub and helpers. b1 to e1 are earlier probes, run again, and n1 to n6 are new.
- **Live:** at `2026-12-02T20:18:41Z`, the tool at `8af1cf7e4` prints all 11 open findings, #447 at r1 and #414 at r5. #403 closed at `2026-12-02T20:01:23Z`. This matches [`checks/live-ruling-fp1-fp2.md`](../checks/live-ruling-fp1-fp2.md) row for row.
  - Each open finding's versions are by `Lodin`. None has a text that GitHub no longer returns or a `deletedAt`, so fp-2's change affects none of them.
  - #326 and #365 opened as queue texts. Their boundary edits are now checked, and both print.
- **Engines:** none applies. `finding.node.test.ts` is a Node test in the `repo` project, and CI runs it in the `chromium` job.

### CI

`verify` [46961098524](https://github.com/ausginer/material-x/actions/runs/46961098524) on `8af1cf7e4` was **pending** when this record was committed:

- `scope`, `static`, `docs` and `measurements` passed;
- `chromium`, which runs `finding.node.test.ts`, was in progress, and so were `firefox` and `webkit`.

Nothing is accepted until `verify` passes on this head.

### Scope

**Covered:**

- the diff `e5961acca..8af1cf7e4`: the tool, the rows, the mutation script and its output, the report and the live reading, read against #447 r1 and the ruling;
- the mutations, run again;
- my probes, run again, and six new ones;
- the live run on every open finding;
- each open finding's body versions.

**Not covered:**

- the ruling's merits, and #447 r1's text beyond what the tool must do. Those are the architect's;
- format, lint and typecheck, which CI's `static` job ran and passed;
- the report's prose, beyond its claims about rows, mutations and the live run.

**Next:** fp-4 goes to the implementer. Acceptance waits for `verify` on `8af1cf7e4`.
