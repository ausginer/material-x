# The release workflow runs Node's npm — feature-proof recheck of #518, `reviewer-1` and `reviewer-2`

**Files were read at:** `d73a09487`, the head of PR #518 (`repo/bundled-npm-1`), checked out detached and clean in worktree b. **Diff reviewed:** `a98820a2b..d73a09487`, which changes [`RD-102.md`](../../decisions/RD-102.md) only: its _Accepted costs_, its _Witnesses_, and a note headed _"Corrected 2026-12-04 by the architect"_.

**Governing records:** [`repo:RD-102`](../../decisions/RD-102.md) at `d73a09487`, and my [feature proof](feature-proof-claude.md) at `a98820a2b`, whose `reviewer-1` (Tier B) and `reviewer-2` (Tier C) the correction answers.

**Lens:** a recheck of the correction. Each claim below is my own reading of the tree, of the runs' logs or of the registry. Nothing is repaired, and no record is amended.

**Verdict: `reviewer-1` and `reviewer-2` are resolved. The correction states only what the runs, the manifests and the registry show, and the workflow is unchanged, so the feature proof's reading of RD-102's four properties stands. The recheck has no new finding.** `verify` passed on the head, in a records-only run (see [`verify`](#verify)).

## `reviewer-2` — the npm that packs and stages

**Resolved.** The bullet now says that the npm is the npm of the Node 26 that `actions/setup-node` finds. With `node-version: 26` and no `check-latest`, that is the runner image's cached Node 26 when the image has one. This is what run 47377496591 showed: _"Found in cache @ /opt/hostedtoolcache/node/26.13.1/x64"_ and `npm 11.20.0`, while Node 26.14.0 was already released. `release.yml` at `d73a09487` still passes `node-version: ${{ env.NODE_VERSION }}` and no `check-latest`. The architect's reason for not adding `check-latest` is a ruling, and this recheck doesn't weigh it. `git grep` finds the old wording, _"follows Node 26's newest release"_, only where the note quotes it.

## `reviewer-1` — the witness for `prepare`

**Resolved.** The witness no longer names `core` as a run that should pass. It now asks for a run whose log shows the npm version and that this npm packed on the runner. It names run 47377496591 as that reading, and it says that no check run can complete today. I checked each claim that the ruling rests on:

| Claim in the note | Holds | Evidence |
| --- | --- | --- |
| `core` fails the release check on its manifest, whatever npm packs it | **Yes** | `packages/core/package.json` has no `files` and no `repository`, and the package has no `CHANGELOG.md`. My feature proof counted the 179 annotations and reproduced them locally |
| `box-quad` is at 1.0.0, which is on the registry, so its run fails at step 2, before the pack | **Yes** | The registry's document for `@ydinjs/box-quad` lists `0.0.0-stage` and `1.0.0`. Run 47379980982 (`workflow_dispatch`, `package=box-quad`, at `3d9592724`) failed at _Check the release_ with _"`@ydinjs/box-quad@1.0.0` is already on the registry"_ (`registry-version`). _Install aube_, the build and the pack didn't run. `release.yml`'s comment gives _Check the release_ as steps 1 and 2 |
| `material-x` lists no `CHANGELOG.md`, and the other packages are private | **Yes** | `jq` over each `packages/*/package.json`: `material-x`'s `files` has no `CHANGELOG` entry, and no `packages/material-x/CHANGELOG.md` exists. `drag`, `mutator`, `size-limit-preset-rolldown`, `tproc`, `vite-custom-element-assets` and `vite-traits-plugin` are `private: true`. So no workspace package can complete a check run at `d73a09487` |
| In run 47377496591, `npm pack --json` packed on the runner, `jq` took the tarball's name, and the release check read that tarball | **Yes** | The step printed `npm 11.20.0`, then npm's output. `release-check.ts package` lists the tarball with `tar -tzf` (`readPack`). Its `pack-files` and `pack-excluded` annotations name paths such as `utils/ActiveDescendant.js`, which come from that listing. With no tarball at the path that `jq` gave, `tar` would have failed instead. The log doesn't print the tarball's name, and the corrected witness doesn't ask for it |
| The steps after the pack don't run npm | **Yes** | In `release-check.ts package`, the consumer's install is `aube install --ignore-scripts` and the type-check is `tsc`, and the tarball is read with `tar`. The upload is `actions/upload-artifact`, and the summary is a file append. The script's only `npm` call is in `checkLocal`, which is the local recipe, not the workflow |
| The rest is read locally with the same npm, 11.20.0 | **Yes** | My feature proof's [`local-release-checks.txt`](checks/local-release-checks.txt): `aube exec just release-check box-quad` exits 0 and records the tarball and its digests |

**What the correction narrows.** The witness first asked for _"the npm version and the packed tarball in its log"_. It now asks for the npm version and evidence that this npm packed. A complete `prepare` on GitHub with Node's npm is now left to the next release, as `stage`'s check already was. The note says this, and the implementer's report still says _"pending, for the owner"_, which the note records in its place. That is a ruling on what the witness owes, and RD-102 states it. It isn't a finding.

**The form of the correction.** It is a dated note, and the decision keeps its number, because the note says that neither correction changes what the decision requires of the workflow. `RD-16`, `RD-18` and `RD-30` carry dated corrections in the same form. `release.yml` and `releasing.md` are unchanged since `3d9592724`.

## `verify`

The last commit that changed more than records is `3d9592724`. `verify` [47376659336](https://github.com/ausginer/material-x/actions/runs/47376659336) passed on it in full, as my feature proof reports. On the head, `d73a09487`, `verify` [47380277201](https://github.com/ausginer/material-x/actions/runs/47380277201) (`pull_request`) runs `scope` and `records` only, because only records changed. It **passed**: `scope`, `records` and `verify` passed, and the other jobs were skipped. No browser row tests this unit, and no file under `packages/` changed, so engine readings and mutations don't apply.

## Scope

**Covered:** the diff `a98820a2b..d73a09487`; each claim in the correction note against `release.yml`, `release-check.ts`, the workspace manifests, the registry, and the logs of runs 47377496591 and 47379980982; stale copies of the corrected wording elsewhere in the tree.

**Not covered:** `stage` in CI, and a complete `prepare` on GitHub with Node's npm. RD-102 now leaves both to the next release. Whether `check-latest` should be adopted is the architect's ruling, not this recheck's.

**Scratch:** none. This recheck wrote no file except itself.
