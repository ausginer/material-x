# Agent workflow

The owner coordinates material-x through a local coordinator — a Codex session or a Claude `coordinator` session — and standalone Claude role sessions. This is coordinator and human documentation. Each role's definition under [.claude/agents/](../../.claude/agents/) is the executable truth for its authority and the documents it reads; this file is not automatically loaded into those sessions. Include a needed shared section in a handoff by reference rather than assuming the role has read it.

## Roles

| Role | Owns |
| --- | --- |
| Owner | Goals, scope, priorities and product tradeoffs; relays prompts and returns |
| Local coordinator (Codex or `coordinator`) | Recovers state, prepares bounded prompts, checks evidence and routes work; see [coordinator.md](coordinator.md) |
| `architect` | Architecture, contracts, parity and public-surface decisions |
| `implementer` | Implementation within settled constraints, with its tests, docs and measurements |
| `reviewer` | Feature proof against plans, contracts, tests and parity requirements |
| `integrity` | Package coherence, neighbouring flows, public surface and integration drift |
| `cleanup` | Machinery not justified by current responsibilities or coding rules |
| `consolidator` | A release sweep's independent passes, evidence validation, synthesis and routing |
| `baselines` | Inspection of a unit's proposed baselines, launched by its review |
| `Explore` | Bounded read-only discovery when a targeted search is insufficient |

Reviewers find and document; they do not fix or decide. Only the architect creates, amends, supersedes or renumbers architectural decisions. Other roles may report one as expired, contradicted or unimplemented. The coordinator does not absorb any of these roles' authority.

## Normal handoff

`decision when needed → implementation → independent review → remediation or routed decision`

