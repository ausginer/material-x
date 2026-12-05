# The `record-baselines` label, added with the pull request — plan

**Status: decided as [`RD-77`](../decisions/RD-77.md) on 2026-11-29, on the owner's answer to Q1, (a) ([below](#questions-for-the-owner)).** Written by an architect on 2026-11-29, on the coordinator's task, on `repo/baselines-label-1` from `origin/main` at `b8b21286f`. Nothing is minted: [the last section](#proposed-record-entry) proposes one decision, to be minted on the owner's answer. The labels `BL-…` are local to this plan. The owner's other change, a script for record identifiers, is a unit of its own, on `repo/record-ids-1`.

**The owner's words,** 2026-11-29, translated by the coordinator: _"I propose setting the baseline label as soon as the PR is created, or as soon as it's clear it's needed. Me setting it adds nothing. I'll still look at it and merge."_

## The answer in short

- **The role that opens a pull request adds `record-baselines` when its unit adds a visual row or changes what one draws** (`BL-1`). It adds the label when it opens the pull request, or as soon as the need is known. After a later push that changes what a visual row draws, the role that pushed adds it again, because the workflow removes the label after each run.
- **The owner still reviews the proposal's images and merges it** (`BL-2`). `RD-13`'s gate doesn't change: no baseline reaches a branch except through his merge.
- **A branch that changes anything under `.github/` is the exception** (`BL-3`, Q1). Its labeled run uses the branch's own workflow files with a write token, and `RD-13` has the person who adds the label read those changes first.
- **Two documents state it:** `test-architecture.md` §What screenshots prove, and one sentence in `handoff.md` §Publish the branch (`BL-4`).

## Readings

Taken on 2026-11-29 with `gh`.

1. **What starts a recording.** `baselines.yml` runs on `workflow_dispatch` and on `pull_request` of type `labeled` when the label is `record-baselines` and the head branch is in this repository. It records the head commit and removes the label after the run, so adding the label again records again (`RD-13` property 2).
2. **A label added with the pull request starts it.** #66 was opened at 09:36:14 and got `record-baselines` and `repo` at 09:36:24. Each label fired a `labeled` run: `44277501389` recorded and proposed, and `44277501759`'s jobs were all skipped, as for a label that isn't `record-baselines`. `github-actions[bot]` removed the label at 09:38:01.
3. **The label waits for the owner today.** The last five recordings:

   | Pull request | Opened | Labeled |
   | --- | --- | --- |
   | #346 `material-x/visual-paint-first-1` | 2026-11-27 21:07 | 2026-11-29 12:41 |
   | #343 `material-x/divider-1` | 2026-11-27 20:40 | 2026-11-27 20:47 |
   | #328 `material-x/checkbox-error-1` | 2026-11-27 11:03 | 2026-11-27 11:06 |
   | #220 `material-x/slider-1` | 2026-11-23 21:13 | 2026-11-24 13:01 |
   | #213 `material-x/card-1` | 2026-11-23 20:08 | 2026-11-24 11:56 |

   Until a new row's baseline is merged, the pull request's visual job fails on that row, and nothing is proposed for merging until `verify` passes on its head (`test-architecture.md` §Engines in development and in review).

4. **What the documents say today.** No current-state document says who adds the label. `work-queue.md` _Labels_ says that it starts `baselines.yml`. `test-architecture.md` and the `test-component` skill say that only the workflow records baselines and that it proposes them for review. `RD-13`'s _Why_ says that _"the person who adds it reads the branch's changes under `.github/`"_. Plans say _"The owner records the baselines (`RD-13`)"_, as `card-plan.md`, `top-app-bar-plan.md` and the select plan do. The rule was a habit, not a written one.

## BL-1 — Who adds the label, and when

- **The role that opens the pull request adds `record-baselines`** when the unit adds a visual row, changes what an existing one draws, or changes a fixture or a style that a visual row reads. That is usually the implementer, which knows from the plan's visual rows. It adds the label with the pull request, as `gh pr create --label record-baselines`, or with `gh pr edit --add-label` as soon as the need is known.
- **A later push that changes what a visual row draws,** such as a review's remediation, is followed by the label again, added by the role that pushed.
- **A visual failure that the unit doesn't explain isn't recorded.** A row that fails where the unit changed nothing it draws is a finding or an environment change, which `RD-13` property 9 sends to the owner, and nobody adds the label for it.
- **The coordinator may add the label** when it reads a visual failure that the unit explains and the role that pushed hasn't added it.

## BL-2 — What doesn't change

- **The owner reviews each proposal's images and merges it** into the target branch (`RD-13` properties 1 and 4). The proposal's pull request is his review, and his merge is the approval.
- **The gate never writes a baseline,** the workflow writes only to `baselines/<target>`, and a newer recording cancels an older one for the same target (`RD-13` properties 1, 4 and 6).
- **The owner still merges the unit's pull request.**

## BL-3 — A branch that changes `.github/`

A labeled run uses the workflow files of the branch's merge commit. A branch that changes `baselines.yml` can give its `propose` job, which holds `contents: write`, code of its own. `RD-13`'s _Why_ keeps that safe by having the person who adds the label read the branch's changes under `.github/` first. That reading has to happen before the run, so the owner's review of the proposal comes too late for it.

**Recommended, Q1 (a):** before adding the label, the role runs `git diff --quiet origin/<base>...HEAD -- .github/`. When the branch changes nothing there, it adds the label. When the branch changes something there, it doesn't add the label, and says so in its closing message, and the owner adds it after reading those changes.

## BL-4 — The documents

- **`test-architecture.md` §What screenshots prove,** after the paragraph that says baselines are recorded and compared on GitHub's runner only: a paragraph with `BL-1`'s rule, `BL-3`'s exception and `BL-2`'s review. The document has no change record, so the decision is the history.
- **`handoff.md` §Publish the branch:** one sentence, that a pull request whose unit changes what a visual row draws opens with `record-baselines`, with a link to that paragraph.
- **`RD-13`** gets a dated note that names the decision as the rule for who adds the label. None of its properties change.
- **Plans from now on** say that the implementer adds the label, not that the owner records the baselines. Plans already written aren't edited. The select plan's _"The owner records the baselines"_ reads as the proposal's review once the decision is on `main`.

## The unit

**One unit on `repo/baselines-label-1`:** this plan, its decision and `BL-4`'s documents, with one pull request. It has no code and no tests. `handoff.md`'s Markdown checks apply. It doesn't depend on stage 4 or on the record-identifier unit: none of them changes these paragraphs. Stage 4 changes another sentence of `handoff.md`, on findings.

## Questions for the owner

**Q1 — Who adds the label to a branch that changes `.github/`?** **Answered (a)** by the owner on 2026-11-29, relayed by the coordinator: _"Да, согласен с (а)"_ ("Yes, I agree with (a)").

- **(a) The owner, after reading those changes, recommended** (`BL-3`). It keeps `RD-13`'s only protection against a branch's own workflow with a write token, for the few branches that touch `.github/`. On every other branch, the agent adds the label.
- **(b) The role that opens the pull request, always.** No branch waits for him. A branch's workflow then runs with the write token before anyone has read it, and his review of the proposal can't undo that.

## Proposed record entry

**One decision, to be minted on the owner's answer:** `BL-1` to `BL-4`, with Q1, pointing here. At this writing `RD-76` and `RD-77` are free, for this unit and the record-identifier unit. It holds without code, so its status says so in the same pull request (`documentation.md` §6).

No finding is proposed.

## Revisions

- **2026-11-29:** the first plan, with Q1 open.
- **2026-11-29, this revision:** Q1 answered (a), and `RD-77` minted. The status line said _"proposed, with one question for the owner"_.
