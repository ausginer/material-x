# The finding tool accepts an amendment edited to remove a quotation of the owner — feature proof

**Reviewed 2026-12-02 by the reviewer, in slot e, on `repo/finding-quote-edit-1`,** for #445 and PR #446, requested by the coordinator. **Files read at `bc9ca554a`,** detached.

- **Records:** the [plan](../finding-quote-edit-plan.md), [`findings.md`](../../../.agents/docs/findings.md)'s _The amendment_ and _A fault_ at `9f0d6e258`, and [`repo:RD-56`](../../decisions/RD-56.md)'s note of 2026-12-02, which amends properties 2 and 5.
- **Commits:** `9f0d6e258` the rule and the plan, `fd2253800` the tool and its rows, and `bc9ca554a` the live readings.
- **Live subject:** #414, read with `gh api graphql` on 2026-12-02 after Amendment 4 ([issuecomment-7354199094](https://github.com/ausginer/material-x/issues/414#issuecomment-7354199094)).

## Verdict

**The tool does what the plan and `RD-56`'s note say.** All 6 of the plan's witness rows exist and pass. Each mutation that the plan names fails its rows. #414 prints at r4 with the branch's tool, and the tool at `main` refuses it.

**The exception can't be used for the four cases that the coordinator named:**

- an edit whose last editor is another account, or an absent one;
- a second edit after a recorded one;
- a record in the edited amendment itself, or in an earlier one;
- a record in a comment that isn't an amendment, or in another account's amendment.

**Two edits pass without a record:**

- **An earlier edit (fp-1).** The contract checks only an amendment's last edit and its last editor. So an earlier edit, unrecorded or made by another account, passes once the owner's account makes a later edit that an amendment records. That contradicts _"A second edit needs a record of its own"_ and `RD-56`'s _"the tool still refuses one that nobody recorded"_. Before this branch, the tool refused every edited amendment.
- **An edit made after its record (fp-2).** "Later" is a place in the order, not a time. So a record posted before the edit it names passes. This needs an edit at the exact second that the record names.

Both are contract calls, routed to the architect. They are not defects of the implementation.

**The plan misdates the body's quotation removal (fp-3), and it doesn't change the result.** The removal was an edit under Revision 2 at `2026-12-02T17:58:31Z`, not revision 3's edit at `18:06:07Z`. #414's Amendment 4 states it correctly: _"in an edit before revision 3"_. The error is only in the plan's account. The same edit shows a gap that predates this branch: the check of the body's time can't see a body edit once a later amendment exists (pre-1, proposed).

**`verify`: pending.** Run 46938145364 on `bc9ca554a` is in progress. Its `scope` job and `system-deps` jobs have passed, and `static`, `chromium`, `firefox`, `webkit`, `docs` and `measurements` haven't finished.

## Scope

**Covered:**

- `.scripts/finding.ts`'s change against the plan's _The tool's change_ and `RD-56`'s property 5.
- Its rows against the plan's _Witnesses_.
- The plan's mutations.
- The coordinator's laundering cases: another account, a second unrecorded edit, a record placed before the edit, and a record in a non-amendment comment.
- Both live readings of #414.
- #414's full edit history, of the body and of each comment.
- `findings.md`'s and `RD-56`'s text against the tool.
- Format, lint and typecheck of the two `.ts` files, links, and `git diff --check`.

**Not covered:**

- Whether the edits removed only quotations. The record line names an edit and not its content, and no instrument can check that.
- `work-queue.md`'s sentence on quoting the owner, which is #444's.

**Engines:** none applies. `finding.node.test.ts` is a Node test in the `repo` project, and the engines rule's three-engine repetition is for browser files. CI runs it in `static`.

## Findings

### fp-1 — An earlier edit of an amendment passes without a record when a later edit is recorded

- **Tier:** B, an instrument that the repository relies on is unsound. This is a design finding, routed to the architect: the contract fixes _its last edit_, and the tool implements that.
- **Current behaviour:**
  - The tool reads each comment's `lastEditedAt` and `editor` (`.scripts/finding.ts:38`).
  - It requires a later amendment's line `Edited: Amendment <n> at <lastEditedAt>`, and requires `editor` to be the owner's account (`:189`–`:206`).
  - The contract says the same: `RD-56` property 5 says _"a later amendment records its last edit"_. `findings.md` says _"a later amendment records its last edit that way"_. The plan's item 2 says _"the owner's account made its last edit"_.
