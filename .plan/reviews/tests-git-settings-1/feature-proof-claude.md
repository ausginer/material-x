# #959 (Closes #958): feature proof

**Files read at `d58947104`** (`d5894710450f4b26ef8772c58fd29e4567ae7dc3`), the head of `repo/tests-git-settings-1` and of #959, in slot p. The base is `b0ef54058`.

Written by the reviewer on 2026-12-22, on the coordinator's task.

**Governing record:** finding #958 r0, its required property and its two witness runs.

**Verdict: no blocking finding. #959 is accepted at `d58947104`, on the condition that `verify` run [51048283017](https://github.com/ausginer/material-x/actions/runs/51048283017) passes on it.** The run was in progress when this was written. The required property holds, and both witness runs pass at the head and fail at the base as #958 says. One finding, reviewer-1, is tier C and doesn't block.

## Scope

- **Read:** the whole diff, the git calls of the seven files and of the scripts that they start, and the Vitest projects that hold them.
- **From CI:** run 51048283017, a full run on this head. `static`, `docs` and `measurements` had passed. **Pending:** `chromium`, `firefox` and `webkit`. The seven files run in the `chromium` job only.
- **Ran locally:** the seven files, 306 rows, in each configuration below; `oxfmt --check`, `oxlint` and `eslint` on the eight changed files, and the mutator's type check, all clean. The root's type check is read from `static`.
- **Where:** a scratch clone of the head, with slot p's `node_modules`. For the base, the seven files were checked out at `b0ef54058`. No git configuration outside the scratch directory changed.
- **Engines:** the seven files are in the `repo` and `node/mutator` projects, which run in Node.js, and no engine selects them. The mutator's rows that start a browser name Chromium themselves. So the mutations ran once each, and Firefox and WebKit owe this unit nothing.
- **Mutations read from the implementer's record:** none. The pull request gives the two witness runs, and both were repeated here.
- **No baselines proposal is owed:** the unit draws nothing.

## The witness

Failed rows, of 306. The first run has `config`, `ignore` and `attributes` under `XDG_CONFIG_HOME`, with `GIT_CONFIG_SYSTEM` naming that `config`. The second has only `ignore` and `attributes`. `HOME` is unchanged in both.

| File | Rows | First run, base | First run, head | Second run, base | Second run, head |
| --- | --- | --- | --- | --- | --- |
| `coordinator.node.test.ts` | 116 | 116 | 0 | 116 | 0 |
| `entry.node.test.ts` | 33 | 3 | 0 | 2 | 0 |
| `next-id.node.test.ts` | 22 | 22 | 0 | 5 | 0 |
| `release-check.node.test.ts` | 51 | 7 | 0 | 0 | 0 |
| `ci-scope.node.test.ts` | 22 | 16 | 0 | 1 | 0 |
| `cl.node.test.ts` | 25 | 25 | 0 | 23 | 0 |
| `mutator.node.test.ts` | 37 | 37 | 0 | 0 | 0 |
| **All** | **306** | **226** | **0** | **147** | **0** |

With the machine's own settings, the head and the base each pass 306 of 306. The counts are the pull request's.

## Mutations

Each removes one part of the mechanism at the head.

| Mutation | Run | Failed rows |
| --- | --- | --- |
| No `GIT_CONFIG_GLOBAL` | first | 226, in all seven files |
| No `GIT_CONFIG_SYSTEM` | first | 226, in all seven files |
| No `core.excludesFile` | second | 16, in four files |
| No `core.attributesFile` | second | 140, in three files |
| `entry.node.test.ts`: its `git` helper without the environment | first, second | 3, 2 |
| `entry.node.test.ts`: `git init` without the environment | first, second | 0, 0 |
| `entry.node.test.ts`: `entry.sh` in a scratch repository without the environment | first, second | 0, 0 |

The last two survive because the witness's settings don't change what those commands do: `git init` commits nothing, and `entry.ts` only reads objects. Both commands get the environment in the code, as the property asks, and #958 owes no new row.

## Probes

- **Settings that come through `HOME`,** which is how the devcontainer gives them. A `~/.gitconfig` with the witness's settings and more: `init.templateDir` with a failing hook, `init.defaultObjectFormat = sha256`, `init.defaultBranch`, `user.useConfigOnly`, `safe.bareRepository`, `protocol.file.allow = never`, `push.default = nothing`, `color.ui = always` and others of `status`, `fetch`, `log` and `grep`. The head passes 306 of 306, and the base fails 226.
- **Identity:** with `user.useConfigOnly = true` added to the environment, the head passes 306 of 306. So no row needs the name or the email that the machine's configuration gives.

## The points that the implementer named

| Point | Reading |
| --- | --- |
| `entry.node.test.ts` sets the environment for its scratch repositories only | **Right.** Its other rows read this repository, which the property doesn't cover. When git takes a checkout as another user's, `GIT_CONFIG_GLOBAL=/dev/null` makes it refuse a checkout that `safe.directory` allows. Tried on the scratch clone |
| `mutator.node.test.ts` imports `.scripts/scratch-git.ts` by a relative path | **Agrees with the repository's practice:** the package's `vitest.config.ts` imports from `.scripts/` the same way. The lint comment is reviewer-1 |
| `commit.gpgsign=false` stays in two files | **Harmless.** It repeats what the environment gives |
| `/etc/gitattributes` is still read | **Outside the property,** which names the system's configuration file and the user's files. Not probed, because the file is outside the scratch directory |

## Findings

### reviewer-1: the new lint exception gives no reason

- **Tier:** C. It doesn't block.
- **Current behavior:** `packages/mutator/tests/mutator.node.test.ts:21` is `// eslint-disable-next-line import-x/no-relative-packages`, with no reason after `--` and none in a comment beside it.
- **Contract:** [`handoff.md` §A lint error that the autofix leaves](../../../.agents/docs/handoff.md#a-lint-error-that-the-autofix-leaves): "Disable that rule alone, for the smallest range that covers the error, and give the reason in the comment after `--`."
- **Why it is a problem:** a reader can't tell whether the import by path is meant or is left over.
- **Evidence:** the line in the diff. Older exceptions to the same rule, such as the one in `packages/mutator/vitest.config.ts`, give no reason either, so the line follows what the tree has.
- **Required property:** an exception that a unit adds says why the code is right as it is.
