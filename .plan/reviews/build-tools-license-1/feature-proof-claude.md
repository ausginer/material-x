# The two build-tool packages are private — feature proof of #506

**Files were read at:** `dd925a090` (`repo/build-tools-license-1`, checked out detached, clean), pull request #506. **Diff reviewed:** from `origin/main` (`be29a3c5a`) to `dd925a090`:

- `"private": true` in `packages/vite-traits-plugin/package.json` and `packages/size-limit-preset-rolldown/package.json`;
- the architect's [reading](../../build-tools-license-1/checks/reading.txt), with its two transcripts.

**Governing records:** #505 r0, with the owner's choice of Q1 (a), relayed on the issue by the coordinator. It requires that each of the two packages either has `"private": true` or passes the release check. The pull request's description and the coordinator's task are read as claims.

**Lens:** feature proof. Nothing is repaired, and no record is amended.

**Verdict: accepted. #505's required property holds for both packages. Each of the implementer's three claims holds, and no release path can publish either package. One finding is tier B but latent, and one is tier C. Neither blocks this pull request, and both go to the architect alongside #507. `verify`'s `chromium`, `firefox` and `webkit` jobs are pending on this head ([Engines](#engines)).**

## Scope

**Covered:**

- The diff against #505's required property and Q1 (a).
- Each of the implementer's claims, rerun by me:
  - the readers of `private`;
  - the dependants' build, typecheck and size;
  - the links after a forced frozen install.
- Every release path: `release.yml`, `just release-check`, `releasing.md`, and npm's own publish, which I read in npm's source.
- One mutation, which removes the field.
- What the packages' consumers read about the plugin.

**Not covered:**

- A dispatched `release.yml` run, and a real `npm publish` or `npm stage publish`. Both were read, not run.
- Format and lint, which I read from CI's `static` job on this head. It passed.
- `.agents/docs/architecture.md:7` and `.agents/docs/trait-flattener-plugin.md:167`, which are #507's, as the task set.

Transcript: [`checks/feature-proof.txt`](checks/feature-proof.txt).

## #505, read

| Requirement or claim | Reading at `dd925a090` |
| --- | --- |
| #505 property 1: each package has `"private": true` or passes the release check | Both have `"private": true`. Version, `files`, `publishConfig` and the other fields are unchanged, and neither package has a CHANGELOG. Removing the field (M1) brings back #505's state: npm's dry run would publish both, and the release check of the plugin no longer reports `private`. |
| Only `release-check.ts` reads `private` | It holds in the tree. The one other reader, `drag/tests/exports.node.test.ts:50`, asserts drag's own manifest. No Justfile, `nx.json`, workflow or config reads the field. npm reads it outside the tree (below). |
| The dependants still build and typecheck | Root `just build`: 8 of 8 tasks. Root `just typecheck`: 16 of 16. The root `tsrs -p tsconfig.json --noEmit`, which covers `.scripts`: exit 0. `.scripts/tsdown-library.ts` and `vite-config.ts` import the plugin through its link, so the build is the runtime check of that link. The preset ran under core's and box-quad's `just size`, both exit 0. `release-check.node.test.ts`: 51 passed. |
| `aube install --frozen-lockfile --force` keeps the links | It exits 0 and leaves the tree clean, and both packages are linked. A plain `aube install` answers _"Already up to date"_. `package-lock.json` has no `"private"` key on this head or on `main`, drag's and tproc's included, so the field can't change the lockfile. |

## Release paths

None of them can publish either package:

- **`just release-check`.** The plugin's check now reports `private` among its seven problems. The preset's check still stops at its name: no workspace package is named `@ydinjs/size-limit-preset-rolldown`.
- **`release.yml`.** `prepare`'s first step turns a check's `package` input, or a tag's name, into `@ydinjs/<name>`:
  - the preset can't be named, so the run fails at step 1;
  - the plugin passes steps 1 and 2, because the release step doesn't read `private`. It is then built and packed, and step 6 (`checkPack`) refuses it with `private`.

  `stage` needs `prepare` to succeed, so neither package is ever staged. The refusal comes after the build rather than at step 1. That is RD-27's step order and doesn't affect the outcome.

- **`releasing.md` step 6** already requires _"the manifest has no `private`"_. No document names either package as a release.
- **npm itself.** In a package's directory, `npm publish --dry-run` skips each package as _"marked as private"_. For a real publish or stage, npm 11.20.0's `libnpmpublish/lib/publish.js:15` throws _"This package has been marked as private"_. `npm stage publish` goes through the same `libpub` call (`lib/commands/publish.js:196-197`). A dry run of a tarball skips `libpub`, so it shows no refusal. That is why this point rests on the source and not on a run.

## Findings

### reviewer-1 — core's published README still tells consumers that a package which is now private is a required build step

- **Tier:** B, latent. It is routed to the architect and doesn't block #506.
- **Current behaviour:** `packages/core/README.md:97` says _"`@ydinjs/vite-traits-plugin` is a required build step"_, and that without it, trait and component modules throw when they are evaluated. Core has no `files`, and npm packs `README.md` in every case, so this sentence ships in core's tarball. After #506, the plugin is private until it has a release unit of its own, and no release unit for it is queued (#505).
- **Why it is a problem:** if core is released before the plugin's release unit, a correct integrator who writes a trait follows core's README to a package they can't install. #505 Q1 (a) and #507 send only `architecture.md` and `trait-flattener-plugin.md` to a documentation unit, so nothing queued covers this sentence, or the ordering of core's release against the plugin's.
- **Evidence:** registry on 2026-12-04: `@ydinjs/core` 404, `@ydinjs/material-x` 404, `@ydinjs/vite-traits-plugin` 404. No consumer can read the sentence today, so the finding is latent. material-x's README doesn't name the plugin, and material-x's consumers use built components, so they don't need it.
- **Required property:** a published package doesn't tell its consumers to use a package that can't be installed. Either core's release waits for the plugin's, or what core's README says about the plugin matches its status when core is published.

### reviewer-2 — the root README lists the plugin as a public package

- **Tier:** C. The root README isn't published.
- **Current behaviour:** `README.md:3-11` says _"This repository contains four packages"_ and then lists five. It marks `tproc` and `vite-custom-element-assets` as _Private_ but not the plugin, and it doesn't list `size-limit-preset-rolldown`, `drag`, `box-quad` or `mutator`. The package count and the missing rows predate #506. The plugin's row is what #506 makes untrue.
- **Why it is a problem:** the repository's front page disagrees with Q1 (a), in the same way as the two documents in #507, and #507 doesn't name this file.
- **Evidence:** the file at `dd925a090`.
- **Required property:** the root README's package list doesn't present the plugin as public while its manifest is private.

## Engines

The unit changes two manifests, no source and no test. Its affected tests are `.scripts/release-check.node.test.ts` and `drag/tests/exports.node.test.ts`, both Node tests. So no row or mutation applies to Chromium, Firefox or WebKit, and M1 was run once, under Node and npm.

`verify` run [47336166885](https://github.com/ausginer/material-x/actions/runs/47336166885) on `dd925a090` had passed `scope`, `static`, `docs`, `measurements` and the three `system-deps` jobs when this record was written. Its `chromium`, `firefox` and `webkit` jobs were still in progress. The gate reads them before anything is accepted for merging.
