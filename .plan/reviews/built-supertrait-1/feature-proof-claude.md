# Feature proof of a built package's trait that composes another trait (#1029)

**Verdict at `7a015c8f4`: not accepted yet.** Every witness of #1029 r1 holds on Linux, and no trait was lost without an error in any package form that was read. Two findings are open. `reviewer-1`, of tier B, is a case of property 2 in which the error doesn't name the trait. `reviewer-2`, of tier C, is a guard that no row covers. After their repair, acceptance still waits for `verify`, which hasn't run on this head.

**Contract:** #1029 r1, properties 1 to 3, and `repo:RD-26` property 2. **Read at** `7a015c8f4`, whose source and tests are those of `88c0ae213`. The unit's diff is `d378e07ef..7a015c8f4`.

## The properties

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

## Findings

### reviewer-1 (B): when a built trait's list is an alias that can't be read, the error names the alias and not the trait

- **Current behavior.** A package bundles core and has a trait `B` that composes `List`, a list alias. `tsdown` puts the declaration of `List` in a file that has no JavaScript module. A component that composes `B` alone fails with `trait-list`: _"List isn't a tuple alias that can be read"_. The error is placed at the component's own constant, `component.ts:4:6`. The same happens with `[...List]`, and with the package bundled and external.
- **Contract.** #1029 r1, property 2: _"When the list can't be read, the build fails with `trait-list`, and the error names the trait that composes."_ The unit's [text for `trait-flattener-plugin.md`](../../built-supertrait-1/trait-flattener-plugin-text.md), §2, promises the same.
- **Why it is a problem.** The component's author never wrote `List`, and nothing in the message leads to `B` or to the package. The two other errors of this unit name the trait and the module.
- **Evidence.** The [probe](probes/list-alias.ts.txt) with `CORE_IN=1`, and its [readings](checks/readings.txt). By reading: the unit's new error is given only when the class's annotation has no list. A list that is there and can't be expanded fails in `expandList`, whose messages know only the list's text.
- **Required property.** Each `trait-list` error that comes from the list of a built trait names that trait. #1033 would make this package build, but an alias that can't be read for another reason still needs the message.

### reviewer-2 (C): no row fails when a trait's own source may call `compose` without its annotation

- **Current behavior.** The code is right: `compose(TBase)` with no annotation is accepted only where the class has the generated method, so a trait's own source with no annotation, or with an exported constant, fails with `composition-shape`.
- **Why it is a problem.** The unit adds this limit, its report states it as part of the design, and nothing guards it. When every trait class counts as a built one, all 545 rows pass and both sources build. The trait's author then publishes a package whose components fail.
- **Evidence.** The last mutation below, and a [probe](probes/trait-shape.ts.txt) that reads both sources with and without it.
- **Required property.** A row fails when a trait's source with an unannotated or exported composition builds.

## Verification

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

## Not covered

- **`verify` hasn't run on this head,** and the pull request is a draft on purpose. Its full run has the new rows on Windows, in the job `windows`, and they have run on Linux alone.
- **Read from the implementer's record and not repeated:** the 892 built files that are the same byte for byte, the rows of the other two build plugins, and `tsdown` and Vite's two builds as the component's build. By search, no package's source has a trait that composes another, or a bound with two type arguments.
- **#1024 and #988,** which change the same plugin and aren't on this branch.
- **#1033's forms,** beyond the check that each one read here fails with a message.
