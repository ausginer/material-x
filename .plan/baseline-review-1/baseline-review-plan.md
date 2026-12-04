# Baseline inspection in review, and the review round — plan

**Status: decided as [`repo:RD-112`](../decisions/RD-112.md), [`repo:RD-118`](../decisions/RD-118.md) and [`repo:RD-119`](../decisions/RD-119.md), with no question open. Ready for an implementer.** The owner answered [535-Q1](#535-q1--when-a-review-round-runs) and [535-Q2](#535-q2--der) on 2026-12-04, before the pull request, so their documentation joins this unit. He also authorized implementing `RD-112` (535-Q3). Written by the architect on 2026-12-04, on the coordinator's task for #535, on `repo/baseline-review-1` from `origin/main` at `138bb965a`. Where the decision and this plan differ, the decision governs. Size: medium. The unit changes `.claude/` and `.agents/docs/`, so its pull request is owner-reserved.

## Inputs

- **The owner, relayed by the coordinator on 2026-12-04:**
  - He wants inspecting proposed baselines to become part of review, as a rule.
  - **His hypothesis:** a separate agent does it, Sonnet or Opus at a lower effort, so that it doesn't distract the reviewers.
  - **His remark:** a review round through the consolidator hasn't run for a long time.
  - **His clarification, the same day:** he isn't sure that a full round on every feature is a good idea, because there are many tasks and a round costs a lot of the usage limits. A round could run occasionally instead, so that lenses such as `cleanup` and `integrity` pass over the repository and check that everything is in order. He thinks `der` is probably no longer needed, since the project has moved fully to GitHub.
- **The case:** baselines proposal #526 into `material-x/navigation-rail-1` (#525). In `navigation-rail-expanded-rtl-chromium-linux.png`, a large `999+` badge on the icon's corner covers the end of the label _Settings_. `m3-spec/pages/components/badges.md`, _Don't_ (l.259): _"Don't let the badge get cut off or collide with another element"_. The owner saw it when he opened #526, and no review role had looked. #526 is held, and #525's feature proof was given the observation.
- **The rules in force,** at `138bb965a`:
  - `test-architecture.md` §What screenshots prove, with `repo:RD-13`: _"the owner reviews every changed baseline and merges the proposal"_. Baselines are reviewed against passing behaviour and spec contracts, the Material reference, the theme and expected environment changes.
  - `.claude/agents/reviewer.md` mentions neither baselines nor screenshots.
  - The `test-component` skill's definition of done lists _"baselines reviewed not blindly accepted"_.
  - A unit's baselines arrive in a separate pull request, from `baselines/<branch>` into the unit's branch, and a feature proof reviews the unit's head.
  - `coordinator.md` §Arm a pull request: a unit that uses `record-baselines` is armed only when no proposal into its branch is open. A proposal is owner-reserved.
  - `consolidator.md`: _"`reviewer` runs on every implementation handoff. `integrity` runs at checkpoint and round boundaries. `cleanup` and `der` run on demand."_

## Readings

- **Where proposals go unread.** A proposal is a pull request into the unit's branch. The feature proof reads the unit's head and its rows, and visual rows are CI's ([Engines in development and in review](../../.agents/docs/test-architecture.md#engines-in-development-and-in-review)). So no role's task includes the images, and the owner's review is the only one.
- **The probe** ([`checks/probe-526.md`](checks/probe-526.md)). #526's four images went to two candidate inspectors, blind, with one prompt:
  - Both Sonnet at `medium` and Opus at `low` found the collision, and quoted the plan or the guidance.
  - Both found that the FAB's container is invisible in forced colors. The architect confirmed it: `mx-fab` and `mx-button` have no `forced-colors` rule, and no baseline draws them in forced colors.
  - They split on `+999` in RTL, which is how the bidi algorithm orders a trailing `+` in a right-to-left paragraph. That is the badge's question.
  - Neither reported anything the images don't show. One proposal and one run each is a small sample.
- **When review rounds ran.** The newest round summary in the record is `packages/drag/.plan/reviews/publish-mangle/publish-mangle-summary.md`, added on 2026-11-14. The newest `der` pass is `.plan/reviews/test-execution-1/der-claude.md`, added on 2026-09-28. Since then, units have been accepted by feature proofs alone: 127 `feature-proof` files have been added, the newest on 2026-12-04.
- **`der` can't start as defined.** Its definition starts with _"`aube exec just decisions`"_ and _"`just decisions --retired`"_. That recipe was drag2's, `node .scripts/decision-status.ts`, and #24 (`3228d1f07`) removed it with drag2. No `Justfile` has it at `138bb965a`.

## The decision in short

`RD-112`: the review that accepts a unit inspects its baselines proposal through a separate read-only pass, `baselines`, on Sonnet at `medium`. The reviewer, or the consolidator in a round, launches it, confirms each defect it reports by viewing the image, and reports the defects as findings. The owner still reviews and merges every proposal. Its properties say when the inspection happens, what it reads and what it returns.

## The `baselines` definition

What the implementer writes in `.claude/agents/baselines.md`, within `RD-112`. Its wording is the implementer's, as `technical-english.md` says.

- **Front matter:** `name: baselines`, a one-line `description`, `model: sonnet`, `effort: medium`, `disallowedTools: Edit, Write, NotebookEdit, Agent`, and `permissionMode: bypassPermissions`, as the other lenses have it.
- **Its question:** would a careful designer approve each image as the rendering that must not change, given its row and the Material pages? A baseline isn't evidence that its rendering is right, because the same implementation produced it (`test-architecture.md` §What screenshots prove).
- **Its input,** from its launcher's prompt: the proposal's number, its base and its recorded commit. It reads each image from the proposal's branch with `git show`, into its scratch directory, and opens it with the file-reading tool. A changed image is read on the base too.
- **What it reads each image against:** `RD-112` property 4. It finds the row by the image's name in the test file, the plan from the unit's record, and the pages with the `use-m3-spec` skill, through the copy's index rather than a guessed file name. In the probe, Opus missed the FAB's page because the prompt guessed its name.
- **What it returns:** `RD-112` property 5, in its reply. It writes nothing, because its launcher cites what it confirms.
- **It decides nothing:** a hold is a finding for its launcher, not a ruling on the proposal.
- **No cross-session paragraphs.** The pass is a sub-agent and never a session of its own, as `explore.md` is.

## The other documents

- **`reviewer.md`:** one paragraph. When the unit has a baselines proposal, launch `baselines` on it with only its own prompt, view each image that it holds, and report the confirmed defects as findings and its approvals as its own. When no proposal exists yet at the reviewed head, report the inspection pending. A recheck inspects the images that the remediation changed.
- **`consolidator.md`:** no change for `RD-112`, since no round runs for a unit (`RD-118`, which amended `RD-112`). Until that answer, `baselines` was to join a round's lenses.
- **`test-architecture.md` §What screenshots prove:** one sentence for `RD-112` property 1, after the sentence about the owner's review.
- **`coordinator.md`:** route the inspection as `RD-112` property 2 says, and give the owner the inspection's result when the proposal is ready for him.
- **`agent-workflow.md`:** a row in the roles table: `baselines`, _Inspection of a unit's proposed baselines, launched by its review_.
- **The `test-component` skill:** the definition of done's _"baselines reviewed not blindly accepted"_ names the inspection in the unit's review and the owner's review of the proposal.
- **No `cl` profile.** The pass never runs as a session of its own.

## For `RD-118` and `RD-119`

`RD-118` property 4 and `RD-119` properties 1 and 2 name every place. In short:

- **`consolidator.md`:** it roots a sweep of `integrity` and `cleanup`, before each package's release and when the owner asks. `der` leaves its lenses, their `subagent_type`s, their models and its cadence.
- **`agent-workflow.md`:** §Review round says what a sweep is and when it runs, under a title that names it. The roles table loses `der`.
- **`coordinator.md`:** a sweep is routed to `consolidator` at those two points, and the feature proof is the review that accepts a unit.
- **`releasing.md` §One release:** step 1 starts with the sweep, whose findings reach the owner with the release pull request.
- **`coordinator-setup.md`:** `cl`'s profiles lose `der`.
- **`CLAUDE.md`, `AGENTS.md` and `documentation.md`:** where they name a review round as a role's work, and `der`.
- **`.claude/agents/der.md`** and **`.scripts/cl.sh`'s `der` profile** are deleted. `.scripts/cl.node.test.ts` names no profile, and runs as the change to `cl.sh` requires.
- **`repo:RD-104`** has a dated note that names `RD-119`, whose status the pull request updates.

## Questions for the owner

**Answered on 2026-12-04,** relayed by the coordinator: 535-Q1 (a), recorded as `RD-118`, and 535-Q2 (a), recorded as `RD-119`. The questions are kept as they were asked.

### 535-Q1 — When a review round runs

`consolidator.md` gives a round a cadence per handoff and per checkpoint. In practice, a unit is accepted by its feature proof alone, and the newest round summary in the record is of 2026-11-14.

- **(a) No round for each unit.** A unit is accepted by its feature proof, with `RD-112`'s inspection, as now. `integrity` and `cleanup` run as sweeps over a package or the repository at a named commit, before each package's release and when the owner asks. The consolidator roots a sweep. `consolidator.md`'s cadence sentence and `agent-workflow.md` §Review round say so.
- **(b) (a), and a sweep after every so many merged units,** a number the owner sets.
- **(c) As written now:** a round at each checkpoint, which the coordinator would start routing again.

**Recommendation: (a).** A release is when a consumer first meets a package's state, so a sweep then has a consequence that one between features hasn't. It costs one round per release, and the owner can ask for one at any time. (b) adds a count for the coordinator to keep and doesn't follow what the work needs. (c) is the cost the owner is unsure of.

### 535-Q2 — `der`

- **(a) Retire `der`:** delete `.claude/agents/der.md` and its `cl` profile, and remove its mentions from `consolidator.md`, `agent-workflow.md` and `coordinator-setup.md`. Its past passes stay in the record. The architect still asks whether a decision's reason holds when it amends or supersedes the decision, and `cleanup` asks whether machinery is justified by the code's responsibility now.
- **(b) Keep it, and rewrite how it starts:** over `.plan/decisions/` and their status sentences, since the projection it runs has been gone since #24.

**Recommendation: (a).** Its first instruction has run a recipe that doesn't exist since drag2 was retired, and no pass has run since 2026-09-28. The question it asks is now asked where decisions change. If the owner wants it later, (b) can be written then.

## Work

For `RD-112`, on this branch:

1. The documents above, in `.claude/agents/` and `.agents/docs/`, and the `test-component` skill. For `RD-118` and `RD-119`: the documents [above](#for-rd-118-and-rd-119), `CLAUDE.md`, `AGENTS.md`, the deletion of `der.md`, and `cl.sh` with its tests run.
2. Markdown checks as `handoff.md` says: `oxfmt`, links by a scratch script, `git diff --check`.
3. **A witness,** in a fresh process, because a changed role definition is stale in an existing session (`agent-workflow.md` §Agent configuration): a reviewer session in a slot launches `baselines` on #526, or on its successor if #526 has been re-recorded by then. The report shows that the pass ran at its declared model and effort, as far as the session's transcript shows them, and says what the transcript can't show. It also gives the images held and the defects the reviewer confirmed. The run writes nothing on #525's branch, and the report saves its output in `checks/`.
4. The status sentences of `RD-112`, `RD-118` and `RD-119`, and `RD-104`'s dated note, once the pull request has its number. The pull request says `Closes #535`.

## Stopping boundary

The implementer stops and returns to the architect if:

- a launched `baselines` pass doesn't run at its declared model or effort;
- the pass can't read a proposal's images from its branch without writing to the tree;
- a document outside the lists above needs a change.

## Not in this unit

- **#526's own defects.** They are #525's, whose feature proof was given the observation. The probe's forced-colors reading of `mx-fab` and the split on `+999` go to the coordinator in the closing message.
- **Who merges a proposal, and when.** That is `RD-13` and `RD-77`, unchanged.
