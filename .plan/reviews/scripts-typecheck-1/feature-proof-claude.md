# PR #498 — feature proof of the root program's typecheck (#489)

**Files read at:** `48239d0ce`, the head of PR #498 (`repo/scripts-typecheck-1`), from `origin`, checked out detached in worktree h. The branch's base is `63ccb46fa`. The branch is unchanged.

**Subject:**

- #489 r0, read with `node .scripts/finding.ts 489 r0`: property 1 and its witness, and the witness of `repo:RD-92` property 7 for the root program;
- [the plan](../../scripts-typecheck-1/scripts-typecheck-plan.md), with `checks/reading.txt` and `checks/witnesses.txt`;
- `repo:RD-92` property 7 as edited on the branch;
- the change: the root `Justfile`'s `typecheck` recipe and its comment.

**Verdict: findings.** #489's property 1 and RD-92 property 7's witness hold, and `verify` runs the check with no change under `.github/`. One finding, Tier C: the recipe builds the two Vite plugins twice, where the plan says it builds nothing twice.

## Readings

Each run is in [`checks/runs.txt`](checks/runs.txt): one run each, in worktree h, as `aube exec just typecheck` unless stated. Memory is the peak summed VmRSS of the recipe's process tree, with each `tsrs` process and its working directory, sampled every 100 ms.

1. **The recipe at the head** exits 0 in 11.0 s, at a peak of 1588 MB for the process tree. The root `tsrs` peaks at 1024 MB.
2. **#489's witness, run by this review:** with a type error appended to `.scripts/finding.ts`, the recipe exits 2 at its `tsrs` line and names `.scripts/finding.ts(381,14)`, TS2322. Restored, the recipe exits 0.
3. **Mutations that the record doesn't name,** each a type error appended to a file that only the root program includes:

   | File | Result |
   | --- | --- |
   | `.storybook/docs/cem.ts` | exit 2 at the `tsrs` line, `.storybook/docs/cem.ts(168,14)` TS2322 |
   | `.storybook/docs/ApiTables.tsx` | exit 2 at the `tsrs` line, `.storybook/docs/ApiTables.tsx(159,14)` TS2322 |
   | `vite.config.ts`, a root configuration file | exit 2 at the `tsrs` line, `vite.config.ts(10,14)` TS2322 |

4. **Missing build inputs:**
   - **The manifest.** With the recipe's `build:cem` line removed and `custom-elements.json` deleted, the recipe exits 2 at its `tsrs` line with TS2307 at `.storybook/docs/cem.ts(2,26)`. A missing input fails the check, as the plan's reading 4 says. The `sed` that removed the line also removed two identical `build:cem` lines in other recipes, which `typecheck` doesn't run.
   - **The two Vite plugins.** With the recipe's plugin build line removed and both plugins' `clean:build` run, the recipe exits 0. The package checks build both plugins (reading 5), so the line can be removed without effect: finding reviewer-1.
5. **What the package checks build.** `nx run-many -t typecheck` over the nine packages runs 16 tasks: the nine checks, and the builds of box-quad, core, drag, tproc, vite-custom-element-assets, vite-traits-plugin and size-limit-preset-rolldown. In the project graph, box-quad, core, drag, tproc and material-x have implicit dependencies on `@ydinjs/vite-traits-plugin`, and material-x also on `@ydinjs/vite-custom-element-assets`, through their `project.json` files. The same files have them at `6f55b885d`, the commit the plan read. CI shows the same: `static`'s typecheck step builds both plugins in the package checks, and then again in the recipe's next line, in 706 ms.
6. **From a clean state:** after `just clean-build` removed core's declarations, the plugins' declarations and the manifest, the recipe exits 0 in 17.2 s, at a peak of 1592 MB, and writes the manifest again. This repeats the implementer's witness 3.
7. **RD-92 property 7's witness for the root program:** `tsc` 7.0.2 over the root program exits 1 with TS2345 at `ripple.ts(177,44)`, and the recipe's `tsrs` check passes (reading 1).

## Order and memory (`repo:RD-92`)

