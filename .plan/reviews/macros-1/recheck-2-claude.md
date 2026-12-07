# PR #579, the repair of the recheck: second recheck

**Files were read at:** `d6d7305dc`, the head of `repo/macros-1` and of PR #579, detached in slot f. **Diff reviewed:** `b2cdd3d37..d6d7305dc`. The [recheck](recheck-claude.md) was committed at `1de0a41e1` and read at `91009f48c`. `d6d7305dc` is the implementer's repair of `recheck-1` to `recheck-3`, with the report's section [_The recheck's fixes_](../../macros-1/macros-report.md#the-rechecks-fixes) and [`checks/recheck-repair-mutations.txt`](../../macros-1/checks/recheck-repair-mutations.txt).

**Governing records:** [`RD-137`](../../decisions/RD-137.md) properties 1 and 3, as ruled at `de79ef871`. The README's limits for shadowing and for the import that stays. The required properties of `recheck-1` and `recheck-2`.

**Lens:** a recheck of what `b2cdd3d37..d6d7305dc` changes. The affected files are `src/expand.ts`'s scope check and value read, and `tests/expand.node.test.ts`. No engine applies: every test of the package runs in Node, and CI's `chromium` job runs the `node/macros` project. The runs are in [`checks/`](checks/), and the probes are in [`probes/`](probes/).

**Verdict: `recheck-1` to `recheck-3` are resolved. One Tier C residual of `recheck-2` remains: no row fails when a static block's lexical declarations aren't read ([`recheck2-1`](#recheck2-1)). The code behaves correctly there, and no consumer observes the gap. I accept the unit at `d6d7305dc`.** `verify` run 47707596283 passed on `d6d7305dc`. Its `chromium` job ran the four files of `node/macros`, 111 tests (61, 16, 31 and 3).

## Scope

- **Read:** the whole of `b2cdd3d37..d6d7305dc`. The scope check (`declaredIn`, `varsOf`, `isShadowed`) and the value read (`readsAsValue`, `TS_VALUE`) in full at `d6d7305dc`. The README's limits.
- **Ran,** after `aube install` and a build of `core`, `vite-traits-plugin` and `macros`:
  - **The package's suite:** 4 files, 111 tests passed.
  - **`just lint`** on `src/expand.ts` and `tests/expand.node.test.ts`: it passes.
  - **Ten mutations,** with [`recheck-2-mutate.py`](probes/recheck-2-mutate.py) ([output](checks/recheck-2-mutations.txt)). They are the implementer's nine again, and one that removes half of the static block's branch. Nine fail their rows, and one survives ([`recheck2-1`](#recheck2-1)).
  - **Ten scopes,** with [`recheck-2-scopes.ts`](probes/recheck-2-scopes.ts) ([output](checks/recheck-2-scopes.txt)): the first recheck's two cases again, and eight edges of the new branches.
- **Mutations from the implementer's record:** none. Each of the nine in [`recheck-repair-mutations.txt`](../../macros-1/checks/recheck-repair-mutations.txt) is repeated here, and each fails the same row there and here.
- **Not covered:** the rest of the package, which the repair doesn't change. `typecheck`, which the implementer reports passing.

## The recheck's findings

- **`recheck-1`, resolved.**
  - `function f() { class X { static { var bind = 1; } } return class A { @bind m() {} }; }` now expands `A`'s decorator. The import stays, because `readsAsValue` counts the static block's binding of the same name, as the report says.
  - `namespace N { const bind = …; export class A { @bind m() {} } }` now stays as written, with its import.
  - The edges stay as written too: a function's `var` read from a class in a static block inside it, a static block's `var` read from a nested static block, a static block's `const`, a dotted namespace's `const`, and an outer namespace's `const` read from an inner namespace.
  - **The value read.** A namespace that reads the import as a value keeps the import, and an ambient namespace that reads it only as a type doesn't. Without `TSModuleBlock` in `TS_VALUE`, two rows fail (M5).
- **`recheck-2`, resolved but for [`recheck2-1`](#recheck2-1).** The new rows cover an enclosing class's name, a function expression's name, a `switch` case's `const`, a `for`'s `let`, a `for…of`'s `const`, a static block's `var` and a namespace's `const`, and the two scopes that don't shadow. Each of the nine mutations fails its row (M1 to M3 and M5 to M10).
- **`recheck-3`, resolved.** The `typecheck` comment says _"eleven packages"_, and its list names 11 projects.

## Findings

### recheck2-1

**Tier C. No row fails when the scope check doesn't read a static block's lexical declarations.**

- **Current behaviour.** The repair splits the static block from the block's branch of `isShadowed`. The new branch reads the static block's lexical declarations (`declaredIn`) and its `var`s (`varsOf`). With `declaredIn` removed from that branch, all 111 tests pass (M4). Under that mutation, `class S { static { const bind = …; class A { @bind m() {} } } }` expands `A`'s decorator, and the unmutated code keeps it as written ([output](checks/recheck-2-scopes.txt)). The only static block row declares a `var` in a nested `if`, which `declaredIn` doesn't read.
- **Why it is Tier C.** The code behaves correctly. Only the witness is missing. The report says that each branch, removed alone, fails its row, and the static block's branch holds two mechanisms, of which one has a row.
- **Required property:** `recheck-2`'s. Each scope that the README and the report say the check reads has a row that fails without it. The README names _"a variable, a function, a class"_ of an enclosing scope, so a static block's `const`, `let`, function and class are among them.

## Observations

- **A merged namespace's export.** In `namespace N { export const bind = …; } namespace N { export class A { @bind m() {} } }`, the second body's `bind` is `N.bind` for TypeScript, and `tsc`'s `transpileModule` emits `N.bind` there. The expansion replaces the decorator. I don't report it: rolldown, which strips the types in this pipeline, emits the module's import `bind` there, so the expansion agrees with the code that runs.
- **The README's limit for the import.** It says that the import stays _"when a shadowed name of the same spelling reads a value somewhere in the module"_. A binding of that name keeps it too, without a read, as in `recheck-1`'s static block case. The report states it correctly: _"when a binding of the same name exists anywhere in the module"_. The README's sentence predates this repair (`e961e34d4`), and the import that stays is harmless, as it says. I don't report it.

## Routing

- **The implementer:** `recheck2-1`, if its row is added on this branch.
- **The coordinator:** whether `recheck2-1` is fixed before #579 is armed. If it isn't, it outlives the branch, and the architect registers it as an issue ([`findings.md`](../../../.agents/docs/findings.md#registering)). A new head needs its own passing `verify` before it is armed.
