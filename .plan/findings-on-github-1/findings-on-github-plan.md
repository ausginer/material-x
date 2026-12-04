# Findings on GitHub — plan

**Status: accepted by the owner on 2026-11-24, as `repo:RD-56`, with [his answers](#owners-answers). He approved the start of stages 1 and 2 the same day,** relayed by the coordinator, with three clarifications that the plan has: the GraphQL check, a separate `findings.md`, and the longer trial. **He approved stage 3, the trial, on 2026-11-25,** relayed by the coordinator: _"да на этап 3"_ ("yes to stage 3"). The status said until then: _"Stage 3 isn't approved. It waits for stages 1 and 2 on `main` and for his word."_ The labels exist, and the trial's finding is #265 (it said _"no finding is named yet"_). **The trial ended on 2026-11-26,** when #265 closed with #275. Its [corrections](#stage-3-the-trials-corrections) are `RD-63`, accepted by the owner, and in force at the cut-over (it said _"are proposed, and not in force"_). **`RD-64`'s unit, a file per decision, is on `main` (#302), and the owner approved [stage 4](#stage-4-the-cut-over), the cut-over, on 2026-11-29.** The status said until then: _"Next is `RD-64`'s unit, a file per decision, and then stage 4, in the owner's order. Neither is approved to start."_ Stage 1 is on `main` as `8663d722b` (#244), with the rulings on [the review](#stage-1-the-reviews-rulings) and on [its recheck](#stage-1-the-rechecks-rulings). Stage 2 is on `main` as `855990331` (#250), by [its closure](#stage-2-closed). The architect proposed the plan on 2026-11-24 on `repo/findings-on-github-1` from `ee7d838cc`, and the proposal is this file at `87c55405f`. `RD-56` states what holds [before and after the cut-over](../decisions/RD-56.md).

## The direction

The owner, in chat on 2026-11-24, relayed by the coordinator: _"у нас внезапно образовалось задвоение. Ты постоянно ссылаешься и на тикет в github, и на локальную находку. Может, полностью переехать на гитхаб? И дополнения писать отдельными комментариями? Тут останутся в основном записи проб"_ ("We suddenly have a duplication. You always refer to both a GitHub ticket and a local finding. Maybe move to GitHub completely, and write additions as separate comments? What stays here is mostly the records of probes"). The coordinator proposed, and he approved as the direction (_"Ага, давай!"_, "Yes, go ahead!"): new findings live wholly in an issue, decisions, plans, probes and readings stay in the repository, existing entries aren't migrated, and closed ones stay as an archive.

## Owner's answers

In chat on 2026-11-24, relayed by the coordinator: _"По переезду: Q1-Q3 (a), Q4-Q5 (b) Q6: (a)"_ ("On the move: Q1-Q3 (a), Q4-Q5 (b), Q6 (a)"). The coordinator's summary, which he answered, also proposed a small tool with no cache, and stages 1 to 3 first. The architect takes both as his direction for these stages.

| Question | Answer | What it changed in this plan |
| --- | --- | --- |
| Q1, open entries | (a) frozen where they are | Nothing. It was the recommendation |
| Q2, language | (a) English only | Nothing |
| Q3, lock | (a) locked at registration | Nothing |
| Q4, evidence of a finding that waits | (b) a pull request | The `evidence` branch and its script are gone. The 7 evidence pull requests stay, so the move saves **2 of the 19** record-only pull requests, and not 9 |
| Q5, backup | (b) none | The export is gone. A deleted issue or comment has no other copy |
| Q6, boundary | (a) findings move, the rest stays | Nothing |
| The small tool | no cache, no offline copy, no `--check`, no `--all` | [The tool](#the-tool) |
| Stages 1 to 3 first | The cut-over is a later step on his word | [Stages](#stages). The documents of stages 1 to 3 are written so that they are true while new findings still go to the registers |

## Readings

Read on 2026-11-24 at `ee7d838cc`, for the two weeks from 2026-11-10 ([counts](checks/counts.txt), [pull requests](checks/pull-request-heads.txt), [probes](probes/)). Each merge that a pull request carries was made again with `git merge-tree`.

| What | Count |
| --- | --- |
| Merges of two parents in pull requests | 124 |
| Merges that conflict in a register | **31** (25 %). 28 of them conflict nowhere else. 7 others conflict only in code or documents |
| Of the 31, by the part of the register | 19 in findings alone, 8 in decisions alone, 4 in both |
| Commits on `main` | 95, of which 73 touch a register |
| Commits on `main` that change only records | **19**: 13 with a register and other record files, 4 with a register alone, 2 without a register |
| The same by what they carry, by their subjects and the entries they add | 9 carry findings and their evidence alone, 2 of them without evidence. 10 also carry a decision, a plan or a reading that isn't a finding's |
| Registers | `repo`: 52 `RD`, 125 `RF`, 2 `RQ`. `drag`: 70 `DRD`, 55 `DRF`, 21 `DRO`. box-quad has no finding series |
| `RF` text, in bytes | 577,094 of `00-index.md`'s 989,177. The median entry is 2,634, the largest 24,930 |
| Open issues | 64, of which 47 name a finding or a question |
| Open entries on `main` | 59 `RF` and 6 `DRF`, by a search for the word of closure, so over-counted. 24 of them have no issue (#60), and several of those are probably done |
| Evidence files under `.plan/` | 1,913, of which 14 are larger than 60 KB |

On GitHub, read through the API: the repository is public and `Lodin` is its only collaborator, so every agent writes as the owner's account. An issue's edits are kept with the whole earlier body, its time and its editor (read on #228). An issue's body holds at most 65,536 characters, by GitHub's documentation and not tested, and the largest entry is 24,930. The API gives 5,000 requests an hour, and search 30 a minute. No interaction limit is set. The organization has the issue types Task, Bug and Feature.

## What it saves, and what it doesn't

- **Register conflicts: 19 of 31 go, and the 4 mixed ones shrink.** The 8 in decisions stay. They need a decision per file, which is a separate step (below).
- **Record-only pull requests: 2 of 19 go outright.** Seven more go only if a finding's evidence doesn't need a pull request ([Evidence](#evidence)). The other 10 carry decisions, plans or readings and stay.
- **One address instead of two,** which is what the owner asked for, and one minter less. GitHub gives a number at once and to everyone, so two architects can't collide and a finding is visible on every branch when it is written. Today `RF-129` is on one branch and `RF-130` on another, and neither sees the other.

## Recommendation

**A finding lives wholly in one issue, and its body is its contract. A decision, a plan, a contract, a review and a reading stay in the repository.** The line is what makes the text wrong: a finding is wrong when the code changes, and a decision is wrong when someone decides otherwise.

**I would keep in the repository,** against a wider move: decisions (`RD`, `DRD`, `DRO`), contracts and invariants (`DRI`), plans, review reports, and any ruling that changes a public surface or a package's contract. Code and tests cite them for years, they are read with no network, and their change has to be reviewable beside the code that follows it. A finding is closed by its repair and then rarely read.

### The contract an implementer and a reviewer execute

1. **The body is normative, and it is current text.** The architect edits it when the contract changes. A reader never has to compute the rule from several comments (`documentation.md` §1).
2. **Each change is one comment, _Amendment N_.** It says what changed, why, what it replaced in quotes, and whose answer or review asked for it. Nobody edits it after it is posted. A correction is the next amendment.
3. **The body's last line before the stamp is `Revision N`,** the number of the last amendment, and 0 at registration. The body is edited first and the amendment is posted after it, so a body that was edited later than `Amendment N` is a defect. The tool refuses it, and a `Revision N` without its `Amendment N`. Any edit of the body is an amendment, a correction of wording included.
4. **A prompt pins `#228 r3`.** The implementer and the reviewer read the body at that revision. If the issue is past it, they stop and say so. GitHub keeps each earlier body in the issue's edit history on the web.
5. **A reading that a comment contains isn't a contract,** and neither is an unstamped or a third party's comment.
6. **One issue per finding,** from observation to closure. An observation is an issue with `unregistered` that the coordinator opens. The architect writes the body into the same issue as Revision 1, posts Amendment 1, and removes the label. An observation that another account opened stays as it is: the architect opens a new issue, because an issue's author can edit its body.

### The address

- **`RF-`, `DRF-` and `RQ-` end** at the highest numbers on any branch at the cut-over. A new finding's address is `#N`, in prose, code, tests, commits and decisions. Outside the repository it is `ausginer/material-x#N`. The package is a label (`pkg:`), because a number is unique in the whole repository, so `drag:` isn't needed.
- **A commit may name `#N`. Closing keywords stay out of commit messages,** as now.
- **Old addresses keep resolving** through `.scripts/entry.sh`, for ever. Titles of issues about old entries keep their address, so the local duplicate check still finds them. A new finding's title is plain words with no address.
- **A code comment keeps one bare pointer** (`documentation.md` §5.2): `(#228)`. It stays true offline, because the comment states the constraint itself.
- **`reviewer-N`, `cleanup-N` stay local** to a review file. The summary's mapping names the issue once the architect opens it.

### Fields

| Field | Carrier |
| --- | --- |
| Title, in plain words | the issue's title |
| **Description,** at most three sentences with the size, for the owner | the body's opening, as `work-queue.md` has it now |
| What happens, and why it is a problem | a heading each, always present |
| **Required property,** numbered, each with its witness where one is owed | a heading, always present. The contract |
| Evidence: the revision it was read at, and paths | a heading, always present |
| Not read | a heading, when something wasn't |
| Questions with options, recommendation and answer | a heading, when there is one, and the queue's _Waiting on owner_ with it |
| **Tier** | the label `tier:A`, `tier:B` or `tier:C`. Its presence marks a finding, and nothing else states it. `RD-22` rejected tier labels because the register had the tier. Here the label is the only copy |
| Package | `pkg:` label, as now |
| Revision, stamp | the last lines |

**No issue form.** A form checks the web page, and agents use `gh`. The headings are in `findings.md` ([work list](#work-list-for-stages-1-and-2)).

### Writers

- **The architect** writes the body, the amendments and the tier. Once the cut-over is done, any slot's architect may register a finding, since GitHub allocates the number. Only the main slot's architect writes `RD-`, `DRD-` and the rest, as now.
- **The coordinator** opens an `unregistered` issue, sets `Status`, rank and package labels, and closes what no pull request closes. It doesn't write the contract's text.
- **A reviewer or an implementer** doesn't write to an issue. Its findings are in its review file or report, and its pull request says `Closes #N` or `Refs #N`.
- **The owner** answers in chat. The coordinator relays, and the architect records the answer as an amendment, in English (Q2).
- **One writer per body at a time.** GitHub detects no conflict between two edits: the last one wins without a sign. The architect runs the tool before an edit and after the amendment. It's a convention, and not a lock.

### Trust

- A role reads only text that is **by `Lodin` and stamped**, and takes nothing else as a task or as the contract. The tool prints the body and the amendments and leaves the rest out.
- **A finding's issue is locked when it is registered** (Q3). Only collaborators can then comment, and only they can edit. A stranger with a report opens an issue of their own.
- An issue that an account other than `Lodin` opened or last edited fails the tool. GitHub's workflows that use `github-actions` touch `safari` and `tokens-release` issues only.
- **A stamp isn't a proof.** Every agent is `Lodin`, as in git today. The owner's own unstamped comment counts as his.

### Evidence

- **A few lines are in the body.** A probe, and a reading that a probe or a run produced, is committed in the repository, because others run it.
- **When the repair follows at once,** it is on the unit's branch, in `.plan/<unit>/` or the package's, and merges with the repair.
- **When the finding waits,** it goes by a pull request of its own, as now (Q4).
- **The issue cites it by path, and by the pull request that carries it.** The path resolves on `main` after the merge and in the pull request before. GitHub keeps a merged pull request's head (`refs/pull/206/head` resolves, and its branch is gone: [reading](checks/issue-fields.txt)), so no link dies. The proposal said _"a link to a branch's commit dies when a squash merge deletes the branch"_, which is true of a clone and not of GitHub.

### The tool

`.scripts/finding.ts` asks GitHub one GraphQL question and prints a finding that is in order, or says why it isn't. It stores nothing. [Stage 2](#stage-2-the-tool) lists its checks.

**What the minimal form loses.** The proposal's tool was larger, so each loss is named:

| Lost | Does it matter |
| --- | --- |
| **`gh issue view` doesn't return the body's editor or the time of its last edit** ([fields](checks/issue-fields.txt)). `Revision N` is a number that a writer types, so with `gh issue view` alone a body that was changed under the same number reads as the pinned revision, and nobody notices | **Yes, and it is kept.** The tool uses `gh api graphql` in place of `gh issue view`: one request, the same size of script. A rename doesn't count as an edit (#82 was renamed after its last body edit and the time didn't move) |
| The cache: no finding without a network or `gh` | Little. A role that has neither can't push its work. It stops and says so |
| `grep` over all findings | No. `gh issue list --state all --limit 1000 --json number,title,body,labels` is one request, and `--jq` or `grep` filters it locally. GitHub's search isn't used |
| `--check` of a draft's headings | Little. The writer runs the tool after the write. A missing heading isn't refused |
| An earlier revision from the command line | Little. The web shows it, and a role never works from an old revision |
| A label change: the tier isn't in the revision | Little. A change of tier is an amendment by rule, and only the issue's timeline shows a breach |

### What closes a finding

`Closes #N` in a pull request that merges into `main`, as now. **Before that, the architect comments _Accepted for closure at `<sha>`_** with the proof it rests on, and the pull request's description links the report and the review. Without a pull request: the coordinator's closing comment names the commit or the reason. A finding that reopens is the same issue reopened, with an amendment.

### Reviews and decisions

- **Review files stay** where they are, in the reviewed branch. A finding that the round accepts and the branch repairs never becomes an issue. One that outlives the branch does.
- **A decision that comes out of a finding is an `RD-` or a `DRD-` in the repository,** and the issue names it. A ruling that only makes the finding's own property sharper is an amendment.
- **A finding that needs a plan** gets its plan in `.plan/<unit>/` on the unit's branch (`RD-32`), and the body names it.

## Open entries, and the cut-over

| Option | What happens | Cost |
| --- | --- | --- |
| **(a) Freeze, recommended** | One commit freezes the registers' findings. An open entry's frozen text is revision 0 of its issue, and the issue links it by commit. **The first change to it writes the whole contract into the body** and is Amendment 1. No text is copied before that | One pull request, and up to 24 issues for the open entries that have none, which #60 already asks for |
| (b) They stay in the registers until they close | As the direction says in full | Nothing to do. The double address and the conflicts last as long as the 65 entries do |
| (c) All open ones at once | Their text goes into bodies | About 65 bodies, each read and rewritten |

(a) keeps _"existing entries aren't migrated"_: nothing is moved, and only a change to one is written elsewhere.

- **Branches open at the cut-over** that carry an entry merge as they are (ruling 2 of [stage 4](#the-rulings) amends the last sentence of this bullet). At the moment these are `drag/command-signal-1` (`RF-127`, `RF-129`), `core/use-aria-1` (`RF-124`, `RF-130`), `material-x/slider-1` (`RF-119` to `RF-121`) and whatever opens before it. Their entries are frozen with the rest, when they reach `main`. The architect who rules on such an entry before then writes it in the register.
- **The frozen section says so in its first lines,** with the date, the last numbers, and that a later text is in the issue. `entry.sh` prints that sentence with an `RF-` or `DRF-` entry.
- **Closed entries** stay as the archive, unchanged.

## Alternatives

- **The queue as it is, and one address in speech.** Nothing changes but how the coordinator talks. It answers the irritation and not the cause: 31 conflicts and 19 pull requests stay.
- **Everything on GitHub, decisions too.** One home, and a decision has the same problem as a contract: it is read while coding, for years, and its history has to be in the tree. It would save the 8 conflicts in decisions. A decision per file saves them too, with none of the cost.
- **No issues, and a board generated from the registers.** One home, offline, reviewable. It loses the owner's reading and ordering on the web, which `RD-22` was decided for.
- **The body frozen, additions only in comments,** the owner's first words taken literally. The contract would then be several comments, and each reader has to compute which of them holds. The owner's _"additions as separate comments"_ stays true in the plan: they are, and the body is what they add up to.
- **A decision per file,** `.plan/decisions/RD-56.md`. Not part of this decision. It removes the remaining 8 to 12 conflicts and touches every `####` heading and `entry.sh`. I recommend it as the next question, after this one has settled.

## What is lost

With Q4 (b) and Q5 (b), two losses are larger than in the proposal: a deletion on GitHub has no other copy, and a waiting finding's evidence still costs a pull request.

- **Review in the same pull request.** A change to a finding's contract isn't in the diff, so a reviewer sees it only by reading the issue. The revision in the prompt replaces it in part.
- **Atomic closure.** `Closes #N` closes at the merge, as now. The closing paragraph that a register had in the same commit is a comment made before it, and a merge that doesn't happen leaves it there.
- **Git history and blame.** GitHub keeps the edits of a body, and lists them. Anyone with write access can delete an issue or a comment, by its documentation, and the tool sees only a missing amendment. A register needs a push to lose text.
- **Offline.** A role without a network or `gh` has no findings.
- **Independence.** The text is a vendor's, with the vendor's format and access. An account that is suspended closes the contract.
- **Conflict detection.** Two architects editing one body isn't reported.
- **Privacy of drafts.** Text is public when written, as the repository's is when pushed, and before anyone has read it in a pull request.
- **Language.** A register holds the owner's Russian words with a translation. GitHub text is English only.

## What changes

| Document or tool | Change | Stage |
| --- | --- | --- |
| `.agents/docs/findings.md` | **New.** How an issue that is a finding is written, read, amended and closed. A file of its own and not a part of `work-queue.md`, as the proposal had it: an implementer or reviewer with a pinned finding needs these rules and none of the board's | 1 |
| `.agents/docs/work-queue.md` | Which issues `findings.md` governs, the tier labels, the architect as a writer of them | 1 |
| `AGENTS.md` | A pinned finding is read with the tool, after `findings.md` | 1 |
| `.agents/docs/documentation.md` | §8's row for `findings.md`, and §9's line | 1 |
| `.scripts/finding.ts`, `.scripts/finding.node.test.ts` | **New** | 2 |
| `.agents/docs/findings.md`, one sentence of `agent-workflow.md` | `RD-63`'s words, [`stage-3-documents.patch.txt`](checks/stage-3-documents.patch.txt) | 4 |
| `.agents/docs/review-findings.md` | Where a finding that outlives its branch goes, who opens it, the series, the tier | 4 |
| `.agents/docs/documentation.md` §5.2, §6 | `(#228)` as a pointer. Findings are issues, with the current-state rule for the body and the append-only rule for amendments | 4 |
| `.agents/docs/agent-workflow.md`, `coordinator.md`, `handoff.md` | Who registers a finding, durable references, _The record stays one file_, the pinned revision in a prompt | 4 |
| `CONTRIBUTING.md`, _Reading one entry of a record_ | `#N` and the tool | 4 |
| `.claude/agents/consolidator.md` and other role definitions | The consolidator's canonical ids. The rest only where they name the series. `AGENTS.md` is in every role's context and carries the rule, so no role definition changes before that | 4 |
| `.scripts/entry.ts` and its tests | The note on frozen entries, and a check that no register claims an `RF-`, `DRF-` or `RQ-` above the frozen numbers. `--duplicates` stays for the decisions | 4 |
| `.plan/00-index.md`, `packages/drag/.plan/00-index.md` | The frozen line above the findings | 4 |
| `.github/workflows/` | None |  |
| Citations in code, tests and JSDoc | None. The 13 lines that cite an `RF-` or `DRF-` still resolve |  |

## Stages

| Stage | What | Who | Waits for |
| --- | --- | --- | --- |
| 1 | **The documents** of stage 1 above, on this branch, with `RD-56` and this plan, in one pull request. _Small_ | Implementer, then a reviewer against this plan | Nothing |
| 2 | **The tool,** on `repo/finding-tool-1`, stacked on this branch, in its own pull request. _Small_ | Implementer, then a reviewer | Nothing. It can be written beside stage 1 |
| 3 | **One real finding as a trial,** below. _Small_ | Coordinator, architect, and the unit that repairs it | Stages 1 and 2 on `main`, and **the owner's word** |
| — | **A file per decision,** `RD-64`, a unit of its own. Its plan and work list are on its branch, with its implementation. _Medium_ | Architect for the plan, implementer, then a reviewer | The trial's end, and **the owner's word** |
| 4 | **The cut-over:** the freeze commit, the documents of stage 4 with `RD-63`'s words, and issues for the open entries that have none (#60). One pull request. _Medium_ | Architect for the registers, implementer for the rest | `RD-64`'s unit on `main`, and **the owner's word** |
| 5 | **A look back** two weeks after stage 4: the same counts again. _Small_ | Architect | Stage 4 |

**The documents are the implementer's.** The decision is `RD-56`'s and the rules are settled below, so writing them is implementation, as `work-queue.md` was for `RD-22` (its plan's step 2). Project documentation has its own pull request, so the tool isn't in it. Stage 4's frozen lines in the registers are the architect's, because they are the record.

**The trial.**

1. It is the next new finding, after stages 1 and 2 are on `main` and the owner has approved the trial, that a unit repairs at once. The coordinator names it and creates the labels `tier:A`, `tier:B` and `tier:C`. It gets no `RF-` or `DRF-` number, and it is the only issue with a tier label. Tier A isn't excluded. **Named on 2026-11-25: [#265](https://github.com/ausginer/material-x/issues/265),** the rows of drag's sortable that jump, by the coordinator, and the owner agreed, relayed by it: _"агась, давай"_ ("yep, go ahead").
2. The main slot's architect opens the issue and runs the tool. The coordinator adds it to the board.
3. The implementer and a fresh reviewer each get `#N rM` and no copy of its text. Each reports what it couldn't find or had to ask.
4. It ends when the finding closes. The coordinator gives the owner the reports, the number of amendments, and each refusal of the tool. A trial without an amendment hasn't tried the revision rule, and the coordinator says so.
5. **If the owner stops there,** the architect registers the finding in its register from the issue's last body, removes the tier label, and `RD-56` is withdrawn with its documents and tool. Nothing else has to be undone.

## Work list for stages 1 and 2

The text is the implementer's, in [technical English](../../.agents/docs/technical-english.md). The rules and the forms aren't. A rule that can't be written as listed comes back to the architect. **Stage 1's list is as reviewed. Where the rulings on [the review](#stage-1-the-reviews-rulings) and on [its recheck](#stage-1-the-rechecks-rulings) differ from it or from the sections above, the rulings govern.**

### Stage 1: the documents

Branch `repo/findings-on-github-1`, this one.

1. **`.agents/docs/findings.md`,** with the one-line retrieval header: retrieved before reading a finding that a prompt pins as `#N rM`, and before writing one. It states these, and nothing about dates, alternatives or the trial's history:
   - **What it governs.** An issue with a `tier:` label is a finding, and its body is the finding's contract. Only the finding that `repo:RD-56`'s trial names has the label. Every other finding is registered in its scope's register, as `review-findings.md` says.
   - **The address** is `#N`, and `ausginer/material-x#N` outside the repository. A code comment may carry it as its one bare pointer. Published JSDoc never does. A commit message may name it, with no closing keyword. The title is plain words without an address.
   - **Reading.** Run `node .scripts/finding.ts <number> r<revision>` with the pinned revision. When the tool refuses or the revision is later than the pinned one, stop and report it. The body alone is the contract. An amendment explains a change and isn't a source. No other comment is part of it.
   - **The body's form,** as below.
   - **The amendment's form,** as below, and the rule that no amendment is edited after it is posted.
   - **Registering:** the architect creates the issue from the form with `Revision 0`, the `tier:` label and the `pkg:` labels, locks it with `gh issue lock`, and runs the tool. From an `unregistered` issue by the owner's account: the body is `Revision 1`, with Amendment 1, the `unregistered` label removed, then the same. An issue that another account opened is never made a finding: the architect opens a new one, and the coordinator closes the other with a link to it. Before creating one, filter the open issues locally for the same subject.
   - **Amending,** in this order: run the tool at the current revision. Edit the body with `gh issue edit --body-file`, with the next `Revision`. Post the amendment with `gh issue comment --body-file`. Run the tool at the new revision. A change of tier is an amendment, and the body then has a new revision with no other change. A refusal at any step stops the work.
   - **Writers.** The architect alone writes the body, the amendments and the `tier:` label. The coordinator writes what `work-queue.md` says and never the body: a description that no longer holds is the architect's to amend. The owner answers in chat, and the architect records the answer as an amendment, in English. An implementer or reviewer writes only its pull request or report.
   - **Trust.** Only text by `Lodin` with the architect's stamp is the contract. A stamp isn't a proof, because every agent writes as that account.
   - **Evidence,** as [above](#evidence).
   - **Closing.** Before the merge the architect comments _Accepted for closure at `<sha>`_ with what it rests on. The pull request says `Closes #N`, and the rest is `work-queue.md`'s. A finding that comes back is the same issue, reopened, with an amendment.
   - **What isn't a finding.** A ruling that changes a public surface or a package's contract is a decision in its register, and the finding's body names it. A finding that needs a plan names the plan in `.plan/`.
   - **Searching:** `gh issue list --state all --limit 1000 --json number,title,body,labels`, filtered locally for a `tier:` label.

   The body, where the description is bounded as in `work-queue.md`, the first four headings are always present, and _Not read_ and _Questions_ only when they have something:

   ```text
   <the description: at most three sentences, ending with the size>

   ## What happens

   ## Why it is a problem

   ## Required property

   1. <a property, and its witness where one is owed>

   ## Evidence

   Read at `<sha>`. <a few lines, or paths with the pull request that carries them>

   ## Not read

   ## Questions

   Revision 0

   — ARCHITECT
   ```

   The amendment:

   ```text
   ### Amendment 1

   <what changed, why, and whose answer or review asked for it>

   > <the text it replaced, quoted, or "Nothing replaced.">

   — ARCHITECT
   ```

2. **`.agents/docs/work-queue.md`:**
   - after the opening paragraph: an issue with a `tier:` label is a finding, `findings.md` governs its title, body, amendments and reading, and the rest of `work-queue.md` still applies to it;
   - _No label states a tier_: except on such a finding, where the label is the only copy of the tier;
   - the labels table: `tier:A`, `tier:B`, `tier:C`, _the tier of a finding that `findings.md` governs, which the architect sets_;
   - _Writers_: the architect writes such a finding's body, amendments and tier, and the coordinator doesn't edit its body;
   - the statements it makes of every issue (the only record, no tier, copied into the record, the `Record:` line, the title's address) are limited to the other issues, by the first bullet or at their place.
3. **`AGENTS.md`,** beside the sentence that routes to `work-queue.md`: a prompt that pins `#N rM` names a finding. Read `findings.md`, and read the issue only with the tool. `work-queue.md` isn't needed for it.
4. **`.agents/docs/documentation.md`:** a row in §8 for `findings.md`, the row for GitHub Issues names it, and a line in §9.
5. **Nothing else.** `review-findings.md`, `agent-workflow.md`, the role definitions and `CONTRIBUTING.md` don't change, because new findings still go to the registers.
6. Checks: `handoff.md`'s Markdown checks. The pull request names `RD-56` and this plan. If an issue for the move exists, it says `Refs #N`.

The reviewer reads: each rule of item 1 is stated once and none is added, nothing outside the trial changes for an issue without a `tier:` label, and no sentence is false while the trial's finding is the only one.

### Stage 1: the review's rulings

Ruled on 2026-11-24 by the architect, on the [feature proof](../reviews/findings-on-github-1/feature-proof-claude.md) at `b8d8dce76` and the implementer's six disagreements, relayed by the coordinator. Nothing is the owner's to answer, and no property of `RD-56` changes.

**One rule replaces most of the repairs: `findings.md` says that it applies wherever another document says otherwise of a finding's issue.** A list of limited statements has to be complete, is matched by hand, and is needed again for each document. One sentence of precedence covers `work-queue.md`, `handoff.md`, `coordinator.md` and `documentation.md` §5.2. Every other sentence that a neighboring document has keeps its meaning for the other issues.

| Finding | Ruling |
| --- | --- |
| `reviewer-1` | **Accepted.** The precedence replaces the list. `findings.md` states that a finding is one issue |
| `reviewer-2` | **Accepted.** Before creation, the architect compares the subject with every issue in the list of _Searching_, unfiltered and of every state, and with the scope's register |
| `reviewer-3` | **Accepted.** A prompt about a finding pins `#N rM` and copies none of its text. `work-queue.md`'s paragraph says it, because the coordinator reads that file, and a writer reaches `findings.md` through it. No role definition changes |
| `reviewer-4` | **Accepted.** One way back, below. The label of a changed tier is set with the body's edit |
| `reviewer-5` | **Accepted.** The owner's comment still counts. Before an amendment and before the acceptance, the architect reads the issue's other comments and records the owner's as an amendment. The tool doesn't change |
| `reviewer-6` | **Accepted.** The acceptance names the revision, a later amendment needs a new acceptance, the coordinator reopens, and the issue's state is the finding's status. Without a pull request the coordinator's closing comment is as `work-queue.md` says, after the acceptance. The links to the report and the review aren't a rule: the acceptance says what it rests on |
| `reviewer-7` | **Accepted for `documentation.md` §8,** which contradicts itself. `handoff.md` and `coordinator.md` stay as they are, and the precedence covers them until stage 4. `findings.md` drops its link to §5.2: the sentence on the code comment stands alone. §5.2 changes in stage 4 |
| `reviewer-8` | **Accepted.** The `AGENTS.md` sentence is one clause, below. `work-queue.md`'s header excepts the pinned finding |
| `reviewer-9` | 1: **accepted,** the main slot's architect registers. 2 and 3: **the entry stands.** The coordinator sets `pkg:` or `repo`, as for any issue, and `findings.md` names no package label. 4: **accepted** for the meaning of `Revision N` and for the tool without a revision, which prints the current one. _One writer per body at a time_ is dropped: there is one minting architect until stage 4, and no rule enforces it |
| `reviewer-10` | 1: **accepted,** done in this commit. 2: **accepted,** the account is named once as the owner's, `Lodin`. 3: **accepted.** The whitespace is removed from the probe in this commit, and the description names the range |

**The implementer's disagreements:** 1 accepted, done in this commit. 2 accepted through the precedence, and the coordinator's comment at an answer names the amendment. 3 accepted through the writers below. 4 accepted: `unregistered` means that the observation isn't registered yet. 5 answered below. 6 **rejected**: that the numbers end is true from the cut-over and not before, and `findings.md` says what holds while the trial's finding is the only one. Stage 4 writes it.

**Why it is less:** the paragraph of limited statements goes, and no list is kept. The architect does not set package labels or remove `unregistered`, so the two documents' writers no longer disagree.

**#244 merges first,** and stage 2's pull request, which is stacked on it, is retargeted to `main` after. They needn't merge together: until stage 2 is on `main` no label exists, no prompt pins a finding, and a role that tries has no tool and stops. The trial waits for both.

#### The remediation, for the implementer

On this branch. Four files. The text is the implementer's, and the rules aren't.

1. **`findings.md`:**
   - opening: where another document says otherwise of such an issue, this one applies. A finding is one issue, from its observation to its closure;
   - _Address_: no link to `documentation.md` §5.2;
   - _Reading_: a prompt names a finding as `#N rM` and copies none of its text. Without a revision the tool prints the current one, which is how a writer or the coordinator learns `M`. The owner's account is `Lodin`, said where `Lodin` is first named;
   - _The body_: `Revision N` is the number of the last amendment, and 0 at registration;
   - _Registering_: the main slot's architect registers. Step 1 as `reviewer-2`. No `pkg:` label and no removal of `unregistered`. The coordinator does both, as `work-queue.md` says;
   - _Amending_: a changed tier's label is set with the body's edit in step 2. Before step 1, the architect reads the issue's other comments, and an owner's comment is recorded as an amendment;
   - _A fault_: a role that isn't the architect stops and reports a refusal, as now. The architect repairs it. An amendment that is out of form or of number is deleted with every later one, and they are posted again in order, each with its text. A body edited without an amendment, or by another account, gets the next revision, and the first run of the tool is left out. The next amendment, or the one posted again, names the fault;
   - _Writers_: the architect writes the body, the amendments, the `tier:` label, the lock and the acceptance. The coordinator writes the rest, as `work-queue.md` says;
   - _Closing_: _Accepted for closure at `<sha>`, revision N_. A later amendment needs a new one. Without a pull request, the acceptance comes before the coordinator's closing comment. The coordinator reopens, and the architect amends. The issue's state is the finding's status. When an answer is recorded, the coordinator's comment names the amendment.
2. **`work-queue.md`:**
   - the paragraph after the opening is replaced by: an issue with a `tier:` label is a finding, `findings.md` governs what it contains and who writes it and applies where they differ, the other rules here apply to it, and a prompt about it pins its revision;
   - the header: before reading an issue's text, except the finding that a prompt pins, for which `findings.md` is read instead;
   - _Writers_: the architect's bullet says that the architect writes a finding's issue as `findings.md` says, and that the coordinator doesn't edit its body. The sentence that other roles write only through the pull request's description names the exception with the implementer's;
   - _Labels_: `unregistered` is _The observation isn't registered yet, and the architect owes that_.
3. **`AGENTS.md`:** the added sentences become one: _To read an issue that a prompt pins as `#N rM`, read `findings.md` instead._ with its link, and nothing more.
4. **`documentation.md` §8:** the row for GitHub Issues: the work queue holds what is next and never a reason, except an issue with a `tier:` label, whose body is its contract. §9's line is as it is.
5. **#244's description:** `git diff --check` with its range, and what it no longer says. No `pkg:` text is added.

**Checks:** `handoff.md`'s Markdown checks, the root `fmt-check`, links and anchors, and `git diff --check origin/main...HEAD`.

**Recheck: owed, bounded.** By a reviewer who reads the changed sentences against this section, and that no added sentence contradicts another document for an issue without a `tier:` label. It doesn't reread item 1 as a whole.

### Stage 1: the recheck's rulings

Ruled on 2026-11-24 by the architect, on the [recheck](../reviews/findings-on-github-1/feature-proof-recheck-claude.md) at `3840b2abc`. Where they differ from the section above, these govern. Nothing is the owner's to answer, and no property of `RD-56` changes.

| Finding | Ruling |
| --- | --- |
| `reviewer-11` | **Accepted. One repair for every fault replaces the two cases.** The body gets a number that nothing has had, the amendments are posted again from the first that isn't sound, and the old ones are deleted last. The tool's checks don't change |
| `reviewer-12` | **Accepted.** `work-queue.md` sends the coordinator to `findings.md`, whose header names those acts. The rule for a prompt stays in `findings.md` alone |
| `reviewer-13` | **Accepted.** The label takes the place of _a finding's issue_ |
| The first two observations | **Accepted,** two small edits below. The third stands: `agent-workflow.md` says which architect amends |

**Why one repair is enough.** The [model](probes/repair-model.mjs) has the stage 2 checks of the editor, the label, the form, the numbers and the times. It takes all 46,796 refused states of up to three amendments within its bounds, and [none is refused after the repair](checks/repair-model.txt). It also stops the repair after each write and starts it again, 376,296 times, and none is refused. The tool doesn't exist yet, so this is read from its planned checks.

**Why a number is never used twice.** A repair that returned to a lower number would let an old pin, such as `r2`, read another contract. So R is above every number on the issue, and an old pin is refused as an earlier one. A repair that only posts the missing amendment is shorter after a stop between the edit and the amendment, but it is a second rule.

**Why the old amendments are deleted last.** A stop in the middle then loses no text.

**The rejected simplification:** to register every refused finding again. It needs no repair rule, but an ordinary interruption would change the finding's address and break every prompt, comment and commit that names it. It is the last resort for what no edit repairs: another account's issue, or more than 100 comments. The old issue loses its `tier:` label and stops being a finding, so property 1 holds.

#### The words, for the implementer

On this branch, two files, copied exactly. Nothing else changes.

1. **`findings.md`, the header:**

   ```text
   > Retrieved before reading a finding that a prompt pins as `#N rM`, and before writing one, a prompt about one, or anything else about its issue to GitHub.
   ```

2. **`findings.md`,** _A finding is one issue, from its observation to its closure._ becomes:

   ```text
   A finding with the label is one issue, from its observation to its closure.
   ```

3. **`findings.md`, _Registering_,** the paragraph on the coordinator becomes:

   ```text
   The coordinator sets the package or `repo` label and removes `unregistered`, as [`work-queue.md`](work-queue.md) says.
   ```

4. **`findings.md`, _Amending_,** _A comment of the owner's is recorded as an amendment._ becomes:

   ```text
   A comment of the owner's is recorded as an amendment, unless one already records it.
   ```

5. **`findings.md`, _A fault_,** all of it under the heading becomes:

   ```text
   A role that isn't the architect stops at a refusal and reports it. A failure of `gh` isn't a fault, and neither is a revision that differs from the pinned one. The architect repairs any other refusal in the one way below.

   **The sound amendments** run from 1 in order, each in its form and unedited, up to the first that isn't. **R** is one more than the greatest number that the body or an amendment has.

   1. Edit the body into its form, with the text that is to apply and `Revision R`. Set exactly one `tier:` label.
   2. Post the amendments after the sound ones, in order, up to Amendment R. Each has the text that it had, and one whose number had no text says so. Amendment R names the fault and quotes any text that would be lost.
   3. Delete every amendment that was there before step 2 and isn't sound.
   4. Run the tool at revision R.

   A repair that stops is started again from the beginning. A finding that the tool still refuses is registered again as a new issue. The architect then removes the old issue's `tier:` label, and the coordinator closes that issue with a link to the new one.
   ```

6. **`work-queue.md`, the second paragraph,** _A prompt about a finding pins its revision, as `#N rM`._ becomes:

   ```text
   Read it before writing a prompt about such an issue, and before any other act on one.
   ```

7. **`work-queue.md`, _Writers_,** the architect's bullet becomes:

   ```text
   - **The architect** writes an issue with a `tier:` label as [`findings.md`](findings.md) says. The coordinator doesn't edit that issue's body.
   ```

   In _Roles_, _the architect on a finding's issue_ becomes _the architect on an issue with a `tier:` label_.

**Checks:** as for the remediation above. **No recheck is owed,** if the words are copied. The implementer reports that the diff of the two files is these words and nothing else, and any word that it can't copy comes back to the architect.

### Stage 2: the tool

Branch `repo/finding-tool-1` from this branch's head, and its pull request's base is this branch. It changes two files, `.scripts/finding.ts` and `.scripts/finding.node.test.ts`, and no workflow: the `repo` Vitest project already includes `.scripts/**/*.node.test.ts`.

**Use:** `node .scripts/finding.ts <number> [r<revision>]`. Any other argument form prints the usage and exits 1. There is no shell wrapper and no option.

**It asks once,** with `gh api graphql`, for the issue's number, title, URL, state, body, author, editor, time of last edit, labels, and its first 100 comments with the total, and each one's author, body, creation time and time of last edit. The repository `ausginer/material-x` and the account `Lodin` are constants. Line ends are normalized before any check, because the web editor writes CRLF. An absent author or editor is `null`: an absent author isn't `Lodin`. An absent editor with no time of last edit means that the body was never edited. With a time, it is the editor's deleted account, which isn't `Lodin` either.

**It prints,** when every check passes, to standard output and exits 0: `#<number> r<N> <tier label> <state> <url>`, the title, the body, and each amendment in order under a line that says amendments aren't the contract, with its time. Then one line with the number of comments left out. Other comments are never printed.

**It refuses** with exit 1, one message on standard error that names the cause, and nothing on standard output, when:

1. `gh` fails, with `gh`'s own message. A pull request's number and an unknown number fail this way;
2. the author isn't `Lodin`, or the body has an editor or a time of last edit and the editor isn't `Lodin`. The message calls an absent editor _an absent account_, as it does an absent author;
3. the issue hasn't exactly one label of `tier:A`, `tier:B` and `tier:C`;
4. the body's last two non-empty lines aren't `Revision <N>` and `— ARCHITECT`;
5. the issue has more than 100 comments;
6. a comment by `Lodin` whose first line is `### Amendment <N>` doesn't end with the line `— ARCHITECT`, or was edited;
7. the amendments by `Lodin`, in order of creation, aren't exactly 1 to the body's `N`;
8. the body was edited after the creation of Amendment `N`, or at all when `N` is 0. Equal times pass, because GitHub's times are whole seconds;
9. a revision was given and the body's isn't that one. The message has both and says which is later.

A comment by another account is never an amendment, whatever it says.

**Tests** run the command as `cl.node.test.ts` does, with a stub `gh` first on `PATH` that prints a saved answer and fails on a call that isn't `api graphql`. One passing case each for r0, for r2 with other comments around it, for r2 with a third account's `### Amendment 3`, for CRLF, for a closed issue and for a given revision that matches. One refusing case for each of 1 to 9, three for 2 (another author, another editor and an absent one), two for each of 6, 7 (a missing and a surplus amendment), 8 (N of 0 and more) and 9 (earlier and later), each asserting the message, the exit code and an empty standard output. Removing any one check makes a test fail, and the report says so.

**Live readings,** in the report: `node .scripts/finding.ts 228` refuses for its labels, and `225`, a pull request, refuses as `gh` fails. The order of checks is the order above. The `.ts` checks of `handoff.md` apply, with the repository-level commands.

### Stage 2: the review's rulings

Ruled on 2026-11-24 by the architect, on the [feature proof](../reviews/finding-tool-1/feature-proof-claude.md) at `77f5df0e5`. Nothing is the owner's to answer, and no property of `RD-56` changes. The branch has `origin/main` at `8663d722b` merged in as `d346862dc`. The [section above](#stage-2-the-tool) is corrected in two places. It said _"an absent editor means never edited"_, and its check 2 refused when _"the last editor is another account"_.

| Finding | Ruling |
| --- | --- |
| `reviewer-1` | **Accepted.** The plan's sentence was false and is corrected. Check 2 has the time of last edit too, and one row is added |
| `reviewer-2` | **Accepted, with one assertion.** A field that is removed from the question removes a check and nothing says so, because the code's types say that the field is there |
| `reviewer-3` | **Accepted for 6 of the 15 forms,** each by a change to a row that exists. Rejected for 9, below |
| `reviewer-4` | **Rejected.** A color setting or a null issue ends with exit 1 and an empty output, so no role takes it for a contract. The message is poor, and nothing in the repository or in this session's environment sets either variable. The plan's list of refusals doesn't have an answer that isn't an issue, and it isn't added |
| The observations | None is work. `r01` reads as `r1`, and the plan's forms don't forbid it |

**Why check 2 keeps a named editor without a time.** GitHub returns no such state, so the time alone would do. But the [repair model](probes/repair-model.mjs) has it, and the tool then prints 4 states that the model refuses. With both conditions the tool agrees with the model on all 46,800 states and all 376,296 stopped repairs.

**The 9 rejected forms:** any `tier:` label, since only three exist. A revision with text before it, one with text after it, and a stamp at the end of a longer line: the code reads the exact line, and the weaker forms read the same number in the same place. An amendment's heading of another level, or with text after the number: no other role writes such a comment, by [`findings.md`](../../.agents/docs/findings.md#writers). The two ends of the usage's patterns: `300x` and `r2x` are refused without them too, by `gh` and by check 9. The message when `gh` isn't installed.

#### The remediation, for the implementer

On `repo/finding-tool-1`, two files. Nothing else in them changes.

1. **`.scripts/finding.ts`, check 2.** The body passes when the editor is `Lodin`, or when the editor and the time of last edit are both `null`. Otherwise it is refused with `#300 was last edited by <login>, not Lodin`, where an absent editor is `an absent account`. The comment above the condition says why both are read. The query and the order of the checks stay.
2. **`.scripts/finding.node.test.ts`:**
   - **One new row** after _a body that another account edited last_: r2 with a `null` editor and its time of edit is refused as `#300 was last edited by an absent account, not Lodin`.
   - _should ask GitHub once, for the given number_ also asserts the whole text of the question, written out in the test and not imported. The stub doesn't change. A change of the question's layout changes that text too.
   - _should read CRLF line ends_ also ends the body and each amendment with a line end, and its name says so.
   - _should print r2 with its amendments and without other comments_: one other comment by `Lodin` has `### Amendment 3` on a later line.
   - _should refuse a body without its revision_: the body has `Revision 0` above its last paragraph, and not as its last line but one.
   - _should refuse an amendment without its stamp_: Amendment 1 ends with `Reason. — ARCHITECT` on one line.
   - _should refuse an amendment that was edited_: Amendment 2 is the edited one, and Amendment 1 isn't.

**Proof:** a copy of the review's [`mutate.ts`](../reviews/finding-tool-1/probes/mutate.ts) with its check 2 patterns following the new condition, and its [`agreement.ts`](../reviews/finding-tool-1/probes/agreement.ts). Neither is changed in the review's record, and the copy isn't committed. In the first, the unchanged tool passes 38 rows, every row of the list applies, the 9 forms above survive and no other mutation does. The mutation that restores the old condition fails the new row alone. In the second, every disagreement and refusal is 0. The pull request's description has both, the count of 38 rows, and no longer says that GitHub's answer for a deleted editor is unread. The architect made these changes in a scratch copy on 2026-11-24 and read exactly that, the second probe with its default arguments only.

**Checks:** the `.ts` checks of `handoff.md` with the repository-level commands, the `repo` Vitest project, and the live readings for `228` and `225` again.

**No recheck is owed,** if the diff is these changes and the two probes read as above. The coordinator compares the diff with the list. Another change, or another survivor, comes back to the architect.

**Unread:** a live author with a deleted editor, as the review says, and everything that needs a write. The trial reads the latter.

### Stage 2: closed

**Closed 2026-11-25 by the architect,** on the [feature proof](../reviews/finding-tool-1/feature-proof-claude.md) at `77f5df0e5` and the remediation at `94a5280ba`, requested by the coordinator. `origin/main` at `0dca6e5a0` is merged. #250 merges the stage.

- **No recheck is owed.** From the rulings to `94a5280ba` the diff is the two files of the list, and each change is in it.
- **The probes,** run by the implementer and read here: with the [mutations](checks/remediation-mutations.txt) the unchanged tool passes 38 rows, the 9 forms that the rulings reject survive, and no other does. The old condition of check 2 fails the new row alone. In the [agreement](checks/remediation-agreement.txt) every disagreement and refusal is 0. The two transcripts are committed as evidence. The two copied probes aren't, as the rulings say. They are the review's [`mutate.ts`](../reviews/finding-tool-1/probes/mutate.ts) and [`agreement.ts`](../reviews/finding-tool-1/probes/agreement.ts) with the repository's root one level nearer, and with `mutate.ts`' check 2 patterns following the new condition.
- **Read by the architect on the merged tree:** the `repo` Vitest project passes (167 rows), `228` refuses for its labels and `225` with `gh`'s message, and format, oxlint and ESLint pass for the two files.
- **The root type check passes** (`tsc -p tsconfig.json`, exit 0) with core and drag rebuilt. The implementer's three errors in `sortable-list.ts` were the slot's stale drag build: its declarations, of 2026-11-24 13:32, had the lift callback that `DRD-71` (#235) changed, and the sources didn't. It isn't a defect, and nothing is registered.
- **What holds after the merge:** the second row of [`RD-56`'s table](../decisions/RD-56.md) is in force. Nothing changes for a new finding until stage 3, which waits for the owner's word. No `tier:` label exists.
- **Unread:** as in the rulings.

### Stage 3: the trial's corrections

**Proposed on 2026-11-25 by the architect, on `repo/findings-rules-1` from `ca6918376`, for the owner's decision at stage 4. Nothing here is in force.** Requested by the coordinator, from Mx Architect Explainer's six points on #265 and the coordinator's notes of the trial so far. The owner approved sending them, relayed: _"ух ты ж, сколько багов в воркфлоу нашли 😅 Да, давай отправим, пусть запрягает кого-нибудь из архитекторов на починку ))"_ ("wow, how many bugs in the workflow we found. Yes, let's send it, and have it put one of the architects on the repair"). His direction is that decisions stay in the repository's documents, because they are needed all the time while code is written, and that a question and its answer have one place. He preferred it to moving decisions into issues: _"нет, я тоже про это думал, и ты мои опасения подтвердил. А вот второй вариант выглядит интересно."_ ("no, I thought about that too, and you confirmed my fears. But the second option looks interesting."). It approves no wording and no timing.

**Accepted by the owner on 2026-11-25, and recorded as `RD-63` on 2026-11-26,** after #265 closed. His answers are under [Questions](#questions), and `RD-63` has his words. This section is kept as proposed, with the trial's outcome, his answers, and rules 9 to 11, which they added. Where it and `RD-63` differ, `RD-63` applies.

**#265 is finished under today's rules.** It was at `r2` when this was proposed, and is at `r3` since the rulings on its implementation. No document, tool or text that its implementer or its reviewer reads changes before it closes. It closed on 2026-11-26 at `r4`.

#### What the trial showed

Read at `5e1b88dd8` (`drag/displacement-1`), #265 `r2`, `DRD-72` and its plan.

- **One answer is in five places:** the body's Q1, Amendment 2, `DRD-72`'s Q1 with the options again, the register's index row, and the plan's status line. The answer changed no property, and it cost the issue a revision and an amendment.
- **Six of the body's eight properties restate `DRD-72`'s:** 1 and 4 to 8 restate 1 and 2, 7, 9, 10, 4 and 5, and 3, and some are abridged. Property 6 leaves out when `timing` is called and what its throw does. Property 2 is partly `DRD-72`'s 3. I found no contradiction. Nothing in `findings.md` says which text applies if there is one: it says _"The finding's body names it"_ of a decision, and its form always has _Required property_.
- **The revisions pin each other.** `DRD-72` and its plan say _"with #265 at `r2`"_. An amendment of #265 that changes nothing of theirs makes both false.
- **`#265 r2` doesn't fix `DRD-72`'s text.** The entry is on an unmerged branch, and `.scripts/entry.sh drag:DRD-72` refuses in any other worktree.
- **The answer reached the issue first:** Amendment 2 is of 13:12:04 and `DRD-72`'s commit of 13:12:25. The registration had the other order.
- **The pull request that `findings.md` wants cited doesn't exist yet.** `agent-workflow.md` opens it after the implementation.

#### The trial's outcome

Read on 2026-11-26: #265 at `r4`, closed, by one run of the tool; the acceptance at `27f507e04`; `drag:DRD-72`'s note of 2026-11-26, which has the recheck's notes; and the coordinator's count.

- **The tool refused nothing and failed in no run.** The implementer and the reviewer worked from its output, and neither asked for the issue's text another way.
- **Four amendments:** the registration from `unregistered`, the owner's answer, which changed no property, and two rulings, on the implementation and on the feature proof.
- **What went wrong was the text.** The body governed over `DRD-72`, and Amendment 4 carried `DRD-72`'s properties into the body, and not its numbers or witnesses:
  - the body's Q1 says _"about 0.2 kB"_ and _"about 0.36 kB"_, the answer was given on +235, +209 and +360 B, a later candidate read +216, +207 and +393, and the ceilings are +160, +145 and +398 (`drag:DRO-20`). Only `DRD-72` had the last two, so the body had no number to read a head against;
  - two of the recheck's witnesses were in `DRD-72`'s list and not in the body;
  - _Evidence_ began with one _"Read at `e57c9f074`"_, and the readings of two later heads were in parentheses;
  - property 3's _"put every row back so"_ reads as the new order or the old one. The rows and `drag:DRI-22` read the old one;
  - property 1's _"and the documentation says so"_ didn't say which words were owed. The README's line was missing until the recheck, and is `27f507e04`.
- **The texts never disagreed on behavior.**
- **One commit fixed the finding, the decision and the plan,** because all three were on the unit's branch. The acceptance names `27f507e04`.

Rule 1 answers the first two, with the table's rows for numbers and witnesses. Rule 10 answers the other three.

#### The rules

The exact text is [`stage-3-documents.patch.txt`](checks/stage-3-documents.patch.txt), against `ca6918376`, for `findings.md` and one sentence of `agent-workflow.md`. It applies there with `git apply`, and both files are the same on `main` at `fe6a2abd5`. `findings.md` grows from 7.3 to 11.9 kB. On 2026-11-26 it gained rules 9 to 11 and the rows for numbers and witnesses. It had 10.3 kB.

1. **One place for each text, when a finding has a decision.** A property that a decision states is in the decision, and _Required property_ names its address and its numbers and restates nothing. Witnesses, and properties that no decision states, are in the body. A question about the decision is in the decision with its options and its answer, and _Questions_ has the reference alone. The plan has the design, the readings and the work list. So the finding is amended only when the body's text becomes false.
2. **A prompt pins both:** `#N rM, decisions at <sha>`. The commit fixes the plan and the evidence too. A role stops when the branch has a later text of a property or an answer, as it does for a later revision. A decision or a plan names `#N` with no revision. `documentation.md` §6 already makes a substantive change a new decision, so the body's reference changes then, the body has a new revision, and the tool refuses the old one. The commit covers what is left: an open decision that is edited in place, and an unmerged one.
3. **Evidence is cited by branch and path.** The pull request is found from the issue's timeline.
4. **No change of the tool.** A refusal between the edit and the amendment reaches a role only if its prompt was written in those seconds, so the rule is the prompt's: it names a new revision after the tool has passed. A message that says _"may still be being written"_ would be true of a real fault too, and a role stops at either. If a report of the trial shows a role stopped that way, the message is looked at again.
5. **The title names no package.** #265's title stays.
6. **A plan in the repository isn't a defect** (`RD-56`, property 7).
7. **The writer's order:** the decision is pushed first, and then the body, the amendment and the tool. The changed `Revision` line isn't quoted as replaced. The owner's comment or relayed answer is recorded where the question is.

8. **A test title names the finding as `#N`,** the implementer's note is in the decision's entry or in the unit's `.plan/` directory, and a departure goes in the note and the closing message, and then to the architect, who rules on it before the review. From the implementer's report.
9. **Links, from the owner's idea.** A decision, a plan and evidence are linked by a whole URL on GitHub to the file, never to a heading fragment: to `main` when the file is there, and to the unit's branch while it is only there. When the finding is still open after that branch merges, the architect amends the link to `main`. The acceptance links its commit, which the pull request's head keeps. A question in a decision is a link whose label is its number and plain words (Q2). The link is for people, and the contract is the address at the pinned commit.
10. **The body's text,** from the trial's outcome. A property can be read alone, with no _so_ or _the same_ for another sentence's state. A property that owes text names the document, the place and what the text says. Each reading names the commit that it was read at.
11. **The body applies where a property of its own contradicts a decision's,** for what the repair must do. This is `RD-56`'s note of 2026-11-25, which stage 4 was to add.

**A finding without a decision** keeps everything in the issue, its questions and answers with an amendment each, and its prompt pins `#N rM` alone. Only rules 3, 5, 7 to 10 touch it. A question that was asked in the issue stays there when its answer makes a decision, and the decision names it. A finding that a decision joins later moves those properties out of the body, in an amendment that quotes them.

**#265 under these rules:** _Required property_ would say `drag:DRD-72` properties 1 to 10, on `drag/displacement-1`, with the witnesses of 1, 2, 7 and 9, and two properties of its own: a move that is undone at once leaves the rows still, and the animation survives the consumer's commit and the release. _Questions_ would say `` `drag:DRD-72`, [Q1: is the cost accepted?](<the file on drag/displacement-1>) ``, the answer and the ceilings would be in `DRD-72` alone, and the issue would be at `r1` with no Amendment 2. Today the link could only go to drag's index, which GitHub doesn't render, because `RD-64` hasn't moved the decision into a file. And that branch is deleted since #275 merged, so the body's link would be dead, and the acceptance's link to `27f507e04` wouldn't.

#### Costs

- **A reader of the issue alone doesn't see the contract.** He sees what happens, why, the witnesses and the numbers of properties, and needs the repository for the rest. The owner, on the board or a phone, sees a reference where the question is. The coordinator states it in chat, as now.
- **A reader of an old issue** finds the decision by its address on `main`, and it may have been superseded since. What held at the closure is at the acceptance's commit, which GitHub keeps under `refs/pull/N/head` (read for #244 and #250). That is two steps instead of one.
- **Nothing checks the decision's text.** The tool doesn't read it, and the prompt's commit and the role's stop are conventions.
- **Whoever changes a decision has a search to make,** of the open findings that name it.
- **Two forms exist:** a finding with a decision and one without. #265 is of neither, and isn't rewritten.

**Not adopted:**

- **The issue restates, and one text applies where they differ.** It is one sentence, and it removes neither the double edit nor the amendment that changes nothing.
- **Decisions in issues.** The owner decided against it, and `RD-56`'s reason stands.
- **The tool prints the decisions too.** It would need an address parser, a commit and a tree, for what two commands do.
- **A writing tool** that edits and amends at once (point 4): one writer, few amendments, and GitHub makes two requests of it anyway.

#### What it amends

On the owner's word the architect records it as a decision of its own (`documentation.md` §6), under the next free `RD-`, because it changes what `RD-56` requires. **Recorded as `RD-63` on 2026-11-26.**

- **Property 2** gains: _a prompt also pins the commit at which the named decisions are read._
- **Property 6's** last sentence, _"The issue cites the path and the pull request"_, becomes _the issue cites the branch and the path, and links them._ (It said _the issue cites the branch and the path_ until rule 9.)
- **Property 7** gains: _a finding's body names a decision's properties and questions, and restates none of them._

The stage 4 rows of [What changes](#what-changes) don't change. `work-queue.md` doesn't either: `findings.md` already applies where the two differ, on a question in the body too.

#### When

| Option | For | Against |
| --- | --- | --- |
| **(a) In stage 4's pull request, recommended** | Between #265's closure and stage 4 no finding has the form, so an earlier change has no reader. Stage 4 edits `findings.md` and `agent-workflow.md` anyway. If the owner stops at the trial, nothing was written for nothing | The rules first meet a finding at the cut-over. The first finding with a decision is their trial, and stage 5 reads it |
| (b) A documentation unit after #265 closes and before stage 4 | Stage 4 is smaller by one patch | One more pull request and review, and no reader in between |
| (c) As (b), and then a second finding as a trial | The new rules are tried before the cut-over | The cut-over waits for a finding that has a decision. Days or weeks |

(a) holds unless a second finding gets a tier label before stage 4. Then it is (b), before that finding is registered. The rules aren't merged before #265 closes in any of them.

**Answered: (a).** The owner put `RD-64`'s unit between #265's closure and stage 4, so the links have a target when the rules first apply.

#### The trial's other reports

Each is added here, with the architect's ruling, before stage 4 is put to the owner. A report that contradicts a rule above changes the rule.

| Report | What it is to tell | State |
| --- | --- | --- |
| The implementer, slot f | What it couldn't find or had to ask. Which text it followed, the body's or `DRD-72`'s, and whether they differed. Whether the plan's row list or the body's witnesses governed its tests | **Received on 2026-11-25** (#275, at `60caca966`, relayed by the coordinator), which doesn't answer the two questions about texts. The tool refused nothing. The body had all but the work list, the limits and the stops, which are in the plan that the prompt named. `findings.md` didn't say where an implementer's note goes with no register entry (it used `DRD-72`), how a test title names the finding (it used `#265`), or whom a departure goes to. **Ruled:** rule 8. One `gh pr create` failed with 502 and without effect, which is GitHub's |
| The fresh reviewer | The same, and which commit it read `DRD-72` at. Whether the references and the branch's evidence resolved | **Received** as the recheck's notes, in `drag:DRD-72`'s note of 2026-11-26. **Ruled:** [the trial's outcome](#the-trials-outcome), rules 1 and 10 |
| The architect's acceptance | Whether one commit was enough to fix the finding, the decision and the plan | **Yes,** `27f507e04`, revision 4, because the three were on one branch |
| The coordinator's count | The amendments and each refusal of the tool | **Closed:** 4 amendments, 1 with no change of a property, and no refusal or failure of the tool in any run |

#### Questions

- **Q1, for the owner — has each text one place, as rule 1 says?** (a) **Yes. Recommended.** (b) The issue restates a decision, and one sentence says that the decision applies. (c) As today.
- **Q2, for the owner — what does the issue show of a question that is in a decision?** (a) **The reference alone. Recommended,** because any words of it are a second copy. (b) The reference and one plain sentence on what is asked, with no options and no answer. He can then read the board without the repository, and an answer still adds no revision.
- **Q3, for the owner — when?** (a) **With stage 4. Recommended.** (b) A documentation unit before it. (c) That unit, and then a second trial.

**Answered on 2026-11-25,** in chat with Mx Architect Explainer, relayed by the coordinator, and recorded in `RD-63`: Q1 (a). Q2 (b) in substance: the issue has a link whose label is the question's plain words, and no option and no answer, which is rule 9. Q3 (a). He agreed to the explainer's readings and recommendations: _"Ага, согласен 🙂 Отправляй"_ ("Yes, agreed. Send it").

#### After the trial

In the owner's order, each waiting for his word:

1. **`RD-64`'s unit, a file per decision.** Its own branch and pull request. The architect writes its plan there, from `RD-64`'s properties, and reads first what `RD-64` hasn't: the docs site and Storybook as readers of the indexes. An implementer makes the move by a script, and a reviewer reads it against property 2's witness. It merges when no open branch changes a decision entry, as `RD-64` property 7 says.
2. **Stage 4,** after that unit is on `main`. It applies `RD-63`'s patch to `main`'s text, with decisions linked under `.plan/decisions/`. The patch's words name no index. One line of its context in `agent-workflow.md` links the repository index, so if the move changes that line, stage 4 applies the patch's words by hand.

## Stage 4: the cut-over

**Approved by the owner on 2026-11-29,** relayed by the coordinator: _"Да на этап 4"_ ("Yes to stage 4"). Its other gate holds: `RD-64`'s unit is on `main` (#302). Written by the architect on `repo/findings-cutover-1` from `origin/main` at `b8b21286f`. The branch carries the architect's part, below, and the implementer's starts on the owner's checkpoint. **The cut-over is this branch's merge,** and until then the second row of `RD-56`'s table is in force.

### What the architect wrote

- **The frozen paragraphs,** the first paragraph of `## Findings` in [`.plan/00-index.md`](../00-index.md) and in [`packages/drag/.plan/00-index.md`](../../packages/drag/.plan/00-index.md). Each opens with _Frozen by `repo:RD-56`_, in bold, and names its register's last numbers as code spans: `RF-160` and `RQ-3`, and `DRF-58`. The check of item 10 reads the numbers there, and no code or current-state document copies them.
- **The supersessions** that `RD-56` names, as dated notes: `RD-1`, `RD-22` and `drag:DRD-23`'s first bullet.
- **`RD-56`'s status and its note of 2026-11-29,** with the rulings below, and `RD-63`'s note of the same day.

### Readings

Read on 2026-11-29 from `origin` after `git fetch`, `origin/main` at `b8b21286f`, 22 branches.

| What | Read |
| --- | --- |
| The last numbers | `RF-160` on `material-x/visual-input-settle-1`, which has no pull request. `RF-159` on `material-x/visual-paint-first-1` (#346), `RF-158` on `material-x/checkbox-colors-1` (#338). `RF-157`, `RQ-3` and `DRF-58` on `main`. No branch has a higher one |
| Registers with findings | `.plan/00-index.md` (`RF-`, `RQ-`) and `packages/drag/.plan/00-index.md` (`DRF-`). No other package has an index |
| The open branches that the coordinator named | #338 and #346 change `.plan/00-index.md`. #340, #343 and #345 change only files in `.plan/decisions/`. None changes a document that stage 4 edits: #343 changes `.agents/docs/architecture.md`, which stage 4 doesn't |
| The entries on those branches | Each has an open issue whose title opens with its address: `RF-157` #331, `RF-158` #339, `RF-159` #336, `RF-160` #347 |
| `RD-63`'s patch | `git apply --check` passes for `findings.md` and fails for `agent-workflow.md`, whose line 123 `RD-64` rewrote |

### The rulings

`RD-56`'s note of 2026-11-29 records them. None changes a property.

1. **The numbers move only up, and only before the merge.** An `RF-`, `DRF-` or `RQ-` that the main slot's architect mints before the merge raises its register's frozen paragraph on this branch in the same session. Before the owner merges, the architect reads the numbers again on every branch on `origin`, with the same reading. A number above the paragraph that reaches `main` after the merge fails stage 4's check on its branch, and the architect moves that finding into an issue.
2. **No open branch lands first.** An entry that a branch carries merges as it is, before or after the cut-over. A ruling on it before the cut-over is written in the register on that branch. From the cut-over, a ruling on it goes into its issue, whether or not its branch has merged, and until the branch merges its revision 0 is its text on that branch. (Amended 2026-11-29, on the feature proof's `fp-2`, in `RD-56`'s note of that date. It said: _"A ruling on it before its branch merges is written in the register on that branch. One after goes into its issue."_)
3. **An open frozen entry,** from the cut-over:
   - its issue is the open issue whose title opens with its address, and the title keeps the address;
   - at revision 0 the entry's text on `main` is the contract. A prompt names the address and the issue, the role reads the entry with `.scripts/entry.sh`, and stops when the issue has a `tier:` label;
   - the first change of its contract writes the whole contract into the issue's body as Revision 1, in `findings.md`'s form, with the `tier:` label and the lock. Amendment 1 quotes the queue body that it replaces. From then the issue is a finding as `findings.md` says;
   - a closure isn't a change of the contract. The architect's acceptance is a comment on the issue, as `findings.md`'s _Closing_ says, the pull request says `Closes #N`, and the register isn't edited;
   - a closed entry that comes back is a new finding, whose body names the entry.
4. **A new question is in the decision that answers it** (`RD-63` property 1). A question that no decision answers yet is asked in a proposed decision, and one about a finding alone is in its body. No `RQ-` is minted.
5. **`RD-63`'s words, applied to `main`'s text,** with three changes:
   - `agent-workflow.md`: the patch's added sentence goes after the sentence that opens _"Use SHAs and ranges to pin prompts"_, unchanged, by hand;
   - `findings.md`, _A finding with a decision_: _"in a register or a plan"_ says where a decision is after `RD-64`: its file in the scope's `.plan/decisions/`, an invariant in its scope's contract, or a plan;
   - `findings.md`, _What isn't a finding_: _"is a decision in its register"_ says _a decision, in its scope's `.plan/decisions/`_.

### Work list for the implementer

The text is the implementer's, in [technical English](../../.agents/docs/technical-english.md). Each item says what the text states, and a rule that can't be written so comes back to the architect. Every document states the rule in force after the merge, because it reaches `main` only then. It says nothing about the trial's history, the dates or the alternatives, and the record keeps those.

1. **`.agents/docs/findings.md`:**
   - `RD-63`'s part of [`stage-3-documents.patch.txt`](checks/stage-3-documents.patch.txt), with ruling 5's two changes;
   - the opening paragraph: every new finding is an issue with a `tier:` label. The sentences on the trial and on _"Every other finding is registered in its scope's register"_ go. The registers' findings are frozen, and the new section below says how such an entry is read;
   - a section, _A frozen entry_, with ruling 3;
   - _Registering_: any slot's architect registers a finding, because GitHub allocates the number. The search before creation also covers the open frozen entries of the scope's register;
   - _What isn't a finding_: ruling 4.
2. **`.agents/docs/agent-workflow.md`:**
   - `RD-63`'s sentence, by ruling 5;
   - _Who runs where_: the rule that only the main slot's architect mints, amends, supersedes or renumbers a record identifier names its exception: any slot's architect registers and amends a finding's issue;
   - the paragraph that says which series the repository's record owns: `RF-` and `RQ-` are frozen, the register states the last numbers, and a new finding is an issue (`findings.md`).
3. **`.agents/docs/review-findings.md`:**
   - _A summary proposes canonical ids_: a finding that the reviewed branch repairs keeps its local id in the review file. One that outlives the branch is an issue, which the architect opens. The summary's mapping is `Local → #N`, filled when the issue exists, and no pass or summary mints a finding's number;
   - _One series, one allocating register_: the repository's record allocates `RD-` and `RI-`, and its `RF-` and `RQ-` are frozen. The same holds for each scope's finding series. It names no number.
4. **`.agents/docs/documentation.md`:**
   - §5.2: the one bare pointer may be a finding's `(#N)`;
   - §6: a finding is an issue. Its body is current-state text, and its amendments are append-only, so the issue keeps what the body used to say. The record keeps decisions, plans, readings and evidence;
   - §8: the `.plan/` row says that the registers' findings are frozen. The GitHub Issues row stays true and doesn't change;
   - §9: a row for each changed section, with `repo:RD-56` and `repo:RD-63`.
5. **`.agents/docs/coordinator.md`:** the line that gives `.plan/00-index.md` the repository-level records says that it holds the repository's frozen findings, and that a new repository-level finding is an issue with the `repo` label. A prompt about a finding pins `#N rM`, with `decisions at <sha>` when its body names a decision. A prompt about an open frozen entry names its address and its issue.
6. **`.agents/docs/work-queue.md`:**
   - the opening's _"The `.plan/` records stay the only record: decisions, findings, reasons and evidence"_ leaves out findings, whose issue `findings.md` governs;
   - the `unregistered` bullet: the architect registers the observation as `findings.md` says, and the title gets no address. The title rule's address stays for a decision, a task and a frozen entry.
7. **`.agents/docs/handoff.md`:** a finding that outlives the unit is proposed in the closing message, and the architect opens its issue. No role other than the architect writes a finding's number.
8. **`CONTRIBUTING.md`, _Reading one entry of a record_:** a finding is `#N`, read with `node .scripts/finding.ts`, as `findings.md` says. The `awk` idiom reads a frozen entry. A row in its change record.
9. **`.claude/agents/consolidator.md`:** the canonical `F-`/`Q-`/`I-` ids and the per-prefix high-water marks: a summary proposes `I-` ids and decisions for the register, and proposes a finding that outlives the branch for an issue, mapped as item 3 says. No other role definition names a finding series, by a search at `b8b21286f`.
10. **`.scripts/entry.ts` and `.scripts/entry.node.test.ts`:**
    - an `RF-`, `DRF-` or `RQ-` entry is printed with its register's frozen paragraph after it, read from the register, with no copy in code;
    - a check fails when a register claims an `RF-`, `DRF-` or `RQ-` above the last number that its frozen paragraph names, or when a register that claims such an entry has no frozen paragraph. It reads the numbers from the paragraph, and `verify` runs it beside `--duplicates`. `--duplicates` stays;
    - witnesses: a register at the frozen number passes; one entry above it fails and names it; a register with such an entry and no paragraph fails; the printed entry ends with its register's paragraph. A mutation that lets the check read a constant in place of the paragraph fails a witness.
11. **The open entries without an issue** (#60): a list in `.plan/findings-on-github-1/stage-4-open-entries.md` of each open `RF-`, `DRF-` and `RQ-` entry on `main` that has no open issue whose title opens with its address. Each row: the address, the commit read, and one of _owed_; _done_, with the commit or the pull request that did it; or _obsolete_, with why. An owed one has a title and a description in `work-queue.md`'s form. The implementer closes no entry and opens no issue.
12. **The statuses,** after the pull request opens: _"**Implemented** by #N"_ after `RD-56`'s status sentence and after `RD-63`'s, as `documentation.md` §6 says.
13. **Nothing else:** no workflow other than item 10's step, and no citation in code or tests. `AGENTS.md`'s sentence on `#N rM` stays true.

Checks: `handoff.md`'s Markdown checks, and its checks for `entry.ts` with its tests. The pull request names `RD-56` and `RD-63`, and says `Closes #60` once item 11's issues exist.

### The order

1. **The implementer** writes items 1 to 11 on this branch, pushes, and opens the pull request.
2. **The architect** rules on item 11's list on this branch: closes in its register each entry that is done or obsolete, and keeps the others open. Before the merge, the register is still written. **Done 2026-11-29:** the [ruling](stage-4-open-entries.md#the-architects-ruling) closes 26 entries and leaves 8 owed.
3. **The coordinator** opens an issue for each owed entry from the list, as `work-queue.md` says.
4. **A fresh reviewer** reads the head against this section: each rule is stated once and none is added, each document is true after the merge, and item 10's witnesses discriminate.
5. **The architect** reads the numbers again (ruling 1) and accepts.
6. **The owner merges,** and the merge is the cut-over. Stage 5 reads the counts two weeks after it.

## Questions for the owner

**Answered on 2026-11-24:** [Owner's answers](#owners-answers). The text below is as proposed.

- **Q1 — are the open entries frozen where they are?** (a) **Yes, with later text in the issue. Recommended.** (b) They stay in the registers until they close. (c) They move at once.
- **Q2 — in which language is the owner's answer on an issue?** (a) **English, as everything on GitHub is now, and the chat keeps the original. Recommended.** (b) His words quoted in Russian with a translation, as the registers do. It amends `AGENTS.md`'s rule.
- **Q3 — is a finding's issue locked to strangers?** (a) **Yes, at registration. Recommended.** A stranger can open another issue. (b) No, and the tool alone filters the comments.
- **Q4 — where does the evidence of a finding that waits go?** (a) **An append-only `evidence` branch, pushed without a pull request. Recommended.** It amends _"push the current work branch, and nothing else"_. (b) A pull request, as now.
- **Q5 — is there a backup outside GitHub's issues?** (a) **A weekly export to a workflow artifact. Recommended.** (b) None.
- **Q6 — does the proposed boundary hold?** (a) **Findings move, and decisions, plans, reviews and readings stay. Recommended.** (b) Decisions too, later, as another question.
