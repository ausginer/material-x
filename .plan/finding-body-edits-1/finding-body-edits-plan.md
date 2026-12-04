# The finding tool checks every edit of a finding's body, and not only the last

**Planned 2026-12-02 by the architect, on `repo/finding-body-edits-1`,** for #447, requested by the coordinator. The contract is #447 r0, read with `node .scripts/finding.ts 447` at `f5a134932`, because the prompt pinned no revision. It names [`repo:RD-56`](../decisions/RD-56.md) properties 2 and 5, read at `f5a134932`. This plan restates no property of either and names #447's by number. **Ready for an implementer.** Since the [ruling on the feature proof](#ruling-of-2026-12-02-on-the-feature-proofs-fp-1-and-fp-2), the contract is #447 r1.

## The branch

**Stacked on #446,** `repo/finding-quote-edit-1` at `f5a134932`, and not folded into it:

- **The fix builds on #446's code and rule.** It reads the body's versions with the same `userContentEdits` connection that #446 reads for each amendment. Its record line, `Edited: the body at <time>`, is #446's `Edited: Amendment N at <time>` for the body, and `findings.md`'s _The amendment_ and _A fault_ state it beside #446's paragraph.
- **It isn't folded into #446,** because #446 is a finished unit: its feature proof and recheck are done, and it closes #445. #447 is a finding of its own, with its own witnesses and a live step on every open finding (property 6). Folding it in would reopen #446's review for a change that #446's own record already separates (`RD-56`'s note of 2026-12-02 on `fp-1`, `fp-2` and `pre-1`).
- **Merge order:** #446 first, as [Stacks](../../.agents/docs/agent-workflow.md#stacks) says. This branch's pull request has `repo/finding-quote-edit-1` as its base until then.

## Readings

1. **GitHub returns each saved text of the body.** The issue's `userContentEdits` lists its versions newest first, each with `editedAt`, `editor`, `deletedAt` and `diff`, and `diff` is the whole text saved at that edit. The oldest entry is the opening text: its `editedAt` is the issue's creation. Read on #414 ([reading](checks/414-body-versions.txt)), with no text kept but each version's last two lines.
2. **#414 under #447 property 3:** two edits fail, at `2026-12-02T17:58:31Z` and `2026-12-02T17:58:47Z`, each saved under `Revision 2` after Amendment 2. The other five pass ([reading](checks/414-body-versions.txt), its last table). That is #447's _What happens_.
3. **The tool at `f5a134932`** checks the body's editor and the time of its last edit (`finding.ts`, after the tier check and after the order check), and reads no version of the body.

## The tool's change

In `.scripts/finding.ts`:

