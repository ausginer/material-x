# Recheck: the `.github/` check and the record fixes (`RD-77`)

**Read at `b83c9d2d6`** on `repo/baselines-label-1`, pull request [#352](https://github.com/ausginer/material-x/pull/352). It rechecks the [feature proof](feature-proof-claude.md) of `78610ca30` against `RD-77`'s amendment of 2026-11-29. Reviewed by the `reviewer`, on the coordinator's request. The commit changes `test-architecture.md:98`, `RD-77` and `RD-13`, and nothing else.

**Verdict: the four findings are repaired or ruled, and no new finding is raised.** The amended command does what property 5 needs from any checkout of this repository: it exits 0 only when the pull request's pushed head changes nothing under `.github/` since its merge base with the pushed base, and a missing branch or a failed fetch exits non-zero. `verify` run [46266407519](https://github.com/ausginer/material-x/actions/runs/46266407519) on `b83c9d2d6` is a full run. `scope` and the three `system-deps` jobs pass, and the rest are pending at this writing. The unit changes only Markdown, so no engine run or mutation is owed, and none was repeated or read from a record.

## The findings

| Finding | At `b83c9d2d6` | Result |
| --- | --- | --- |
| `reviewer-1` (B) | `RD-77` property 5 and `test-architecture.md:98`: `git fetch origin <base> <head> && git diff --quiet origin/<base>...origin/<head> -- .github/`, run by _"every role that adds the label, the coordinator too, … from whatever checkout it works in"_ | Repaired. Read below |
| `reviewer-2` (C) | The status: _"**It holds without code** by #352"_ | Repaired |
| `reviewer-3` (C) | `RD-13`'s 2026-11-29 note is a paragraph of its own | Repaired |
| `reviewer-4` (C) | Ruled: `test-architecture.md` is where a plan's author reads it. Property 7's last sentence says so | Ruled, as the finding allowed |

The amendment keeps the replaced text word for word under _What it said before the amendment of 2026-11-29_, and its account of `reviewer-1`'s evidence matches the feature proof. The rejected alternative, `gh`'s file list through `grep`, is rejected for a reason that holds: a failed `gh` gives `grep` no input, and the pipe then reads as an empty list.

## The command

**In this repository,** `remote.origin.fetch` is `+refs/heads/*:refs/remotes/origin/*`, and the repository isn't shallow (git 2.47.3). So `git fetch origin <base> <head>` also updates `origin/<base>` and `origin/<head>`, and the diff reads what is pushed. Run from slot `c` (on `repo/findings-cutover-1`) and from the main checkout (on `main`), with `main` as the base:

| Head | Slot `c` | Main checkout |
| --- | --- | --- |
| `repo/baselines-label-1` | 0 | 0 |
| `repo/mutations-1` (deleted on `origin` after #301's merge; a stale local `origin/repo/mutations-1` still exists) | 128, the fetch fails | 128 |
| `repo/no-such-branch-xyz` | 128 | 128 |

So the result doesn't depend on the checkout, and a stale remote-tracking ref for a deleted branch doesn't pass.

**In a scratch remote with two clones,** one pushing and one adding from `main`, deleted after the reading:

- a branch that changes only `src/`: 0;
- the same branch after the pushing clone added a `.github/` change, read by the adder whose `origin/<head>` was one commit behind: 1, and the fetch moved `origin/<head>` to the pushed head;
- a branch that merged `main` after `main` gained a `.github/` file: 0. The three-dot diff leaves out the base's own changes, and the labeled run's merge commit takes those from the base;
- the branch deleted on the remote, with the adder's stale ref kept: 128;
- a `--single-branch` clone, whose refspec doesn't cover the head: the fetch succeeds without creating `origin/<head>`, and the diff exits 128.

## Limits

These aren't findings. They are noted so that a later reader can tell that they were considered:

- **The check and the label are two steps.** A push under `.github/` between them is recorded by the labeled run unread. The text before the amendment had the same window.
- **A base other than `main`** that changes `.github/` itself goes into the merge commit, and the three-dot diff doesn't show it. No pull request so far has had a base other than `main` except the workflow's own `baselines/*` proposals, which `record` refuses as a target.
- **A clone with a narrow refspec and an old `origin/<head>`** would read that old ref. The repository's clones use the wildcard refspec above.

## Next

**Coordinator:** read run 46266407519 on `b83c9d2d6`, or a later run on the head that is proposed for merging. Nothing is left for the architect.
