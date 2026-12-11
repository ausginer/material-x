# #683's feature proof against #678 r2: `.mdx` leaves the formatter

The reviewer's feature proof of pull request #683, against [#678 r2](https://github.com/ausginer/material-x/issues/678), with decisions read at `ad8e6d528`: [`repo:RD-158`](../../decisions/RD-158.md) and the [plan](../../mdx-format-1/plan.md). It reads branch `repo/mdx-format-1` at **`781a6a6ab`**, from `main` at `f5b0ee879`. `main` hasn't changed `package.json` or `package-lock.json` since. The earlier [feature proof](feature-proof-claude.md) and its two rechecks reviewed the MDX snippet check, which `RD-158` removes. This proof replaces them for the unit.

**Verdict: accepted at `781a6a6ab`.** `verify` 48570408452 passed on that head.

- Each witness of #678 r2 holds, and the mutation that it names fails the first property's witness.
- One finding, `reviewer-1`, tier C, doesn't block. The pull request's description says that the lockfile _"drops their root entries and changes nothing else"_. Against `main`, it also moves `acorn` and changes two flags, though no manifest changes.
- `RD-158`'s status sentence says that #683 implements properties 1 and 2 and the `Justfile`'s part of property 3.
- **Baselines:** no proposal, and none is needed. The unit changes no source that a visual row draws.

## Scope

- **Read:**
  - the diff from `f5b0ee879` to `781a6a6ab`: `.oxfmtrc.json`, the root `Justfile`, `package-lock.json`, `shape.mdx`, and `RD-158`'s status;
  - the last commit, `ad8e6d528..781a6a6ab`, which removes the check, its test, its fixture directory and the two root dependencies;
  - #678 r2, `RD-158`, the plan, and the pull request's description.
- **Runs, in slot e at `781a6a6ab`:**
  - #678 r2's witnesses and its mutation ([`checks/r2-witnesses.txt`](checks/r2-witnesses.txt));
  - the lockfile against `main`'s, and `aube install --lockfile-only` on each ([`checks/r2-lockfile.txt`](checks/r2-lockfile.txt));
  - Storybook built at the head, and the shape page read in Chromium by the earlier proof's [probe](probes/shape-page.ts) ([`checks/r2-shape-page.txt`](checks/r2-shape-page.txt)).
- **From CI:** `verify` 48570408452 on `781a6a6ab` passed, `static` and `docs` among its jobs. The unit changes no browser row, so no engine run is owed.
- **Not read:** `handoff.md`'s part of `RD-158` property 3, which is #691's.

## The required properties

### `RD-158` property 1: no formatter writes an `.mdx` file

- **The root `fmt-check`** passes, and no line of its output names an `.mdx` file.
- **After the root `fmt`,** the fixture and `shape.mdx` have their SHA-256 from before, and the tree has no change.
- **From `packages/material-x`, `aube exec just fmt src/shape/shape.mdx`** exits 2 with _"Expected at least one target file"_, and leaves the file as it was.
- **The mutation.** With `**/*.mdx` removed from `ignorePatterns`, `aube exec -- oxfmt --list-different .plan/mdx-format-1/probes/blank-line.mdx` lists the fixture. Unmutated, the same command exits 2 with the message above.
- **Not a property, for the lifting test:** under the mutation, `--list-different` over `packages/material-x/src` lists no `.mdx` file. The restored `morphSnippet` has no blank line, so no file in that tree has the form that the formatter damages. `RD-158` property 4's test reads the fixture too, and the fixture is still damaged.

### `RD-158` property 2: no check stands in

- `.scripts/mdx-snippets.ts`, `.scripts/mdx-snippets.node.test.ts` and `.scripts/fixtures/mdx-snippets/` don't exist. No tracked file outside the records and the lockfile names `mdx-snippets`, `acorn-jsx` or `"acorn"`.
- The root `Justfile`'s `lint` recipe and its comment are as on `main`, byte for byte.
- The root `package.json` is `main`'s, so it declares neither `acorn` nor `acorn-jsx`.
- The root `aube exec just lint` passes.

### `RD-158` property 3, the `Justfile`'s part

The comment above `fmt` says that every file except `.mdx` has exactly one formatter. It says that `.mdx` has none until oxfmt keeps an MDX snippet's code, and names `repo:RD-158`.

### #678's property 1: the shape page's snippets

`shape.mdx`, after the root `fmt`:

- `morphSnippet` ends with `.avatar:hover {`, `  clip-path: var(--md-shape-pixel-circle);` and `}`, each on its own line.
- `overrideSnippet` is an `export` on its own line, and its text is `:root {`, `  --md-shape-heart: var(--md-shape-circle);` and `}`, each on its own line.

Storybook built at the head shows both snippets in those lines on the shape page. The snippets have the same text as at `de1e960cb`, which the first proof read.

## reviewer-1: the lockfile changes more than the description says

- **Tier:** C. No package or consumer sees a change, and the installed tree is the same.
- **Current behaviour.** The root `package.json`, and each workspace's, are `main`'s. `package-lock.json` still differs from `main`'s by 63 lines ([`checks/r2-lockfile.txt`](checks/r2-lockfile.txt)):
  - `node_modules/acorn` 8.17.0, hoisted on `main`, is gone. The same version is nested four times, under `acorn-jsx`, `espree`, `mlly` and `unplugin`;
  - `acorn-jsx`'s nested `acorn` carries `"peer": true`;
  - `packages/site/node_modules/magic-string` 1.4.5 gains `"dev": true`. That flag is correct: `astro`, which needs it, is one of `packages/site`'s `devDependencies`.

  No package or version is added or removed. The four copies of `acorn` 8.17.0 are the only difference in the list of `name@version` entries.

- **Where it comes from.** The earlier commits `92697decb` and `503a3f96f` added `acorn` 8.19.0 at the root and nested 8.17.0 under its dependents. `781a6a6ab` removes the root entries and the hoisted 8.19.0 only, as the plan's `aube install` leaves it. With these manifests, `aube install --lockfile-only --prefer-offline` reads both `main`'s lockfile and the head's as up to date and rewrites neither. After `aube install` at the head, `node_modules/acorn` is 8.17.0, as `main`'s layout puts it.
- **Why it is a problem.** The pull request's description says: _"The lockfile drops their root entries and changes nothing else."_ That is true of the last commit, but the pull request's change to `package-lock.json` is the 63 lines above. The coordinator asked this proof to confirm that claim, and the owner reads the description at the merge.
- **Required property.** The pull request's description of its lockfile change is accurate against `main`.
