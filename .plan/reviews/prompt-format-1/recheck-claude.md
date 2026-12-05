# Task prompts without a recipient stamp or a Bread rating — recheck of #517

**Files were read at:** `23878877c` (`repo/prompt-format-1`, checked out detached in worktree h, clean), pull request #517. **Diff rechecked:** `a3a5d3ad1..23878877c`, one commit. It changes `.agents/docs/agent-workflow.md` line 149 and `RD-103.md` line 38, and adds the architect's [ruling](feature-proof-ruling-claude.md).

**Governing records:** [`repo:RD-103`](../../decisions/RD-103.md), whose properties are unchanged since the [feature proof](feature-proof-claude.md), and the ruling.

**Lens:** recheck of a feature proof. Nothing is repaired, and no record is amended.

**Verdict:**

- reviewer-2 is resolved.
- reviewer-3 is resolved as to the profile's existence, but the repair says that `cl challenger` _starts a fresh architect_, and that command resumes one: recheck-1, tier C.
- The ruling's own quotation carries a broken link: recheck-2, tier C.
- reviewer-1 is out of this recheck's reach. It is upheld and routed to the owner as 517-Q1, and the architect rules that it doesn't hold back #517.
- Apart from the two tier C findings, the feature proof's reading of properties 1 to 4 carries to `23878877c`.
- `verify` run `47375219804` passed on this head.

## reviewer-2

`RD-103.md:38`'s quotation now links `../../.agents/docs/coordinator-setup.md`, which resolves from `.plan/decisions/`. The quoted words are unchanged. **Resolved.**

## reviewer-3

`agent-workflow.md:149` now reads _"There is no challenger role definition. `cl challenger` starts a fresh architect as `Mx Architect Challenger` ([coordinator-setup.md](../../../.agents/docs/coordinator-setup.md#start-a-role-session))."_ The false clause about a launcher profile is gone. The anchor `#start-a-role-session` resolves (`coordinator-setup.md:65`). Both now agree with `cl.sh:31` about the profile and its name. **Resolved** as to the profile. The new wording adds recheck-1.

## Findings

### recheck-1 — tier C: `cl challenger` resumes a session and doesn't start a fresh one

- **Finding:** `agent-workflow.md:149` says _"`cl challenger` starts a fresh architect as `Mx Architect Challenger`"_. Without `--init`, `cl` resumes the session with that name.
- **Current contract:** `cl.sh:94–97`: under `--init`, `claude … --name "$name"`, and otherwise `claude … --resume "$name"`. The examples under `coordinator-setup.md` §Start a role session, the section that the line links: `cl --init architect  # creates`, then `cl architect  # resumes it`. The same paragraph of `agent-workflow.md` says that _"another independent opinion needs a fresh context"_.
- **Why it is a problem:** the command that the line names, followed as written, resumes an existing `Mx Architect Challenger` session and its context. If none exists, it doesn't create one. An independent challenge needs the fresh context that the paragraph asks for. Neither outcome is what the line states. It doesn't affect behaviour, so it is tier C.
- **Evidence:** `cl.sh:94–97` and `coordinator-setup.md` §Start a role session, at `23878877c`.
- **Required property:** the line names the command that gives a challenger a fresh context, consistent with `cl.sh` and §Start a role session.

### recheck-2 — tier C: the ruling's quotation of the old line carries a broken link

- **Finding:** the ruling's section on reviewer-3 quotes _"Start a fresh architect using `[coordinator-setup.md](coordinator-setup.md)`…"_ with the link target unchanged. From `.plan/reviews/prompt-format-1/`, the target doesn't exist.
- **Current contract:** `handoff.md` §Markdown, step 2. This is the same defect as reviewer-2, which the same commit repaired in RD-103.
- **Evidence:** `grep -oE '\]\([^)]+\)' .plan/reviews/prompt-format-1/feature-proof-ruling-claude.md` gives `](coordinator-setup.md)`, and there is no `.plan/reviews/prompt-format-1/coordinator-setup.md`.
- **Required property:** every link in the ruling resolves from its directory.

## Checks

- `aube exec oxfmt --check` on the three changed files: _"All matched files use the correct format."_
- `git diff --check a3a5d3ad1..23878877c`: clean.
- The unit changes only Markdown, so no engine run applies.

## CI

`verify` run `47375219804` on `23878877c` (`23878877c9b47d662b90f221f61b18ca4b616e85`) completed with **success**. It was a full run. `scope`, `static`, `system-deps` in the three engines, `docs`, `measurements`, `chromium`, `firefox` and `webkit` passed, and `records` and `deploy` were skipped.
