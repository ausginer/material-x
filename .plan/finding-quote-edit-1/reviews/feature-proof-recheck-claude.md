# The finding tool's amendment-edit exception — recheck of fp-1 and fp-2

**Read at `repo/finding-quote-edit-1` `9c864491a`,** PR #446 for #445, by the reviewer in slot h, on the coordinator's request. The [feature proof](feature-proof-claude.md) was written by another reviewer at `14d39463f`. **Subject:** its fp-1 and fp-2 only, against the architect's rulings at `770df5ba5`: [the plan](../finding-quote-edit-plan.md)'s _The feature proof's rulings_ and _The remediation, for the implementer_. **Implementer's record:** [`checks/remediation-mutations.py`](../checks/remediation-mutations.py), [`checks/remediation-mutations.txt`](../checks/remediation-mutations.txt) and [`checks/remediation-live.md`](../checks/remediation-live.md). **CI:** `verify` [46942018516](https://github.com/ausginer/material-x/actions/runs/46942018516) on `9c864491a`.

**Verdict: fp-1 and fp-2 are repaired as the rulings require.**

- **fp-1:** an earlier edit that is unrecorded, or that another or an absent account made, is refused even after a later recorded edit by the owner's account.
- **fp-2:** a record posted before the edit it names is refused, and a record posted in the edit's own second is accepted, as the ruling allows.
- This recheck has no findings.

## fp-1 — each edit is checked

| Ruling | Result | Evidence |
| --- | --- | --- |
| Each edit GitHub lists for an amendment is checked, and not only the last | **Met.** `.scripts/finding.ts` reads `userContentEdits(first: 100)` and checks each version except the oldest, oldest first, for a record and for the owner's account | the diff; rows; mutation _only the newest edit is checked_ |
| An earlier edit without a record is refused when the last edit has one | **Met.** The row passes, and fails under that mutation. Probes q1 and q2 refuse it for `10:05`, whether the earlier editor was another account or the owner's, and with a further amendment after | rows; [probes](../checks/recheck-probes.txt) q1, q2 |
| An earlier recorded edit by another account, or an absent one, is refused with the account | **Met.** The two rows pass, and fail under _only the newest edit_ and under _editor: any editor_. Probe q3, the middle of three recorded edits by another account, is refused for that edit | rows; probes q3 |
| Both edits by the owner's account and both recorded: printed | **Met,** with the row. Probe q6 also prints when each edit's record is in a different amendment, each posted after its edit | rows; probes q6 |
| More than 100 versions refused, and a `lastEditedAt` that isn't listed refused | **Met.** Each row fails under its own mutation | rows; mutations |

The repair rests on GitHub listing versions newest first, with the oldest as the posted text. I read this live for #414 and the 12 open tiered findings. Each of the 6 edited bodies or comments lists its newest version at its `lastEditedAt`, and its oldest at its `createdAt` by its author ([live](../checks/recheck-live.txt) §1). #414's Amendment 1 is the only edited amendment among them.

## fp-2 — a record counts only from no earlier than the edit

| Ruling | Result | Evidence |
| --- | --- | --- |
| A record counts only in an amendment posted no earlier than the edit's second | **Met.** `after.createdAt >= editedAt`, with GitHub's whole-second times compared as text, as the body's check compares them | the diff |
| The proof's probe p1, a record posted before the edit, is refused | **Met.** The row passes, and fails under _the record's posting time isn't compared_. Probe q4 is refused when the record is one second early | rows; probes q4 |
| A record posted in the edit's own second is printed | **Met,** with the row | rows |
| "Later" is also a place in the order | **Met.** The two order rows each gained a same-second case. Those cases are the only rows that fail under _order: a record in any amendment_, so the order check is witnessed apart from the time check | mutations |
| A record added by editing an amendment posted before the edit doesn't count | **Met.** Probe q8 is refused for the original edit, though the added record's own edit is recorded. Probe q7, an earlier edit recorded only by an amendment posted before it, is refused. Probe q5, a pre-dated record together with a later valid one, is printed | probes q5, q7, q8 |

## Evidence

- **Rows, unmutated:** `aube exec vitest run --project repo .scripts/finding.node.test.ts` gives 57 of 57 passed.
- **Mutations:** I ran `remediation-mutations.py` unchanged. Each of its 10 runs fails the same rows as the implementer's record: the base tool, the remediation's five mutations, and the plan's four mutations again ([`checks/recheck-mutations.txt`](../checks/recheck-mutations.txt)). None is read from the implementer's record only.
- **Probes:** 8 cases beyond the rows, run through the test file's own stub and helpers ([`checks/recheck-probes.txt`](../checks/recheck-probes.txt)).
- **Live** ([`checks/recheck-live.txt`](../checks/recheck-live.txt) §2): `node .scripts/finding.ts` at the head prints #414 at r4. For each of the 12 open tiered findings, its output and exit code equal those of `bc9ca554a`'s tool. That agrees with [`checks/remediation-live.md`](../checks/remediation-live.md).
- **Engines:** none applies. `finding.node.test.ts` is a Node test in the `repo` project.
  - **Correction to the feature proof:** the proof says CI runs this file in `static`. `static` runs format, lint and the two typechecks. The `repo` project runs in the `chromium` job, which runs every project.

## CI

`verify` 46942018516 on `9c864491a`: **pending** when this record was committed.

- `scope`, `static`, `docs` and `measurements` passed.
- `chromium`, which runs `finding.node.test.ts`, and `firefox` and `webkit` were in progress.
- Acceptance waits for `verify` to pass on this head.

## Scope

**Covered:**

- fp-1 and fp-2 against the rulings: the tool's diff, the added and changed rows, the mutations, my probes, GitHub's version order read live, and the tool's live output.

**Not covered:**

- fp-3 and pre-1 (#447).
- `findings.md`'s and `RD-56`'s new text, beyond what the rulings quote.
- Format, lint and typecheck, which CI's `static` job ran and passed.
