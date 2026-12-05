# Node's npm in the release workflow: implementation report

**The implementer's report on [`repo:RD-102`](../decisions/RD-102.md),** for #518, on `repo/bundled-npm-1` from the architect's record at `0b39b3760`. Witness: [`checks/npm-floor.txt`](checks/npm-floor.txt), produced by [`checks/npm-floor.ts`](checks/npm-floor.ts).

## What landed

| Path | What |
| --- | --- |
| `.github/workflows/release.yml` | Both _Install npm_ steps and `env.NPM_VERSION` are gone (property 1). `env.NPM_MIN_VERSION: 11.15.0`, whose comment cites `repo:RD-27` property 6. `stage`'s first step after `setup-node` is _Check npm's version_ (property 2). `prepare`'s pack step prints `npm <version>` before it packs (property 3) |
| `.agents/docs/releasing.md` | `prepare` uses the npm that Node ships, installs none, and prints its version before it packs. `stage`'s step 1 is the floor check (property 4). Step 5's _"`aube pack`"_ is unchanged, as RD-102 property 4 says |

**The check.** It reads `npm --version`, strips a prerelease suffix, and splits the version and the floor at the dots. Bash compares major, minor and patch arithmetically. Below the floor, it writes ``::error::npm <found> is below 11.15.0, which `npm stage publish` needs`` and exits 1. At or above the floor, it prints `npm <found>`. It has no ceiling.

## Witnesses

- **The floor.** `checks/npm-floor.ts` reads the step's script and `NPM_MIN_VERSION` from `release.yml` itself. It runs the script under `bash --noprofile --norc -eo pipefail` with a stub `npm` first on `PATH`. 11.14.0 and 11.9.0 exit 1 with the annotation. 11.15.0, 11.20.0 and 12.0.0 exit 0 and print the version. The control in the same transcript shows that a lexical comparison calls 11.9.0 _not below_ 11.15.0. The development image's npm is 11.20.0.
- **`prepare`: pending, for the owner.** RD-102 names a check run, `gh workflow run release.yml --ref repo/bundled-npm-1 -f package=core`, and agents don't dispatch workflows. The run's log would show the npm that Node 26 ships and the packed tarball. Nobody has read either yet.
- **`stage`'s check in CI** is first read at the next release, because a check run has no `stage`.

## Verification

- `aube exec oxfmt` on `release.yml`, `releasing.md` and this record's files. `git diff --check` is clean.
- `checks/npm-floor.ts` is a scratch probe. No configured lint or typecheck covers `.plan/`.
- Links in this record and in `releasing.md`'s changed lines were checked by hand against the tree.
- No source or test changed, so no build or test applies.
