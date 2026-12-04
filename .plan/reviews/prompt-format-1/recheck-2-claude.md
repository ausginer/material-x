# Task prompts without a recipient stamp or a Bread rating — second recheck of #517

**Files were read at:** `360e2070a` (`repo/prompt-format-1`, checked out detached in worktree h, clean), pull request #517. **Diff rechecked:** `4718b30cd..360e2070a`, one commit. It changes `.agents/docs/agent-workflow.md` line 149 and `.agents/docs/coordinator-setup.md` line 101, and adds a section on the [first recheck](recheck-claude.md) to the architect's [ruling](feature-proof-ruling-claude.md).

**Governing records:** [`repo:RD-103`](../../decisions/RD-103.md), unchanged since the [feature proof](feature-proof-claude.md), and the ruling.

**Lens:** recheck of a feature proof. Nothing in the unit is repaired. This commit corrects three links in my own two earlier records ([below](#my-own-records)).

**Verdict: recheck-1 and recheck-2 are resolved, and nothing new is found in the unit. The feature proof's acceptance carries to `360e2070a`. reviewer-1 remains with the owner as 517-Q1, and the architect rules that it doesn't hold back #517. `verify` run `47378765053` passed on this head.**

## recheck-1

- **`agent-workflow.md:149`** now reads _"There is no challenger role definition. `cl --init challenger` creates an architect session named `Mx Architect Challenger`. For a later challenge, `cl challenger` resumes it and `/clear` gives it a fresh context."_ It links `coordinator-setup.md#start-a-role-session`.
  - This agrees with `cl.sh:94–97`: `--name` under `--init`, `--resume` otherwise.
  - It agrees with §Start a role session's examples, and with §Session names: _"When a unit ends, clear the session with `/clear`"_, and _"Run `--init` once per slot and profile"_.
  - The paragraph's _"another independent opinion needs a fresh context"_ is now reachable by the command it names.
- **`coordinator-setup.md:101`,** which I hadn't read before, said _"`cl challenger` starts it"_. It now says what line 149 says, in the same terms.
- No other `cl challenger` remains in `.agents/`, `.claude/`, `AGENTS.md` or `CLAUDE.md`.

**Resolved.**

## recheck-2

The ruling's quotation now links `../../../.agents/docs/coordinator-setup.md`, which resolves from `.plan/reviews/prompt-format-1/`. Its words are unchanged.

The ruling's reviewer-3 section still says that the earlier repair wrote _"`cl challenger` starts a fresh architect"_. That is an accurate account of the earlier repair, and the new section records the correction, so it isn't a finding.

**Resolved.**

## My own records

Checking the review directory's links found the same defect in my own records. `feature-proof-claude.md` (reviewer-2) and `recheck-claude.md` (recheck-2) quoted the broken links as live Markdown links, and `recheck-claude.md` quoted line 149's link with its target unchanged.

- The two quotations of broken links are now code spans, so they show the text without linking it.
- The quotation of line 149 links `../../../.agents/docs/coordinator-setup.md#start-a-role-session`.
- No words changed. The edits are non-substantive (`documentation.md` §6).

After them, every Markdown link in `.plan/reviews/prompt-format-1/` resolves. The check was a scratch loop that resolves each `](target)` against its file's directory, and each remaining match is inside a code span.

## Checks

- `aube exec oxfmt --check` on the three files that `360e2070a` changes: _"All matched files use the correct format."_
- `git diff --check 4718b30cd..360e2070a`: clean.
- The unit changes only Markdown, so no engine run applies.

## CI

`verify` run `47378765053` on `360e2070a` (`360e2070a65d68a0fa2793a1408043b97c0a3a08`) completed with **success**. It was a full run. `scope`, `static`, `system-deps` in the three engines, `docs`, `measurements`, `chromium`, `firefox` and `webkit` passed, and `records` and `deploy` were skipped.