- **Why it is a problem:**
  - `findings.md` says _"A second edit needs a record of its own"_. `RD-56`'s _Why_ says the record line keeps _"no change of an amendment is silent, and the tool still refuses one that nobody recorded"_.
  - An earlier edit gives the tool nothing to read once a later edit exists, so that earlier edit is silent and passes. This holds whether the earlier edit was unrecorded or made by another account.
  - At `main`, the tool refused every amendment with a `lastEditedAt`, so such an edit could not pass before this branch.
- **Evidence:**
  - The tool's query asks only for the last edit's time and editor. The tool and its messages read `editor` as the last edit's editor (_"was last edited by"_).
  - Two different histories give the same answer to that query: an amendment edited once by the owner's account at 10:10, and one edited at 10:05 by another account, or unrecorded by the owner's, and again at 10:10 by the owner's. The row _should print an edited amendment that a later amendment records_ (fixture `RECORDED`) is that answer, and it passes.
  - GitHub keeps every edit with its time and editor. In #414, `userContentEdits` lists two entries for Amendment 1: the creation at `2026-12-01T17:12:58Z`, and the edit at `2026-12-02T17:57:40Z` by the owner's account ([`checks/feature-proof-414-edits.txt`](../checks/feature-proof-414-edits.txt)).
  - #414 itself is sound: Amendment 1 has one edit, which Amendment 4 records.
- **Required property:** the tool refuses an amendment if any of its edits was made by another account or has no record. If the architect decides otherwise, `findings.md` and `RD-56` drop the claims that it does.

### fp-2 — A record that was posted before the edit it names is accepted

- **Tier:** B, lowest priority. This is a design finding, routed to the architect with fp-1.
- **Current behaviour:**
  - A record is accepted from any amendment placed after the edited one in the comment order (`amendments.slice(index + 1)`, `:195`).
  - The tool doesn't compare that amendment's `createdAt` with the edit's time. The plan defines "later" as _"by its place in the order"_.
- **Why it is a problem:**
  - `findings.md` says _"The next amendment records the edit"_, and `RD-56` says the record keeps an edit from being silent.
  - A record posted before the edit names an edit that hadn't happened yet. So the record isn't evidence of the edit that was made.
  - Reaching this needs an edit that lands at the whole second the record already names, so only a deliberate edit reaches it.
- **Evidence:** probe p1 ([`checks/feature-proof-probe.txt`](../checks/feature-proof-probe.txt)). Amendment 1 was edited at `12:00:00` by the owner's account. Amendment 2 was created at `11:00:05` with `Edited: Amendment 1 at …T12:00:00Z`. The tool prints the issue and exits 0.
- **Required property:** an edit is accepted only on a record made after the edit. Otherwise, the contract states that the order alone is enough.

### fp-3 — The plan dates the body's quotation removal to revision 3's edit, which removed none

- **Tier:** C, the record only. The tool, the rule and #414's state are unaffected.
- **Current behaviour:**
  - The plan's _What fails_ says the body's last edit at `2026-12-02T18:06:07Z` _"also removed quotations of the owner from two lines"_.
  - Its _#414's recording amendment_ asks Amendment 4 to say _"revision 3's edit of the body removed quotations of the owner"_.
- **Why it is a problem:**
  - Both statements are wrong about #414's history. `RD-56`'s note links the plan as the place that holds the tool's change, so the record keeps this misdating.
  - Amendment 4 as posted is correct: _"in an edit before revision 3, and Amendment 3 doesn't say so"_. The coordinator relayed that Architect B made the same observation.
- **Evidence:** #414's `userContentEdits`, by line, with no text copied ([`checks/feature-proof-414-edits.txt`](../checks/feature-proof-414-edits.txt)):
  - **`17:58:31Z`** changes the answers to Q1 and Q2, which held the quotations, and adds a blank line.
  - **`17:58:47Z`** removes that blank line.
  - **`18:06:07Z`** changes _Not read_, adds Q3's answer, and changes `Revision 2` to `Revision 3`. It removes no quotation.
