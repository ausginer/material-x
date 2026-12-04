# Feature proof: who adds `record-baselines` (`RD-77`)

**Read at `78610ca30`** on `repo/baselines-label-1`, pull request [#352](https://github.com/ausginer/material-x/pull/352), against `origin/main` at `b8b21286f`. Reviewed by the `reviewer`, on the coordinator's request. The governing records are `RD-77`, its [plan](../../baselines-label-1/baselines-label-plan.md), and `RD-13` properties 2, 3 and 9 with its _Why_.

**Verdict:** the two documents state `RD-77` properties 1 to 6, and property 7's placement is met. No current-state document contradicts them. **One finding blocks the `.github/` exception (`reviewer-1`, tier B).** The check that property 5 prescribes reads the adder's `HEAD`, and the coordinator, which property 4 allows to add the label, works in the main checkout, where `HEAD` is `main`. There the check exits 0 for every pull request. The finding is in `RD-77`'s property text, so it goes to the architect. Three tier C findings are in the record.

`verify` run [46265690009](https://github.com/ausginer/material-x/actions/runs/46265690009) on `78610ca30`: `static`, `docs`, `measurements`, `scope` and the three `system-deps` jobs pass, and `chromium`, `firefox` and `webkit` are pending at this writing. The unit changes only Markdown, so no test file is affected and no engine run or mutation is owed (`test-architecture.md` §Engines in development and in review). No mutation was repeated, and no mutation was read from an implementer's record.

## Scope

- **Read:** the five changed files; `RD-13` in full; `.github/workflows/baselines.yml` (triggers, `record`, `propose`, the label's removal); `documentation.md` §6; `coordinator-setup.md` §Slots; `work-queue.md` _Labels_.
- **Searched with `git grep` at the head:** every `record-baselines` mention, and every `baseline` mention in `.agents/`, `.claude/`, `AGENTS.md`, `CLAUDE.md` and `CONTRIBUTING.md`. Plans, reports, reviews, saved transcripts and dated notes are records, and they aren't checked for agreement (`RD-77` property 7: plans already written aren't edited).
- **Run:** `git diff --check origin/main...78610ca30` exits 0. The changed links and anchors were resolved by hand against the head's headings: `#what-screenshots-prove--and-dont`, `#publish-the-branch`, `#questions-for-the-owner`, `#bl-1--who-adds-the-label-and-when`, `#bl-4--the-documents` and `#proposed-record-entry` exist. Formatting is read from `static`'s `just fmt-check`, which passed.
- **Not run:** no labeled run. Nothing in the unit changes the workflow.

## Properties 1 to 7

| Property | Where | Holds |
| --- | --- | --- |
| 1. The role that opens the pull request adds the label, for a new row, a changed drawing, or a fixture or style a row reads | `test-architecture.md:98`, first two sentences | Yes, with both commands |
| 2. A later push is followed by the label again; the workflow removes it | `:98`, third sentence | Yes. `baselines.yml`'s `unlabel` job removes it after `record` and `propose`, whatever their results |
| 3. An unexplained failure isn't recorded and goes to the owner | `:98`, fifth sentence, citing `RD-13` property 9 | Yes |
| 4. The coordinator may add it | `:98`, fourth sentence | Yes, but see `reviewer-1` |
| 5. The `.github/` exception and its command | `:98`, the last sentences | The command and its outcomes are word for word. What it reads is `reviewer-1` |
| 6. What doesn't change | `:98`'s last sentence, with `:94` (the workflow alone records, the owner reviews and merges, the gate writes nothing) | Yes for the section as a whole. A newer run cancelling an older one isn't restated, and it changes nothing for the adder |
| 7. Where it is stated | `test-architecture.md:98`, after the runner paragraph; `handoff.md:84`, linking it; `RD-13`'s dated note | Yes. The plans clause has no current-state home (`reviewer-4`) |

**`work-queue.md:126` isn't contradicted.** It says that `record-baselines` isn't a queue label, that it starts `baselines.yml`, and that no queue _issue_ has it. The new rule puts the label on pull requests, and the workflow removes it after each run. `test-architecture.md:94` and `:154` (_"update baselines only after the new contract is approved"_) are about the owner's merge of a proposal, which the label doesn't replace. The `test-component` skill's _"baselines reviewed not blindly accepted"_ is the same review.

## Findings

### reviewer-1 — the `.github/` check reads the adder's `HEAD`, which isn't the pull request's head for the coordinator

- **Tier:** B. No program behaviour changes, but the one guard that `RD-13`'s _Why_ keeps against a branch's own workflow holding `contents: write` is unsound for one of the adders that `RD-77` names. **Routed to the architect,** because the text is `RD-77` property 5, which `test-architecture.md:98` repeats.
- **Current text:** _"Before each addition, the role runs `git diff --quiet origin/<base>...HEAD -- .github/`. When it exits 0, the role adds the label."_ Property 4 and `test-architecture.md:98` let the coordinator add the label. `coordinator-setup.md:82`: _"The coordinator runs in the main slot."_
- **Why it is a problem:** a labeled run uses the workflow files of the pull request's merge commit, so the branch under test is the pull request's pushed head. `HEAD` is that head only in a checkout of the branch that has the pushed state. In the main slot, `HEAD` is `main`, and `origin/main...HEAD` is empty whatever the pull request changes. The same gap opens for any adder whose checkout is behind the pushed head, such as a role that adds the label after another session pushed to the branch. The text also doesn't say which role runs the check: _"the role"_ follows the sentences about the role that opens and the role that pushed, and the coordinator's sentence comes before it.
- **Evidence:** `git -C /workspaces/material-x diff --quiet origin/main...HEAD -- .github/` exits 0 there, on `main`. For the branch of #301, which changed `.github/`, `git diff --quiet origin/main...origin/repo/mutations-1 -- .github/` exits 1. So the coordinator, following the text exactly from its slot, would have added the label to #301 while it was open, and the check would not have stopped it.
- **Required property:** each adder that `RD-77` names, the coordinator included, runs a check whose result depends on the pull request's pushed head against its base, whatever checkout the adder works in, and the text says that the check applies to every adder.

### reviewer-2 — `RD-77`'s status sentence doesn't name its pull request

- **Tier:** C. Record only.
- **Current text:** _"It holds without code: the rule is in … (property 7), in this pull request."_
- **Why it is a problem:** `handoff.md` §Record the handoff asks for _"that decision's status sentence, naming the pull request in a commit after it opens"_. `78610ca30` was committed at 13:05:50Z and #352 opened at 13:06:16Z, so no commit after the pull request opened has updated the sentence. On `main`, _"this pull request"_ names no pull request.
- **Required property:** `RD-77`'s status sentence names #352.

### reviewer-3 — `RD-13`'s new dated note is part of the 2026-11-26 paragraph

- **Tier:** C. Record only.
- **Current text:** the 2026-11-29 note starts in the same paragraph as _"Dated 2026-11-26 by the architect: property 7's amendment for #285 is adopted, …"_, after its last sentence.
- **Why it is a problem:** every other dated note in `RD-13` is a paragraph of its own. A reader of the 2026-11-26 paragraph reads a note from another date and on another subject as part of it.
- **Required property:** the 2026-11-29 note is a paragraph of its own.

### reviewer-4 — the rule for future plans is only in `RD-77`

- **Tier:** C. No consumer effect. An architect who reads only the current-state documents can still write _"The owner records the baselines"_ in a new plan.
- **Current text:** `RD-77` property 7: _"Plans from now on say that the implementer adds the label, and plans already written aren't edited."_ Neither changed document states it, and no document about writing plans does.
- **Why it is a problem:** the rule is addressed to whoever writes a plan, and it isn't in a document that a plan's author reads before writing. `test-architecture.md:98` makes the opposite text wrong without saying that plans must state the new one.
- **Required property:** the rule for what a plan says about the label is where a plan's author reads it, or `RD-77` says that `test-architecture.md:98` is sufficient.

## Next

**Architect:** rule on `reviewer-1` in `RD-77` property 5 and `test-architecture.md:98` before #352 is proposed for merging, and on `reviewer-2` to `reviewer-4`. **Coordinator:** read `verify`'s `chromium`, `firefox` and `webkit` on the final head.
