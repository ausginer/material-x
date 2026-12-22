# The layout of `.scripts/`

**Status: decided 2026-12-22 as [`repo:RD-224`](../decisions/RD-224.md). Step 1 is implemented by #963, and steps 2 and 3 are not.** `RD-224` has the rule, the folders, the table from old to new and the reasons. This plan has the steps, what each must watch, its checks, and the two questions with the owner's answers of 2026-12-22. For #955.

**Three steps, each with its own pull request.** Step 1 moves the files. Step 2 removes what is unused and what is written more than once. Step 3 splits `vitest-config.ts`, and is a work item of its own. The owner merges steps 1 and 2, because step 1 changes `.github/`, `.claude/`, `.agents/docs/` and `CONTRIBUTING.md`, and step 2 changes files under `.scripts/coordinator`.

## The order against the open units

1. **#943 is on `main`,** merged 2026-12-22 as `b0ef54058`, with `coordinator-arm.ts` and the check of the reserved paths.
2. **#958 before step 1,** as the coordinator plans it. It changes how seven test files run git, and step 1 moves six of them. Neither order loses anything. The one that goes second starts from `main` with the other in it, and they don't run at the same time. After the move, #958's witness is run again (see [Checks](#checks)). A module that #958 adds to `.scripts/` isn't in `RD-224`'s table, and property 4 there gives its folder.
3. **#932 also before step 1.** It adds `packages/oxlint-plugin/vitest.config.ts`, which imports the old path, without a conflict. It also conflicts with the move in the root `Justfile`, where both change neighbouring lines of `lint`. After the move, #932 would need a resolution and a recheck.
4. **`material-x/child-context-1`,** which is stacked on #932, takes `main` after #932 merges and before step 1 does. Otherwise it gets the same conflict in the `Justfile`.
5. **Step 1** starts on `repo/scripts-layout-1`, after it has merged `main` with #958 and #932 in it.
6. **Step 2** starts on a new branch from `main` after step 1 merges.

If the owner holds #932, step 1 may go first. #932 then resolves the `Justfile` and changes its one import.

**No other open unit waits.** #947 changes `architecture.md` too, elsewhere in the file. Git carries a change of a moved file to its new path. A branch that adds an import of an old path fails `verify` in the merge queue, so it can't break `main`. `proto/signals-1` has four such files, and needs the table when somebody takes it up again.

## Step 1: the move

**Boundary.** Files move by `RD-224`'s table, paths follow them, `finding.sh` is added, and `.scripts/shared/` becomes owner-reserved (item 6). No other logic, name or behaviour changes, and `call-graph.ts` isn't touched. The formatter's line breaks and the import order that lint asks for are part of the step.

1. **The files,** and the paths in them.
2. **The callers:** the root's and the packages' `Justfile`s, the `tsdown`, `vite` and `vitest` configurations, the `package.json`s of the root, `macros` and `vite-traits-plugin`, `tests/support/build-package.node.ts` in drag and material-x, `.zed/tasks.json`, `verify.yml` and `release.yml`, and the comment in `.oxlintrc.json`. `tokens.yml`, `codecov.yml`, `tsconfig.json`, `.gitattributes`, `.claude/settings.json` and `.devcontainer/` need no change.
3. **`finding.sh`,** executable, in the form of `entry.sh`. The usage text and the doc comment of `finding.ts` name it, and its tests run through it, as those of `entry` and `next-id` run through theirs.
4. **The fixtures of three tests.** `entry`, `next-id` and `coordinator` copy the scripts into a scratch repository by file name. They copy the wrapper and the whole folders that it needs, `shared/` included, so that step 2's new module needs no change there.
5. **The documents:** `CONTRIBUTING.md` (four places in its text, and a row in its change record for `finding.sh`), `findings.md`, `releasing.md`, `coordinator-setup.md`, `test-architecture.md` and the skill `test-component`. `architecture.md`'s tree gets one line for each folder and the rule for the root. They go with the move and not in a pull request of their own, because their paths are wrong in every commit between the two.
6. **The reserved list,** by Q1's answer and [`repo:RD-96`](../decisions/RD-96.md) property 3.2, in the two places that state it:
   - **`coordinator-arm.ts`:** its reserved paths have everything under `.scripts/shared/`. The row _"should refuse each owner-reserved path, a moved one and one that is not ASCII included"_ has `.scripts/shared/lock.ts`, and fails without the new pattern.
   - **`coordinator.md` §Arm a pull request,** item 2 of the owner-reserved pull requests: `.scripts/shared/` is among the folders. The text after its lists doesn't change.

   It is in this step and not in step 2, because `coordinator.sh` runs `lock.ts`, which this step moves to `shared/`. So no commit on `main` has a `shared/` that isn't reserved.

