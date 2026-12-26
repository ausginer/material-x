# Texts on what `main`'s commit takes from a pull request

For #1153, by the architect, read at `b29dc48bf` on 2026-12-26. They go into a documentation pull request of their own. The reading is [`noci-titles.txt`](checks/noci-titles.txt).

## 1. `.agents/docs/handoff.md` §Publish the branch

In the paragraph _A pull request names its issue in its description_, this sentence is false:

> Never put a closing keyword in a commit message: a squash merge's message is made of the commit messages, so the keyword closes the issue when the commit reaches `main`.

It becomes:

> Never put a closing keyword in the title or in a commit message. `main`'s commit takes the pull request's title as its message, and adds only the `Co-authored-by` lines, so a keyword in the title closes the issue when the pull request merges, whatever the description says.

## 2. `.agents/docs/work-queue.md` §Closing

> **Closing keywords go in the pull request description, never in a commit message.** A squash merge's message is made of the branch's commit messages, so a keyword in a commit closes the issue when the commit reaches `main`, whatever the description says.

It becomes:

> **Closing keywords go in the pull request description, never in its title or in a commit message.** `main`'s commit takes the title as its message, so a keyword there closes the issue whatever the description says. A keyword in a commit message of the branch doesn't reach `main`, and closes nothing.

## 3. `[noci]` in a title

A new paragraph in `handoff.md` §Publish the branch, after the one on the `record-baselines` label. It depends on the owner's answer to question 1 of #1153.

**(a), recommended:**

> **The title of a pull request that changes only records and documents ends with `[noci]`:** files in `.plan/`, and Markdown in `.agents/` or in the repository's root. `main`'s commit takes the title, so the merge queue's run and `main`'s are then reduced too (`repo:RD-15`). The marker in a commit message of the branch reduces only the pull request's own run. A title with the marker on any other change saves nothing: `verify` reads the changed paths and runs in full.

After #1152, the list of files becomes the one of `repo:RD-254` property 9.

**(b):**

> **A pull request's title never has `[noci]`.** `main`'s commit takes the title, so the marker would reduce the merge queue's run and `main`'s too (`repo:RD-15`).

## 4. The record

A dated note in [`RD-15`](../decisions/RD-15.md), after the one of 2026-12-03, in the same pull request:

> **Dated by the architect: the message of the merge queue's commit, and of `main`'s, is the pull request's title.** The note above says that a `[noci]` on the pull request's head doesn't make its merge group's run reduced, which holds. One in the title does, and it reduces `main`'s push run too (#1153).