- **The root check runs after the package checks, never beside one.** A recipe's lines run one after another, and `nx run-many` returns only when its tasks end. In reading 1, the last package-check `tsrs` was sampled at 6274 ms, and the root `tsrs` from 9407 ms to 10848 ms. In reading 6, the last package-check `tsrs` was at 11151 ms and the root one from 15116 ms. No sample had more than one `tsrs` process alive.
- **The root check's memory:** a peak of 1024 MB, the plan's reading 1 (1029 MB and 1022 MB). That is below material-x's own check, 1153 MB in the plan's reading. Run alone, it doesn't raise the recipe's peak above what the package checks already reach. The process tree's peak, 1588 MB, includes Nx and the package checks. This review didn't attribute it to a phase.
- **The builds that run between them,** the plugins' `tsdown` and the manifest's analyzer, also run after the package checks and before the root check, and RD-92's reason concerns checks running together. The plan's claim holds.

## `verify` without a change under `.github/`

- `verify.yml` at the head runs `aube exec just typecheck` in `records` (line 111, reduced runs) and in `static` (line 211, full runs). The pull request changes no file under `.github/`, `.agents/docs/` or `.claude/`.
- **Run [47328269011](https://github.com/ausginer/material-x/actions/runs/47328269011) on `48239d0ce`, a full run:** `static` passed. Its `just typecheck` step runs the package checks, the plugin build line, `build:cem` and `tsrs -p tsconfig.json --noEmit`, in 11.4 s from 11:48:51.85 to 11:49:03.29. `scope`, `system-deps`, `docs` and `measurements` passed, and `records` and `deploy` were skipped. `chromium`, `firefox` and `webkit` passed, and `verify` passed.
- **The reduced run** wasn't observed: the head isn't `[noci]`. `records` runs the same command. The plan's readings put the addition at about 15 s there, and `static`'s step took 11.4 s in all. `records`'s limit is 10 minutes.

## Findings

### reviewer-1 — Tier C: the recipe builds the two Vite plugins twice

- **Finding:** the recipe's second line, `nx run-many -t build --projects=vite-custom-element-assets,vite-traits-plugin --skipNxCache`, builds two packages that its first line has just built.
- **Current behaviour:** the package checks' `^build` follows the implicit dependencies in the packages' `project.json` files, so the first line builds both plugins (reading 5). The second line builds them again, in 706 ms in CI and 1.4 s to 1.7 s locally. With the second line removed and both plugins cleaned, the recipe passes (reading 4).
- **Why it is a problem:** the plan's mechanism, item 3, says the recipe _"writes every input that the program reads, and builds none twice"_. It rejects `_package-builds` as a prerequisite because it would build packages twice. Reading 5 and reading 7 of the plan say that no package depends on the two Vite plugins, and the recipe's comment and the pull request's description repeat it: _"The package checks build box-quad, core, drag and tproc"_ and _"nothing is built twice"_. The duplicate build costs about a second in each job. The record and the comment misstate which line writes which input, and the comment says a maintainer can rely on that.
- **Evidence:** reading 4 and reading 5; `static`'s log in run 47328269011, job 145025242937, where `@ydinjs/vite-traits-plugin:build` and `@ydinjs/vite-custom-element-assets:build` run in the package checks and again in the next line.
- **Required property:** the recipe builds each input of the root program once, and its comment and the plan's readings name the line that builds each input.

## Notes

- **The implementer's witness 2** names line 380 of `finding.ts` and this review's run names line 381. The two runs appended to different texts of the file, before and after the merge. It isn't a discrepancy in the recipe.
- **`just lint` already runs material-x's `build:cem`** in `static`, before `just typecheck` (line 445 of the job's log), so the manifest is built twice in `static`. The recipe needs its own line, because `records` and a local `just typecheck` don't run `lint` first. This isn't a finding.
- **The RD-92 edit** says that property 7's second sentence names the check, and that the third names the projects, and it does both. The new bullet comes before _"Vitest can run it."_, whose _it_ now follows the bullet about the root program. It still means the declaration projects' checker.

## Scope

**Covered:**

- the recipe and its comment, the plan's readings and mechanism, RD-92 property 7's edit, and `verify.yml`'s two jobs that run the recipe;
- #489's witness, three type-error mutations that the record doesn't name, and two missing-input mutations;
- a run from a clean state;
- the order of the checks and the root check's memory, sampled;
- `static`'s log on the head.

**Not covered:**

- a reduced `verify` run;
- the type-aware rules of the root `oxlint` run, which the plan leaves out;
- whether `handoff.md` should tell an implementer to run the root recipe, which the plan proposes as a separate item.

**Left behind:** the build outputs in worktree h, which git ignores. The untracked copy of #492's review record in h was removed, after this review compared it with the copy committed on `material-x/badge-1`.
