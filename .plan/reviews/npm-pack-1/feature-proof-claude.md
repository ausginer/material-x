# npm packs, and LICENSE is a file — feature proof of #504

**Files were read at:** `f9ac6a663` (`repo/npm-pack-1`, checked out detached, clean), pull request #504. **Diff reviewed:** #504's own commits, `2523ab619` and `f9ac6a663`, on top of `9a567441a` (#501): `.github/workflows/release.yml`, `.scripts/release-check.ts`, `packages/{core,drag,material-x}/LICENSE`, the unit's record under [`npm-pack-1/`](../../npm-pack-1/), and RD-100's status sentence.

**Governing records:** [`repo:RD-100`](../../decisions/RD-100.md), read in full at `f9ac6a663`. It is the contract. Also its [reading](../../aube-workarounds-1/checks/npm-pack-reading.txt), the [register](../../aube-workarounds.md), and the coordinator's ruling, relayed in the task, that `local` packs with the npm on `PATH` because RD-100 pins npm only for the workflow. The implementer's [report](../../npm-pack-1/npm-pack-report.md) and its [witnesses](../../npm-pack-1/checks/witnesses.txt) are read as claims.

**Lens:** feature proof. Nothing is repaired, and no record is amended.

**Verdict: accepted. Property 2's pack and `LICENSE` files hold in `local` and in a replay of `prepare`'s pack lines, and each of the three mutations of their mechanism is caught. The reported deviation is sound and necessary. There are two findings, both tier C and neither blocking. `verify`'s `chromium`, `firefox` and `webkit` jobs are pending on this head ([Engines](#engines)). The `prepare` job itself is read statically, and what only a dispatched check run proves is listed [below](#what-only-a-dispatched-check-run-proves).**

## Scope

**Covered:**

- The diff against RD-100 properties 1 to 3, and the status rule of `documentation.md` §6.
- The coordinator's three witnesses, run by me with npm 11.20.0, the development image's npm on `PATH`.
- Three mutations, two of which the report doesn't name. M1 turns `LICENSE` back into a link, as the coordinator asked.
- Two probes with the pinned npm 11.21.2, installed outside the checkout, which address the report's _"observation for the architect"_.
- A local replay of `prepare`'s pack step under `bash -eo pipefail`.
- `release-check.node.test.ts`.
- Every other pack of an `@ydinjs` package in the tree, found with `git grep "aube pack"`.

**Not covered:**

- A dispatched run of `release.yml`. See below.
- Format, lint and typecheck, which I didn't repeat. I read them from CI's `static` job on this head, which passed.
- The documentation that names `aube pack`, such as `releasing.md` step 5. RD-100 makes it a unit of its own.
- `stage`, which this unit doesn't change. It still receives the bare name through the `tarball` output.

Transcript: [`checks/feature-proof.txt`](checks/feature-proof.txt).

## RD-100, read

