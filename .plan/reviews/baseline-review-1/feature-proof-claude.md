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

## Recheck of reviewer-1 to reviewer-3 and the second witness

**Rechecked by the reviewer (Claude) on 2026-12-05,** on the coordinator's task, in slot b at `6f18e99a9` (`repo/baseline-review-1`, #539). The tree was clean. The rulings are the plan's [_The feature proof's findings_](../../baseline-review-1/baseline-review-plan.md#the-feature-proofs-findings) and _Work_ items 5 to 9, and `RD-112`'s amendment of 2026-12-05, from `39e9b1bea`. The remediation is `c4f4b854e` and `6f18e99a9`.

**Result: all three findings are resolved. The second witness meets item 8 and no stopping condition, with one tier C finding in its record, reviewer-4.** `verify` passed on `6f18e99a9`, with `chromium`, `firefox` and `webkit` passing.

### Scope

- **Read:** the diff `d4ea28726..6f18e99a9` of `baselines.md`, `reviewer.md`, `RD-112`, the plan, the report and `witness-526.md`, and the new `witness-526-2.md` and its extract. #539's description, as it is now.
- **The second witness, against its transcript, not only its extract.** Session `2dc6d648-32d4-4461-902c-bb067337703d`, sub-agent `agent-add18ed9e9af3461f`, in the Claude config directory's `projects/-workspaces-worktrees-b/`. I recounted with `jq`: the pass has 16 assistant entries and 6 requests, all `claude-sonnet-5-5` with `effort=medium` and `perTurnEffort=medium`. The reviewer has 16 entries and 9 requests, all `claude-opus-5-5` with `effort=high`. The pass made 5 `Bash`, 6 `Read`, 1 `Skill` and 1 `SubagentHandback` calls. The launch input, the pass's prompt and its meta are as the witness quotes them. Each matches the extract.
- **The pass's tool results,** which the extract doesn't carry. Its `Bash` calls printed the copy's headings of `search.md` and its lines 296 to 364, which are _Measurements_ with _Search bar_, _Focused search_, _Contained style_ and _Divided style_. They also printed the search plan's lines that match its `grep`, its line 11 included. The pass read `search.md` from slot b's tree, not from the recorded commit. The file is the same at `c4f4b854e` and at `72e68fd7f`.
- **Not repeated:** the slot's clean tree after the run, which can't be read after the fact, and the stream's cost, which isn't kept. #543 has no comment and no review now.
- **Not covered:** I didn't launch `baselines` myself, and I didn't judge #543's images, which are #542's.
- **Engines and mutations:** none apply. The remediation changes Markdown only.
- **Checks:** `oxfmt --check` on this file, `git diff --check`, and this section's links checked by hand against the files.

### reviewer-1: resolved

- `baselines.md`'s return says property 5 as amended: for each image, the pages it was read against by their paths in the spec copy, and an image read against no page says so. `reviewer.md` reports an approval without the pages as one, as property 6 says.
- **The second witness shows the pass finding the page itself.** The launch names no page. The pass called `Skill` `use-m3-spec`, found `m3-spec/pages/components/search.md` through `git ls-tree`, read its headings and _Measurements_, and named that page for each of the six images. Each verdict's measurements are in the lines it read: the 56dp height and start-aligned label in _Search bar_'s table, and the docked 360dp to 720dp width in _Contained style_'s.
- **The new stopping condition isn't met.** Every image names a page, and the pass read that page. The return's _Color_, of which it read only the heading, is a section of a page that it read. The implementer names it.
- The pass opened no figure, and its return says so. The reviewer reported that scope for every approval, as property 6 asks. Whether a figure decides any of the four approvals is #542's question.

### reviewer-2: resolved

`witness-526.md` §Models and launches and the report's witness bullet each keep the sentence they correct and carry a dated correction that cites the extract: the pass's 14 entries carry `effort=medium` on `claude-sonnet-5-5`. Both links resolve. #539's description no longer says the effort can't be shown, and says the transcript shows Sonnet at `medium`.

### reviewer-3: resolved

`reviewer.md` and the plan's bullet now say that a recheck routed for a pending inspection inspects every image that the proposal adds or changes, and that a recheck of a proposal that a remediation updated inspects its changed images only. That is `RD-112` property 2's first and third bullets. `coordinator.md` is unchanged and already agreed.

### reviewer-4: tier C: the second witness says every verdict cites what the pass read, but V4's hold attributes a sentence of the plan to the page

- **Current behaviour.** The pass's V4 hold says _"The Measurements section says: 'Figure `specs-17` draws the full-screen bar with 12dp margins'"_. `witness-526-2.md` says _"Each verdict above cites Measurements or Focused search, which it read"_, and the coordinator's prompt and the report name only one overstatement, _Color_.
- **Evidence.** `search.md` has no such sentence. It is line 11 of the search plan at `72e68fd7f`, the plan's own reading of figure `specs-17`, and the pass's `grep` of the plan printed it. The lines of the page that the pass read give the figure's caption and its cache name, not its margins. The pass opened no figure.
- **Why it is a problem.** Amended property 5 names the pages so that the record shows what each verdict rests on. Here the return presents the plan's reading of a figure as the page's text. reviewer-1 found the same reliance in the first witness. The witness records it as a reading of the page. The V4 defect itself stands on S8, which the pass quotes correctly and the reviewer confirmed, and the page itself gives 12dp margins for the focused bar.
- **Required property.** The witness's account of which verdicts rest on the page's text matches the pass's calls. The new stopping condition is stated at the level of a page, and it isn't met here. Whether a return that attributes the plan's citation to the page bears on property 3's model is for the architect.

### Observations, not findings

- The pass read the page from slot b's tree, not from the recorded commit. They don't differ here. `RD-112` names the spec copy, not a commit.
- With all six images new, the second witness doesn't exercise the comparison with a base version. The witness says so.

## Recheck of item 10, the second witness's account of V4

**Files read at `337115b79d86799eaa0e83bb73aa770919123c31`**, the head of `repo/baseline-review-1`, in slot c with a clean tree. The diff is `f67ec6107..337115b79`: `checks/witness-526-2.md` and `baseline-review-report.md`. Written by the reviewer on 2026-12-05.

**Result: reviewer-4 is resolved. The correction adds one tier C finding, reviewer-5: it cites the page's 12dp focused margins to a section that doesn't hold them. I don't accept at `337115b79` while it is open.**

### Scope

- **Read:** the correction in `witness-526-2.md`, the report's item 8 and item 10 bullets, the plan's _Work_ item 10 and _The recheck's finding_, and #539's description as it is now.
- **Checked against the sources:** line 11 of `.plan/search-1/search-plan.md` at `72e68fd7f`, the extract's lines 33 and 34, and `m3-spec/pages/components/search.md` lines 296 to 364, the lines that the pass read.
- **Engines and mutations:** none apply. The change is Markdown only, `[noci]`.
- **Checks:** `oxfmt --check` on this file, `git diff --check`, and the correction's link resolved by hand against the witness's heading.

### reviewer-4: resolved

- The witness keeps _"Each verdict above cites Measurements or Focused search, which it read"_, with a dated correction after it, as item 10 says.
- The correction's account matches the sources. Line 11 of the search plan at `72e68fd7f` holds _"Figure `specs-17` draws the full-screen bar with 12dp margins"_. The extract's line 33 is the pass's `grep -n -i 'visual\|baseline\|docked'` of that plan, which matches line 11, and line 34's pattern is cut off. `search.md` has no such sentence. The pass opened no figure.
- The report's item 8 bullet names the misattribution beside _Color_, with a dated correction and a link to the witness's section, which resolves. The new item 10 bullet says the same.
- #539's description names neither overstatement, so it is unchanged, as item 10 allows.

### reviewer-5: tier C: the correction cites the 12dp focused margins to _Focused search_'s table, which doesn't hold them

- **Current behaviour.** The correction says that _"the page's own text gives the focused bar 12dp margins (Focused search's table)"_. In `search.md`, the 12dp values are under _Measurements_ › _Search bar_: the sentence _"The margins change from 24dp to 12dp"_ (line 308), the alt text of figure `specs-16`, and that section's table, _"Leading padding: Unfocused: 24dp, focused: 12dp"_ and _"Trailing padding"_ the same (lines 323 and 324). _Focused search_ (lines 329 to 364, with _Contained style_ and _Divided style_) has no 12dp value.
- **Why it is a problem.** The correction records which text of the page a confirmed defect stands on, and names a section that doesn't hold it. That is reviewer-4's class of error, in the text that repairs it. The conclusion stands: the page gives the focused bar 12dp, and the pass read those lines.
- **Required property.** The correction names the section of `search.md` that holds the 12dp focused values.

## Recheck of reviewer-5

**Files read at `46b52d8bc`**, the head of `repo/baseline-review-1`, in slot c with a clean tree. The diff from `bcf9cf44c` is one line of `checks/witness-526-2.md`. Written by the reviewer on 2026-12-05.

**Result: reviewer-5 is resolved. Accepted at `46b52d8bc`.**

- The correction now cites the 12dp focused margins to _Measurements_ › _Search bar_ in `search.md`: line 308, _"The margins change from 24dp to 12dp"_; line 314, the alt text of figure `specs-16`, _"Focused search bar margins of 12dp"_; and lines 323 and 324, the table's leading and trailing padding, _"Unfocused: 24dp, focused: 12dp"_. Each line holds what is cited.
- A second dated correction says that the parenthesis named _Focused search_'s table. The conclusion, that the misattribution reached no finding and no verdict, is unchanged.
- `baseline-review-report.md` names no section for the 12dp values, so it doesn't change.
- **Checks:** `oxfmt --check` on this file, and `git diff --check`.
