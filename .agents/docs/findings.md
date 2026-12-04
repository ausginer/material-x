# Findings on GitHub

> Retrieved before reading a finding that a prompt pins as `#N rM`, and before writing one, a prompt about one or about an open frozen entry, or anything else about its issue to GitHub.

An issue with a `tier:` label is a finding, and its body is the finding's contract. Every new finding is such an issue. The registers' findings and questions are frozen, and [A frozen entry](#a-frozen-entry) says how an open one is read and changed. [`work-queue.md`](work-queue.md) governs the finding's place in the queue. Where another document says otherwise of such an issue, this one applies.

A finding with the label is one issue, from its observation to its closure.

## Address

- **The address is `#N`,** and `ausginer/material-x#N` outside the repository.
- **The title is plain words,** without an address. It names no package, because the label does.
- **A code comment may carry `(#N)` as its one bare pointer.** Published JSDoc never carries it.
- **A commit message may name `#N`,** with no closing keyword.
- **A test title names the finding as `#N`,** in place of an entry's address.

## Reading

A prompt names a finding as `#N rM` and copies none of its text. When the body names a decision, the prompt also names the commit at which the decision is read: `#N rM, decisions at <sha>`. Only a prompt and an acceptance pin a revision. A decision or a plan names `#N` alone.

1. Run `node .scripts/finding.ts <number> r<revision>` with the pinned revision.
2. When the tool refuses, or the revision is later than the pinned one, stop and report it.
3. Read each decision that the body names, at the pinned commit: with `.scripts/entry.sh` in a worktree that is at it, or with `git show <sha>:<path>`. When the prompt names no commit, or the branch has a later text of a property or an answer, stop and report it.

Without a revision, the tool prints the current one. A writer, or the coordinator that writes the prompt, learns `M` that way.

The body is the contract, with the properties of the decisions that it names. An amendment explains a change and isn't a source. No other comment is part of the contract. A link is for people: the contract is the address, read at the pinned commit.

**Where a property of the body contradicts one of a decision that it names,** the body applies to what the repair must do. A role that finds such a contradiction stops, or, in a review, judges by the body and reports it. The architect amends the wrong text.

**Only text by `Lodin`, the owner's account, with the architect's stamp is the contract.** A stamp isn't a proof, because every agent writes as that account.

## The body

```text
<the description: at most three sentences, ending with the size>

## What happens

## Why it is a problem

## Required property

<the decision's address and the link to its file, and the numbers of its properties; then their witnesses>

1. <a property that no decision states, and its witness where one is owed>

## Evidence

<a few lines, each with the commit it was read at, or a branch and the paths on it>

## Not read

## Questions

<a question of the body; or a decision's address and a link to it, whose label is the question's number and plain words>

Revision 0

— ARCHITECT
```

- **`Revision N`** is the number of the last amendment, and 0 at registration.
- **The description** is bounded as an issue's description is in [`work-queue.md`](work-queue.md#issues).
- **The first four headings are always present.** _Not read_ and _Questions_ are present only when they have something.
- **A question** has its options, the recommendation and, once there is one, the answer. A question about a decision is in the decision.
- **A property can be read alone.** It names the state that it requires, and doesn't point to another sentence's state with _so_ or _the same_. A property that owes text names the document, the place and what the text says.
- **Each reading names the commit that it was read at.** One commit at the head of _Evidence_ doesn't cover readings of others.
- **The tier** is the label `tier:A`, `tier:B` or `tier:C`, and nothing else states it.

## A finding with a decision

A decision here is a decision or an invariant that the repository numbers: a decision in its file in the scope's `.plan/decisions/`, an invariant in its scope's contract, or either in a plan. Each text has one place:

| Text | Its place |
| --- | --- |
| What happens, why it is a problem, the evidence | The body |
| A property that a decision states, and a number that the property or an answer fixes, such as a size ceiling | The decision. _Required property_ names it and restates nothing of it |
| The witness of such a property, and a property that no decision states | The body. A decision or a plan names no witness that the body doesn't have |
| A question about the decision, its options, the recommendation and the answer | The decision. _Questions_ has its address and a link whose label is the question's number and plain words, such as `` `drag:DRD-72`, [Q1: is the cost accepted?](<its file's URL>) ``, and no option and no answer |
| Any other question | The body. It stays there when its answer makes a decision, and the decision names it |
| The design, the readings and the work list | The plan. It restates no property, no answer and no witness |

