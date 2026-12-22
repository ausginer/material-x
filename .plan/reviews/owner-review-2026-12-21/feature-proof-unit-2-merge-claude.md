# #933, unit 2 of the owner's review: the merge of `main`

**Files read at `d83f353d3`,** the head of `repo/template-include-1` and of #933, in slot n. The subject is the two merges after the accepted head `b9e0af6bd` and its records commit `4ffe214fe`: `a7ff7fd01`, of #925's last head `f0b1ca4f9`, and `d83f353d3`, of `main` at `df7bcc081`. Written by the reviewer on 2026-12-22, on the coordinator's task.

**Verdict: the merge is right, and I found no defect. The acceptance of the [recheck](feature-proof-unit-2-recheck-claude.md) holds at `d83f353d3` once `verify` [run 51036348631](https://github.com/ausginer/material-x/actions/runs/51036348631) passes there.** That run was queued when I wrote this.

## The merges

- **`a7ff7fd01`** has the tree that `git merge-tree` gives for its two parents, with no conflict.
- **`d83f353d3`** differs in two files from the tree that `git merge-tree --merge-base=f0b1ca4f9` gives: `.agents/docs/trait-flattener-plugin.md`, which has the only conflict, and `RD-136.md`.

## The unit's change

I compared `git diff df7bcc081 d83f353d3` with the accepted change, `git diff cd8ac593c 4ffe214fe`, without the `index` lines and the hunks' line numbers. They are the same except in those two files. The deleted files are still deleted.

## `main`'s lines

Of the files that `main` changed after `f0b1ca4f9`, three differ from `main`'s copy: `trait-flattener-plugin.md`, `fab.ts` and `link-fab.ts`. The two FAB files keep the new text about the label's slot, and lose only the unit's `withParts` and `$ripple` lines. The one text of `main`'s that the resolution itself replaces is the package's description in `trait-flattener-plugin.md`.

## The two edits in `trait-flattener-plugin.md`

- **§Plugin architecture** says that the package has one entry, and no longer describes `parts.js`. That agrees with the package's `exports`, `files.json` and `tsdown.config.ts`. #930's correction that the package is private stays.
- **§Change record** has both rows of 2026-12-22, #930's first and unchanged. The unit's row now names §Plugin architecture and says that the `parts.js` entry goes. In that order, "has two entries" and then "has one entry" are both true.

## `RD-136`

The file is `main`'s, so after #933 merges it still calls `RD-208`'s part unimplemented. `RD-208` itself says that #933 implements it. The line that names both #933 and #932 is on `material-x/child-context-1` at `9306a242b`, and reaches `main` with unit 4.

## What `main` gained

- **Nothing uses what the unit removes.** Outside the records, the tree names `withParts`, `definePart`, `parts.js`, the descriptors `$ripple`, `$notchedOutline` and `$ariaNotify`, or a `<!--#name-->` marker in two places: the unit's row of the change record, and the row of `includes.node.test.ts` that expects the marker to be refused.
- **`main` changed no template,** and nothing in `core`, `macros` or the two Vite plugins.
- **material-x's typecheck passes,** with a built core that has no `parts.js`.
- **Chromium, locally:** the FAB, split button, tooltip, `useFocusVisible`, settling and search view window rows, 12 files with 644 rows passing and 2 skipped.

## Scope

- **Not read:** the unit itself again, and `main`'s changes beyond their contact with the unit.
- **Not run:** the Node suites, the other packages' typechecks, lint, the visual rows, and the site's rows. `verify` runs them.
- **Firefox and WebKit:** pending, from run 51036348631.
- **Mutations:** none, mine or read from the implementer's record, because the merge changes no mechanism of the unit.
- **Baselines:** none owed. The merge adds no change of appearance to the unit's.