7. **The records:** the status sentences of `RD-224`, of `RD-96`'s amendment for this step, and of this plan. The pull request says `Refs #955`.

### What a search and replace gets wrong

- **A root computed as `'..'`, without a slash:** `entry.ts`, `next-id.ts`, `oxlint-migrate.ts`, and the tests of `entry`, `next-id` and `coordinator`. The others write `'../'`.
- **`entry.ts` with the wrong root passes CI's two calls.** `entry.sh --duplicates` and `--frozen` then read no document, print their good result and exit 0. The rows of `entry.node.test.ts` fail, and `entry.sh repo:RD-1` finds nothing.
- **Text that looks like a relative path and isn't one:** the page links `../../` in `docs-api.ts`, and the `./` in `createSourcePath`.
- **The old path can hide in `verify.yml`'s `records` job,** which runs only for a `[noci]` head. It names `entry.node.test.ts` by its path.

### Checks

`verify` on the head, and these, which `verify` doesn't decide:

| Check | Expected |
| --- | --- |
| `vitest list --filesOnly --json` with `MX_TEST_ENGINES=chromium,firefox,webkit,safari` and `MX_TEST_VISUAL=1`, before and after | the same pairs of project and file, except the nine moved tests of `repo` |
| each `.scripts/<path>` that a tracked file outside `.plan/` and `m3-spec/` names | it exists, except `finding.ts` in `CONTRIBUTING.md`'s change record, and `coordinator-new.ts`, a made-up name in a row of `arm` |
| `entry.sh repo:RD-1`, `next-id`'s rows, `finding.sh` with an issue that is a finding, `coordinator.sh status` | the entry, green, the finding, one line of JSON |
| `arm`'s row of reserved paths, with `.scripts/coordinator/coordinator.ts` and `.scripts/shared/lock.ts` in it | both refused, as owner-reserved |
| the imports of `coordinator/` and `shared/` | as `RD-224` properties 5 and 7 say |
| the two runs of #958's witness, when its repair is on `main` | every row passes |
| `just size-reading` and `just size-report` | a reading and a report. The `measurements` job isn't among the jobs that `verify` requires |
| `just release-check box-quad` | exit 0. `release.yml` runs only at a release |
| `just oxlint-migrate` | `.oxlintrc.migrated.json` is unchanged |
| `just debug <file>`, `just docs-dev` until it is ready, `zed-test.sh` with one test, `dura-prune.sh --dry-run`, and `link-tsserver.ts` | each does what it did |
| `git diff` against the merge base, under any `.plan/` | only `RD-224`, `RD-96` and this folder, and the unit's review |

### While sessions run

- **Nothing has to stop.** Each slot has its own copy, so a slot changes only when it merges `main`. `cl.sh` and `clear-session.sh` aren't touched. A `coordinator.sh wait` that runs during the owner's pull has loaded its code already, and the next call starts the new code through the same path.
- **A slot merges `main` between two runs,** not during a build, a test run or a dev server. A dev server that was running is started again.
- **One command changes for a session that read its instructions before the move:** `node .scripts/finding.ts`. It fails with a missing module, and `.scripts/finding.sh` replaces it.
- **`dura-prune.sh` is named by no recipe, setting or document.** Whoever types it uses `.scripts/dev/dura-prune.sh` from then on.

## Step 2: the cleanup

**Boundary.** Nothing that a command prints, and no exit status, changes, except as item 3 says. The pull request says `Closes #955`.