| RD-100 | Reading at `f9ac6a663` |
| --- | --- |
| 1. aube's scope doesn't change | Unchanged. `aube ci`, the build through nx, `aube run size` and step 7's consumer install (`release-check.ts`, `aube install` of `file:<tarball>`) still use aube. npm installs only itself, globally and outside the checkout, as aube is installed. |
| 2. `prepare` packs with `npm pack --ignore-scripts` | `release.yml:144`: `npm pack --ignore-scripts --json --pack-destination "$RUNNER_TEMP/release"`, run in `$DIRECTORY`. |
| 2. With the npm pinned for `stage`, installed outside the checkout | The new step _Install npm_ runs `npm install -g "npm@$NPM_VERSION"` with `working-directory: ${{ runner.temp }}`, which is the same `NPM_VERSION` (11.21.2) that `stage` installs. It installs globally, into setup-node's prefix and not into `runner.temp`. `runner.temp` is only the working directory, so the checkout's `.npmrc` isn't read during the install. This matches the aube step and RD-16 property 9. |
| 2. `just release-check` packs with npm | `checkLocal` runs `npm pack --ignore-scripts --json --pack-destination <tmp>`. W1 ran it. M2 (aube restored, braces in `files`) fails the check with `consumer` and `side-effects` problems. |
| 2. A packed `LICENSE` is a file with the root's text | Git mode 120000 → 100644 for core, drag and material-x. Each is byte-identical to the root `LICENSE`. W2: each tarball holds `package/LICENSE` as `-rw-r--r--`, 11357 bytes, equal to the root's. No symbolic link is tracked under `packages/` any more. |
| 2, witness: `just release-check core` lists no `pack-required` problem for `LICENSE` | W1: 179 problems, all of them #499's (core has no `files`), and none names `LICENSE`. M1 (a link again): 180 problems, and the extra one is `pack-required: the pack holds no LICENSE`. |
| 2. The release check reads `files` as npm packs it | W3: with `*.{d.ts,js.map,js}`, box-quad's check exits 0, and npm packs the three built files. The aube control packs none. |
| 3. npm installs nothing, and no lifecycle script runs | Both packs pass `--ignore-scripts`. The only npm install is npm's own, outside the checkout. |
| Status sentence (`documentation.md` §6) | `f9ac6a663` adds _"**Property 2's pack and `LICENSE` files are implemented** by #504"_ after the sentence, which stays as written, and names the part. This conforms. |

## The reported deviation, judged

**Sound, and required.** npm's JSON `filename` is the bare name, and aube's was the path:

- npm 11.20.0 names `ydinjs-core-0.1.0.tgz` and the like (W2).
- The pinned 11.21.2 does the same (P1).
- Without the join, `local` hands `checkTarball` a name relative to the package. `readPack` then runs `tar` in `dirname(name)`, which is `.`, and fails with _"Cannot open: No such file or directory"_ (M3).

In the workflow, `tarball="$RUNNER_TEMP/release/$filename"` gives `release-check.ts package` an absolute path. That path is also what step 7's `file:` dependency needs. The script still writes the bare name to the `tarball` output (`basename`), and `stage` still uses `./$TARBALL` in `runner.temp/release`. P1 read `tarball=ydinjs-box-quad-1.0.0.tgz` in `GITHUB_OUTPUT`.

The implementer's specification kept `jq -r '.[0].filename'` as the path. That only worked because aube's output was a path, so the deviation corrects the specification. It doesn't depart from RD-100, which says nothing about the JSON.

## The report's observation on npm versions

The report says that a local check proves only the image's npm (11.20.0) and not the pinned 11.21.2. For the three behaviours RD-100 relies on, I read 11.21.2 directly:

- It expands braces (P1, box-quad).
- It packs no symbolic link (P2, drag with `LICENSE` as a link: no `LICENSE` packed).
- It names the tarball without its directory (P1).

The two versions agree on all three. The observation stays a general limit of `local`, as the coordinator ruled, and no difference is known.

## Findings

### reviewer-1 — material-x's `publint` recipe still packs with aube, and its comment now says two false things

- **Tier:** C. It is latent today and routed to the architect for scope.
- **Current behaviour:** `packages/material-x/Justfile:37-46`'s `publint` recipe runs `aube pack --ignore-scripts` and lints that tarball. Its comment says two things:
  - this tarball _"holds the files a release publishes"_;
  - publint's own `npm pack` is a pack _"which `RD-16` property 1 doesn't allow (`repo:RF-55`)"_.
