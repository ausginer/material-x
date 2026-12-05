# Baseline inspection in review, release sweeps and `der`'s retirement — report

**Implemented by the implementer on 2026-12-04,** on `repo/baseline-review-1` from the plan's commit `79c13f8cb`, against [`repo:RD-112`](../decisions/RD-112.md), [`repo:RD-118`](../decisions/RD-118.md), [`repo:RD-119`](../decisions/RD-119.md) and the dated note in [`repo:RD-104`](../decisions/RD-104.md), with the [plan](baseline-review-plan.md)'s _Work_. No stopping condition was met. The pull request is #539, and it says `Closes #535`. The owner confirmed the edits to `CLAUDE.md`, `AGENTS.md`, `.claude/`, `.agents/docs/` and `.scripts/cl.sh` to this implementer directly before they were made.

## What changed

- **`.claude/agents/baselines.md`,** new: Sonnet at `medium`, with `Edit`, `Write`, `NotebookEdit` and `Agent` disallowed. Its question, its input (the proposal's number, base and recorded commit), how it reads each image with `git show`, what it reads each image against (`RD-112` property 4), and what it returns (property 5). It writes no file, decides nothing, and has no cross-session paragraphs.
- **`.claude/agents/reviewer.md`:** one paragraph. The reviewer launches `subagent_type: "baselines"` on the proposal recorded at the reviewed head, with no `name` and no `model`. It views each held image before reporting its defect, reports the pass's approvals as the pass's, and reports the inspection pending when no proposal exists yet. A recheck inspects only the images that the remediation changed.
- **`.claude/agents/consolidator.md`:** it roots a sweep of `integrity` and `cleanup` over a package or the repository, and a sweep accepts no unit. Its cadence is `RD-118` property 3. `reviewer` and `der` left its lenses, their `subagent_type`s and their models.
- **`.claude/agents/der.md`** is deleted, and so is `der`'s profile in `.scripts/cl.sh`.
- **`.agents/docs/agent-workflow.md`:** the roles table loses `der` and gains `baselines`, and `consolidator`'s row names the sweep. §Review round is now §Unit acceptance and release sweeps, with `RD-118` properties 1 to 3. Two phrases that named a round as the acceptance step now name a review.
- **`.agents/docs/coordinator.md`:** §Route one bounded task routes a sweep to `consolidator` at `RD-118`'s two points, and routes the inspection as `RD-112` property 2 says, with property 6's last sentence. §Arm a pull request's condition 2 names the unit's feature proof or its last recheck.
- **`.agents/docs/releasing.md` §One release:** step 1 starts with the sweep and says where its findings go.
- **`.agents/docs/test-architecture.md` §What screenshots prove:** one sentence for `RD-112` property 1.
- **`.agents/docs/coordinator-setup.md`:** `cl`'s profiles lose `der`, and a fresh consolidator is for a new sweep.
- **`.claude/skills/test-component/SKILL.md`:** the definition of done names the inspection in the unit's review and the owner's review of the proposal.
- **`CLAUDE.md`, `AGENTS.md` and `documentation.md`:** a consolidator is for a release sweep, `der` isn't a lens, and the docs' description names unit acceptance and the sweep.

## Verification

- **`cl`:** `.scripts/cl.node.test.ts`, 18 rows, pass. `sh .scripts/cl.sh der` prints the usage and exits 64.
- **Markdown:** `oxfmt` on every changed file. Links and anchors in the changed documents checked by a scratch script that resolves each relative link and each anchor against the target's headings: no broken one. Nothing outside `.plan/` linked `#review-round`. `git diff --check` is clean.
- **No document outside `.plan/` names `der` as a role,** by `grep` for `der` as a word, `der-<n>` and `` `der` ``.
- **The witness** ([`checks/witness-526.md`](checks/witness-526.md)): a fresh `claude -p --agent reviewer --effort high` process in slot b, at `3b7e6d435`, inspected #526 at its recorded commit `02b153d7e`.
  - The reviewer launched `subagent_type: "baselines"` with only the proposal's number, base and commit, and no `name` or `model`.
  - **Model:** the pass's 10 messages are on `claude-sonnet-5-5`, as its definition declares, and the reviewer's 15 are on `claude-opus-5-5`.
  - **Effort isn't shown.** No event in the stream carries a sub-agent's effort, so the run can't show that the pass ran at `medium`.
    - **Corrected 2026-12-05:** the session's transcript shows it. The pass's 14 entries carry `effort=medium` on `claude-sonnet-5-5` ([transcript extract](../reviews/baseline-review-1/checks/witness-transcript-extract.txt)), so the pass ran at its declared model and effort.
  - The pass read the four images with `git show` into a temporary directory under `/tmp`, not into the tree. After the run, slot b's tree was clean and #526 had no comment.
  - **The result:** the pass held V2 (`navigation-rail-expanded`) and V3 (`navigation-rail-expanded-rtl`) and approved V1 and V4. The reviewer viewed V1, V2 and V3 and confirmed all three defects: in V2 the badge sits on the icon's corner rather than after the label; in V3 the `+999` badge covers the end of _Settings_, and the `menu_open` glyph isn't mirrored. Both point out that the base's plan, amended after #526 was recorded, says V2 and V3 no longer hold.
  - **A gap in this run:** the pass didn't open the Material pages, as its definition asks, and relied on the plan's citations of them. It also found no image tool at first. One run is a small sample, so this is for the owner and the architect to watch, not a stopping condition.

## For the coordinator

The probe's two readings that the plan sends here, which are #525's and not this unit's:

- `mx-fab`'s container is invisible in forced colors: `mx-fab` and `mx-button` have no `forced-colors` rule. The witness's pass saw it too, as the known gap of #240.
- The probe's passes split on `+999` in RTL, which is how the bidi algorithm orders a trailing `+` in a right-to-left paragraph. That is the badge's question.

## Remediation of the feature proof, 2026-12-05

On the [feature proof](../reviews/baseline-review-1/feature-proof-claude.md) at `d4ea28726` and the plan's _Work_ items 5 to 9, from `39e9b1bea`. No stopping condition was met.

- **Item 5, `baselines.md`:** for each image, the return names the Material 3 pages that the image was read against, by their paths in the spec copy. An image read against no page says so, and its verdict rests on the other subjects alone.
- **Item 6, `reviewer.md`:** an image that the pass read against no page is reported as approved without the pages. A recheck routed for a pending inspection inspects every image that the proposal adds or changes, and a recheck of a proposal that a remediation updated inspects its changed images only.
- **Item 7:** the first witness's §Models and launches and this report's witness bullet each carry a dated correction: the transcript shows the pass's `medium` effort. The pull request's description is corrected in place.
- **Item 8, the second witness** ([`checks/witness-526-2.md`](checks/witness-526-2.md), [extract](checks/witness-526-2-transcript-extract.txt)), at `c4f4b854e`. #526 was merged, so the witness inspected the search unit's proposal #543 at `72e68fd7f`, as the coordinator directed.
  - The pass ran on `claude-sonnet-5-5` with `effort=medium` on its 16 entries, and the reviewer on `claude-opus-5-5` with `effort=high`.
  - With no page in its launch prompt, the pass loaded `use-m3-spec`, read `m3-spec/pages/components/search.md`'s _Measurements_, and named that page for each of the six images. Its return also names _Color_, of which it read only the heading. _Corrected 2026-12-05:_ its V4 hold also quotes line 11 of the search plan as the text of _Measurements_, a sentence that `search.md` doesn't hold. The confirmed defect rests on S8 ([the witness's correction](checks/witness-526-2.md#the-pages-against-the-passs-calls), reviewer-4 of the recheck).
  - It held V4 (`search-view-full-screen`) and V6 (`search-view-docked-forced-colors`), and the reviewer viewed both and confirmed both defects. They are #542's.
- **Item 9:** `RD-112`'s paragraph of 2026-12-05 says that #539 implements it.
- **Item 10** (reviewer-4 of the recheck at `863decf9f`): the second witness keeps its sentence _"Each verdict above cites Measurements or Focused search, which it read"_, with a dated correction after it. V4's hold quotes line 11 of the search plan as _Measurements_' text; `search.md` has no such sentence, the pass opened no figure, and the confirmed defect rests on S8. Item 8's bullet names this beside the _Color_ overstatement. #539's description names neither, so it doesn't change.
- **Checks:** `oxfmt` on every changed Markdown file, the new links checked by hand against the files, and `git diff --check`.
