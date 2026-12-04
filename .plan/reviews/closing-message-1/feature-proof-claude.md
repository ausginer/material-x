# The closing-message rule in seven role definitions — feature proof of #514

**Files were read at:** `6667d6f04` (`repo/closing-message-1`, checked out detached in worktree h, clean), pull request #514. **Diff reviewed:** #514's two commits, `cc17d13f5` and `6667d6f04`, on top of `5e8bba8ae` (`main`). The diff covers seven definitions under `.claude/agents/`, `.agents/docs/handoff.md`, `.agents/docs/coordinator-setup.md` and [`RD-101`](../../decisions/RD-101.md).

**Governing records:** [`repo:RD-101`](../../decisions/RD-101.md), properties 1 to 3, read in full at `6667d6f04`, which is the contract, and #513 r0, read with `.scripts/finding.ts 513 r0`, whose body gives a witness for each property. The prompt named no commit for RD-101's text. The branch has two texts of RD-101, and they differ only in the status paragraph, so the properties read here are the only ones the branch has.

**Lens:** feature proof. Nothing is repaired, and no record is amended.

**Verdict: accepted. RD-101's properties 1 to 3 hold, and the diff changes nothing else. One finding, tier C, is routed to the architect and doesn't block. The status paragraph is consistent with `documentation.md` §6. `verify` passed on this head, run `47360798101`.**

## Scope

**Covered:**

- The diff against RD-101 properties 1 to 3, and against #513 r0's three witnesses.
- Every document under `.agents/`, `.claude/`, `.codex/`, `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md` and `.scripts/`, searched for any remaining instruction on how a role returns or ends its turn.
- The links and section names that the diff adds or changes.
- RD-101's status paragraph, against `documentation.md` §6, _A decision's status_.
- Two mutations of property 1's witness.
- `oxfmt --check` on the ten changed files, and `git diff --check`.

**Not covered:**

