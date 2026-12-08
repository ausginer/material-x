# #649, the root lint checks that workspace dependencies are exact versions: feature proof

**Files read at `c8649cb53`**, the head of `repo/exact-versions-1` and of #649, from `origin`, in slot d. Diff reviewed: `origin/main...c8649cb53`, all of it.

Written by the reviewer on 2026-12-08.

**Governing records:**

- #648 r1, tier C, decisions at `b1a443cb2`. The body names `repo:RD-16` only as evidence, for `.npmrc`'s `savePrefix=`. Its required properties name no decision.
- The implementer's witnesses: [`lint-witness.sh`](../../exact-versions-1/lint-witness.sh), [`checks/lint-witness.txt`](../../exact-versions-1/checks/lint-witness.txt) and [`checks/main-reading.txt`](../../exact-versions-1/checks/main-reading.txt). His mutations are in #649's description, and the record has no report.

**Verdict: accepted at `c8649cb53`.** There is no finding. `CONTRIBUTING.md` is owner-reserved, so the owner merges #649.

- **`verify` run [48165969230](https://github.com/ausginer/material-x/actions/runs/48165969230) passed on the head** ([CI](checks/ci.txt)). `static` ran `just lint`, whose first command is `node .scripts/exact-versions.ts`, and passed. The `repo` project's `exact-versions.node.test.ts` passed its 9 rows in the `chromium` job.
- **The named `catalog:foo` and the `catalog:` with no entry** are refused, as #648 asks ([below](#the-catalog-references)).
- **No baselines proposal is owed.** The unit changes no visual row.

## Scope

- **Read:**
  - `.scripts/exact-versions.ts` and its test;
  - `release-check.ts`'s `parseVersion`, now exported, with no other change;
  - the `Justfile`'s `lint` recipe, and the root scripts `check`, `lint` and `lint:packages`;
  - `packages/macros/package.json` and its line in `package-lock.json`;
  - `CONTRIBUTING.md`'s new section and change-record row;
  - the root manifest's `workspaces`, `overrides` and `aube.catalog`;
  - `verify`'s `static` and `chromium` jobs.
- **Ran,** in slot d ([transcript](checks/mutations.txt), [script](probes/mutate.py)):
  - the check's test unmutated, and with eight mutations;
  - my probe of specifiers that no row names ([probe](probes/specifier-probe.ts.txt));
  - the check over the head's manifests;
  - the implementer's `lint-witness.sh`, repeated.

  These are node runs, and no browser engine is involved.

- **Not read:** `aube`'s own handling of named catalogs and nested `overrides`. Neither appears in the repository.

## Properties

### Property 1, the check refuses what isn't exact, and names it

- **What it reads.** The check reads the root manifest and each `package.json` that `glob` finds under the root's `workspaces` patterns. In each it reads `dependencies`, `devDependencies` and `optionalDependencies`. It also reads the root's `aube.catalog` and `overrides`, and nothing else, so it reads no `peerDependencies` and no `engines`.
- **What it passes and refuses.** A specifier passes when it is a version that `parseVersion` accepts. It also passes as `npm:` followed by a version after its last `@`, or as `catalog:` with an entry in the catalog that is such a version. Every refusal is printed as `<path>: <field>.<name> is <specifier>, not an exact version`, and the exit code is 1.
- **Rows.** There are 9, and they are #648's witness case for case:
  - `^1.4.5` in `dependencies`, `~1.4.5` in `devDependencies` and `latest` in `optionalDependencies`;
  - `catalog:` with a `^19` entry, which refuses both the reference and the entry;
  - `^1` in `overrides`, and `npm:typescript@^7`;
  - a passing manifest with `^8` in `peerDependencies` and `>=24` in `engines`, which also has a `catalog:` override, a scoped `npm:` alias and a prerelease catalog entry;
  - a fixture manifest outside the patterns, which isn't read.

  Each refusal row expects the path, field, package and specifier.

- **Mutations.** Each fails at least one row:

  | Mutation | Rows that fail |
  | --- | --- |
  | CATALOG: any `catalog:` reference passes | the two catalog rows |
  | NOOPTIONAL: `optionalDependencies` aren't read | the `latest` row |
  | NOOVERRIDES: `overrides` aren't read | the `^1` row |
  | NOCATALOG: the catalog's entries aren't read | the `^19` row |
  | ROOTONLY: no workspace manifest is read | the 5 rows on `packages/a` |
  | PEERS: `peerDependencies` are read too | the passing row |
  | ALIAS: an `npm:` alias is read whole | the passing row |
  | DEEP: every `package.json` under a workspace is read | the fixture row |

  The implementer's two, the catalog lookup dropped and the exactness test inverted, are in #649's description. CATALOG repeats the first.

### Property 2, the root `lint` recipe runs the check

- **The recipe.** The `Justfile`'s `lint` runs `node .scripts/exact-versions.ts` first. `verify`'s `static` job runs `aube exec just lint`. `aube run check` runs `aube run lint`, then `lint:packages`, which is `just lint`.
- **Witness, repeated.** At the head, `aube exec just lint` exits 0. With `^1.4.5` written back into macros' `dependencies`, it exits 1 and prints `packages/macros/package.json: dependencies.magic-string is ^1.4.5, not an exact version`. That is the implementer's reading, on `c8649cb53` here and on `07764a0a5` there.

### Property 3, the repository's manifests pass

`node .scripts/exact-versions.ts` exits 0 at the head, and so does `verify`'s `static`. `packages/macros` depends on `magic-string` `1.4.5`, which is what `package-lock.json` resolves for `packages/macros/node_modules/magic-string`. The lockfile's own copy of macros' manifest changes the same way. The implementer's reading of `b1a443cb2`'s manifests refuses that one specifier and nothing else.

### Property 4, `CONTRIBUTING.md` states the rule

_Exact dependency versions_ is a Part I section, directly after _Dependencies of a published package_ and before Part II. Its four bullets say what property 4 lists:

- the three fields, the catalog and `overrides` are exact, in the three written forms;
- `peerDependencies` and `engines` are ranges, as the peer rules set;
- `aube add` writes an exact version through `savePrefix=`, and a hand edit writes one too;
- the root `lint` recipe checks it.

The change record's row is dated 2026-12-08, says that no document stated the rule before, and names #648.

## The catalog references

#648 property 1 lists three forms that pass, and the check refuses every specifier that is none of them. Two `catalog:` forms are refused:

- **`catalog:foo`, a named catalog.** The only catalog form that #648 allows is `catalog:`, with its entry in `aube.catalog`. A named catalog isn't that form, and the root has no named catalogs.
- **`catalog:` with no entry.** It isn't _"`catalog:`, whose entry in the root manifest's `aube.catalog` is an exact version"_, because it has no entry. A row reads it.

My probe also finds `catalog:default` refused. Package managers that support named catalogs commonly treat `catalog:default` as another way to write `catalog:`. #648 doesn't list that form, so refusing it is within the finding. No manifest uses it.

## Limits

- **A nested `overrides` value isn't a specifier,** and the check throws on one: `{ "foo": { "bar": "^1" } }` gives `TypeError: specifier.startsWith is not a function`. The process still exits non-zero, so `lint` fails, but the message names no manifest or field. The root's `overrides` are flat. Whether aube reads nested overrides wasn't read.
- **Forms that #648 doesn't list are refused,** as the finding requires: `workspace:*`, `file:`, a git URL, `=1.2.3` and `v1.2.3` among them. A version with build metadata, `1.2.3+build.1`, passes, because `parseVersion` accepts it as an exact version.
- No mutation of the `Justfile` was run. By reading, its `lint` line is the only place that runs the check, and the repeated witness shows that line at work.
