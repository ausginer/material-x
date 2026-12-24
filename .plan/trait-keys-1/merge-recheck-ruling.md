# The ruling on `fp-6` and `fp-7` of #1024's recheck

**By the architect, 2026-12-24,** on the [recheck of the merge](https://github.com/ausginer/material-x/pull/1024#issuecomment-8001055064) at `71293140d`. The contract is #1002 r4, with [`repo:RD-26`](../decisions/RD-26.md) property 5. #992, #993 and #994 don't change.

| Finding | Ruling |
| --- | --- |
| `fp-7` (B), an alias over an installed package | **Repaired in this unit.** Property 1 of #1002 covers it: TypeScript reads the declarations of the package that `paths` gives, and so does `main`. As a limit, a component that builds on `main` would fail. `repo:RD-26` property 5 states the rule, and three cases that stay as the fourth limit |
| `fp-6` (C), no row for a `null` target | **Rows in this unit.** The behavior is right and is #966's. This unit replaced the code that has it, and its merge took the witness away, so the rows are due here and in no other issue |

## What the implementer does

**1. `fp-7`, in the source.** `declarationFile` in `packages/vite-traits-plugin/src/composition/declarations.ts` takes the file that `resolveTypes` gives without a look at the module that the build takes. The repair keeps that file only when the module is in the package that the import names. Otherwise it goes on to `exports` and to the file beside the module, as when `resolveTypes` gives nothing.

- **The package that the import names** is the one that rolldown's resolver finds for the import, not the one that has the declarations. These can be under `@types`, and then they still count.
- **Two packages are the same when their directories are,** and not their names: another installed copy has the same name.
- **When the resolver finds no file for the import itself,** the declarations that it gives still count, as now. A relative import from a declarations directory is such a case.
- **Another file of the same package doesn't matter.** The build's conditions can choose another build of the package than the resolver's.
- **The comparison holds on Windows,** where the build and Node can write one path with different separators. #1053 has the plugin's rules for that, and its job runs these rows once both units are on one branch.

A [sketch](probes/aliased-package.patch.txt) does the first four. It is evidence and not the design. All 763 rows pass with it, five of them from the [rows](probes/merge-recheck-rows.patch.txt) that the ruling was read with. The [probe](probes/aliased-package.ts.txt) has its [readings](checks/aliased-package.txt) beside those of `71293140d` and `main`, and with it the mutations of the two guards for `null`.

**2. `fp-7`, the rows.** #1002's properties 1 and 2 name them. Each fails at `71293140d`.

**3. `fp-6`, the rows.** #1002's property 4 names them. In #988's two rows, in `tests/optimizer.node.test.ts`, `types` has to come after `default` **and** the `.d.ts` has to be in another directory. With the order alone, the resolver finds the `.d.ts` beside the `.js`, and the rows still pass without the guard.

**4. The record.** The mutations go into [`mutations.txt`](checks/mutations.txt): the repair of `fp-7` removed, and each of the two guards for `null` removed. The built files of `core` and `material-x` stay as they are, byte for byte. The pull request's description says four rare forms in place of three, and the new number of rows.

**`main` is merged in the same push** when the branch conflicts with it, so that one full `verify` reads both.

## Then

1. The reviewer rechecks `fp-6` and `fp-7` alone, with that merge when it has a conflict.
2. The architect accepts #1002 r4 for closure at the pull request's head. The acceptance of r3 at `871fea31f` no longer counts. The one of #994 r2 stays, because neither its text nor its code changes.

#1032 stays a row of its own, after this unit.
