# #932, the repository's oxlint plugin: check of the merge of main

**Files read at `54712421f`**, the head of `repo/oxlint-plugin-1` and of #932, in slot o. Written by the reviewer on 2026-12-22, on the coordinator's request.

**Governing records:** my [feature proof](feature-proof-unit-3-claude.md) at `4e22ba920` and its [recheck](feature-proof-unit-3-recheck-claude.md) at `6bf932588`, which accepted the unit.

**Verdict: the merge holds at `54712421f`,** with `verify` still to run there. There is no finding.

## Scope

- **Read:** the two merge commits and what they changed, and nothing else. The unit itself wasn't reviewed again.
- **CI:** `verify`'s run [51034954886](https://github.com/ausginer/material-x/actions/runs/51034954886) had finished only its `scope` job at my last look, and `static` was queued. The coordinator follows it.
- **Not run:** a browser, the root typecheck and the root format check. The last two are in `verify`'s `static` job.

## The tree

- **`54712421f` has the tree that the request names.** `git merge-tree --write-tree --merge-base=f0b1ca4f9 c5091c717 df7bcc081` gives `b93676c79`, with no conflict, and that is the commit's tree. Its parents are `c5091c717` and `df7bcc081`.
- **`c5091c717` is a plain merge.** Merging `5747185a7` and `f0b1ca4f9` again gives its tree, `c9b8b3c85`, with no conflict.
- **`f0b1ca4f9` is a correct base.** Merging it with `a6a375170`, main's commit before #925, gives the tree of `df7bcc081`. So the squash holds #925's last head and nothing else.

## The unit's change

- **It is the accepted one.** `git diff cd8ac593c 5747185a7` and `git diff df7bcc081 54712421f` have the same stable patch id, `db47bccde`, and the same added and removed lines. The two differ in one hunk's line numbers, in `owner-review-plan.md`.
- **No line of main's is lost.** Each line that the second diff removes is one that the accepted unit removed. `owner-review-plan.md` is the only file that both sides changed, and it has both changes.

## The rules on main's code

- **The root `aube exec just lint` exits 0.** It reads the files that main gained, such as #923's scripts in `.scripts/` and #925's files in material-x.
- **The rules are on in those folders.** A scratch file in `.scripts/` and in material-x's `src/core/utils/` was reported by `ydin/bind-overload` in both, and by `ydin/no-added-nodes` in the second alone, which is that rule's scope. Both files are removed.
- **The plugin's tests pass,** 30 of 30. The register test, `.scripts/entry.node.test.ts`, passes with main's new decisions beside `RD-216`, 33 of 33.

**Mutations:** none. No engine ran.