1. **`utils.ts` becomes `shared/root.ts`,** which exports the root alone. `cache`, `cssCache`, `JSONModule`, `createSourcePath` and `escapeTemplateLiteral` have no user, and are deleted. `materialXRoot`, `src`, `execPattern` and `JSModule` are used only by `build/css/`, and move there.
2. **The root is computed once** (`RD-224` property 8). Today these compute it: `utils.ts`, `entry.ts`, `next-id.ts`, `release-check.ts`, `size-reading.ts`, `exact-versions.ts`, `oxlint-migrate.ts`, `build.ts`, `copy.ts` and `images.ts` of `m3-spec/`, and five tests. `vite-plugins.ts` does too, and item 6 deletes it.
3. **One module in `shared/` runs a program and collects its output.** The nine wrappers that exist are all replaced by it, the coordinator's two included. It has these properties:
   - It resolves with the exit status, both outputs and the error, and doesn't reject. A second form rejects unless the status is 0.
   - **"No exit status" is told apart from every status:** the program didn't start, was killed, ran out of time or printed more than 64 MiB. No caller reads it as an answer. `next-id.ts` does today: it turns such a failure of `git grep` into 1, which there means "no match", and could then hand out a number that is in use. That is the one change of behaviour, and it gets a row.
   - The working directory and a time limit are the caller's.
   - It imports only Node.js's built-in modules.
   - What a caller says when a program fails stays the caller's. `finding.ts` and `coordinator-github.ts` print the program's message, or the error's when the program printed none. `coordinator-checkout.ts` passes `--no-optional-locks`. `coordinator-arm.ts` tells status 1 of `git merge-tree` from every other failure. `size-reading.ts` reads the output of a program that failed.
4. **Not among the nine, and unchanged:** the calls that pass the terminal through (`storybook.ts`, `oxlint-migrate.ts`, `package-files.ts`), `lock.ts`, and the tests' own helpers, which must not run through the code that they test.
5. **Deleted:** `call-graph.ts` with the recipe `calls`, and the proxy from `/api` to `localhost:52187` in `vite-config.ts`. Nothing in the repository listens on that port or names it.
6. **Also deleted, by Q2's answer:** `ce-hmr.ts`, `vite-plugins.ts`, and the import and the entry of `constructCustomElementsHMR` in `vite-config.ts`. Nothing else uses them.

**Checks:** step 1's table again, without its last row. A new test of the shared module has a row for a status other than 0, a program that doesn't exist, a time limit, and output over the limit. A row of `next-id` has a `git grep` that is killed, and expects that no number is handed out; it fails when that failure is read as 1. No call of `execFile` is left outside `shared/` and the tests.

## Step 3: `vitest-config.ts`

A work item of its own, with its own plan, after step 2. The coordinator opens its issue. Two conditions hold for it whatever its design is: the listing of step 1's first check is unchanged, and so are the names of the projects, which `verify.yml`, the recipes and the skills select by.

## The owner's answers

The owner answered both questions on 2026-12-22, as the coordinator relayed the same day. No question is open. The questions are as they were asked.

**Q1: (a), `.scripts/shared/` is owner-reserved.** Step 1 item 6 carries it. **Q2: (a), both files are deleted.** Step 2 item 6 carries it.

**Q1. Who merges a change of `.scripts/shared/`?** #943 reserves the coordinator's code for you, because that code decides which pull requests the coordinator may arm. After step 2, it reads GitHub and git through the module in `shared/`, which isn't reserved. A pull request that changes that module could then be armed by the coordinator, and change what the check reads.

- **(a) Reserve `.scripts/shared/` too. Recommended.** You merge the few pull requests that touch it. It is one more pattern in `coordinator-arm.ts`, a word in `coordinator.md` and an amendment of `RD-96`.
- **(b) The coordinator's code keeps a wrapper of its own.** Nothing new is reserved, and there are two wrappers and not one.
- **(c) Leave it.** The feature proof is then the only guard.

**Q2. What happens to the hot replacement of custom elements, `ce-hmr.ts` and its plugin?** You put them in `build/`, but they do nothing today. The plugin looks for `@ydinjs/core/element.js` in a module's path, and Vite gives it the real path, `packages/core/element.js`. With material-x's Vite configuration, the replacement code was in no served module, before the move and after it. Storybook loads the same configuration. I didn't run it in Storybook.

- **(a) Delete both files in step 2. Recommended.** Nothing changes for you, because nothing works now.
- **(b) Repair it,** in a unit of its own. An edit of a component would then replace it in the open page. I don't know when it last ran, and it replaces `customElements.define`, so it needs a check in the browser first.
- **(c) Leave it as it is.**

## Readings

[`checks/trial.txt`](checks/trial.txt) has the results, and [`probes/move.mjs.txt`](probes/move.mjs.txt) the script that moved the files. The script is evidence. It has the errors that are listed above, and the implementer doesn't start from it.
