# Antialiased pixels in the visual comparator — plan

**Written by the architect on 2026-12-01,** on the coordinator's task, in slot d, on `repo/screenshot-aa-1` from `origin/main` `5b151e932`. It plans the repair of #409, read at revision 0, whose decisions were read at `5b151e932`. That prompt named no commit for the decisions, so the architect read them at the commit that #409's _Evidence_ names for `main`. The decision is [`repo:RD-89`](../decisions/RD-89.md), minted by `.scripts/next-id.sh` on this branch. It supersedes `repo:RD-23` property 1's clause on antialiased pixels. The architect amends #409 to name RD-89 and to add Q1's option (c). Size: large. Tier B.

## Readings

Read by the architect at `5b151e932`, unless a line names another commit:

- **The setting.** `.scripts/vitest-config.ts` gives the visual project `comparatorName: 'pixelmatch'` and `comparatorOptions: { threshold: 0.01 }`, and nothing else, so `includeAA` is `false` by Vitest's default. The project draws at `deviceScaleFactor: 1`.
- **The comparator.** `package-lock.json` pins `@vitest/browser` 5.1.0 and `@blazediff/core` 1.10.0. Vitest's `pixelmatch` comparator calls `@blazediff/core`'s `diff` with Vitest's defaults under the project's options. The architect read both in their installed copies in slot b at `eb834dda5`, whose lock pins the same two versions. The classifier is pixelmatch's: a pixel with more than two of its eight neighbours of its own colour isn't antialiased. Otherwise, it is antialiased when it has a darker and a brighter neighbour, and its darkest or brightest neighbour lies in an area of one colour. So a straight line one device pixel wide is antialiased only when its brightness lies between the brightness of the areas on its two sides, and a line two pixels wide never is. **Corrected 2026-12-01** by the [ruling on property 3](#ruling-on-property-3-2026-12-01). This reading left out the darker and brighter neighbours, and said that any such line between two areas of one colour is antialiased.
- **The stability loop.** Vitest's `getStableScreenshot` takes screenshots until two consecutive ones match by the same comparator and options. Counting antialiased pixels applies there too.
- **The rows.** 39 baselines in ten visual files. The outlined button in _should match the color variant matrix_, the outlined card and the lines in _should match the insets, a vertical divider, a list and a card_, the checkbox's and radio's outlines, the outlined select and the switch ring are lines 1px or 2px wide in CSS. Which of them the comparator classes as antialiased isn't read. The reading's mutations read two of them.
- **The record.** RD-23's [threshold reading](../state-layer-visual-1/checks/threshold-reading.md) shows every pixel that it counted identical across five processors and two image builds. It excluded antialiased pixels. `RD-13`'s reading found the devcontainer's images 2 to 1,014 pixels away from the runner's, on antialiased edges.
- **#405's case,** on `material-x/checked-outline-1` at `6796eb6cd`: the architect's [ruling](https://github.com/ausginer/material-x/blob/material-x/checked-outline-1/.plan/checked-outline-1/reviews/architect-ruling.md) and its probe. 136 ring pixels recoloured, 0 counted with antialiased pixels excluded, and 136 with them counted.
- **The workflows and the repository's rules.** `verify.yml` runs on a push to `main`, a pull request and `workflow_dispatch`. `baselines.yml` runs on `workflow_dispatch` and on the `record-baselines` label. No workflow runs on a push to another branch. The rulesets protect `main`, `backup/**`, `proto/**` and the release tags. Actions require every action to be pinned by SHA. `origin` is SSH, so a push can add a workflow file.

## How the runner reading is taken

**By a scratch workflow that runs on a push to this branch.** It needs no dispatch, no tag and no label, and the owner does nothing. `repo:RD-23`'s reading did the same: `state-layer-reading.yml` at `e29c54651`, run 44276375207.

- **The trigger** is `push` to `repo/screenshot-aa-1`, filtered to the workflow's own path. So the plan's commits and later commits don't run it, and only a commit that changes the workflow file does. A commit that adds or changes the file doesn't carry `[noci]`. `[noci]` affects only `verify`'s mode, and no `verify` run starts on this branch until its pull request opens.
- **The setting reaches the tests** through a scratch hook in `.scripts/vitest-config.ts` that reads `includeAA` from an environment variable, as RD-23's `MX_VISUAL_THRESHOLD` did. The threshold stays 0.01.
- **Its form** is RD-23's: `permissions: contents: read`, the same SHA-pinned actions as `baselines.yml`, `.github/actions/browser` for Chromium's system packages, `MX_TEST_VISUAL=1`, the JSON reporter, and the attachments uploaded as artifacts. A step that applies a mutation fails when the mutation changes nothing.
- **A second run,** when the unmutated jobs didn't land on both processor makers (RD-89 property 1), is a commit that changes only the workflow file, such as a run counter in a comment. The tested tree doesn't change.
- **It is removed** in one commit before the setting is committed, with the hook. Then the branch changes no `.github/` file, so the role that opens the pull request may add `record-baselines` itself after the check in `test-architecture.md` §What screenshots prove — and don't.

The second run of the gate that RD-89 property 4 asks for is a re-run of the `chromium` job of the pull request's `verify` run, as RD-23's unit did with run 44279730764. It dispatches nothing.

## Q1: if the runs disagree

#409's Q1, with the options as amended. RD-89 property 5 applies the answer. **The architect asks the owner to answer it now,** so that a disagreement doesn't stop the unit.

- **(a) Keep antialiased pixels excluded, and say so. Recommended.** `test-architecture.md` says that a screenshot doesn't witness the colour of a line one device pixel wide. It says that the spec rows of each line's component witness its colour and width against its tokens. A unit that changes what such a line draws deletes the baselines of the rows that draw it, so that the recording workflow records them and the owner reviews them, as #405's ruling does. The unit lists each visual row that draws such a line and the spec rows that cover it, and proposes a finding for any line that no spec row covers.
- **(b) Count them, with an allowance of mismatched pixels read on the runner.** A change smaller than the allowance passes, so a short line is still missed. RD-23 rejected an allowance.
- **(c) Draw the visual project at device scale 2, with antialiased pixels still excluded.** A line 1px wide in CSS is two device pixels wide and isn't classed as antialiased, so a screenshot sees its colour. It changes `repo:RD-9`'s pinned environment. Every baseline, 39 today, is re-recorded and goes to the owner's review. RD-23's reading is repeated at the new scale, because its witnesses were read at scale 1. The baselines take about four times their 208 KiB.

**Why (a).** The spec rows already compare these lines' colours with their tokens: in the button, card, checkbox and divider spec files, among others. In `test-architecture.md`'s oracle hierarchy, tproc is the oracle of a tokenized colour, and a screenshot is only a regression oracle. What a screenshot adds is the image for the owner. With (a), the deletion rule gives him that image for every change a unit makes on purpose. What (a) misses is an accidental change to a line that no spec row covers, and the inventory finds those. (c) closes that gap too, at the cost of one more reading and a full re-recording. It is the right choice if the owner wants the screenshot itself to see every line.

**The owner's answer, 2026-12-01,** relayed by the coordinator: _"Q1: (a)"_. If the runs disagree with antialiased pixels counted, they stay excluded, and the testing guide says what option (a) says. #409 records the answer at revision 2. Before the answer, step 3 also stopped the unit when the reading didn't agree and Q1 was unanswered, and step 5 stopped it under option (c).

## Implementation

**Unit 1, on this branch,** by an implementer, after this plan is pushed:

1. **The reading** (RD-89 property 1): the scratch hook and workflow, one push, and the tables generated from the jobs' JSON reports by a committed probe in `.plan/screenshot-aa-1/probes/`. The result goes in `.plan/screenshot-aa-1/checks/aa-reading.md`, in the form of RD-23's reading: the runners, one table per job group, and the reading. For each failing row, the diff images are read, and the record says which part of the image is counted.
2. **The switch ring** (the second witness of #409): #405's review probe, re-run on `button-switch-variants-chromium-linux.png` at `456dd60a0` with RD-89 property 4's options and with antialiased pixels excluded. Its output is saved in `checks/`.
3. **Stops.** When property 3 doesn't hold, the unit stops and reports to the architect. A reading that doesn't agree no longer stops the unit, because the owner answered Q1 (above).
4. **Under property 4:** remove the scratch workflow and hook. Set `includeAA: true` with its comment. Open the pull request with `Refs #409` and `record-baselines`. Each proposed baseline goes to the owner. After the proposal merges into the branch, `verify` passes at the head, and the `chromium` job passes once more on a re-run.
5. **Under property 5:** remove the scratch workflow and hook, and change only the comment. As Q1's answer (a) requires, the inventory of lines and spec rows goes in `.plan/screenshot-aa-1/checks/line-coverage.md`, and each uncovered line is a proposed finding in the closing message. The pull request says `Refs #409`, with no label, because no row draws differently.
6. **RD-89's status sentence** names the pull request in a commit after it opens.
7. **Review:** a feature proof against RD-89 properties 1 to 5 and #409's witnesses. The owner's review of each re-recorded baseline under `RD-13` is separate.

**Unit 2, documentation, a pull request of its own:** a branch stacked on unit 1's, opened after unit 1's outcome is pushed, so that the guide changes at the next merge after the setting. It changes `test-architecture.md` §What screenshots prove — and don't as RD-89 property 6 says. The sentence _"Antialiased pixels are excluded, no mismatched pixel is allowed, and no row overrides the value."_ is what it replaces. A dated note in RD-89 quotes it, because `test-architecture.md` has no change record. The pull request says `Closes #409`.

**Nearest consumers.** #405 deletes the switch variant baseline, so that the recording workflow records it again. Either order works: a baseline recorded on the runner before this unit's setting is compared again by this unit's reading. `RD-23`'s threshold and its focus and hover witnesses don't change. The [state-layer visual plan](../state-layer-visual-1/state-layer-visual-plan.md)'s property 1 quotes the old clause. It is a record of its date, and RD-23's dated note points to RD-89.

## Ruling on property 3, 2026-12-01

The implementer stopped unit 1 under RD-89 property 3, at `6f8576f2b`. The [reading](checks/aa-reading.md) agrees: 39 rows pass in all eight unmutated jobs, on two Intel and two AMD processor models, and no baseline is stale. Each mutation fails its row with antialiased pixels counted. Neither passes with them excluded, which property 3 required of one.

**The ruling:** property 3's premise was false, and RD-89 amends it. The classifier needs a darker and a brighter neighbour, so a line with the white surface on both sides is counted either way. The case that the exclusion hides is a line between a darker and a brighter area, which #405's ring is. The [switch-ring probe](checks/switch-ring.txt) now witnesses that case, 136 pixels to 0, on an image that the runner recorded. **Property 4 applies.** The owner has nothing to decide: his answer to Q1 concerns a reading that doesn't agree, and this one does.

**Unit 1 continues at step 4:**

- Remove the scratch workflow and hook in one commit.
- Set `includeAA: true`. The comment beside it names RD-89, and says that a line one device pixel wide between a darker and a brighter area, such as a ring around a filled container, is otherwise classed as antialiased and not counted.
- Open the pull request with `Refs #409`. No row failed in the unmutated jobs, so property 4 re-records nothing, and the unit changes nothing that a row draws. So the pull request has no `record-baselines` label.
- `verify` passes at the head, and the `chromium` job passes once more on a re-run.
- Then RD-89's status sentence names the pull request.

**Unit 2's text:** under property 4, `test-architecture.md` says that antialiased pixels are counted, so a row fails when the colour of a line one device pixel wide changes. That includes a line between a darker and a brighter area, which the comparator classes as antialiased.

## Acceptance of #415, 2026-12-02

**Accepted by the architect at `d6fcb3a78`,** the head of #415, against RD-89 properties 1 to 4 as RD-89 reads at that commit, on the coordinator's task, in slot g. #415 says `Refs #409`, so #409 stays open for unit 2, and no comment _Accepted for closure_ is due ([findings.md](../../.agents/docs/findings.md#closing)). Property 5 doesn't apply, and property 6 is unit 2's.

**What it rests on:**

- **The [feature proof](reviews/feature-proof-claude.md) at `80d720d4f`,** which read `d87568e23` and finds properties 1 to 4 held, with no baseline to re-record and RD-23's other clauses unchanged.
- **Its two Tier C findings are fixed, and each fix meets the finding's required property.** reviewer-1, at `cff2f00e4`: the comment beside `includeAA: true` states a darker and a brighter neighbour as one condition of the comparator's test, which a line one device pixel wide between a darker and a brighter area meets with the test's other conditions, and it names the reading as the eight jobs of one run. #415's **Why:** line says the same. reviewer-2, at `aacd6140f`: RD-89 keeps _"**Unimplemented.**"_, and _"**Implemented** by #415: properties 1 to 4. Property 6 is unit 2's."_ follows it, as [documentation.md §6](../../.agents/docs/documentation.md#a-decisions-status) says.
- **The head merges `main` at `76d414a5d`** (#407 and #412). Read by the architect: `76d414a5d` was `main`'s head then, `.github/` doesn't differ from `main`, and the unit's only change outside `.plan/` is `.scripts/vitest-config.ts`. `comparatorOptions: { threshold: 0.01, includeAA: true }` is in the visual project's one browser configuration, and no file sets another comparator option or an allowance of mismatched pixels.
- **`verify` run 46864590147 at `d6fcb3a78` passed.** Its `chromium` job ran the 39 visual rows in ten files with `MX_TEST_VISUAL: 1`, all passing, in attempt 1 and again in attempt 2, a re-run of that job alone. So property 4's two runs of the gate hold at the head, which now carries #412's button code: the feature proof's two runs at `1b4449014` predate it, and its _Not covered_ names that gap.
- **`main` has since gained #406, at `f158bb6ad`,** so #415 is one commit behind. #406 changes spec rows, records and one JSDoc comment in `packages/material-x/src/select/styles/utils.ts`: nothing that a visual row draws, no baseline and no `.github/` file. `git merge-tree` merges it with `d6fcb3a78` without a conflict, so the acceptance doesn't wait for that update.

**Next:** unit 2, RD-89 property 6, by the implementer: `test-architecture.md` §What screenshots prove — and don't, with `Closes #409`.
