# Feature proof of a built package's trait that composes another trait (#1029)

**Verdict at `6a3f7d294`, after the merge of `main`: the merge is accepted.** #1029 r2's properties 1 to 3 hold there. One finding of tier C is open, `reviewer-3`: the code is right, and a part that the merge joins has no row. Nothing is proposed for merging before `verify` passes on this head. Its Windows job has passed, and its browser jobs still ran when this was written.

## Recheck of the merge at `6a3f7d294`

**Scope:** `a92f95e2a`, which merges `main` at `8bbc48fc7`, and the row of `6a3f7d294`. The contract is #1029 r2, which differs from r1 only in its links. The [readings](checks/merge-6a3f7d294.txt) have every case.

### What the merge kept

| Subject | Reading |
| --- | --- |
| Files outside this unit | **`main`'s, byte for byte.** The merged tree differs from `main` in the unit's 19 files alone, the same ones as before the merge. `declarations.ts`, `trait-class.ts`, `plugin.ts`, `syntax.ts`, `tests/helpers.ts` and `RD-231.md` aren't among them. |
| `annotation.ts` | **Both sides.** Against `main`, it has the unit's change as accepted, with two differences: `errorPrefix` is the new name of `origin`, and a trait's list is read with the import that reaches the trait. |
| `optimizer.node.test.ts` | **Both sides.** It is `main`'s file with the unit's one row and its import, unchanged. |
| `trait-class.ts` | **`main`'s.** The second `packageOf` that git kept is gone. |
| The other rows of the unit | `diagnostics.node.test.ts` has the same change as before, and `built-supertrait.node.test.ts` has one row more. |

### What holds in the merged tree

- **The plugin's 926 rows pass** on Linux, and on Windows in `verify`'s job `windows`. Format, lint and typecheck of the unit's changed files pass.
- **Every earlier probe gives what it gave,** the dev server in Chromium included.
- **The two sides work together** in a chain of three traits, by a new [probe](probes/manifest-chain.ts.txt). It has nine places for a package's declarations, with a tuple and with a list alias, bundled and external. The component gets all three traits, in order, except in two places when the package is external. There `exports` names the modules by a pattern alone, and the build fails with `trait-unresolved`. That is the rule of the Windows unit, which this branch had before the merge. Without declarations, the build fails with `trait-list` and names the trait.
- **The built packages don't change:** 906 files of `core`, `drag`, `tproc` and `material-x` are the same with `main`'s `annotation.ts` and with the merged one.

### Finding

#### reviewer-3 (C): no row fails when a listed trait's import names the module in place of the declarations file

- **Current behavior.** The code is right. In `addTrait`, the import of a listed trait starts at the file that has the list, such as `types/composed.d.ts`. When it starts at the module instead, all 926 rows pass.
- **Why it is a problem.** The line is `main`'s, and no row of `main` guards it either. The merge gives it a second use: the list of a composed trait is now found through it. With the change, a package whose declarations only the manifest's `types` field gives, and whose `C` composes `B`, which composes `A`, fails with `trait-list` at `B`. It fails with a message, so no trait is lost silently.
- **Evidence.** Mutation `A3`, and the probe with it. The new row doesn't reach this, because its `Described` composes no trait. It guards the import that the component itself has (`A1`, 2 rows), so the report's _"One new row guards the two together"_ is true for that import alone.
- **Required property.** A row fails when the list of a trait that another trait's list names isn't found from the file that has that list.

### `main`'s checks in `declarations.ts` that no row guards

**Both are in the merged file, and both hold for a composed trait.** Without either, all 926 rows pass and a composed trait's list isn't found, which is a `trait-list` error.

- **Which conditions of `exports` count.** #1032 has it.
- **A subpath that `exports` names in full counts before a pattern that also matches it.** #1032's property doesn't name this one, and I know no finding that has it. It is `main`'s and not this unit's, so it is for the architect.

Five smaller changes of that file also leave every row passing (`D4`, `D11`, `D12`, `D13` and `D16` in the readings). The probe was run with three of them, `D4`, `D11` and `D12`, and doesn't change.

### For other findings

- **#1023 has a second row now.** This unit's row in `optimizer.node.test.ts` ends with the same two imports at one time. With #1023's slowed copy, it failed in 1 of 8 runs, as `main`'s row did, with the same message. #1023's properties cover each row that is in the file when it is repaired. Until then, `verify` can fail on either row.
- **#1033 has one more ordinary package:** three entries, core external, and a chain of three traits. `tsdown` moves the first trait's declaration to a file that has no module, and the build fails with `trait-unresolved`.