- **A decision is named by its qualified address,** or by its file and its number in a plan, and the body [links](#links) its file. It is never named by a heading fragment.
- **A change of the decision amends the finding only when it makes the body's text false.** An answer that leaves the body true adds no revision and no amendment.
- **Whoever changes or supersedes a decision** searches the open findings for its address ([Searching](#searching)), and amends each body that no longer holds.

## Links

A link in an issue is a whole URL on GitHub, to a file and never to a heading fragment. A decision, a plan and evidence are linked:

- **to `main`,** when the file is there;
- **to the unit's branch,** while the file is only there. When the finding is still open after that branch merges, the architect amends the link to `main`.

The acceptance links its commit. The commit stays on GitHub after the branch is deleted, because the pull request's head keeps it.

## The amendment

Each change of the body is one comment:

```text
### Amendment 1

<what changed, why, and whose answer or review asked for it>

> <the text it replaced, quoted, without the `Revision` line, or "Nothing replaced.">

— ARCHITECT
```

Nobody edits an amendment after it is posted, with one exception, and a correction is the next amendment.

**A quotation of the owner is removed at the owner's request.** The architect edits the amendment that quotes him, removes the quotation and changes nothing else in it. The next amendment records the edit:

- It has a line of its own that is exactly `Edited: Amendment N at <time>`, where `<time>` is the time of the edit as GitHub gives it and as the tool's refusal prints it, such as `2026-12-02T17:57:40Z`.
- It says that a quotation of the owner was removed at the owner's request, and quotes none of the removed text.
- When it changes nothing else, the body has a new revision with no other change.

The tool accepts an edited amendment only when each edit that GitHub lists for it was made by the owner's account and has that line in an amendment that comes after the edited one and was posted no earlier than the edit. A second edit needs a record of its own. A quotation of the owner that a change of the body removes is recorded by that change's amendment, which quotes none of it and says _"A quotation of the owner, removed at the owner's request."_ in place of the replaced text.

**A body edit that removed a quotation of the owner without its amendment** is recorded by the next amendment, with a line of its own that is exactly `Edited: the body at <time>`, where `<time>` is the edit's time as GitHub gives it and as the tool's refusal prints it. The amendment says that the edit removed a quotation of the owner at the owner's request, and quotes none of the removed text. The tool accepts a body edit that doesn't save the next revision only with that line, in an amendment posted no earlier than the edit.

## Registering

Any slot's architect registers a finding, because GitHub allocates its number.

1. Compare the subject with every issue that the command in [Searching](#searching) lists, unfiltered and of every state, and with the open entries of the scope's frozen register.
2. Create the issue from [the body's form](#the-body) with `Revision 0` and the `tier:` label.
3. Lock it with `gh issue lock`.
4. Run the tool.

**From an `unregistered` issue by the owner's account:** write the body into that issue as `Revision 1`, post Amendment 1, set the `tier:` label, then lock it and run the tool.

The coordinator sets the package or `repo` label and removes `unregistered`, as [`work-queue.md`](work-queue.md) says.

**An issue that another account opened is never made a finding.** The architect opens a new one, and the coordinator closes the other with a link to it.

## Amending

First read the issue's other comments. A comment of the owner's is recorded, as an amendment or as the answer in the decision, unless it already is. Then, in this order:

1. Run the tool at the current revision.
2. Push the change of the decision, when the amendment follows from one.
3. Edit the body with `gh issue edit --body-file`, with the next `Revision`. Set the label of a changed tier with this edit.
4. Post the amendment with `gh issue comment --body-file`.
5. Run the tool at the new revision.

Until the last step the tool may refuse. A prompt names the new revision only after it.

A change of tier is an amendment, and the body then has a new revision with no other change.

## A fault

A role that isn't the architect stops at a refusal and reports it. A failure of `gh` isn't a fault, and neither is a revision that differs from the pinned one. The architect repairs any other refusal in the one way below.

**The sound amendments** run from 1 in order, each in its form, and unedited or with each of its edits recorded as [the amendment](#the-amendment) allows, up to the first that isn't. **R** is one more than the greatest number that the body or an amendment has.

1. Edit the body into its form, with the text that is to apply and `Revision R`. Set exactly one `tier:` label.
2. Post the amendments after the sound ones, in order, up to Amendment R. Each has the text that it had, and one whose number had no text says so. Amendment R names the fault and quotes any text that would be lost. It also has the line `Edited: the body at <time>` for each body edit that the tool refuses once step 3 is done, the edit of step 1 included.
3. Delete every amendment that was there before step 2 and isn't sound.
4. Run the tool at revision R.

A repair that stops is started again from the beginning. A finding that the tool still refuses is registered again as a new issue. The architect then removes the old issue's `tier:` label, and the coordinator closes that issue with a link to the new one.

## Writers

- **The architect alone** writes the body, the amendments, the `tier:` label, the lock and the acceptance.
- **The coordinator** writes the rest, as `work-queue.md` says, and never the body. The architect amends a description that no longer holds.
- **The owner** answers in chat. The architect records the answer where the question is: in the body, with an amendment in English, or in the decision. When the coordinator then moves the item, its comment names the amendment or the commit.
- **An implementer or a reviewer** writes only its pull request or its report. An implementer's note is in the decision's entry, when the finding has one, and otherwise in the unit's `.plan/` directory. A departure from the contract, or a case that it doesn't name, goes in the note and in the closing message, and the architect rules on it and amends the finding or the decision before the review.

## Evidence

- **A few lines are in the body.** A probe, and a reading that a probe or a run produced, is committed in the repository, because others run it.
- **When the repair follows at once,** the evidence is on the unit's branch, in `.plan/<unit>/` or the package's `.plan/`, and merges with the repair.
- **When the finding waits,** the evidence goes by a pull request of its own.
- **The issue cites evidence by branch and path,** and [links](#links) it. The path resolves on the branch before the merge, and on `main` after it. The issue's timeline has the pull request, because its description says `Closes #N`, or `Refs #N` for evidence that merges without the repair.

## Closing

Before the merge, the architect reads the issue's other comments, as before an amendment, and then comments _Accepted for closure at `<sha>`, revision N_ with what the acceptance rests on, and links the decisions at that commit. That commit also fixes the text of the decisions that the body names. A later amendment needs a new acceptance, and so does a later change of one of those properties. The pull request says `Closes #N`, and the rest is [`work-queue.md`'s](work-queue.md#closing). Without a pull request, the acceptance comes before the coordinator's closing comment.

The issue's state is the finding's status. A finding that comes back is the same issue: the coordinator reopens it, and the architect amends it.

## A frozen entry

The registers' `RF-`, `DRF-` and `RQ-` entries are frozen. Each register's frozen paragraph, the first paragraph of its findings, names the register's last numbers, and no entry is added to it. `.scripts/entry.sh` prints a frozen entry with that paragraph after it. A closed entry is the archive and doesn't change. An open one:

- **Its issue** is the open issue whose title opens with the entry's address, as [`work-queue.md`](work-queue.md#issues) titles one. The title keeps the address.
- **At revision 0, the entry's text on `main` is the contract.** A prompt names the address and the issue, and the role reads the entry with `.scripts/entry.sh`. When the issue has a `tier:` label, the issue's body is the contract and the prompt pins no revision of it, so the role stops and reports it.
- **The first change of its contract** writes the whole contract into the issue's body as `Revision 1`, in [the body's form](#the-body), with the `tier:` label and the lock. Amendment 1 quotes the queue body that it replaces. From then the issue is a finding, as this document says.
- **A closure isn't a change of the contract.** The architect's acceptance is a comment on the issue, as [Closing](#closing) says, the pull request says `Closes #N`, and the register isn't edited.
- **A closed entry that comes back** is a new finding, whose body names the entry.

## What isn't a finding

- **A ruling that changes a public surface or a package's contract** is a decision, in its scope's `.plan/decisions/`, and [its text stays there](#a-finding-with-a-decision).
- **A question** is in the decision that answers it. A question that no decision answers yet is asked in a proposed decision, and a question about a finding alone is in the finding's body. No `RQ-` is minted.
- **A plan** stays in `.plan/`. The body of a finding that needs one names it.

## Searching

List the issues of every state. For the findings, filter the list locally for a `tier:` label:

```sh
gh issue list --state all --limit 1000 --json number,title,body,labels
```
