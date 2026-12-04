# The release workflow runs Node's npm — feature proof of #518

**Files were read at:** `3d9592724`, the head of PR #518 (`repo/bundled-npm-1`), checked out detached and clean in worktree b. **Diff reviewed:** `cd5a79cfc..3d9592724`, which is `0b39b3760` (the architect's record), `c198d34c1` (the implementation) and `3d9592724` (RD-102's status sentence). It changes `.github/workflows/release.yml`, `.agents/docs/releasing.md`, `RD-27.md`, `RD-100.md`, `RD-102.md`, and the unit's record under [`bundled-npm-1/`](../../bundled-npm-1/).

**Governing records:** [`repo:RD-102`](../../decisions/RD-102.md), which is the contract: the owner's answer to 504-Q1 (b), with property 3 kept (RD102-Q2 (a)). Also its supersession notes in [`RD-27.md`](../../decisions/RD-27.md) and [`RD-100.md`](../../decisions/RD-100.md). The implementer's [report](../../bundled-npm-1/bundled-npm-report.md) and its [witness](../../bundled-npm-1/checks/npm-floor.txt) are read as claims.

**Lens:** feature proof. Nothing is repaired, and no record is amended.

**Verdict: the workflow meets RD-102's four properties, with two findings, neither of them about the workflow.** The owner's check run [47377496591](https://github.com/ausginer/material-x/actions/runs/47377496591) failed. It failed because the release check rejects `@ydinjs/core`'s manifest, which would fail with any npm. It still shows property 3: `prepare` printed `npm 11.20.0` before it packed. The check run that RD-102 names can't pass on `core`, so the witness hasn't shown `prepare` passing end to end on GitHub (reviewer-1). Locally, with the same npm, 11.20.0, box-quad passes the release check. RD-102 says the npm follows Node 26's newest release on each run. The run took the runner's cached Node instead (reviewer-2). `verify` passed on the head (see [`verify`](#verify)).

## The properties

| Property | Holds | Evidence |
| --- | --- | --- |
| 1. No step installs npm | **Yes.** The two _Install npm_ steps and `env.NPM_VERSION` are gone, and nothing else in `release.yml` refers to either. `git grep` finds `NPM_VERSION` only in records. aube's bootstrap, the pack command and its flags, the checks, the artifact, the stage command and its flags, and the summaries are unchanged | `git diff cd5a79cfc 3d9592724 -- .github` |
| 2. `stage` checks npm's floor first | **Yes.** `NPM_MIN_VERSION: 11.15.0`, with a comment that cites `repo:RD-27` property 6. _Check npm's version_ is the first step after `setup-node`, before `download-artifact`. It compares major, minor and patch arithmetically. Below the floor it writes the annotation that property 2 asks for and exits 1. At or above, it prints the version. There is no ceiling | the implementer's transcript, and this review's own probe ([`floor-probe.sh`](floor-probe.sh), [transcript](checks/floor-probe.txt)): 11.14.99 and 10.99.99 fail with the annotation, and 11.15.1, 11.16.0 and 13.0.0 pass |
| 3. `prepare` prints npm's version before it packs | **Yes, read in CI.** The pack step's log line is `npm 11.20.0`, before npm's pack output | run 47377496591, job `prepare` ([excerpt](checks/check-run-47377496591.txt)) |
| 4. `releasing.md` says the same | **Yes.** `prepare` _"uses the npm that Node ships, installs none, and prints its version before it packs"_. `stage`'s step 1 is the floor check. Step 5's _"`aube pack`"_ is unchanged, as property 4 excludes it | `git diff cd5a79cfc 3d9592724 -- .agents` |

**The supersession notes** quote the superseded sentences of RD-27 property 6 and RD-100 property 2 exactly, and take effect from the merge, as RD-102 says.

**A prerelease npm** such as `11.15.0-pre.0` passes the floor, because the check strips the suffix, though semver orders it below 11.15.0. Node's releases ship release versions of npm, and RD-102 asks for major, minor and patch only. This isn't a finding.

## `verify`

Run [47376659336](https://github.com/ausginer/material-x/actions/runs/47376659336) on `3d9592724` (`pull_request`), a full run, **passed**: `scope`, `static`, `system-deps` (3), `docs`, `measurements`, `chromium`, `firefox`, `webkit` and `verify` passed, and `records` and `deploy` were skipped. The run on `c198d34c1`, 47376629893, was cancelled by the next push. No browser row tests this unit, and no file under `packages/` changed, so engine readings and mutations don't apply. This review's own commit was pushed after the run ended.

## The check run

[47377496591](https://github.com/ausginer/material-x/actions/runs/47377496591): `workflow_dispatch` of `release.yml` on `repo/bundled-npm-1` at `3d9592724`, the head, with `package=core`, as RD-102's _Witnesses_ give it. `dispatch` and `stage` were skipped. **`prepare` failed** at _Pack and check the tarball_:

- `setup-node` used the runner's cache: _"Found in cache @ /opt/hostedtoolcache/node/26.13.1/x64"_.
- The step printed `npm 11.20.0`, Node 26.13.1's npm, which is above the floor.
- `npm pack` packed, and `release-check.ts package` read the tarball. It reported 179 error annotations: _"the pack holds no CHANGELOG.md"_, _"matches no entry of the manifest's files"_ or _"is a source, test or record file"_ for the packed files, and _"repository.url is undefined"_ and _"repository.directory is undefined"_.

**npm didn't cause the failure.** `packages/core/package.json` has no `files`, no `repository`, and no `CHANGELOG.md` beside it. These are the manifest fields and the file that the release check requires, and npm packs a package with no `files` the same way in every version. The 179 are 108 `pack-files`, 68 `pack-excluded`, and one each of `pack-required`, `repository-url` and `repository-directory`. #504's feature proof counted the same 179 for `core` in a local release check (its W1) and attributed them to #499, which is open: _"The pack lists no files, so it holds sources, tests and configuration beside the build"_. The same failure reproduces locally, and box-quad, the one package with a release shape, passes with the same npm ([transcript](checks/local-release-checks.txt)).

## Findings

### reviewer-1 — Tier B: RD-102's check run for `prepare` names `core`, which can't pass the release check

- **Finding:** RD-102's _Witnesses_ name `gh workflow run release.yml --ref repo/bundled-npm-1 -f package=core` as the reading of `prepare`. Its report is to name _"the npm version and the packed tarball in its log"_. The run fails on `core`'s manifest whatever npm packs it, so it ends before the tarball's name, its sha256 and the summary are written.
- **Current behaviour:** run 47377496591 printed `npm 11.20.0` and failed in the release check with 179 annotations about `core`'s manifest (above). Of the workspace packages, only `@ydinjs/box-quad`'s manifest lists `CHANGELOG.md` in `files`.
- **Why it is a problem:** property 3 is read from this run, but the run is also the only planned reading of `prepare` with Node's npm on GitHub's runner, and it can't pass. RD-102 also says the npm that packs is _"known only from the run's log (property 3)"_. The witness RD-102 chose shows the npm, and can't show `prepare` complete with that npm. The implementer's report lists this run as _pending, for the owner_. Its result, a failure, isn't in any record yet.
- **Evidence:** [`checks/check-run-47377496591.txt`](checks/check-run-47377496591.txt). `jq '{files,repository}' packages/core/package.json` gives `null` for both. Locally with npm 11.20.0, `aube exec just release-check core` fails in the same way, and `aube exec just release-check box-quad` exits 0 and records the tarball, its `shasum`, `integrity` and sha256 ([`checks/local-release-checks.txt`](checks/local-release-checks.txt)).
- **Why `core` fails is #499's,** not this unit's. This finding is about the witness's choice of package, not about `core`.
- **Required property:** RD-102's witness for `prepare` is a check run that can pass with the workflow as it is, and its log shows the npm version and the packed tarball. The witness belongs to the architect's record, and the dispatch belongs to the owner.

### reviewer-2 — Tier C: RD-102 says the npm follows Node 26's newest release on each run, and the run took the runner's cached Node

- **Finding:** RD-102's _Accepted costs_ say _"Which npm packs and stages follows Node 26's newest release on each run"_. The check run used Node 26.13.1 from the runner's tool cache, with npm 11.20.0. Node 26.14.0, released on 2026-11-30, ships npm 11.21.3 (`https://nodejs.org/dist/index.json`).
- **Current behaviour:** `actions/setup-node` with `node-version: 26` and no `check-latest` takes a cached version that satisfies `26` (_"Found in cache"_ in the run). So the npm that packs and stages is the one that the runner image's Node 26 ships, and it changes when GitHub updates the image, not with each Node release.
- **Why it is a problem:** the cost that the decision records is not the one the workflow has. No program behaviour changes, and the floor and property 3's log line hold either way. A maintainer who reads the record to learn which npm a release used will expect the newest Node 26 and may find an older one.
- **Evidence:** run 47377496591, job `prepare`, _"Found in cache @ /opt/hostedtoolcache/node/26.13.1/x64"_ and `npm 11.20.0`. The `index.json` entries for v26.14.0 (npm 11.21.3) and v26.13.1 (npm 11.20.0).
- **Required property:** RD-102's record of the cost says which Node 26, and so which npm, the workflow runs. It is the architect's to correct.

## Other observations

- **npm warns about the project's `.npmrc`.** In `prepare`, npm 11.20.0 prints _"Unknown project config … This will stop working in the next major version of npm"_ for aube's keys, such as `strictDepBuilds` and `minimumReleaseAge`. The pack ran from the checkout before this unit too, so the warnings aren't new. With no ceiling (RD-102 _Not adopted_), a Node 26 that ships npm 12 may change how npm treats these keys. Nothing here shows that this changes the pack.
- **The implementer's witness reads the step from `release.yml`,** so it tests the committed script, not a copy. This review's probe reads it the same way, independently, with other versions.

## Scope

**Covered:** the diff `cd5a79cfc..3d9592724`; RD-102's four properties against `release.yml` and `releasing.md`; the supersession notes; the floor check with stub npms; the check run 47377496591's log; local release checks of `box-quad` and `core` with npm 11.20.0; `verify` 47376659336; Node 26's bundled npm versions from nodejs.org.

**Not covered:** `stage` in CI, which a check run doesn't reach and which RD-102 leaves to the next release; `npm stage publish` with any npm other than the one that RD-27's unit read; a check run of a release-shaped package on GitHub, which agents don't dispatch.

**Scratch:** the run's full log, the local release checks' full output and the probes' temporary directories are in this session's scratchpad, outside the repository. The local release checks wrote build outputs that git ignores in worktree b.