### Verification

- **Mutations:** 30, each alone, on all the plugin's rows, in Node. 12 are of `annotation.ts`, 17 of `declarations.ts` and one of `trait-class.ts`. The implementer's one mutation of the merge is among them and agrees. None is read from the record alone, and none has a run in the three engines, because no affected row runs in a browser.
- **Baselines:** the unit changes no visual row and has no proposal.
- **Not covered:** `verify`'s jobs `chromium`, `firefox` and `webkit` on this head, and the unit's code outside what the merge touches, which the readings below accepted.

## Recheck of `reviewer-1` and `reviewer-2` at `7ee122bfb`

**Verdict at `7ee122bfb`: accepted on Linux.** `reviewer-1` and `reviewer-2` are repaired, no finding is open, and #1029 r1's properties 1 to 3 are proved. Nothing is proposed for merging before `verify` passes, and it hasn't run on this head.

**Scope:** the two findings, the case that the implementer left as it is, and the changed sentences of the [text for `trait-flattener-plugin.md`](../../built-supertrait-1/trait-flattener-plugin-text.md). The [readings](checks/recheck-7ee122bfb.txt) have every case.

| Finding | At `7ee122bfb` |
| --- | --- |
| `reviewer-1` (B), the trait's name in the error | **Repaired.** The package of the finding now gives _"in the list of B, from …/b.js: List isn't a tuple alias that can be read"_, for the alias and for a spread of it, bundled and external. When a listed trait composes others too, the error names the trait whose own list fails. The component's own list is reported as before. |
| `reviewer-2` (C), a guard with no row | **Repaired.** Two rows fail when every trait class counts as a built one. |

**The case that was left is outside property 2.** The base's chain already composes `Described`, which has private members, and the component composes `Over`, whose list has `Described`. The error is _"Described has a constructor or private members, and the base's chain already composes it"_ ([probe](probes/base-chain.ts.txt)). The list was read there, nothing is lost, and the build fails with the name of the trait that is repeated. The message is the same from source and from a built package.

**The text's §2 and §4 are right.** They name the trait, its module and the new rows.

**Tests and mutations.** The plugin's 554 rows pass, and the changed files pass the format, lint and type checks. Four mutations were run in Node, because no affected row runs in a browser: the list expanded without the trait's name (6 rows fail), every trait class as a built one (2), the module not named (6), and a cycle that doesn't name the trait (1). Two are read from the implementer's record: an element or alias that doesn't name the trait, and the outermost trait named in place of the list's own. The other probes of the first reading give the same results, except the dev server's, which wasn't repeated because only the text of an error changed.

**One limit that the first reading had and didn't state:** a package that Vite's library build wrote, and an index that re-exports its traits by name and so not their brands, fail with _"B isn't a class decorated @trait"_. The unit doesn't change how a trait class is recognized.

**Still waits for `verify`:** the whole run, and with it the first run of the new rows on Windows.

## The first reading, at `7a015c8f4`

**Verdict at `7a015c8f4`: not accepted yet.** Every witness of #1029 r1 holds on Linux, and no trait was lost without an error in any package form that was read. Two findings are open. `reviewer-1`, of tier B, is a case of property 2 in which the error doesn't name the trait. `reviewer-2`, of tier C, is a guard that no row covers. After their repair, acceptance still waits for `verify`, which hasn't run on this head.

**Contract:** #1029 r1, properties 1 to 3, and `repo:RD-26` property 2. **Read at** `7a015c8f4`, whose source and tests are those of `88c0ae213`. The unit's diff is `d378e07ef..7a015c8f4`.

### The properties

| Property of #1029 r1 | At `7a015c8f4` |
| --- | --- |
| 1, the composed traits, as from source | **Holds** for each witness. The component from the package equals the one from source in methods, an accessor over private state, a constructor, statics, the order and the brands, with the package bundled and external. |
| 1, on Vite's dev server | **Holds in Chromium,** on a real page ([probe](probes/dev-server-chromium.ts.txt)): from source, from a pre-bundled package and from one that the optimizer excludes, each on the first and the second visit, with the list as a tuple and as an alias. The unit's own row reads the served text and doesn't run the component. |
| 2, never lost without an error | **The witnesses hold.** One case outside them doesn't: `reviewer-1`. |
| 3, a bound with two type arguments | **Holds,** from source and from a built package. |