A decision and its implementation are one unit, on one branch, with one pull request ([below](#one-branch-and-one-pull-request-per-unit)).

Straightforward defects go to the implementer. A change to architecture, contract, lifecycle, ownership, parity or public surface goes to the architect. An owner answer that changes a contract is recorded by the architect before dependent implementation resumes.

For a new or substantially reworked architecture, use the [prototype checkpoint](#architecture-prototypes) before committing to the full design and production implementation.

### What a plan gives the implementer

**The architect and the implementer are two sessions by default,** because writing the code anew is also the review of the plan.

- **The plan states the properties, their witnesses, the chosen approach with its reason, and links to the probes.** The architect tries approaches as far as the choice needs. The plan has no draft of the code.
- **A probe answers one question,** such as how a browser behaves, and ends there. Its code is evidence and not a model, so nobody puts it into the production code. When the answer needs most of a component, or the owner's eye, it is a [prototype](#architecture-prototypes), and an implementer builds it.
- **The implementer designs the code and may argue with the plan.** The argument goes to the plan's architect, the way [a question](#blocking-questions-and-lack-of-progress) does.

### One architect session for a whole unit

**An architect session does a whole unit only when its prompt gives it the whole unit, and its plan applies a solution that the project already has, in one package.** Every other unit has two roles.

1. **The plan names the existing solution and its place,** and is committed before the first commit of code. When the plan doesn't meet both conditions, the session returns the plan alone, for an implementer.
2. **The session sends the coordinator a message when the plan is pushed,** and goes on without waiting for a reply. The coordinator writes the owner its [architect summary](coordinator.md#explain-architectural-decisions-before-implementation) from the plan.
3. **The session follows `CONTRIBUTING.md`,** which it reads in full, and the operational rules of [`implementer.md`](../../.claude/agents/implementer.md). It owns the code, the tests, the documentation and the pull request.
4. **When the code shows that the plan is wrong,** a commit of its own amends the plan and says why.
5. **When the code or the review shows that the unit needs a new mechanism,** the unit goes back to two roles. The session pushes what it has and returns it, the plan is amended, and an implementer takes the branch.
6. **A reviewer gives the feature proof,** with the plan as its contract. An architect other than the author accepts the closure of the unit's findings ([findings.md](findings.md#closing)).

### An answer to a finding

The author answers each finding of a feature proof with a repair or with an argument, in units of both kinds. [answering-findings.md](answering-findings.md) has the rounds, the judge and the questions that each side asks.

### Prompts and returns

Top-level prompts and closing messages travel as [coordinator-setup.md](coordinator-setup.md) describes: the owner relays them, or a `coordinator` session sends them directly. The consolidator's review-local dispatch is governed by its [role definition](../../.claude/agents/consolidator.md).

## One branch and one pull request per unit

A unit's plan is part of its implementation, so the plan and the implementation share one branch and one pull request. The owner set this rule on 2026-11-21.

- **The plan is committed on the unit's branch:** the plan, its readings and probes, and the record entries it adds or amends. The architect pushes the branch and doesn't open a pull request for it.
- **The implementer continues on that branch.** The implementation prompt names it. The architect's worktree releases the branch once the plan is pushed, because git checks a branch out in only one worktree.
- **Roles that write to the branch take turns.** Each pushes before the next one starts. A later amendment of the plan, for an owner's answer or a finding, is committed on the same branch.
- **The pull request opens once the implementation is pushed,** and its description covers both.
- **A unit with nothing to implement,** such as a decision that only records an answer, has its pull request by itself.
- **A change to project documentation is a unit of its own,** with its own pull request, and doesn't go into a feature's pull request. Project documentation is the agent rules (`AGENTS.md`, `.agents/docs/`, the role definitions under `.claude/agents/`) and user documentation. The documentation that a feature's implementation owes, such as its JSDoc and its component page, goes with the feature.

## Architecture prototypes

`problem and hypotheses → runnable prototype → owner evaluation → revised design → production implementation and independent review`

The architect states the required capabilities, owner constraints, uncertain assumptions and a bounded prototype task. The implementer builds against that provisional design. The prototype tests whether the architecture is worth adopting before detailed contracts and a full test suite make changing it expensive.

Make the representative consumer flows runnable with simple launch instructions. Exercise the real platform and reuse working modules where useful. Include focused probes for the assumptions most likely to invalidate the design, and measure costs when they decide an architectural choice. State missing capabilities, known defects and measurement limits; separate observations from estimates.

**Deliver the prototype as committed source in the assigned worktree.** When the owner assigns an isolated worktree for a prototype, put the proposed code at its normal source paths there, with the files needed to run it, and commit and push that worktree's branch. The owner must be able to open and try the prototype without applying a patch or finding a temporary directory. Scratch copies may support experiments and comparisons, but a patch, a `.ts.txt` copy or a scratch worktree is not the delivered prototype. Identify the proposed variant, its source paths, commit and launch command in the return. Keep the main checkout untouched; committing provisional code on the assigned branch does not adopt the design or accept it for production.

Stop for the owner to try the prototype and assess the API, interaction and complexity. The architect then revises the recommendation, and the owner chooses whether to continue, change direction or stop. Do not silently turn the prototype task into full implementation. Detailed contracts, exhaustive parity work, a complete mutation suite and extended benchmark campaigns are not prerequisites for this checkpoint.

A successful prototype is evidence for a design, not production acceptance. Its code may be reused, but production implementation still owes the applicable correctness, integration, performance and independent review checks. Small changes within a settled architecture keep the normal handoff.

**A shelved prototype is kept on a `proto/<name>` branch.** When the owner sets a prototype aside without adopting or dropping it, its last commit is pushed as `proto/<name>`, for example `proto/signals-1`. The branch has no pull request, so no merge deletes it. **Do not delete, move or force-push a `proto/*` branch** unless the owner asks, and a clean-up of merged or stale branches leaves it alone.

## Phase coordination

### Authority and stopping boundary

Recover the authorized phase or unit, goal, governing plan, constraints and completion boundary from the owner's instruction and existing records. Do not require another brief when the plan is sufficient. A branch name alone does not authorize starting or skipping a phase.

Within that boundary, prepare the next settled task through architectural work when needed, implementation, review and remediation. Ordinary implementation choices stay with the implementer. [coordinator.md](coordinator.md#route-one-bounded-task) owns what the coordinator asks the owner, routes to the architect and may not waive, and the authorization required before another phase or a release. [Arm a pull request](coordinator.md#arm-a-pull-request) says which merges the coordinator arms, and the owner merges the rest.

Stop at the authorized boundary and report behavior, reviewed revision, verification and its limits, pending findings and obligations. A completed agent run is not phase acceptance. Finalization follows [handoff.md](handoff.md).

### Recovering state

After each return, compare its records with the delegated task and phase goal. Inspect git and the changed sources; distinguish committed work, local edits, verification results and pending acceptance. Do not ask the owner to reconstruct information already in the repository, and do not carry old verification over new edits without checking its scope.

Keep a short working summary: current unit, latest revision, active or blocked sessions and next dependency. Its durable part is the work queue on GitHub ([work-queue.md](work-queue.md)): each unit's item, its `Status` and the comment that names its slot, branch and base. Durable decisions and results stay in the owning `packages/<package>/.plan/` or repository [.plan/](../../.plan/) record. Use an existing record rather than creating another ledger or a transcript of messages.

A Claude coordinator's resume note is `.coordinator/resume.md` in the main checkout, which git ignores there. It is always current, because the coordinator's session is compacted without a warning, and [its definition](../../.claude/agents/coordinator.md) says what it holds. Before a deliberate reset of a Codex coordinator, a concise local resumption note may live in `.agents/codex/`, which root `.gitignore` excludes. Neither note is the only copy of a finalized result. Do not require session IDs to reconstruct the work.

### Blocking questions and lack of progress

**A role session's question goes through the coordinator, and doesn't stop the work that doesn't depend on it.** [`AGENTS.md` §Questions](../../AGENTS.md#questions) is the session's side of the rule, and [`coordinator.md` §Questions from the role sessions](coordinator.md#questions-from-the-role-sessions) is the coordinator's.

A blocked return states the question, what it prevents, the relevant source, partial work and unfinished checks. Keep dependent work pending until the answer exists. Silence or a tool timeout is not an answer or approval.

Notice repeated failure and unexpected growth: the same blocker without new evidence, repeated fixes that leave the same property broken, circular argument or substantial unplanned work calls for an owner checkpoint. State the intended outcome, what was tried, what remains and the intervention needed. More messages or documents alone do not establish progress; changing roles does not reset the history. Honor an owner-specified budget without inventing one.

### Context reuse and usage

[coordinator-setup.md](coordinator-setup.md#manual-relay) owns session reuse and when a session must be fresh. A relayed follow-up names the current revision and changed sources. Recover an unavailable session from the repository handoff rather than its transcript.

A targeted recheck may return to its original reviewer, but is identified as a recheck. Do not poll sessions or send keep-alives merely to preserve a cache. Report available usage honestly; do not invent token counts, cache savings or subscription costs.

## Parallel units

Several units may be open at once, one in each session slot ([coordinator-setup.md](coordinator-setup.md#slots)).

- **Who runs where.** The coordinator runs in the main slot. **Any architect, in any slot, mints, amends, supersedes or renumbers a record identifier, and takes a new number from `.scripts/next-id.sh`** (`repo:RD-76`). Any slot's architect also registers and amends a finding's issue, whose number GitHub allocates ([findings.md](findings.md)). An architect asked for a challenge proposes and doesn't record, because that task's boundary says so. Any other role may run in any slot, the consolidator and its passes included. A slot's role definitions are those of its branch.
- **One unit per slot, and one open task per session.**
- **No new slot or scratch worktree** without the owner's word: a unit reuses one of the existing slots ([coordinator-setup.md](coordinator-setup.md#slots)).
- **A decision is a file.** Each decision of a record is its own file in the scope's `.plan/decisions/`, named by its identifier, and the index keeps the findings, the questions and the rest. Two units conflict only when they change one decision, and the stack order expresses that. Two units that mint one number add one file, which git reports as a conflict. `.scripts/next-id.sh` prevents it: it hands out one more than the highest number on any branch, in any worktree on this machine and in its own ledger.

### Stacks

- **Opening one.** A unit that builds on another's unmerged work branches from that unit's branch, and its pull request's base is that branch. `verify` runs on it.
- **While the lower pull request is open,** merge the lower branch into the upper one to bring its changes up.
- **Merge order.** The lower pull request merges first. The coordinator arms each one once its base is `main`, unless the owner reserves it, as [`coordinator.md` §Arm a pull request](coordinator.md#arm-a-pull-request) says.
- **An upper unit waits on decisions.** Its implementation starts after the lower unit's decisions that it builds on are committed, and its plan names them. Those decisions are on the lower unit's branch, with the lower unit's implementation. A plan and its own implementation are one unit, never a stack.
- **After the lower one squash-merges:**
  1. retarget the upper pull request to `main` (`gh pr edit <number> --base main`), unless GitHub did it when the lower branch was deleted;
  2. in the upper branch, `git fetch origin && git merge origin/main`, with no rebase and no force-push;
  3. in each conflict, a hunk that is the lower unit's change takes `main`'s text, and a hunk that is the upper unit's own keeps its text.
- **What a squash merge does to a stack.** `main` gets one commit whose tree holds the lower unit's changes and none of its commits, and the upper branch keeps those commits. So the merge sees the lower unit's changes on both sides. Identical hunks merge cleanly. A line that the lower unit changed and the upper unit changed again conflicts, and the upper unit's version is the one to keep. After the merge, the upper pull request's diff against `main` is its own change. [`stack-procedure.txt`](../../.plan/harness-1/checks/stack-procedure.txt) is a worked example.
- **Reviews.** Each pull request has its own review, which reads the diff from its base's head.

## Records and concise returns

The repository carries the substance; messages route the work. [handoff.md](handoff.md#record-the-handoff) owns what a finalized handoff identifies and the form of its closing message.

Record owner constraints that govern subsequent work in the owning document. Follow [documentation.md](documentation.md) for record placement and [review-findings.md](review-findings.md) for report schema, tiers and identifiers. Read-only discovery needs no artifact for every search.

### Durable references and revision metadata

Use the repository's qualified addresses, such as `drag:DRD-13` and `repo:RD-1`. The [record rules](../../CONTRIBUTING.md#reading-one-entry-of-a-record) require one canonical definition per identifier, claimed at `####`; headings that merely discuss an entry do not claim its ID. Link the owning document rather than inventing a heading fragment for a retitled entry.

The repository's record owns `RD-`/`RF-`/`RQ-`: its decisions are files in `.plan/decisions/`, and the rest is in its [index](../../.plan/00-index.md#repository-record--index). `RF-` and `RQ-` are frozen: the index's frozen paragraph states their last numbers, and a new finding is an issue ([findings.md](findings.md)). The bare `D-`/`F-`/`Q-`/`I-` series were drag2's and are retired with it: no other scope allocates them, so a `drag2:` citation stays unambiguous (`repo:RD-1`, `repo:RD-5`). Other packages retain their own registered vocabulary. How a number is given, and a review's local ids, follow `review-findings.md`.

Use SHAs and ranges to pin prompts and reviewed trees. A prompt about a finding in an issue pins the finding's revision, and the commit at which its decisions are read ([findings.md](findings.md#reading)). Review artifacts record the commit actually read, as the review convention requires; an ID identifies an entry and does not replace that provenance. Preserve published evidence. Before authorized integration, ensure active handoffs remain understandable without relying solely on transient history. This grants no history-rewriting authority.

### Writes and temporary work

Respect role write boundaries. In a shared checkout, serialize source and contract changes and keep a review's reviewed tree fixed. If another writer changes it, state which review claims need rechecking.

[handoff.md](handoff.md) owns staging, saved evidence and scratch cleanup.

## Prompt format

Name the recipient outside the prompt. Use an editable writing block when the UI offers one; otherwise use a fenced text block. Keep the prompt compact: task and purpose, input revision, canonical records, new owner constraints and completion boundary. Let the role determine the solution within its authority. Do not reproduce rules and reasoning already in its inputs. Let the client wrap the prompt's prose rather than inserting line breaks inside sentences.

Start each task prompt with `Could you please …`, followed by the concrete task. Keep the wording direct and concise.

**An architect prompt carries the input for the decision, and nothing of the coordinator's own.** The input is the question, the evidence, the governing records, and the owner's answers, constraints and hypotheses. An owner's hypothesis is written as his, for the architect to test or reject. The coordinator adds no direction: no solution or preferred option, no verdict that a rule, decision or precedent applies, no test form, row or witness, and no structure for the documents. It names a record that bears on the question as input, and whether the record applies is the architect's decision.

An implementation prompt names the unit's branch, which holds its plan, the settled decisions and the implementation boundary. If their expression reveals a contradiction, ask for escalation rather than prescribing an improvised architecture. A review prompt asks what must hold, without prescribing a repair.

## Architecture challenges

Use a challenge sparingly, mainly for initial architecture, a new feature or a material contract change with a specific unresolved risk. It is a fresh, separate `architect` session given a bounded critical examination of named records, rather than another acceptance review.

Explicitly limit the task to counterexamples, contradictory obligations, unjustified bounds and missing discriminating evidence. Isolated probes are allowed; production code, feature tests, existing contracts and decision registers stay unchanged. The report uses the artifact path and schema from [review-findings.md](review-findings.md), with local concern labels. The authoring architect adjudicates it; the challenger does not settle its own concerns.

There is no challenger role definition. `cl --init challenger` creates an architect session named `Mx Architect Challenger`. For a later challenge, `cl challenger` resumes it and `/clear` gives it a fresh context ([coordinator-setup.md](coordinator-setup.md#start-a-role-session)). State these narrower task boundaries explicitly in its prompt. A related recheck may reuse it; another independent opinion needs a fresh context.

## Unit acceptance and release sweeps

**A unit is accepted by its feature proof,** with its rechecks and the inspection of its baselines proposal that the `reviewer` launches. No review round runs for a unit (`repo:RD-118`). Important checkpoints may use an independent model instead of the Claude reviewer when explicitly selected.

**A sweep runs `integrity` and `cleanup`** over a package, or over the repository, at a named commit. It is rooted at `consolidator`, whose [role definition](../../.claude/agents/consolidator.md) owns dispatch, pass isolation, evidence validation and routing. A sweep accepts no unit. It runs at two points only:

- before each package's release, at the commit of `main` from which the release pull request is prepared. Its findings reach the owner with the release pull request, and he decides which of them block the release;
- whenever the owner asks for one.

When preparing a sweep, keep shared context to the revision, scope and canonical inputs. A hypothesis goes only to the lens it concerns. The other lens must form independent questions. Follow [review-findings.md](review-findings.md) for report paths and schema and [handoff.md](handoff.md) for publication.

## Agent configuration

Model and effort are declared in `.claude/agents/*.md`; do not override or silently downgrade them. Start a role session as [coordinator-setup.md](coordinator-setup.md#start-a-role-session) says.

A changed role or resident instruction may remain stale in an existing session. Use a fresh process when verifying such a change. Role write restrictions are not proof of an unchanged production tree; establish that from the diff against the reviewed baseline. A bare `@path` in a role file is not a resident import: dependencies must be explicit read instructions.
