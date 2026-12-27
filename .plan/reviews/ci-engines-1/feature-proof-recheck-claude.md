# Recheck: `verify`'s three modes (#1127, #1128)

Read at `9d9ee1f1e` on `repo/ci-engines-1`, 2026-12-26: the changes since `a489cdb6d`, which the [feature proof](feature-proof-claude.md) read.

**Verdict: accepted, with no finding left, on the condition that run 51962027475 passes.** It is the full run on this head, and it was in progress. It takes the place of run 51960482129, whose `chromium`, `firefox` and `webkit` were cancelled, so that run gives no reading of the three.

## The two findings

- **proof-1 is repaired.** Two rows in `ci-scope.node.test.ts` fix the order. Each of the two mutations of the feature proof, made again here, now fails exactly the row written for it. The 139 tests of `ci-scope` and `verify-workflow` pass without a mutation.
- **proof-2 is repaired** by `e42c667a5`. The text now says _"except `records`"_, and that a reduced run has `records` alone, which is property 1.

Nothing else changed but records. `verify.yml`, `ci-scope.ts` and the coordinator's scripts are as the feature proof read them. No browser file is affected, and there is no mutation for the three engines.

## The marker in the subject of `4426f1b63`

**It changes nothing for the queue's run or for `main`'s push run of #1128.**

- **The squash commit doesn't have the branch's messages.** The repository's settings are `squash_merge_commit_title: PR_TITLE` and `squash_merge_commit_message: BLANK`. #1110, #1112, #1122 and #1125 had 11 commits with the marker between them, and none of their four commits on `main` has it. The title of #1128 has no marker.
- **`scope`'s decision was run on such a squash commit,** made locally with the tree of `9d9ee1f1e` on `main`'s head. The answers of GitHub's API were given: a full run on `main`'s head, and for the push run also the queue's on the commit itself.

  | The commit's message | The queue's run | `main`'s push run |
  | --- | --- | --- |
  | The title alone, as the settings give it | _full_ | _chromium_ |
  | The title and the branch's messages | _full_ | _reduced_ |

- **On the pull request it changed nothing either.** On `4426f1b63` itself, `scope` gives _full_, because the range has the workflow and the scripts.

## Outside this unit

The unit causes neither of these, and neither blocks. Both are for the architect.

- **A marker in the title of a pull request that changes source takes the deployment from `main`.** The second row above shows how: the queue's run is full, and then the push run finds its own commit verified and is _reduced_, with no `docs`, no deployment, no size reading and no coverage. The script on `main` has the same rule today. It follows from `RD-15` and line 2 of `RD-248` property 2, but property 5 says that those jobs stay on the push run. If the setting changed to the branch's messages, each pull request with a `[noci]` commit would do it.
- **`handoff.md` §Publish the branch and `work-queue.md` say that a squash merge's message is made of the commit messages.** With the settings above, it isn't.

## Owed

- **Before the merge:** run 51962027475 passes.
- **When this file is pushed after that:** its run is _reduced_.
- **After the merge, by the coordinator:** the queue's run is _full_, and the push run on `main` is _chromium_.
