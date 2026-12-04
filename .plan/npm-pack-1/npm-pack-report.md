# npm packs: implementation report

**The implementer's report on [`repo:RD-100`](../decisions/RD-100.md) property 2's pack and `LICENSE` files, for #502,** on `repo/npm-pack-1`. The branch starts from `repo/aube-workarounds-1` at `9a567441a` (#501), which records RD-100 and already holds `origin/main`. Witnesses: [`checks/witnesses.txt`](checks/witnesses.txt).

## What landed

| Path | What |
| --- | --- |
| `.github/workflows/release.yml` | `prepare` installs `NPM_VERSION` outside the checkout, as it installs aube, and packs with `npm pack --ignore-scripts --json --pack-destination "$RUNNER_TEMP/release"` |
| `.scripts/release-check.ts` | `local` packs with `npm pack --ignore-scripts`, and the header names npm |
| `packages/core/LICENSE`, `packages/drag/LICENSE`, `packages/material-x/LICENSE` | Regular files with the root `LICENSE`'s text, not symbolic links |
| `packages/material-x/Justfile` | `publint` lints the tarball that `npm pack --ignore-scripts` writes, the pack a release checks and publishes. The remediation of the feature proof's reviewer-1 |

## Deviation

**The tarball's path.** The architect's specification kept `jq -r '.[0].filename'` as the tarball's path. npm's JSON gives the file name without its directory, and aube's gave the path (witness 4). So the workflow sets `tarball="$RUNNER_TEMP/release/$filename"`, and `local` joins the pack directory onto the name. Without that, `release-check.ts package` would look for the tarball relative to the repository root. The `tarball` output and `stage`'s `./$TARBALL` keep the bare name, which `release-check.ts` writes with `basename`.

## Which npm packs

`local` packs with the npm on `PATH`: the development image's 11.20.0 today. The workflow pins 11.21.2 (`NPM_VERSION`). RD-100 pins only the workflow's.

**An observation for the architect:** a local check proves the pack of the image's npm, not of the pinned one. A difference between the two versions in what `files`, braces or symbolic links select would pass locally and fail in a dispatched check run, or the reverse. The witnesses read no such difference, and they were run only with 11.20.0.

## Not in this unit

- `AGENTS.md`, `releasing.md` and the other documents that name `aube pack`, which are an owner-reserved unit of their own.
- Core's `files` (#499). Core's local release check fails on it (witness 1).

## Verification

- The three witnesses of the task and the filename reading, in [`checks/witnesses.txt`](checks/witnesses.txt).
- `release-check.node.test.ts`: 51 passed.
- `oxfmt`, `oxlint --fix`, ESLint `--fix`, `oxfmt`, `oxlint` and ESLint on `.scripts/release-check.ts`; `oxfmt` on `release.yml`; `tsrs -p tsconfig.json --noEmit` at the root: clean.
- The remediation of the [feature proof](../reviews/npm-pack-1/feature-proof-claude.md): reviewer-1, material-x's `aube exec just build` and then `aube exec just publint` exit 0, publint reading npm's 332-file tarball, in [`checks/publint.txt`](checks/publint.txt). reviewer-2, `release.yml`'s comment on the pack is rewrapped to 80 columns, and it cites `repo:RD-100` property 2 for the pack only.
- `release.yml` runs only on GitHub. Its `prepare` job is read in a dispatched check run, which this unit didn't start.
