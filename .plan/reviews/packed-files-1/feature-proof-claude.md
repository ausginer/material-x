# #1307, every imported module is published: feature proof

**Files were read at:** `49a72926d`, the head of `repo/packed-files-1` and of #1307. Builds, packs and mutations were made in a scratch worktree at that commit.

Written by the reviewer on 2026-12-30.

**Governing record:** #1303 r0. The unit has no plan and no implementer's report. The pull request's description was read as a claim.

**Verdict: properties 1, 2 and 4 hold. Property 3 holds for every import that the packages' builds write today, and not for one form that the repository's bundler writes when it minifies: packed-files-1.** That is the one finding, tier B. `verify` passed on this head, with Chromium alone, in run [52809289564](https://github.com/ausginer/material-x/actions/runs/52809289564).

| Property of #1303 | Result |
| --- | --- |
| 1. material-x's tarball holds every module that its files import | Holds |
| 2. The plugin's tarball does too, and its `files` names no hash | Holds |
| 3. The release check fails for a tarball that lacks an imported module | Holds, except for packed-files-1 |
| 4. `releasing.md` says so | Holds |

## Findings

### packed-files-1 (tier B): the release check accepts a missing module that a dynamic import names in a template literal

- **Current behavior.** `checkPack` reports no problem for a pack whose `index.js` is ``export const f = () => import(`./a.js`);`` and that holds no `a.js`. With `import("./a.js")` it refuses the same pack. `relativeImports` reads a dynamic import only when its source is a `Literal`, and this source is a template literal without a placeholder.
- **Requirement.** Property 3 names each import by a relative path. The path here isn't computed, so the _Not read_ item on computed paths doesn't cover it.
- **Why it is a problem.** rolldown, which builds these packages, writes this form itself: with `minify` on, it turns `import("./a.js")` into ``import(`./a-ChuXz-sV.js`)``. A package that turns `minify` on would lose the check for its dynamic imports with no sign of it. Such an import is in a `.js` file, so step 7's type-check doesn't see it either, and its bundle runs only for `"sideEffects": false`. This is the case that #1303 was opened for.
- **What limits it.** No package minifies its build today, and none of the nine tarballs has a dynamic import of a relative path. No tarball passes wrongly at this head.
- **Evidence.** [Readings](checks/readings.txt), parts 7 and 8.
- **Required property.** The check refuses a tarball that lacks a module which a dynamic import names by a constant relative path, whichever quotes the path has.

**The same reading found a second form that step 6 doesn't read:** `import a = require("./a.js")` in a declaration. It isn't a finding, because step 7's type-check reports it (`TS2307`) in a declaration that an export reaches, and the builds write ES modules only.

## The evidence for each property

### 1 and 2: the tarballs

- **The build and the pack.** The nine packages that build were built from a clean worktree without nx's cache, and packed with `npm pack --ignore-scripts`.
- **An independent reader,** which uses none of the check's code, compared each relative path that the packed modules import with the packed files. It finds no missing module in material-x (828 files) or in the plugin (26 files). For the plugin it lists two paths of `new URL()`, which name directories and import nothing. The other packages have none in their `.js` and `.d.ts` files. It lists tproc's `.ts` sources and tests, which property 3 doesn't cover (parts 1 and 2).
- **With `main`'s two manifests** and the same build, both readers give the issue's counts of importing files: 95 in material-x, 78 of them `.js` and 17 `.d.ts`, and 4 in the plugin. The 40 missing files of material-x are the issue's 36 modules, four of them with a declaration too (part 3).
- **Installed in an empty project,** with the tarballs of core, drag and box-quad, Node imports the plugin and its three subpaths, and rolldown bundles each of material-x's 65 runtime entries. The 66th, `react.js`, exports types only. With `main`'s manifests, all four imports and all the bundles fail (parts 5 and 6).
- **The plugin's globs add nothing unwanted.** Its tarball gains the three shared modules and their maps, and no configuration or test file (part 4). `files` names no hash.

### 3: the check

- **The witness rows are present and pass,** 60 of 60 in the file. The rows for a missing module have no `sideEffects` in the manifest, and the messages name the importing file and the missing module.
- **The command fails too.** `release-check.ts package` on the plugin's tarball with `main`'s manifest exits 1 and lists its six missing imports under `pack-imports`.
- **Each of 12 mutations fails at least one row:** the call removed, each of the five kinds of import removed, a declaration resolved to `.js`, the parse error ignored, `readPack` reading no module or only `.js`, bare specifiers counted, and the check limited to `"sideEffects": false` (part 9).
- **What passed before still passes.** `just release-check box-quad` succeeds. The `release` command still runs in a tree with no `node_modules`, as a release run's first step needs.
- **The check is stricter than TypeScript in one way:** it refuses `./a` and `./a.mjs` in a declaration even when the pack holds `a.d.ts` or `a.d.mts`. That stops a release with a message that names the file, and no build writes either form, so it isn't a finding.

### 4: the document

_What the workflow checks_, step 6, says that the tarball holds every module that one of its `.js` or `.d.ts` files imports or re-exports by a relative path. The step's failure is what refuses the tarball, as for the other lines of the list.

## Scope

- **Covered:** the delta `cef71505a..49a72926d`, the four properties and their witnesses, and the JSDoc that the unit changes, which is all in an unpublished script. The head merges with `origin/main` at `2c1e243f7` without a conflict.
- **No browser run.** The unit changes two manifests, a Node script, its Node test and a document. No affected file runs in an engine, so no mutation was repeated in the three engines, and none was read from an implementer's record.
- **No baselines proposal.** The unit changes no visual row.
- **Not covered:** a run of `release.yml`; the check's result on material-x as a whole, which waits for `@ydinjs/core` on the registry; and files that a module reads by a path at runtime, which #1303 excludes.
- **Known already:** step 5 of the same section says `aube pack`, and the workflow runs `npm pack`. `repo:RD-100` records that text as a documentation unit still to do.

## Routing

- **The implementer:** packed-files-1, on this branch.
- **The coordinator:** a recheck owes only the new form and its row.

## Recheck, 2026-12-30

**Files were read at:** `eabf5806a`, the head of #1307. This recheck is by another reviewer session than the proof.

**Verdict: packed-files-1 is repaired, and property 3 of #1303 holds.** There is no new finding. `verify` hadn't finished on this head when I read it.

- **The new form is refused.** For a pack whose `index.js` is ``export const f = () => import(`./a.js`);`` and that holds no `a.js`, the check names the file and the missing module, as it does for a path in quotes. rolldown still writes this form with `minify` on.
- **A computed path is still accepted,** which is right: #1303 doesn't cover it.
- **Both new rows discriminate.** Without the reading of a template literal, only _should refuse a missing module of a dynamic import in a template literal_ fails. When a template literal with a placeholder is read too, only _should accept a dynamic import of a computed path_ fails. Unmutated, the file's 62 rows pass.
- **No other form changed.** Every other line of `check-forms.mjs` reads as in the proof. The JSDoc of `relativeImports` says _"a constant path"_, which is what the code reads.

**Scope:** the diff `49a72926d..eabf5806a` of `.scripts/`. The two manifests and the document are as the proof read them, so I didn't pack again. No browser runs these files. The head merges with `origin/main` at `2c1e243f7` without a conflict.

The readings are in [`checks/recheck.txt`](checks/recheck.txt).