**Package forms beyond the unit's rows** ([probe](probes/package-forms.ts.txt), [readings](checks/readings.txt)):

- **Same as from source:** default exports, a trait that the list imports under another name, a trait of the same module, an empty list, a trait that both the component and the built trait list, and three levels with a diamond in one index module.
- **The right trait is taken when two have one name** ([probe](probes/same-name.ts.txt)): the built module has a trait `Named` of its own, and the list names the `Named` of a second package.
- **An error that names the trait and the module:** three levels with a diamond, in a package with four entries that leaves core external. Two modules compose the same trait, so `tsdown` moves that trait's declaration to a file that has no module. This is the form that #1033 owns, in one more ordinary package.

### Findings

#### reviewer-1 (B): when a built trait's list is an alias that can't be read, the error names the alias and not the trait

- **Current behavior.** A package bundles core and has a trait `B` that composes `List`, a list alias. `tsdown` puts the declaration of `List` in a file that has no JavaScript module. A component that composes `B` alone fails with `trait-list`: _"List isn't a tuple alias that can be read"_. The error is placed at the component's own constant, `component.ts:4:6`. The same happens with `[...List]`, and with the package bundled and external.
- **Contract.** #1029 r1, property 2: _"When the list can't be read, the build fails with `trait-list`, and the error names the trait that composes."_ The unit's [text for `trait-flattener-plugin.md`](../../built-supertrait-1/trait-flattener-plugin-text.md), §2, promises the same.
- **Why it is a problem.** The component's author never wrote `List`, and nothing in the message leads to `B` or to the package. The two other errors of this unit name the trait and the module.
- **Evidence.** The [probe](probes/list-alias.ts.txt) with `CORE_IN=1`, and its [readings](checks/readings.txt). By reading: the unit's new error is given only when the class's annotation has no list. A list that is there and can't be expanded fails in `expandList`, whose messages know only the list's text.
- **Required property.** Each `trait-list` error that comes from the list of a built trait names that trait. #1033 would make this package build, but an alias that can't be read for another reason still needs the message.

#### reviewer-2 (C): no row fails when a trait's own source may call `compose` without its annotation

- **Current behavior.** The code is right: `compose(TBase)` with no annotation is accepted only where the class has the generated method, so a trait's own source with no annotation, or with an exported constant, fails with `composition-shape`.
- **Why it is a problem.** The unit adds this limit, its report states it as part of the design, and nothing guards it. When every trait class counts as a built one, all 545 rows pass and both sources build. The trait's author then publishes a package whose components fail.
- **Evidence.** The last mutation below, and a [probe](probes/trait-shape.ts.txt) that reads both sources with and without it.
- **Required property.** A row fails when a trait's source with an unannotated or exported composition builds.

### Verification

- **The plugin's 545 rows:** 544 passed. One timed out at 5 s while the machine had a load of 79, `declarations.node.test.ts:240`, and that file passes alone, 17 of 17. Format, lint and typecheck of the changed files pass.
- **Mutations,** each alone, on all the plugin's rows:

| Undone or changed                                     | Rows that fail |
| ----------------------------------------------------- | -------------- |
| All of the repair, the source of `d378e07ef`          | 13             |
| The list is read from the `.d.ts`                     | 10             |
| A list that is missing is an error                    | 2              |
| A built trait's `compose(TBase)` is accepted          | 3              |
| A call with no argument isn't a composition           | 114            |
| `trait-unresolved` names the module that has the list | 2              |
| Only a built trait may omit the annotation            | none           |

- **Engines.** The changed tests are Node rows, so no mutation has a run in the three engines, and all seven were run in Node. The first five repeat the implementer's record and agree with it. No mutation is read from that record alone. The dev server's probe ran in Chromium only, because its question isn't about engines.
- **Baselines.** The unit changes no visual row and has no proposal.

### Not covered

- **`verify` hasn't run on this head,** and the pull request is a draft on purpose. Its full run has the new rows on Windows, in the job `windows`, and they have run on Linux alone.
- **Read from the implementer's record and not repeated:** the 892 built files that are the same byte for byte, the rows of the other two build plugins, and `tsdown` and Vite's two builds as the component's build. By search, no package's source has a trait that composes another, or a bound with two type arguments.
- **#1024 and #988,** which change the same plugin and aren't on this branch.
- **#1033's forms,** beyond the check that each one read here fails with a message.
