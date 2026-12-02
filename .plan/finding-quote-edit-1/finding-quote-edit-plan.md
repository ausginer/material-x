# The finding tool accepts an amendment edited to remove a quotation of the owner, when a later amendment records the edit

**Planned 2026-12-02 by the architect, on `repo/finding-quote-edit-1`,** for [#445](https://github.com/ausginer/material-x/issues/445), requested by the coordinator. Read at `origin/main` `be07abc74`. The owner approved the exception on 2026-12-02, relayed by the coordinator. The rule is [`findings.md`](../../.agents/docs/findings.md)'s _The amendment_ and _A fault_, and [`repo:RD-56`](../decisions/RD-56.md)'s note of 2026-12-02, which amends its properties 2 and 5. This plan names the tool's change, its witnesses, and who records #414's edit. It restates no rule.

## What fails

- `node .scripts/finding.ts 414 r3` refuses: _"#414's Amendment 1 was edited at 2026-12-02T17:57:40Z"_. Read on 2026-12-02 with the tool at `be07abc74`.
- #414's Amendment 1 was posted at `2026-12-01T17:12:58Z` and edited at `2026-12-02T17:57:40Z` to remove the owner's quoted words, as the coordinator reports. The body was last edited at `2026-12-02T18:06:07Z`, and Amendment 3 was posted at `2026-12-02T18:06:08Z`. So the body passes the tool's check of its time. As the coordinator reports, that body edit also removed quotations of the owner from two lines, and Amendment 3 doesn't say so. Read with `gh api graphql` on 2026-12-02.

## The tool's change

In `.scripts/finding.ts`:

1. **The query reads each comment's editor,** as it reads the body's (`editor { login }`).
2. **An edited amendment passes only when both hold:**
   - the owner's account made its last edit. An absent editor of an edited comment fails, as the body's does;
   - a later amendment, by its place in the order, has a line that is exactly `Edited: Amendment <n> at <time>`, with the amendment's number and its `lastEditedAt`, after `normalize`.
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
- It also says that revision 3's edit of the body removed quotations of the owner, which Amendment 3 doesn't say, and it quotes none of the removed text.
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