1. **The query reads the body's versions:** the issue's `userContentEdits(first: 100)`, with `totalCount` and, for each, `editedAt`, `editor { login }` and `diff`. The test's copy of the query, `QUESTION` in `.scripts/finding.node.test.ts`, changes with it.
2. **The checks, in this order, after the order check and before the pinned revision's:**
   1. **More versions than read** (#447 property 1): `totalCount` above 100 refuses, as `VERSIONS_LIMIT` does for an amendment.
   2. **The edits** are the versions without the oldest, oldest first. **The boundary** is the earlier of two versions: the first version whose text ends with a `Revision <N>` line and the stamp, by the body check's own test of an ending, the opening text included; and the first edit whose `diff` is `null`, the opening text excluded. **The finding's edits** are the edits from the boundary on, the boundary itself included when it is an edit. An earlier edit is the issue's text before it was a finding. The opening text is never one of the finding's edits ([ruling](#ruling-of-2026-12-02-on-the-feature-proofs-fp-1-and-fp-2)).
   3. **The editor** (#447 property 2): every edit, the earlier ones included, was made by the owner's account. An absent editor refuses.
   4. **The revision** (#447 properties 3 to 5), for each of the finding's edits: k is the number of amendments posted before the edit's second, `createdAt < editedAt` in the tool's text comparison of times. The edit passes when its saved text ends with `Revision <k+1>` and the stamp. An edit whose `diff` is `null` has no text, and fails this test. A failing edit passes when an amendment posted no earlier than it, `createdAt >= editedAt`, has a line of its own that is exactly `Edited: the body at <editedAt>`, after `normalize`. Any amendment counts: a body edit has no place in the order of amendments.
   5. **One refusal names every failing edit,** oldest first, by time, with the k it needed: _"#N's body was saved at `<time>` as r`<saved>` after Amendment `<k>`; …"_, _"with no text"_ for a `null` text, or _"without a revision"_ for a text that doesn't end with a `Revision` line and the stamp ([ruling](#ruling-of-2026-12-02-on-the-live-step-and-the-implementers-cases)). The witness for #447's first row needs only the first time, and a repair needs them all, because one amendment records them all (_The rule's text_ below).
3. **What stays:** the check of the body's editor and of the time of its last edit, both as they are. The second refuses an edit after the last amendment in the same cases as item 2.4 does, and its message is the one that the rows already read. The output doesn't change: a record line is printed with its amendment's text.

The header comment says that each edit of the body is checked, and how a record passes one.

## The rule's text

The implementer writes these in `.agents/docs/findings.md`, and they are #447 property 4's text:

- **_The amendment_,** after #446's paragraph on a quotation of the owner: _"**A body edit that removed a quotation of the owner without its amendment** is recorded by the next amendment, with a line of its own that is exactly `Edited: the body at <time>`, where `<time>` is the edit's time as GitHub gives it and as the tool's refusal prints it. The amendment says that the edit removed a quotation of the owner at the owner's request, and quotes none of the removed text. The tool accepts a body edit that doesn't save the next revision only with that line, in an amendment posted no earlier than the edit."_
- **_A fault_,** in step 2, after _"Amendment R names the fault and quotes any text that would be lost."_: _"It also has the line `Edited: the body at <time>` for each body edit that the tool refuses once step 3 is done, the edit of step 1 included."_

`RD-56`'s dated note of 2026-12-02 for #447 records the rule. It is on this branch.

## Witnesses

Rows in `.scripts/finding.node.test.ts`, with its stub `gh`. The rows with the tool at the base are read on `f5a134932`.

| Row | #447 property | At the base | After |
| --- | --- | --- | --- |
| A body saved under `Revision 2` after Amendment 2, then saved as `Revision 3` before Amendment 3, is refused, and the message names the first edit's time | 3 | Prints | Refused |
| A body edited by another account, then edited again later by the owner's account, is refused, and the message names that account and the edit's time | 2 | Prints | Refused |
| A body with an edit whose editor is absent is refused | 2 | Prints, when a later edit is the owner's | Refused |
| A body with more listed versions than the tool reads is refused | 1 | Prints | Refused |
| A queue text edited before `Revision 1`, then saved as `Revision 1` before Amendment 1, prints | 3 | Prints | Prints |
| The first row, with `Edited: the body at <first edit's time>` in Amendment 3, prints | 4 | Prints | Prints |
| The first row, with the record in Amendment 2, which precedes the edit, is refused | 4 | Prints | Refused |
| The first row, with the record in a comment that isn't an amendment, is refused | 4 | Prints | Refused |
| A body edit whose saved text is `null` is refused, and prints with its record | 5 | Prints | Refused, then prints |
| A body edited in the same second as the amendment that follows it, saved under that amendment's revision, prints | 3 | Prints | Prints |
| Two failing edits are named in one refusal, oldest first | the refusal's form | — | Refused |
| A finding's edit whose saved text doesn't end with a `Revision` line and the stamp is refused, and the refusal names it _"without a revision"_ | 3, the refusal's form | Prints | Refused |
| A queue text, then Amendment 1, then the body saved as `Revision 1`, is refused, and the refusal names that edit as r1 after Amendment 1 | 3 | Prints | Refused |
| A queue text whose save as `Revision 1` has no text, before Amendment 1, then an edit with no text after Amendment 1, is refused, and the refusal names both edits _"with no text"_ | 3, 5 | Prints | Refused |
| A finding opened at `Revision 0`, whose opening text and whose save as `Revision 1` have no text, then saved as `Revision 1` after Amendment 1, is refused, and the refusal names both edits | 3, 5 | Prints | Refused |
| A queue text whose opening text has none, edited as a queue text, then saved as `Revision 1` before Amendment 1, prints | 3 | Prints | Prints |

**Mutations,** each run against the changed tool and committed with its output in `checks/`, as #446's [`remediation-mutations.py`](../finding-quote-edit-1/checks/remediation-mutations.py) is: the k test as `<=`, the record's `>=` as any time, the record from any comment, the editor check removed, the versions limit removed, the earlier versions given the revision test, the boundary's own edit exempt, a `null` edit that doesn't place the boundary, and a `null` opening text that places it. Each fails at least one row.

**Live** (#447 property 6), committed in `checks/` with the commands:

1. The implementer runs the changed tool on every open issue with a `tier:` label, with `gh issue list` as `findings.md` §Searching gives it, and lists each refusal. It changes no issue.
2. The implementer stops and returns the list. The architect posts the records: on #414, an amendment with the two lines of reading 2, which says that the two edits are the change that Amendment 4 states, and the body's next revision with no other change. Each other refusal that is a body edit gets the same, once the architect has read its versions. A refusal that isn't a body edit is a finding's fault, and the architect repairs it under _A fault_ or reports it.
3. The implementer runs the tool on every open finding again, and each prints at its current revision. Once #446 is on `main`, `main`'s tool prints each of them too, because a record amendment is an ordinary amendment. Until then `main`'s tool refuses #414 for the edit of its Amendment 1, which is #445's case, and which #446's tool accepts by the record in #414's Amendment 4 ([reading](checks/feature-proof-live.txt) §1).

## Stopping boundary

The implementer stops and returns to the architect if:

- **the live run finds a refusal** (step 2 above), before anything is posted;
- **GitHub's `diff` isn't the whole saved text** for a version, in a reading of any open finding, or `editedAt` isn't unique among a body's versions;
- **a row of #446** that passes at `f5a134932` fails.

## Size

Not measured: `.scripts/` ships nothing. The query reads at most 100 versions of the body, each up to the body's length.

## What the unit delivers

On this branch, one pull request with `Closes #447` and `repo/finding-quote-edit-1` as its base until #446 merges:

- `.scripts/finding.ts` and `.scripts/finding.node.test.ts`;
- `.agents/docs/findings.md`'s two sentences;
- the mutation run and the live readings in `checks/`, and a report in this directory;
- the architect's acceptance on #447 before the merge, as `findings.md` §Closing says.

## Out of scope

- **A comment's own text history:** #446 reads each amendment's edits and not their texts. An amendment's text is checked by its stamp and its record lines alone.
- **Edits of the title and of the labels.** GitHub keeps no versions of either, and #447 names neither.

## Record entries

- **`repo:RD-56`** — a dated note of 2026-12-02 for #447: `findings.md` gains the body's record line. No property changes, as #446's note says.

## Ruling of 2026-12-02 on the live step and the implementer's cases

**Ruled by the architect** on the implementer's report and its live reading ([`live-p6.md`](checks/live-p6.md)) at `349ff5603`, relayed by the coordinator.

- **The live step's record is posted.** The changed tool refused #414 alone, for its edits at `2026-12-02T17:58:31Z` and `2026-12-02T17:58:47Z`. The architect read #414's saved texts before posting: the first edit removed the quotations of the owner from the body's answers to Q1 and Q2 and left a blank line at the end, and the second removed that line. Nothing else changed in either. On 2026-12-02 the architect edited #414's body to `Revision 5` with no other change, and posted [Amendment 5](https://github.com/ausginer/material-x/issues/414#issuecomment-7356727373), with the two `Edited: the body at <time>` lines and no quotation of the owner. The changed tool and the tool at `f5a134932` each print #414 at r5. The other 11 open findings print, so _Live_ step 3 is the implementer's next run.
- **A finding's edit whose saved text doesn't end in the finding's form is named _"without a revision"_.** Accepted. #447 property 3 refuses that edit, because its text doesn't end with `Revision <k+1>` and the stamp, and a repair records it as it records any other. The wording tells the repairer that the text has no revision line, which _"as r`<saved>`"_ can't. Item 2.5 names it, and one row is owed, in _Witnesses_.
- **A body with a `lastEditedAt` and no listed versions passes the version checks.** Accepted, with no check added. #447 property 1 checks each edit that GitHub lists, and refuses only a list longer than the tool reads. An edit at the body's `lastEditedAt` is checked whether it is listed or not: its editor by the body's `editor`, its time against the last amendment's, and its text by the body's own revision. An amendment's unlisted edit had none of those checks, so #446 refuses it. Every edited open finding lists its versions, the newest at its `lastEditedAt`, and every unedited one has no `lastEditedAt` and none listed ([reading](checks/last-edited-versions.txt)), so no open finding has such a body. #447 isn't amended.

## Ruling of 2026-12-02 on the feature proof's fp-1 and fp-2

**Ruled by the architect** on the feature proof at `e5961acca` ([review](reviews/feature-proof-claude.md), its [probes](checks/feature-proof-probes.txt), [mutations](checks/feature-proof-mutations.txt) and [live reading](checks/feature-proof-live.txt)), relayed by the coordinator. #447 is amended to r1: property 3's boundary for a text that GitHub no longer returns, and its witnesses.

- **fp-1 is accepted: the plan departs from #447, and the tool follows #447.** Property 3 exempts the edits saved before the first text in the finding's form, and the edit that saves that text isn't one of them. Item 2.2 is amended: the boundary's own edit is one of the finding's edits, and the opening text still isn't, because it isn't an edit. `findings.md`'s _Registering_ saves `Revision 1` before Amendment 1, and _A frozen entry_ does the same, so the ordinary paths pass. The reviewer's mutation that checks that edit prints every open finding, #326 and #365 among them ([live reading](checks/feature-proof-live.txt) §3). No amendment of #447 is needed for fp-1, but r1 adds its witness.
- **fp-2 is accepted, by an amendment of #447.** Property 3 places the boundary at a text, and says nothing of a text that GitHub no longer returns. So the tool can't tell a deleted queue text from a deleted text in the finding's form. #447 r1 states the case: an edit whose text GitHub no longer returns counts as a text in the finding's form for the boundary. So that edit and every later one are checked, and property 5 refuses each edit with no text unless it is recorded. The opening text doesn't count when GitHub no longer returns it. It is never checked, and the edits after it show by their own texts whether they were queue texts. So no edit in the finding's form becomes exempt by a deletion, and no queue text needs a record because its opening text was deleted.
- **What the implementer changes:** `finding.ts`'s boundary, as item 2.2 now says, and the header comment's sentence on it. No other check changes, and no message changes.
- **The rows owed:** the four new rows of _Witnesses_, fp-3's row, which the implementer is already adding, and the three new mutations. Then _Live_ step 1 is run again with the changed tool, and every open finding prints, #447 at r1 among them. That run is committed in `checks/`.
- **The reviewer's note on _Live_ step 3:** the sentence on `origin/main`'s tool is amended. `main`'s tool prints #414 only once #446 is on `main`.

## Revisions

- **2026-12-02** — written.
- **2026-12-02, the ruling on the live step and the implementer's cases** ([above](#ruling-of-2026-12-02-on-the-live-step-and-the-implementers-cases)). Until then, item 2.5 named _"as r`<saved>`"_ and _"with no text"_ alone, and _Witnesses_ had no row for _"without a revision"_.
- **2026-12-02, the ruling on the feature proof's fp-1 and fp-2** ([above](#ruling-of-2026-12-02-on-the-feature-proofs-fp-1-and-fp-2)), with #447 amended to r1. Until then:
  - item 2.2 said _"**The edits** are the versions without the oldest, oldest first. **The finding's edits** are those after the first version whose text ends with a `Revision <N>` line and the stamp, by the body check's own test of an ending. An earlier one is the issue's text before it was a finding. The opening text counts as that first version when it ends that way."_;
  - _Witnesses_ had no rows for an issue that opened with a queue text and saved `Revision 1` after Amendment 1, or for an edit or an opening text with no text before the boundary, and its mutations ended _"and the earlier versions given the revision test"_;
  - _Live_ step 3 ended _"The tool at `origin/main` prints each of them too, because a record amendment is an ordinary amendment."_

## Acceptance of #451, 2026-12-02

**Accepted by the architect at `82da4e113`,** the head of #451, against #447 r1 and `repo:RD-56` properties 2 and 5 as they read at that commit. The coordinator asked for it, in slot e. The comment _Accepted for closure at `82da4e113`, revision 1_ is on [#447](https://github.com/ausginer/material-x/issues/447#issuecomment-7358178481), as [findings.md](../../.agents/docs/findings.md#closing) says. #451 says `Closes #447`.

**What it rests on:**

- **`verify` run 46963290270 passed at `82da4e113`,** with every job.
- **The [feature proof](reviews/feature-proof-claude.md) at `c20a4f1b1`** found fp-1 to fp-3. The [ruling](#ruling-of-2026-12-02-on-the-feature-proofs-fp-1-and-fp-2) amended #447 to r1 for fp-1 and fp-2. The recheck at `8af1cf7e4` finds the three resolved, with each owed row failing under its mutation, and found fp-4, tier C, in the header comment.
- **`82da4e113` fixes fp-4** and changes only `finding.ts`'s header comment. It now says that the finding's edits start at the first text in the finding's form, the opening text included, or at an earlier edit whose text GitHub no longer returns. That is item 2.2's boundary and #447 r1 property 3's.
- **Read by the architect at `82da4e113`** ([readings](checks/acceptance-readings.txt)):
  - `finding.node.test.ts` passes 75 of 75 rows;
  - the changed tool prints all 11 open findings, #447 at r1 and #414 at r5, which is #447 property 6;
  - `findings.md` has the line `Edited: the body at <time>` in _The amendment_ and in _A fault_'s step 2, which is #447 property 4's text;
  - `RD-56`'s note for #447 is on the branch, and no property of `RD-56` changed.
- **#447's comments:** Amendment 1 alone, so no comment of the owner's is unrecorded.

**After #446 merges.** #451's base is `repo/finding-quote-edit-1`, and GitHub retargets #451 to `main` when #446 merges. `main` takes #446 as one squashed commit, so #451's branch then takes `main` with a conflict in its four shared files: `finding.ts`, `finding.node.test.ts`, `findings.md` and `RD-56.md` ([readings](checks/acceptance-readings.txt) §3). `main` changed none of them after the branch's merge base, so #451's side of each conflict is the resolution. The acceptance holds across that update when:

- #446 merges at `f5a134932`, its head today and an ancestor of `82da4e113`;
- after the update, the four files are as they are at `82da4e113`, and every other difference comes from `main`;
- `verify` passes on the updated head;
- the tool on the updated head prints every open finding, as #447 property 6 asks before the merge. A refusal goes to the architect.

Otherwise the acceptance is given again. A later amendment of #447, or a change of `RD-56` properties 2 or 5, needs a new one, as findings.md says.

**Open, beyond the unit:** none. No new finding.

**Next:** the owner merges #446. Then the coordinator brings `main` into #451's branch under the conditions above, and the owner merges #451.