- **Required property:** the plan's account of #414 agrees with GitHub's edit history.

### pre-1 — An unnumbered body edit is invisible once a later amendment exists (predates this branch)

- **Tier:** B. It predates this branch and is not repaired by it. It is proposed to the architect as an issue, to weigh with fp-1.
- **Current behaviour:** the tool compares only the body's last `lastEditedAt` with the last amendment's `createdAt` (`:223`).
- **Why it is a problem:**
  - #414's body was changed at `17:58:31Z` under Revision 2, after Amendment 2. At that moment the tool refused #414.
  - Amendment 3 at `18:06:08Z` made it pass again, although Amendment 3 doesn't mention that edit. Amendment 4 recorded it later.
  - `findings.md` says a quotation that _"a change of the body removes is recorded by that change's amendment"_, and the tool can't hold that for an edit that had no amendment.
- **Evidence:** [`checks/feature-proof-414-edits.txt`](../checks/feature-proof-414-edits.txt).
- **Required property:** every change of the body is a numbered change with its amendment, or the tool refuses. Otherwise, the architect states that only the last edit is checked.

## Evidence

**Unmutated, at `bc9ca554a`:** `aube exec vitest run --project repo .scripts/finding.node.test.ts` gives 46 of 46 passed.

**Mutations:** I repeated all of them with the implementer's script. The results match its record ([`checks/feature-proof-mutations.txt`](../checks/feature-proof-mutations.txt), and the implementer's [`checks/finding-mutations.txt`](../checks/finding-mutations.txt)). None is read only from the implementer's record.

| Run | Rows that fail |
| --- | --- |
| the tool at `9f0d6e258` (`main`'s tool) | _should ask GitHub once_ (the query), _should print an edited amendment that a later amendment records_, and the two _recorded amendment that … edited_ rows |
| time match: any time of Amendment N | _should refuse a record that names another time than the amendment's last edit_ |
| order: a record in any amendment | _a record in the edited amendment itself_ and _in an earlier amendment_ |
| amendment-only source: a record in any comment | those two rows, and _a record in a comment that is not an amendment_ and _in another account's amendment_ |
| editor: any editor | _a recorded amendment that stranger edited_ and _that an absent account edited_ |

The plan's table says the two editor rows pass before the change. At `9f0d6e258` they fail, because their expected message is the new one. They witness the change directly, which is stronger than the plan asked.

**Cases that are refused, with the row or reasoning:**

| Case | Refused by |
| --- | --- |
| last editor another account, or absent | the editor rows, and the editor mutation |
| a second edit after a recorded one | the time-match row: `lastEditedAt` moves, and the record no longer matches |
| a record in the edited amendment, or an earlier one | the order rows |
| a record in a non-amendment comment, or another account's amendment | `amendmentsOf`'s author and heading filter, and the source rows |
| a record in a later amendment that was itself edited to add it | the loop checks every amendment, so that edit needs its own record from a still later amendment |

**Live:**

- `node .scripts/finding.ts 414` at `bc9ca554a` exits 0, and its first line is `#414 r4 tier:A OPEN https://github.com/ausginer/material-x/issues/414`.
- `be07abc74`'s `finding.ts`, written out with `git show`, exits 1 with `#414's Amendment 1 was edited at 2026-12-02T17:57:40Z`.
- Both agree with [`checks/live-readings.md`](../checks/live-readings.md).

**Static:**

- `oxfmt --check` passes on the two `.ts` files and the four changed Markdown files.
- `oxlint` and `eslint` pass on the two `.ts` files.
- `tsc --noEmit -p tsconfig.json` passes; it includes `.scripts`.
- `git diff --check be07abc74..bc9ca554a` is clean.
- The plan's and `RD-56`'s links and `findings.md`'s `#the-amendment` anchor resolve. I checked them by hand against the tree.

## Next

- **The architect:** decide fp-1 and fp-2, which are contract calls on `RD-56` properties 2 and 5, correct fp-3 in the plan, and weigh pre-1 for an issue.
- **Acceptance** waits on `verify` 46938145364 at `bc9ca554a`.
