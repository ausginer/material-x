# #963 (Refs #955, step 1): feature proof

**Files read at `bc28dd05e`** (`bc28dd05eac1d27454921a60359503f748e111ab`), the head of `repo/scripts-layout-1` and of #963, in slot d. It holds `main` at `4cae95967`, which is also its merge base, so the diff against `main` is the whole unit.

Written by the reviewer on 2026-12-22, on the coordinator's task.

**Governing records:** [`repo:RD-224`](../../decisions/RD-224.md), [`repo:RD-96`](../../decisions/RD-96.md) property 3.2 as this branch amends it, and step 1 of the [plan](../../scripts-layout-1/scripts-layout-plan.md#step-1-the-move). Steps 2 and 3 aren't in the unit.

**Verdict: no finding. #963 is accepted at `bc28dd05e`, on the condition that `verify` run [51071711045](https://github.com/ausginer/material-x/actions/runs/51071711045) passes on it.** The run was in progress when this was written. The files are where `RD-224` puts them, no path that names one was left behind, the commands that ran here answer as they did except for what the plan changes, and `.scripts/shared/` is owner-reserved in the code and in the document.

## Scope

- **Read:** the whole diff against `main` outside `.plan/`, the plan, `RD-224` and the amendment of `RD-96`. The unit's `checks/trial.txt` and `probes/move.mjs.txt` weren't read: they are evidence of the plan, and nothing runs them.
- **From CI:** run 51071711045, a full run on this head. `static`, `docs` and `measurements` had passed, and `records` and `deploy` were skipped. **Pending:** `chromium`, `firefox`, `webkit` and the verdict.
- **Engines:** this review started no browser test, as the coordinator asked. The unit's tests are in the `repo` and mutator projects, which run in Node.js, so each mutation ran once. What the move could change for the browsers is the test configuration that they load, and the three pending jobs read it.
- **Mutations read from the implementer's record:** none.
- **Read from the implementer's record and not repeated:** `just docs-dev`. CI's `docs` job passed with `docs-build` and `docs-smoke`, which run the same `storybook.ts`, `storybook-theme.ts` and `docs-api.ts`.
- **Not run:** the debug mode of `zed-test.sh`, whose file didn't change; `release.yml`, which runs only at a release; Safari; `coordinator.sh` `edit`, `wait` and `arm` on the real files and pull requests; and `next-id.sh` with a family that it hands out, because it would reserve a number.
- **No baselines proposal is owed:** the unit draws nothing.

## The contract

| Requirement | Reading |
| --- | --- |
| `RD-224`'s table, and property 3, a file keeps its name | **Holds.** Every file in the table is at its new path, and `call-graph.ts` is in the root, as the table says for step 1 |
| Property 4: tests and fixtures with what they test, and `scratch-git.ts` in `vitest/` | **Holds.** Only tests import `scratch-git.ts`, from the root, three folders and the mutator |
| Properties 5 and 7: the imports | **Hold.** `coordinator/` imports itself, `shared/lock.ts` and Node.js's modules. The modules of `records/` and `shared/`, `ci-scope.ts` and `release-check.ts` import only Node.js's modules and each other, except for rolldown in `release-check.ts`, as before the move: a type, which is erased, and an import that runs only after the install. `shared/` imports from no other folder |
| Property 6: a wrapper only starts its code | **Holds.** `finding.sh` is executable and has the form of `entry.sh`. Its tests run through it |
| Property 9: records keep the old paths | **Holds.** Under any `.plan/`, only `RD-224`, `RD-96` and the unit's folder change |
| Every path that names a moved file | **Holds.** Of the 48 distinct `.scripts/` paths in tracked files outside the records and `m3-spec/`, those that don't exist are patterns, the made-up `coordinator-new.ts`, `finding.ts` in two rows of `CONTRIBUTING.md`'s change record, and `.scripts/flattener` in `trait-flattener-plugin.md`, which `main` doesn't have either |
| The roots that are computed from a file's own place | **Hold.** Each one in a moved file is one level deeper. The page links in `docs-api.ts` didn't change, and are right as they are |
| `.scripts/shared/` is reserved in the code | **Holds.** `RESERVED` has it, and the prefix `coordinator` covers the folder of that name |
| `.scripts/shared/` is reserved in the document | **Holds.** `coordinator.md`'s item 2 lists the same paths as `RD-96` property 3.2 |
| The documents and the status sentences | **Hold.** The plan's documents name the new paths, `architecture.md` has each folder and the rule for the root, and the three records name #963 |
| The lint exception in `mutator.node.test.ts` | **Holds,** and resolves reviewer-1 of [#959's proof](../tests-git-settings-1/feature-proof-claude.md). Without the line, ESLint reports the import. It proposes a name in `@ydinjs/material-x-workspace`, the root's own package, which isn't in `node_modules` |

## Behavior, against `main`

`main` was checked out at `4cae95967` in a scratch worktree, and each command ran in both trees.

| Command | Result |
| --- | --- |
| `entry.sh` with `repo:RD-1`, `repo:RF-1`, `drag2:D-210`, a bare address, no argument, `--duplicates` and `--frozen` | the same output and exit status |
| `next-id.sh` with a frozen family, an unknown scope and no argument | the same |
| `coordinator.sh` with no argument, an unknown command and `status` | the same |
| `finding.sh 958` and `958 r99`, against `node .scripts/finding.ts` | the same |
| `finding.sh` with a wrong form | the same exit status, and the usage line names `finding.sh`, as the plan says |
| `dura-prune.sh --dry-run` | the same last two lines |
| `css/debug.ts` on `src/button/styles/size/main.css.ts` | the same output |
| `vitest list`, four engines and the visual rows | 1239 pairs of project and file in each, and only the nine moved tests differ |

On the head alone:

- **`release-check box-quad`, `exact-versions.ts`, `docs-api.ts` and `zed-test.sh` with one test** exit 0.
- **`oxlint-migrate`** leaves `.oxlintrc.migrated.json` as it is.
- **`link-tsserver.ts`** replaces the file by a new one and doesn't write into the old one.
- **`size-reading` and `size-report`** ran in CI's `measurements` job. In its comment, no size differs from the base.

## Tests and mutations

The `repo` project passes 517 of 517 rows, and the mutator's tests 37 of 37. `oxfmt --check` passes on the changed files that it formats, and `git diff --check` is clean. A scratch script found the file of each of the 102 relative links in the changed Markdown files, and didn't check their anchors. Lint and the type checks are read from `static`.

| Mutation | Failed rows |
| --- | --- |
| `coordinator-arm.ts`: `shared\/` removed from `RESERVED` | the row "should refuse each owner-reserved path, a moved one and one that is not ASCII included" |
| `coordinator-arm.ts`: `coordinator\.` in place of the prefix `coordinator` | the same row |
| `entry.ts`: the root as `'..'` | 25 of `entry.node.test.ts` |
| `next-id.ts`: the root as `'..'` | 4 of `next-id.node.test.ts` |
| `finding.sh`: only the first argument passed on | 7 of `finding.node.test.ts` |

The two mutations of `RESERVED` ran with that row alone selected.

**#958's witness, run again after the move.** The seven files that make git repositories ran with hostile git settings: signed commits with a program that fails, a hook that fails, `autocrlf`, and an ignore file and an attributes file that match everything. The first run has all of them, and the second only the two files.

| Tree                           | First run       | Second run      |
| ------------------------------ | --------------- | --------------- |
| The head                       | 306 of 306 pass | 306 of 306 pass |
| With `SCRATCH_GIT_ENV` emptied | 226 fail        | 207 fail        |

## Findings

None.

## Not findings

- **The comment of `just debug` in the root `Justfile` is wrong, and was before this unit.** It says that the path is relative to `packages/material-x/src`. `debug.ts` reads a path from there only when it starts with `src/`, and any other path from the repository's root, so `button/styles/size/main.css.ts` isn't found. Tier C, for the architect, if it is worth an issue.
- **`architecture.md` says that the root holds only commands, and `call-graph.ts` is still there.** `RD-224`'s table keeps it until step 2 deletes it, so the sentence is ahead of the tree by one step.

## Recheck of the merge with #969, at `202d146a9`

**Files read at `202d146a9`** (`202d146a979267888ffe95c1fd8d6a7cbb2ee270`), in slot d, on 2026-12-22, on the coordinator's task. It merges `origin/repo/firefox-page-crash-1` at `2f22b59b6` into `5d87888b8`, and it wasn't pushed when I read it. The recheck covers the merge alone.

**Verdict: no finding. The merge is accepted at `202d146a9`, on the condition that the full `verify` run that starts at its push passes.** `reviewer-1` of [#969's proof](../firefox-page-crash-1/feature-proof-claude.md) is closed.

**The merge brings what #969 has, and nothing else.** Both sides have `main` at `4cae95967` as their base. Against `5d87888b8` the merge changes the 20 files of #969. No file is at `.scripts/vitest-config.ts`. Git's own merge of the two sides differs from the commit in three places, which are the hand edits:

| Hand edit | Reading |
| --- | --- |
| The comment at the setting in `.scripts/vitest/vitest-config.ts` | **Right.** It closes `reviewer-1`, below |
| The same sentence in the table of the [reading](../../firefox-page-crash-1/firefox-page-crash-reading.md) | **Right** |
| The import in `probes/project-change.config.ts` | **Right.** It names `.scripts/vitest/vitest-config.ts`. The probe loads, and without the edit it couldn't. `RD-224` property 9 keeps old paths in records, and this path is code that runs |

- **The reading and `checks/repair.txt` still name `.scripts/vitest-config.ts`.** That is property 9, and `RD-224`'s table translates the path.
- **The setting is the same as #969's** in the file at its new path. The two files differ otherwise only in their imports and in that comment.

### The setting works at its new path

- **Every Firefox project has it.** I loaded the root configuration: the seven Firefox projects of `material-x`, `core`, `box-quad` and `drag` have the preference off, and no Chromium or WebKit project has it. The site's Firefox rows start Firefox without Vitest's provider, as #969's proof says.
- **The forced order,** with `PROBE_HOLD=300` and `open-pages.ts 20` in Firefox:

| Tree                | Result                                             |
| ------------------- | -------------------------------------------------- |
| The merge           | `OPENED 20 no crash, 40 files held 300 ms`, exit 0 |
| The setting removed | `OPENED 1`, a crash, exit 3                        |

### `reviewer-1` of #969 is closed

The comment and the reading now say that Vitest mocks a module through Playwright's request interception. `createMocker` in `@vitest/browser-playwright` registers a route for each mock and fulfills it. In Firefox's protocol log of `disposable-drag-stack`, `Browser.setRequestInterception` and `Network.fulfillInterceptedRequest` are there, and the file passes, 10 rows and 1 skipped. No other file of `.scripts/`, `.agents/` or the unit's record has the wrong sentence. Only the description of #969 on GitHub still has it.

### What ran, and what is left

- **The `repo` project** passes 517 of 517 rows. `oxfmt --check` and `oxlint` pass on the changed files, and `git diff --check` is clean. The root's lint and typecheck are read from the implementer's report, and `static` reads them after the push.
- **Mutations repeated in the three engines:** none. The one mutation is of a setting that only Firefox has. **Read from the implementer's record:** none.
- **Other sessions ran browser tests on this machine at the same time.** The two results of the forced order don't depend on time.
- **The conditions of the two earlier verdicts are met:** run 51071711045 passed on `bc28dd05e`, and run 51083721989 passed on `a21657c48`, their `firefox` jobs included.
- **Left:** `verify` on the pushed head, with its `chromium`, `firefox` and `webkit` jobs, and none of them has read the merge.
- **Left, if #963 merges with #969's commits in it:** #963's description says `Refs #955` and nothing of #941, which #969's description closes.

## Recheck of the merge with `main`, at `2103f65c7`

**Files read at `2103f65c7`** (`2103f65c7b60eb1444bd33e83be7b0f3e9cf9cc7`), in slot d, on 2026-12-23, on the coordinator's task. It merges `main` at `c0c661a77` into `13e7b445b`, and it is #963's head. The recheck covers the merge alone.

**Verdict: no finding. The merge is accepted at `2103f65c7`, on the condition that `verify` run [51298742719](https://github.com/ausginer/material-x/actions/runs/51298742719) passes on it.** When this was written, `static` and `docs` had passed, and `measurements`, `chromium`, `firefox` and `webkit` were in progress.

**What `main` brought** since the merge base `4cae95967`: #961, #962, #965, #968, #969, #971, #972 and #980. #959 was already in that base, so the branch had it. The task names #959 and doesn't name #965, which changes `architecture.md`.

### The implementer's claims

| Claim | Reading |
| --- | --- |
| The branch's version stands in the three conflicted files | **Holds.** Git's own merge of the two parents differs from the commit in three files, and only by the conflict markers and `main`'s side |
| No other file was changed by hand | **Holds.** `main`'s patch without #969's files and the merge's patch are the same, except for the line numbers of two hunks in `architecture.md`, where the branch had added lines above |
| Nothing that `main` brought names an old path outside `.plan/` | **Holds.** No line that the merge adds outside `.plan/` has `.scripts` in it. In the whole tree outside `.plan/`, the old names left are those of `call-graph.ts`, which is still in the root, and two rows of `CONTRIBUTING.md`'s change record |

- **Nothing of #969 is lost.** Against `main`, its record differs in the two hand edits that the section above accepts. `vitest-config.ts` differs in its imports and in the comment at Firefox's setting.
- **In `.plan/`, `main` brought five old names:** `finding.ts` in four review reports and `entry.node.test.ts` in one. They stay, by `RD-224` property 9.

### Dependence on the old layout that no path shows

**None found.**

- **Under `.scripts/`, `main` changed only `vitest-config.ts`,** by #969. It added no script, and changed no `Justfile`, workflow, package manifest, test configuration or skill, so no new file needs a place in `RD-224`'s table.
- **The projects' file patterns find `main`'s new tests.** `vitest list` has `tooltip-description.browser.test.ts` and `useChildContext.browser.test.ts` in `browser/material-x`.
- **The tests that `main` added or changed for the build plugins and for the lint configuration** take nothing from `.scripts/`, and pass here.
- **The probes that `main` brought** name no script. Those that say how to run them start in a package or take a checkout as an argument.
- **`architecture.md` has both changes:** the branch's text on `.scripts/`, and #965's text on the kinds of components.

### What ran, and what is left

| Command, on the merge | Result |
| --- | --- |
| `just _test-builds` | exit 0 |
| The `repo` project | 517 of 517 pass |
| The node projects of `vite-traits-plugin`, `macros`, `oxlint-plugin` and `mutator` | 719 of 719 pass |
| `main`'s two new browser files, in Chromium | 57 of 57 pass |

- **Lint, formatting and the type checks** are read from `static`, which passed on this head.
- **Mutations repeated in the three engines:** none, because the merge has no code of its own. **Read from the implementer's record:** none.
- **Not run locally:** Firefox, WebKit and the rest of the suite in Chromium. The pending jobs read them.
- **No baselines proposal is owed:** the merge draws nothing that `main` doesn't.
- **The last point that the section above left is closed:** #969 is on `main` and #941 is closed, so #963's description doesn't need to name it.

## Recheck of the second merge with `main`, at `29ee7dfd9`

**Files read at `29ee7dfd9`** (`29ee7dfd94056a38223fe2fb12afc37be540bdb6`), in slot d, on 2026-12-23, on the coordinator's task. It merges `main` at `be900149d` into `b5764bf34`, and it is #963's head. The recheck covers the merge alone. `main` brought one commit since the merge base `c0c661a77`: #970, ten files.

**Verdict: no finding. The merge is accepted at `29ee7dfd9`, on the condition that `verify` run [51306481559](https://github.com/ausginer/material-x/actions/runs/51306481559) passes on it.** It had given no result when this was written.

| Question | Reading |
| --- | --- |
| Is #970's text whole? | **Yes.** Nine of its files are `main`'s blobs. In `CONTRIBUTING.md`, the lines that the merge adds and removes against the branch are the ones that #970 adds and removes on `main` |
| Do #963's paths stay? | **Yes.** The lines that the merge adds and removes against `main` are the ones that #963 had against `c0c661a77`. `CONTRIBUTING.md` is the only file that both sides changed |
| Does anything of #970 name an old path? | **No.** No line that it adds has `.scripts` in it. Its one `utils.ts` is `menu/utils.ts`, a component's module |

- **The conflict:** the resolution differs from Git's own merge only by the removed markers and the place of #963's row. The Change record keeps #970's five rows of 2026-12-22 in their order, and #963's row of the same date comes after them.
- **No link depends on the merge.** #970 changes no heading in `CONTRIBUTING.md` or `.agents/`, and #963 adds no link to an anchor of `CONTRIBUTING.md`.
- **The old names left in `CONTRIBUTING.md`** are the two in rows of the Change record that the section above names.

**What ran:** `oxfmt --check` passes on `CONTRIBUTING.md` and `attribute-vs-state-styling.md`, and `git diff --check` is clean. No test ran and no mutation was repeated, because the merge brings only Markdown. No baselines proposal is owed. #970's rules themselves aren't reviewed here.
