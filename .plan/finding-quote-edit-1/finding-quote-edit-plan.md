# The finding tool accepts an amendment edited to remove a quotation of the owner, when a later amendment records the edit

**Planned 2026-12-02 by the architect, on `repo/finding-quote-edit-1`,** for [#445](https://github.com/ausginer/material-x/issues/445), requested by the coordinator. Read at `origin/main` `be07abc74`. The owner approved the exception on 2026-12-02, relayed by the coordinator. The rule is [`findings.md`](../../.agents/docs/findings.md)'s _The amendment_ and _A fault_, and [`repo:RD-56`](../decisions/RD-56.md)'s note of 2026-12-02, which amends its properties 2 and 5. This plan names the tool's change, its witnesses, and who records #414's edit. It restates no rule.

## What fails

- `node .scripts/finding.ts 414 r3` refuses: _"#414's Amendment 1 was edited at 2026-12-02T17:57:40Z"_. Read on 2026-12-02 with the tool at `be07abc74`.
- #414's Amendment 1 was posted at `2026-12-01T17:12:58Z` and edited at `2026-12-02T17:57:40Z` to remove the owner's quoted words, as the coordinator reports. The body was last edited at `2026-12-02T18:06:07Z`, and Amendment 3 was posted at `2026-12-02T18:06:08Z`. So the body passes the tool's check of its time. An earlier edit of the body, at `2026-12-02T17:58:31Z` under `Revision 2`, removed quotations of the owner from two lines, and Amendment 3 doesn't say so. Read with `gh api graphql` on 2026-12-02, and corrected by [the rulings](#the-feature-proofs-rulings).

## The tool's change

In `.scripts/finding.ts`:

1. **The query reads each comment's editor,** as it reads the body's (`editor { login }`).
2. **An edited amendment passes only when each edit that GitHub lists for it passes both checks,** as [the rulings](#the-feature-proofs-rulings) state them:
   - the owner's account made the edit. An absent editor fails, as the body's does;
   - an amendment that comes after the edited one in the order, and was posted no earlier than the edit, has a line that is exactly `Edited: Amendment <n> at <time>`, with the amendment's number and the edit's time, after `normalize`.
   - Otherwise it is refused. Without a record, the message stays _"#N's Amendment n was edited at <time>"_. An edit by another account is refused with a message that names that account, as the body's is.
3. **Nothing else changes:** the checks of order, stamps and the body's time, and the output. The record line is printed with its amendment's text.

The test's copy of the query (`QUESTION` in `.scripts/finding.node.test.ts`) changes with it.

## Witnesses

Rows in `.scripts/finding.node.test.ts`, with its stub `gh`:

| Row | Before the change | After |
| --- | --- | --- |
| An edited amendment that a later amendment records by its number and edit time is printed | Fails: refused | Passes |
| An edited amendment with no record is refused (the row that exists) | Passes | Passes |
| A record whose time isn't the amendment's last edit, as after a second edit, is refused | Passes | Passes |
| A record in the edited amendment itself, or in an earlier one, is refused | Passes | Passes |
| A record in a comment that isn't an amendment, or in another account's amendment, is refused | Passes | Passes |
| An amendment edited by another account, or by an absent one, is refused, with a record | Passes | Passes |

The refusal rows pass before the change, because the tool refuses every edit. So each is witnessed by a mutation instead: the implementer removes, one at a time, the time match, the order, the amendment-only source and the editor check, and each mutation fails its row. The mutation run is committed in this directory.

**Live:**

- With the changed tool, `node .scripts/finding.ts 414` prints #414 at r4 once Amendment 4 exists.
- With the tool at `origin/main`, it still refuses.
- Both readings are committed in this directory.

## #414's recording amendment

**Mx Architect B posts #414's Amendment 4,** because it wrote #414's revision 3 and made the edit. It posts it once this plan is pushed, and before the implementer's live reading, so that the reading has a target. It follows `findings.md` on this branch, which the owner approved:

- The body becomes `Revision 4` with no other change.
- The amendment has the line `Edited: Amendment 1 at 2026-12-02T17:57:40Z`, and says that a quotation of the owner was removed from it at the owner's request.
- It also says that an edit of the body before revision 3 removed quotations of the owner, which Amendment 3 doesn't say, and it quotes none of the removed text.
- It changes no property, so a prompt that pins #414 names r4 afterward.

The tool at `origin/main` refuses #414 until this unit merges, as it does now.

## Not changed

- `work-queue.md`'s sentence on quoting the owner, which is #444's.
- The register's frozen entries, and the records, which quote the owner where they already do.

## Work list

1. The tool's change and the test's query, in `.scripts/finding.ts` and `.scripts/finding.node.test.ts`.
2. The rows above, with the mutation run and the two live readings in this directory.
3. The pull request, with `Closes #445`. It holds `findings.md`, `RD-56`'s note, this plan and the tool, as one unit: the rule and the tool that enforces it.

Size: small. About fifteen lines of the tool and six rows.

## Checks

- Format and lint of the two changed `.ts` files, as `handoff.md` says for repository-level files, and the `.scripts` node tests as the root `Justfile` runs them.
- `verify` on the pull request's head.

## The feature proof's rulings

Ruled on 2026-12-02 by the architect, on the [feature proof](reviews/feature-proof-claude.md) at `14d39463f`, relayed by the coordinator. Nothing is the owner's to answer: the rulings narrow what the tool accepts to what the owner approved, that no edit of an amendment is silent. `RD-56`'s note of the same day, after the first, has the change of property 5, and `findings.md`'s _The amendment_ and _A fault_ state it. #414's edit history was read again by the architect with `gh api graphql` and agrees with the proof's [record](checks/feature-proof-414-edits.txt).

The sections above are corrected in three places:

- _What fails_ said that the body's last edit at `18:06:07Z` _"also removed quotations of the owner from two lines"_, as the coordinator reported.
- _The tool's change_, item 2, said _"the owner's account made its last edit"_, and that the record is in _"a later amendment, by its place in the order"_ with _"its `lastEditedAt`"_.
- _#414's recording amendment_ said that Amendment 4 says _"that revision 3's edit of the body removed quotations of the owner"_. Amendment 4 as posted says it correctly, so #414 doesn't change.

| Finding | Ruling |
| --- | --- |
| `fp-1` | **Accepted.** Each edit that GitHub lists for an amendment is checked, and not only the last |
| `fp-2` | **Accepted.** A record counts only in an amendment posted no earlier than the edit's second. "Later" is both a place in the order and a time |
| `fp-3` | **Accepted.** The plan is corrected, as above |
| `pre-1` | **Registered as #447,** tier B. It predates this unit and isn't repaired by it, and its repair needs a record form for a body edit, which is a plan of its own. `RD-56`'s note names it |

**Why each edit, and not "at most one edit".** Refusing a second edit outright would be smaller, but `findings.md` already says that a second edit needs a record of its own, and a second request of the owner's is lawful. GitHub lists every version of a comment (`userContentEdits`), each with its time and editor, so the tool reads them in the same request. A version whose text was deleted from GitHub's history keeps its time and editor, and the tool reads nothing else of it.

**Why the same second passes.** The check of the body's time already lets an edit in the amendment's own second pass, because GitHub's times are whole seconds. A record that reaches the edit's second ahead of it needs that second exactly, and only a deliberate act does that.

### The remediation, for the implementer

On `repo/finding-quote-edit-1`, in `.scripts/finding.ts` and `.scripts/finding.node.test.ts`. The check of the body and the output don't change.

1. **The query reads each comment's versions,** `userContentEdits`, with each one's time of edit and editor, up to 100 per comment. The comment's own `editor` is no longer read. Its `lastEditedAt` stays. The test's `QUESTION` changes with it.
2. **An amendment's edits** are its listed versions except the oldest, which is its posted text. GitHub lists them newest first. An unedited comment lists none.
3. **An amendment is refused,** after its stamp and in this order:
   - when it has more than 100 versions: _"#N's Amendment n has <k> versions, more than 100"_;
   - when it has a `lastEditedAt` that isn't the time of one of its edits: _"#N's Amendment n was last edited at <time>, which GitHub doesn't list as an edit"_;
   - for each edit, oldest first, when no amendment after it in the order, posted no earlier than the edit, has the line `Edited: Amendment <n> at <time>` with that edit's time: _"#N's Amendment n was edited at <time>"_, as now;
   - for the same edit, when its editor isn't the owner's account: _"#N's Amendment n was edited at <time> by <login>, not Lodin"_, where an absent editor is _an absent account_. It replaces _"was last edited by"_.
4. **The tool's header comment** says that each edit needs the owner's account and its record.

**Rows.** Each fixture of an edited amendment lists its versions, and an unedited comment lists none. The rows that exist keep their cases, with the messages above. These are added:

| Row | The tool at `bc9ca554a` | After |
| --- | --- | --- |
| Amendment 1 edited at `10:05` and `10:10` by the owner's account, and only `10:10` recorded, is refused for `10:05` | Prints | Refused |
| The same with `10:05` by another account, or by an absent one, and both recorded, is refused for `10:05` with the account | Prints | Refused |
| The same with both edits the owner's and both recorded is printed | Prints | Prints |
| A record posted before the edit that it names is refused (the proof's probe p1) | Prints | Refused |
| A record posted in the edit's own second is printed | Prints | Prints |
| An amendment whose `lastEditedAt` is recorded, and whose versions don't list it, is refused | Prints | Refused |
| An amendment with 101 versions, its last edit recorded, is refused, and one with exactly 100 versions, each edit recorded, is printed | Prints, prints | Refused, prints |

**Mutations,** each against the changed tool, run as `checks/finding-mutations.py` runs them and committed beside it. Each fails the rows named, and the four mutations of _Witnesses_ above are run again:

| Mutation | Fails |
| --- | --- |
| only the newest edit is checked | the two earlier-edit rows |
| the record's posting time isn't compared | the pre-dated record's row |
| a `lastEditedAt` that isn't listed passes | its row |
| no limit of versions | the 101 versions row |
| the oldest version counts as an edit | every row that prints an edited amendment |

**Live:** `node .scripts/finding.ts 414` with the changed tool prints #414 at r4, because Amendment 1 has one edit, by the owner's account, which Amendment 4 records and was posted after. The changed tool prints every open finding that the tool at `bc9ca554a` prints, and the reading lists them. Both are committed in `checks/`.

**The pull request's description** adds `Refs #447`, because the proof's evidence for #447 merges with it.

**Checks:** the `.ts` checks of `handoff.md` with the repository-level commands, and the `repo` Vitest project.

**A recheck of `fp-1` and `fp-2` alone is owed** to the reviewer, on these rows and mutations, before acceptance.