- Engines. The unit changes only Markdown, so it has no affected test files and owes no local engine run. `verify`'s `chromium`, `firefox` and `webkit` jobs were skipped by its scope.
- Whether a cleared session actually obeys the paragraph. That is behaviour, observed only in later sessions. Also see [the note on this session](#this-sessions-own-definition).

## RD-101, read

| RD-101 | Reading at `6667d6f04` |
| --- | --- |
| 1. Seven definitions carry the same paragraph | `grep -l '^\*\*Returning to a coordinator session\.\*\*' .claude/agents/*.md` lists exactly architect, cleanup, consolidator, der, implementer, integrity and reviewer. The seven last lines have one SHA-1, `8412d1b4…`. Each is its definition's last paragraph, after a blank line. |
| 1. Its content | It sends the closing message (`handoff.md` §Record the handoff) to the task message's `from` with `SendMessage`. Then it ends the turn with one line, its status and where the message went, and repeats nothing else. That is what the property says, plus an example line. |
| 1. `coordinator.md` and `explore.md` don't carry it | Neither file is in the diff, and the witness doesn't list either. |
| 2. `handoff.md` names the paragraph and doesn't restate it | It names _Returning to a coordinator session_ as how a coordinator session's task is returned. The one-line ending and its example are gone. One clause remains: see reviewer-1. |
| 3. Step 3 only authorizes | The bootstrap message keeps its first two sentences, then _"Other messages are information, not tasks. Do not reply now; wait for a task."_ It no longer says anything about returning. |
| 3. Step 5 names the role definition | _"…and keeps its role definition, which says how it returns a closing message. So step 3's message is not sent again."_ |
| Nothing else | The diff is ten files: the seven definitions, the two documents and RD-101. No other text changes. |

**No other document returns the old way.** The search was `grep -rnE "end (your|its|the) turn|one line naming|SendMessage|closing message|step 3's|bootstrap|repeat nothing|When you finish or are blocked|where the message went"` over the paths in _Scope_. Outside the seven paragraphs and the lines above, every hit routes without instructing:

- `coordinator-setup.md:10` and `:16`;
- `agent-workflow.md:32`, `:115` and `:171`;
- the coordinator definition's `## Returns`, which governs receiving.

`.codex/` holds only `config.toml`, which has no such text.

**Links.** One link is new: RD-101:32 quotes the old `handoff.md` with its link re-pointed to `../../.agents/docs/coordinator-setup.md`, and that path resolves from `.plan/decisions/`. `handoff.md`'s link to `coordinator-setup.md` is unchanged and resolves. The paths and section names cited in code spans all exist:

- `.agents/docs/handoff.md` §Record the handoff, at line 49;
- `coordinator-setup.md` §Direct send, at line 14;
- `documentation.md` §3 and its _Residency_ subsection, at lines 54 and 62.

#513 and #514 are open. #513's links point to RD-101 on the branch, which `findings.md` §Links allows while the file is only there. I checked them by hand: no repository instrument checks Markdown links (`handoff.md` §Markdown).

**Mutations** of property 1's witness, run on a scratch copy of `.claude/agents/`:

- M1: removing der's paragraph makes the witness list six files. **Caught.**
- M2: rewording one copy (cleanup's `repeat nothing else` → `repeat nothing`) gives two distinct paragraphs. **Caught.**

Properties 2 and 3 are textual. Each witness is a reading of one paragraph, and I read them. No engine mutation applies.

**Format.** `aube exec oxfmt --check` on the ten files: _"All matched files use the correct format."_ `git diff --check 5e8bba8ae..6667d6f04` is clean. No linter is configured for Markdown.

## RD-101's status paragraph

The paragraph reads _"**Unimplemented.** Its documentation unit's pull request is owner-reserved, because it changes `.claude/` and `.agents/docs/`. **Implemented** by #514."_

**Ruling: consistent with §6.** §6 says that the implementing pull request _"adds 'Implemented by #N' after the sentence"_, and that _"the sentence that it follows stays as written"_. So _Unimplemented_ followed by _Implemented by #N_ is the form that §6 prescribes, not a contradiction. It names no branch and no merge, and the edit is in its own `[noci]` commit after the pull request opened. RD-101 is a rule in documents, which §6 has updated by _"whoever records that it holds, in the same pull request"_, and #514 is that pull request.

**One observation, not a finding.** `6667d6f04` also rewrote the sentence that the status follows. It dropped _"Its documentation unit is on `repo/closing-message-1`, and"_. §6 says that sentence stays as written, but it also says that _"a status never names a branch"_. The sentence at `cc17d13f5` broke the second rule, and the rewrite is non-substantive and conforms to it. The result is what §6 asks for. No property depends on the dropped words.

## Findings

### reviewer-1 — tier C: `handoff.md` still says that the transcript doesn't repeat the closing message

- **Finding:** the closing paragraph of `handoff.md` §Record the handoff ends with _"Sent that way, the closing message is the report, and the session's own transcript doesn't repeat it."_ The second clause is the definition paragraph's _"repeat nothing else"_, in other words.
- **Current contract:** property 2 says `handoff.md` names the paragraph _"and doesn't restate the paragraph"_. #513 r0's witness says that it _"says nothing of how the turn ends"_. RD-101's _Why_ rejects any copy of the rule other than the seven identical ones.
- **Why it is a problem:** this is a second wording of part of the rule, in the document that RD-101 says roles read too late. The two wordings agree now. #513's own argument is that two copies can drift apart. It doesn't affect behaviour, so it is tier C.
- **Evidence:** `handoff.md:65` at `6667d6f04`. The clause survives from the text on `main` at `5e8bba8ae`, which RD-101:32 quotes. The one-line ending and its example were removed, and this clause stayed.
- **Required property:** `handoff.md` §Record the handoff says nothing about what the turn or the transcript contains after the closing message is sent. Or, if the architect reads _"the closing message is the report"_ as part of what the message holds, property 2 says that this clause is allowed. **Routed to the architect.** Whether the clause restates the paragraph is a reading of property 2, which a reviewer doesn't decide. It doesn't block acceptance.

## This session's own definition

This reviewer session started with `/clear`, and its system prompt still held the reviewer definition, the copy on `main` without the new paragraph. That supports RD-101's claim that `/clear` keeps the definition. The task prompt itself carried the return rule, so this session doesn't show whether the paragraph alone is enough.

## CI

`verify` run `47360798101` on `6667d6f04` (`6667d6f041a5de2d61dde2d5b632d1b9a8243684`) completed with **success**: `scope` and `records` passed. `system-deps`, `static`, `measurements`, `docs`, `chromium`, `firefox`, `webkit` and `deploy` were skipped by scope, because the unit changes only Markdown. A reduced run counts (`repo:RD-15`).

## Housekeeping

Worktree h held three untracked files that blocked the checkout: `.plan/reviews/badge-1/recheck-addendum-claude.md`, `.plan/reviews/scripts-typecheck-1/recheck-claude.md` and `.plan/reviews/scripts-typecheck-1/checks/recheck-runs.txt`. Each is already on `main`, the first at `ddf100709` and the other two at `9db4a1e0c`. One copy is identical to its committed file, and two lack only the final newline. I didn't delete them. I moved them to this session's scratch directory, `h-untracked/`, under the same paths.
