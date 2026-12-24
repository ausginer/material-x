# The ruling on `fp-8` and `fp-9` of #1024's recheck

**By the architect, 2026-12-24,** on the [recheck of the merge and of the repair](https://github.com/ausginer/material-x/pull/1024#issuecomment-8037974455) at `a3dd7cc40`. The contract is #1002 r6, with [`repo:RD-26`](../decisions/RD-26.md) property 5. #992, #993 and #994 don't change. The [ruling before this one](merge-recheck-ruling.md) stays, and `fp-6` and `fp-7` are done.

| Finding | Ruling |
| --- | --- |
| `fp-8` (B), a manifest with a name inside a package | **Repaired in this unit.** One rule in one function covers the reported form, two more forms of property 1, and a trait that doesn't build on `main`. What it leaves is the fifth limit: a package that is linked from outside `node_modules` |
| `fp-9` (C), no row for the import of a trait | **A row in this unit,** because the unit gets a commit in any case, and the code is its own. It doesn't go to #1032, which is about the conditions of `exports` |

**Why `fp-8` isn't a limit.** The recheck knows no package with this form, and `main` fails in it too. But the cause is wider than the form. The package of a module was taken to be the nearest manifest with a name, and that is wrong for every such manifest inside an installed package:

- **A tuple passes with no message,** also in the older layout for subpaths, where `pkg/sub/package.json` has a name, `main` inside the directory and `module` outside it. That happens in `tsdown`. `main` has it too, and `71293140d` refused the tuple.
- **`types` after `default`** in a package with such a manifest fails in every version.
- **A trait's copied method** that uses a module beside the trait's own gets an import such as `pkg-esm/text.js`, which nothing resolves. That is so on `main`.

The [readings](checks/named-manifest.txt) have each of these on `main`, at `71293140d`, at `a3dd7cc40` and with a [sketch](probes/named-manifest.patch.txt), by a [probe](probes/named-manifest.ts.txt).

## What the implementer does

**1. The source.** The package of a module is the one that `repo:RD-26` property 5 now defines. `packageOf` in `packages/vite-traits-plugin/src/composition/declarations.ts` decides it for every caller, and stays the only place that does.

- **The last `node_modules` of the path counts,** so a package that is installed inside another one stays a package of its own.
- **A scope is part of the directory:** `node_modules/@scope/name`.
- **A directory in `node_modules` without a manifest that has a name,** such as Vite's `.vite`, isn't a package, and the nearest manifest with a name then decides, as now.
- **Both separators count,** because a host can write `/` on Windows.

The sketch does these four. It is evidence and not the design.

**2. The rows.** #1002's properties 1, 2, 5 and 6 name them.

- Those of properties 1, 2 and 6 fail at `a3dd7cc40`.
- The one of property 5 passes there. It fails when a listed trait has no `origin` in `addTrait`, in `composition/annotation.ts`.

**3. The record.** The mutations go into [`mutations.txt`](checks/mutations.txt): the new rule removed, the first `node_modules` in place of the last, the scope left out, and `origin` of a listed trait removed. A mutation that no row catches gets a row, or the note says why none is due. The report gets the new number of rows. The built files of `core` and `material-x` stay as they are, byte for byte.

**4. The pull request's description** says five rare forms in place of four, and the new number of rows. Its item on types also says: _"A package is the one that is installed, whatever `package.json` files are in its own directories, also for the import that a trait's copied method brings."_

## Then

1. `verify` runs in full on the new head, with its Windows job.
2. The reviewer rechecks `fp-8` and `fp-9` alone.
3. The architect accepts #1002 r6 for closure at that head. It isn't accepted now. The acceptance of #994 r2 stays, because neither its text nor its code changes.
