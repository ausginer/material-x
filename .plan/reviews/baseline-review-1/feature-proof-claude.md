# Baseline inspection in review, release sweeps and `der`'s retirement — feature proof

**Reviewed by the reviewer (Claude) on 2026-12-04,** on the coordinator's task, in slot d at `d4ea28726` (`repo/baseline-review-1`, #539). The input is the [plan](../../baseline-review-1/baseline-review-plan.md) with its _Work_ and its section _For `RD-118` and `RD-119`_, [`repo:RD-112`](../../decisions/RD-112.md), [`repo:RD-118`](../../decisions/RD-118.md), [`repo:RD-119`](../../decisions/RD-119.md), the dated note in [`repo:RD-104`](../../decisions/RD-104.md), the [report](../../baseline-review-1/baseline-review-report.md) and the [witness](../../baseline-review-1/checks/witness-526.md).

**Result: accepted with three findings, none of them in the changed documents' conformance to the decisions' text.** reviewer-1 is for the architect. reviewer-2 and reviewer-3 are tier C. `verify` on `d4ea28726` was pending when this was written: `scope`, `static`, `docs` and `measurements` had passed, and `chromium`, `firefox` and `webkit` were running.

## Scope

- **Every changed document against the decisions' _Where it is written_ properties.** `RD-112` property 7, `RD-118` property 4 and `RD-119` properties 1 and 2, and the plan's lists of documents. Each named place says what its decision says.
  - `baselines.md` has the plan's front matter, question, input, property 4's subjects, property 5's return, no file written, nothing decided, and no cross-session paragraph.
  - `reviewer.md`, `coordinator.md` (property 2's routing, property 6's last sentence), `test-architecture.md` (property 1), the roles table and the `test-component` skill say what `RD-112` asks.
  - `consolidator.md`, `agent-workflow.md` §Unit acceptance and release sweeps, `coordinator.md` §Route one bounded task and §Arm a pull request, `releasing.md` step 1, `CLAUDE.md`, `AGENTS.md` and `documentation.md` say what `RD-118` asks.
  - `der.md` and `cl.sh`'s `der` profile are gone. Outside `.plan/` and `packages/*/.plan/`, `git grep -wE 'der|Mx Der|der\.md'` finds nothing. Six definitions carry the coordinator paragraph, as `RD-104`'s note says.
  - The status sentences follow `documentation.md` §6: _"**Implemented** by #539"_ after each sentence, in a commit after the pull request opened. Its description says `Closes #535`.
- **Checks repeated in slot d:** `aube exec vitest run .scripts/cl.node.test.ts`, 18 of 18 pass. `sh .scripts/cl.sh der` prints the usage and exits 64. `oxfmt --check` on the 20 changed Markdown files is clean, and so is `git diff --check origin/main...HEAD`. No link in the tree points to `#review-round`, and the two new links to `#unit-acceptance-and-release-sweeps` resolve.
- **Engines and mutations:** none apply. The unit changes Markdown and one shell script whose node test ran. It changes no browser test.
- **The witness:** read against its saved transcript, which the witness file says wasn't kept. It is on the host, in the Claude config directory's `projects/-workspaces-worktrees-b/`, session `ec87090d-c6e5-4b94-b1ad-794654376b41`, with the pass as sub-agent `agent-a8fbea7cf9e1f6917`. The extract is [`checks/witness-transcript-extract.txt`](checks/witness-transcript-extract.txt). The definitions read by the witness at `3b7e6d435` are unchanged at `d4ea28726`.
- **Not covered:** I didn't launch `baselines` myself. This session started from `main`, whose agent list has no `baselines`. I didn't judge #526's images, which are #525's.

## Findings

### reviewer-1 — tier B: in the only run, the pass didn't read the Material 3 pages, though it had the skill