- **Why it is a problem:** after this unit, a release publishes npm's pack (RD-100 property 2), and RD-100 supersedes the RD-16 clause that the comment cites. So both statements are now false. RD-100 property 2 says _"Every pack of an `@ydinjs` package that is checked or published is `npm pack --ignore-scripts`"_, and publint checks this pack. The two sites listed after the colon, `prepare` and `just release-check`, may be the whole of "every" or only examples. Either way, the recipe is not one of them. RD-100's _Unimplemented_ sentence sets aside "the documentation that names `aube pack`", but this recipe is a command, not documentation.
- **Evidence:** P3: for material-x today, the npm and aube file lists are identical (332 files each). So publint reads the published file set now, and nothing observable differs. The cases where the two packers differ are a symbolic link, which none is left under `packages/` (W2), and braces in `files`, which material-x doesn't use. If either comes back into material-x, publint lints a different file set from the one a release publishes. The recipe doesn't run in CI (`git grep publint .github/` is empty).
- **Required property:** the architect decides whether RD-100 property 2's "every pack … that is checked" covers material-x's `publint` pack. If it does, that pack is npm's, and the unit that implements it is named. If it doesn't, the decision's text says that the two sites are the whole scope. In both cases, the recipe's comment must not say that its tarball holds what a release publishes, or that npm's pack is disallowed, unless that is true.

### reviewer-2 — a new comment line in `release.yml` isn't wrapped, and it cites RD-100 for something RD-100 doesn't say

- **Tier:** C.
- **Current behaviour:** `release.yml:136` is 129 columns long. The comment block around it wraps at 80. The line reads: _"names the tarball without its directory (`repo:RD-100` property 2). The script writes the tarball's sha256 beside it, and"_.
- **Why it is a problem:** RD-100 property 2 decides that npm packs, but it doesn't say what npm's JSON names. The bare filename is npm's behaviour, read in witness 4, so the parenthetical attributes a fact to the wrong decision. The line length is cosmetic: `oxfmt` doesn't reflow YAML comments, so no gate sees it.
- **Evidence:** `awk 'length>80'` on the file. The other comment lines of that block are at most 80 columns.
- **Required property:** a citation names the record that states what it is attached to.

## Observations, not findings

- **The pinned npm also serves nx's script runner in `prepare`.** _Install npm_ runs before `aube ci`, and in setup-node's prefix it replaces the bundled npm. So from then on, every `npm run` that nx issues under _Build_ is npm 11.21.2. RD-16 property 1 permits npm as nx's script runner, and RD-100 doesn't restrict its version, so this breaks no requirement. I read it statically and didn't run it.
- **#504's base is `main`, not `repo/aube-workarounds-1`,** so its GitHub diff includes #501's commits. This review covers only `2523ab619` and `f9ac6a663`, as the task set.

## What only a dispatched check run proves

`prepare` runs only on `workflow_dispatch`. A check run (`package: <name>`) would prove the following, which neither the implementer nor I could:

1. _Install npm_ from `runner.temp` actually replaces the `npm` on `PATH` in the hosted runner's setup-node prefix, so the pack is 11.21.2. No step prints `npm -v`, so the run's log shows this only through npm's own output.
2. On the runner, `npm pack` in `$DIRECTORY` reads the checkout's `.npmrc` with a warning but doesn't fail, and its stdout stays bare JSON for `jq`. Locally, the JSON parsed with npm's stderr kept separate.
3. The full step, including step 7's consumer install and type-check and step 8's upload of `runner.temp/release` (the tarball and its `.sha256`), on a hosted runner with a fresh `aube ci`.
4. The build under nx with the pinned npm as script runner (the first observation above).

That `stage` accepts npm's tarball needs a release run. A check run stages nothing. `stage` itself is unchanged.

## Engines

The unit changes no browser source and no browser test. Its affected test is `.scripts/release-check.node.test.ts`, a Node test (51 passed locally). So no row or mutation applies to Chromium, Firefox or WebKit. Every mutation above is engine-independent and was run once, under Node.

`verify` run [47335670069](https://github.com/ausginer/material-x/actions/runs/47335670069) on `f9ac6a663` had passed `scope`, `static`, `docs`, `measurements` and the three `system-deps` jobs when this record was written. Its `chromium`, `firefox` and `webkit` jobs were still in progress. Run 47335637554 on `2523ab619` was cancelled. The gate reads the browser jobs before anything is accepted for merging.
