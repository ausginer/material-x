# The visual comparator counts antialiased pixels (RD-89, #409 r3) — feature proof

**Files were read at:** `d87568e23` (`repo/screenshot-aa-1`, the head of #415, detached in slot g, equal to `origin`). **Diff reviewed:** `5b151e932`, the merge base with `main`, to `d87568e23`. The code change is `1b4449014`. `56174da7a` removes the scratch workflow and hook, and `d87568e23` is RD-89's status. `main` has since gained #407 and #412, and neither changes a baseline ([§1](checks/feature-proof-checks.txt)).

**Governing records:**

- [`repo:RD-89`](../../decisions/RD-89.md) and the [plan](../screenshot-aa-plan.md) at `d87568e23`: properties 1 to 4 for this unit. Property 5 doesn't apply, and property 6 is unit 2's.
- #409 at revision 3, its current revision, read with `node .scripts/finding.ts 409 r3`: the three witnesses under _Required property_.
- [`repo:RD-23`](../../decisions/RD-23.md): the clauses that RD-89 leaves in force, which are the threshold of 0.01, no allowance of mismatched pixels, and no override per row.
- The unit's record: [`checks/aa-reading.md`](../checks/aa-reading.md), [`checks/switch-ring.txt`](../checks/switch-ring.txt), and the probes `tables.ts` and `switch-ring.ts`.

**Lens:** feature proof. I read each claim below myself or ran it, and each run is saved in [`checks/feature-proof-checks.txt`](checks/feature-proof-checks.txt) (§1 to §8). I changed nothing in the tree. I downloaded run 46697884084's artifacts into my scratch directory and ran the committed `tables.ts` on them. I counted the diff images with [`probes/aa-count.ts.txt`](probes/aa-count.ts.txt). I didn't use slot d.

**Verdict: the change meets RD-89 properties 1 to 4 and #409 r3's witnesses for this unit.** No baseline needed re-recording, and RD-23's other clauses are unchanged. `verify` run 46699541369 passed on `1b4449014`, and its `chromium` job passed in two attempts. Each attempt ran the 39 visual rows with the setting. The run on the head, 46704832083, checked records only and passed. **Two Tier C findings:** the setting's comment states the classifier's rule and the reading's size loosely (reviewer-1), and RD-89's status sentence replaces **Unimplemented.** where `documentation.md` §6 adds after it (reviewer-2).

## Scope

**Covered:**

- The three commits and `.scripts/vitest-config.ts` at the head. `git diff --quiet origin/main...HEAD -- .github/` exits 0 ([§1](checks/feature-proof-checks.txt)).
- The comparator as installed in slot g, with `@vitest/browser` 5.1.0 and `@blazediff/core` 1.10.0 as `package-lock.json` pins them. I read Vitest's `pixelmatch` defaults and its pass rule, and `@blazediff/core`'s antialiasing test ([§2](checks/feature-proof-checks.txt)).
- The switch-ring probe, re-run ([§3](checks/feature-proof-checks.txt)).
- The reading's tables, regenerated from the run's artifacts ([§4](checks/feature-proof-checks.txt)), and its diff images, counted ([§5](checks/feature-proof-checks.txt)).
- The scratch workflow at `f98833fca`, compared with `baselines.yml`, for property 1's environment.
- The gate's runs on `1b4449014` and `d87568e23` ([§6](checks/feature-proof-checks.txt)).
- Every comparator option in the tests and configurations ([§7](checks/feature-proof-checks.txt)).
- RD-89's status sentence against `documentation.md` §6 and other decisions ([§8](checks/feature-proof-checks.txt)).

**Not covered:**

- **The setting with `main` at its head.** Both `chromium` attempts tested `0584d8a8`, which merges `1b4449014` into `818c38a6a` (#407). #412 (`76d414a5d`) reached `main` at 17:22 UTC, after the first attempt started. The re-run reused the same merge. #412 changes no baseline, and its own `verify` passed the visual rows with antialiased pixels excluded. Whether its renderings also pass with antialiased pixels counted isn't read. The pull request is behind `main`. If it is updated before the merge, the next `verify` reads that. I didn't update it.
- **A local visual run.** Visual is CI's, and the devcontainer's antialiased edges differ from the runner's (`repo:RD-13`).
- **Engines.** The visual project is Chromium only, and the setting is a comparator option that no engine reads. No mutation was owed in Firefox or WebKit.
- **Unit 2** (RD-89 property 6, `test-architecture.md`), which isn't on this branch.

## Property by property

| Property | Reading | Evidence |
| --- | --- | --- |
| 1. The reading: eight unmutated jobs with `includeAA: true`, and four mutated jobs with antialiased pixels counted and excluded, in `RD-9`'s environment at RD-23's threshold. Both processor makers. Saved with the diff images read. The scratch workflow and hook are removed before the setting | **Holds.** Run 46697884084 at `f98833fca` has the 12 jobs: `a` to `h` with `includeAA=1`, and `outline-aa`, `outline-no-aa`, `divider-aa` and `divider-no-aa`. They ran on Intel Xeon 6975P-C and Platinum 8573C, and on AMD EPYC 7763 and 9V74, all on image `ubuntu24 20261122.23.1`. The workflow uses `ubuntu-24.04`, `.github/actions/browser` and the actions that `baselines.yml` pins, at the same SHAs. The committed tables are the generated ones. `56174da7a` removes the workflow and the `MX_VISUAL_INCLUDE_AA` hook, and `1b4449014` follows it | [§1](checks/feature-proof-checks.txt), [§4](checks/feature-proof-checks.txt) |
| 2. Agreement: each row has one result and one count in every unmutated job | **Holds.** All 39 rows pass in all 8 jobs. No row fails in every job, so no baseline is stale | [§4](checks/feature-proof-checks.txt) |
| 3 (as amended). With antialiased pixels counted, each mutation fails the row that draws its line. #405's ring, recoloured on the runner's baseline at `456dd60a0`, is counted with them counted and not with them excluded | **Holds.** The colour variant matrix fails with 292 pixels and the divider row with 1,886. The diff images agree: 292 red and 0 yellow, and 1,886 red and 0 yellow. With antialiased pixels excluded, the colour variant matrix has 102 red and 190 yellow, and the divider 1,886 red. The probe re-run gives 136 ring pixels recoloured, 136 counted and 0 excluded. The probe passes Vitest's own defaults (`alpha: 0.1`, `aaColor`, `diffColor`, `diffMask: false`) at threshold 0.01, so it compares as the visual project does | [§3](checks/feature-proof-checks.txt), [§5](checks/feature-proof-checks.txt), [§2](checks/feature-proof-checks.txt) |
| 4. `includeAA: true` in the visual project's one browser configuration, beside the threshold. No mismatched pixel allowed. No row overrides either. The comment names RD-89 and says why. Rows failing in every unmutated job are re-recorded. The gate's `chromium` job passes at the head in two runs | **Holds.** `comparatorOptions: { threshold: 0.01, includeAA: true }` is in `createVisualTestProjects` and nowhere else. No `allowedMismatchedPixels` or `allowedMismatchedPixelRatio` is set, so Vitest's rule allows 0. The only visual row with options passes `screenshotOptions` and no comparator option. The comment names `repo:RD-89` and gives a reason. See reviewer-1 for its accuracy. Nothing needed re-recording (property 2). `chromium` passed in attempts 1 and 2 of run 46699541369 on `1b4449014`, each with `MX_TEST_VISUAL: 1` and 39 visual rows in 10 files. The head's commit changes only RD-89 | [§1](checks/feature-proof-checks.txt), [§6](checks/feature-proof-checks.txt), [§7](checks/feature-proof-checks.txt) |

## The coordinator's checks

| Check | Reading |
| --- | --- |
| RD-89 properties 1 to 4 against the change and the reading | **Hold,** as above |
| The comment states the reason, not a history | **Yes.** It narrates no history. It says what is counted, why, and what the reading found, in the present tense, with one bare decision pointer per paragraph, as `CONTRIBUTING.md` _Comments and JSDoc_ allows. Two of its claims are loose: reviewer-1 |
| No baseline needed re-recording | **Confirmed.** No row failed in any unmutated job, and the gate passed all 39 rows twice with the setting. `main` changed no baseline after the merge base ([§1](checks/feature-proof-checks.txt)). See _Not covered_ for #412 |
| RD-23's remaining clauses are untouched | **Confirmed.** The threshold is 0.01. No allowance is set, so Vitest allows 0 mismatched pixels. No test passes a comparator option ([§7](checks/feature-proof-checks.txt)). RD-23's text gains only the dated note naming RD-89, and its properties are unchanged |
| The status sentence is accurate | **Its content is accurate:** properties 1 to 4 are implemented by #415, property 6 is unit 2's, and property 5 doesn't apply. **Its form departs from §6:** reviewer-2 |

**The reading's last section.** `aa-reading.md` ends with _"Property 3 doesn't hold"_ and _"the scratch workflow and hook stay on the branch until the architect rules"_. That was true when the reading was written. The ruling is in RD-89's amendment and the plan's _Ruling on property 3_. The reading is a dated record, so I don't count this as a finding. A reader who starts from the reading finds the ruling only through RD-89.

## Findings

### reviewer-1 — Tier C: the setting's comment states the classifier's rule and the reading's size loosely

- **Current behaviour:** the comment beside `includeAA: true` says _"The comparator classes a pixel as antialiased when it has a darker and a brighter neighbour"_ and _"Eight runs on GitHub's runner agree with them counted"_. `@blazediff/core` 1.10.0 classes a pixel as antialiased only when three conditions hold. The pixel has at most two of its eight neighbours in its own colour. It has a darker and a brighter neighbour. Its darkest or its brightest neighbour has more than two neighbours of its own colour, in both images. A darker and a brighter neighbour is necessary and not sufficient. The reading is eight jobs of one run, 46697884084, not eight runs. #415's description repeats the first sentence.
- **Why it is a problem:** `CONTRIBUTING.md` _Comments and JSDoc_ asks that a comment's factual claims are checked against the code, and `technical-english.md` asks that a rewrite preserves conditions. A contributor who reads _when_ as the whole rule expects every pixel with a darker and a brighter neighbour to be excluded with `includeAA: false`, such as the edge of a gradient. The conclusion the comment draws is correct: a line one device pixel wide between a darker and a brighter area is excluded.
- **Evidence:** `.scripts/vitest-config.ts` at `d87568e23`, the comment before `createVisualTestProjects`'s `return`. `@blazediff/core`'s `bn` and `En` in [§2](checks/feature-proof-checks.txt). The jobs in [§4](checks/feature-proof-checks.txt).
- **Required property:** the comment states the classifier's condition as a condition that the line meets, not as the whole rule, and names the reading's size as it was taken.
- **Consequence:** none for a consumer. Routing: the implementer.

### reviewer-2 — Tier C: RD-89's status sentence replaces **Unimplemented.**

- **Current behaviour:** `d87568e23` replaces _"**Unimplemented.**"_ with _"Properties 1 to 4 are **implemented** by #415. Property 6 is unit 2's."_
- **Why it is a problem:** `documentation.md` §6 (_A decision's status_) says that the implementer adds _"**Implemented** by #N"_ after the sentence, says which part when the pull request implements only part, and that _"the sentence that it follows stays as written"_. Other decisions keep the earlier sentence: _"**Unimplemented.** … **Implemented** by #340."_ ([§8](checks/feature-proof-checks.txt)). The content is accurate. The record no longer shows that RD-89 was unimplemented before #415.
- **Evidence:** `git show d87568e23 --word-diff -- .plan/decisions/RD-89.md` ([§8](checks/feature-proof-checks.txt)).
- **Required property:** RD-89's status paragraph keeps its earlier status sentence, and the sentence that names #415 and the part it implements follows it.
- **Consequence:** none for a consumer. Routing: the implementer.

## Next

The architect: the acceptance of #415 against RD-89 properties 1 to 4. #409 stays open for unit 2. `verify` passed on `1b4449014`, and the head's run 46704832083 passed as a records-only run. Whether the branch is updated with `main`, so that `verify` reads the setting with #412, is the owner's or the coordinator's call. reviewer-1 and reviewer-2 go to the implementer. This record's commit is `[noci]`.