- **Current behaviour.** In the witness the pass made 5 `Bash` calls and 4 `Read` calls on the images, read the base's plan and test, and made no `Skill` call and no read under `m3-spec/`. It returned _"I did not open any `m3-spec` pages. The judgements below rest on the plan's own citations of the specs pages"_.
- **The capability was there.** The pass's request records carry the `Skill` tool, and its skill listing names `use-m3-spec` (extract, last section). This isn't a missing tool, as the report's _"It also found no image tool at first"_ might suggest. The image tool it lacked was PIL or ImageMagick for zooming.
- **Why it matters.** `RD-112` property 4 lists _"the Material 3 pages of the components drawn, in the spec copy, with their figures where a figure decides"_, and `baselines.md` asks for it. #526's case is the one where that subject decides. At the recorded commit `02b153d7e`, the plan had neither R9's after-the-label sentence nor V3's mirroring sentence, as the witness's reviewer found (witness §2). The collision broke only `badges.md`'s _"Don't let the badge get cut off or collide with another element"_. The pass held V2 and V3 because it read the plan at the base's newer head `0240da74b`, which the owner's observation had already amended. So the witness doesn't show that the pass finds a defect that only a page names, and that is the case `RD-112`'s _Why_ gives. The probe found it, but the probe's prompt named the pages.
- **Required property.** The pass reads each image against the pages of the components drawn, as `RD-112` property 4 says, or the record says which subjects the pass is relied on for.
- **Routing.** The plan's stopping boundary covers model, effort and writing to the tree, not this, and the implementer named the gap. Whether it blocks the unit, and whether the definition, the launch prompt or a further witness answers it, is for the architect and the owner. One run is a small sample.

### reviewer-2 — tier C: the witness, the report and the pull request say the pass's effort can't be shown, but its transcript shows `medium`

- **Current behaviour.** Witness §Models and launches: _"Effort isn't in the stream. No event carries a sub-agent's effort"_. The report: _"Effort isn't shown … so the run can't show that the pass ran at `medium`"_. The pull request: _"The stream shows the model but not the effort"_.
- **Evidence.** The session's transcript records `effort=medium` and `perTurnEffort=medium` on all 14 of the pass's assistant entries, 6 requests, on `claude-sonnet-5-5`. It records `effort=high` on all 15 of the reviewer's entries, which is what `--effort high` asked for (extract). The witness counted 10 messages for the pass from the stream, so its counts come from a different source.
- **Requirement.** Plan _Work_ 3: the report shows the declared model and effort _"as far as the session's transcript shows them, and says what the transcript can't show"_. The transcript shows the effort, so the plan's first stopping condition is answered: the pass ran at both its declared model and its declared effort. The record leaves it open.
- **Consequence.** No behaviour changes. The record understates its own verification, and a reader may conclude that a sub-agent's effort can't be witnessed.

### reviewer-3 — tier C: `reviewer.md` limits every recheck to the images a remediation changed, including the recheck `RD-112` routes for a pending inspection

- **Current behaviour.** `reviewer.md`: _"When no proposal exists yet at the reviewed head, report the inspection pending. A recheck inspects only the images that the remediation changed."_ The plan's `reviewer.md` bullet has the same sentence.
- **Requirement.** `RD-112` property 2, first bullet: when the proposal doesn't exist yet, _"The coordinator routes the inspection when the proposal opens, as a recheck limited to it"_. Property 1 says that every image the proposal adds or changes is inspected. The _changed images only_ limit belongs to the third bullet, _"A proposal that a remediation updates"_. `coordinator.md` routes it correctly.
- **Why it is a problem.** In the recheck for a pending inspection, no remediation changed any image. Read literally, the definition inspects nothing, while the decision requires every image. The plan says the decision governs where they differ. The coordinator's prompt will usually name the scope, so this is a wording gap, not an observed failure.

## Observations, not findings

- The witness's pass copied the images with `mktemp -d` into `/tmp`, while `baselines.md` says _"into your scratch directory"_, and it ran `git fetch -q origin` in slot b. Neither changed the tree, which is what the definition and the stopping boundary require.
- The probe's forced-colors reading of `mx-fab` and the split on `+999` in RTL are #525's. The report sends them to the coordinator, as the plan's _Not in this unit_ says.
