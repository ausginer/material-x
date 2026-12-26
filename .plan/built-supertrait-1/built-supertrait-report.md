# A trait of a built package that composes another trait (#1029): the report

**By the implementer, 2026-12-23, on `repo/built-supertrait-1`,** from `d378e07ef` of `repo/windows-plugins-1`. The contract is #1029 r0 and `repo:RD-26` property 2.

## What was wrong

- **The list was read only from the module's code.** Built JavaScript has no annotation, so the trait went on as if it composed nothing. This is the finding's cause.
- **A build that bundles the package failed before that,** with `composition-shape`, when the package imports `@ydinjs/core` and doesn't hold a copy of it. The plugin transforms the package's own module too, and refused its `compose(TBase)`, which has no annotation there. The finding's probe didn't meet this, because its package had core bundled in.
- **A trait whose bound has two type arguments, `Bound<I, S>`, failed with `trait-list` from source.** The plugin took the second argument for a trait list. The same condition decided it, so it is repaired here. No package of this repository has such a trait.

## The design

- **The call tells whether a trait composes others.** `compose(TBase)` has an argument and `bound()` has none, in source and in built JavaScript, also where a bundler renamed or moved the two functions.
- **The list comes from the module's declarations:** the source itself, or the `.d.ts` of a built module. The class there names the constant that has the annotation, so the constant's name in the JavaScript doesn't matter.
- **A trait that composes others and has no list that can be read is `trait-list`.** The error names the trait and its module, whether the list is missing or can't be expanded, such as an alias that can't be read. When a listed trait composes others too, the error names the trait whose own list fails.
- **A built trait's own `compose(TBase)` isn't `composition-shape`.** Only a class with the generated `Symbol.hasInstance` method counts as one.
- **`trait … can't be resolved` names the module that lists the trait,** when that isn't the component. The author of the component didn't write that name.

## Verification

- **Rows:** `tests/built-supertrait.node.test.ts` has 14, 12 of them once with the package bundled and once with it external, in `rolldown`: a tuple, a list alias and a spread of one against the same traits from source (methods, an accessor over private state, a constructor, the order of an array static, the later trait's method, and `instanceof` against both classes); no declarations; and a list whose trait has no module. `tests/optimizer.node.test.ts` has one more row, with two cache directories, for the dev server's first start.
- **Red without the repair:** 13 of the 16 rows fail with the plugin's source of `d378e07ef`. The three that pass are the traits that compose none in a built package.
- **Mutations,** each alone, on the plugin's 545 rows:

| Undone                                       | Rows that fail |
| -------------------------------------------- | -------------- |
| The list is read from the `.d.ts`            | 10             |
| A list that can't be read is an error        | 2              |
| A built trait's `compose(TBase)` is accepted | 3              |
| A call with no argument isn't a composition  | 114            |

- **In four builds,** `rolldown`, `tsdown`, Vite's library build and its application build, with the package bundled and external: a [probe](probes/composed-trait-forms.ts.txt) and its [readings](checks/composed-trait-forms.txt).
- **The built packages:** the 892 files of `core`, `drag`, `tproc` and `material-x` are the same, byte for byte (SHA-256), after `just clean-build` and without Nx's cache, with the plugin's source of `d378e07ef` and with the repair.
- `just test-build-plugins`, and format, lint and typecheck of `vite-traits-plugin`.
- **Not run:** Windows, and a browser. The dev server's row reads the served text and loads the optimizer's copies in Node.

## The repair of the feature proof's two findings

The [feature proof](../reviews/built-supertrait-1/feature-proof-claude.md) at `7a015c8f4` left two findings open. Both are repaired on 2026-12-23, from `81ea2355a`.

- **`reviewer-1`:** an error from the expansion of a trait's list knew only the list's text. It now begins with the trait and its module: _"in the list of Over, from …/composed.js: List isn't a tuple alias that can be read"_. That holds for each `trait-list` error of the expansion, a cycle included, and for a trait from source too. An error in the component's own list is as it was.
- **`reviewer-2`:** two rows fail when the source of a trait builds with a composition that has no annotation, or with one that is exported. The code was right and didn't change.

**Rows:** nine more, so the plugin has 554, and all pass on Linux. Four are in `tests/built-supertrait.node.test.ts`: a list alias and a spread of one that can't be read, with the package bundled and external. Five are in `tests/diagnostics.node.test.ts`: the two for `reviewer-2`, a trait's list inside another trait's, a cycle of two traits, and the component's own list.

**Mutations,** each alone, on the 554 rows:

| Undone or changed                                         | Rows that fail |
| --------------------------------------------------------- | -------------- |
| A trait's list is expanded without the trait's name       | 6              |
| An element or an alias that can't be read doesn't name it | 5              |
| A cycle doesn't name it                                   | 1              |
| The outermost trait is named in place of the list's own   | 2              |
| The module isn't named                                    | 6              |
| Every trait class counts as a built one (`reviewer-2`)    | 2              |

The reviewer's probes `list-alias.ts.txt`, with `CORE_IN=1`, and `trait-shape.ts.txt` were run again. The first names `B` or `C` and its module for the alias and for the spread, with the package bundled and external. The second gives `composition-shape` for both sources.

**Not run again:** the comparison of the built packages and the other two build plugins' rows, because only the text of an error changes. **Not changed:** `trait-list` for a trait with a constructor or private members that the base's chain already composes names that trait and not the one whose list has it. Its list was read, so property 2 doesn't cover it.

## For the architect: a list that names a trait with no module

**Property 1 doesn't hold for one form of a package, and the build fails there.** It is the form of the finding's own probe: a package of two entries that bundles core. `tsdown` puts `Described`'s declaration in a chunk, and `composed.d.ts` imports it from `./traits-….js`. That name is of a `.d.ts` file alone. The JavaScript of `composed.js` has no import of `Described` either, so nothing in the package leads from the list to the trait's module. The error is `trait-unresolved`: _"trait Described can't be resolved from …/composed.js"_. At `d378e07ef` such a component was built without `Described`, with no message.

- **How `tsdown` divides the declarations decides it.** With a third entry in the same package, `Described` stayed in the declarations of its own module, and the component was built right. So the row in `tests/built-supertrait.node.test.ts` writes the form itself.
- **By reading and not measured:** a package can have the same form without core in it, when the declarations of two entries share a file that isn't an entry.
- **What it would take:** to search the modules that `exports` names for one that exports the class that the chunk declares. #1033 has the same form of a package for a base's static and for a list alias.
- **The question:** is this error enough for #1029, with the form left to #1033 or to a finding of its own, or does #1029 ask for the search?

**Answered 2026-12-23 by the architect: the error is enough for #1029, and the form goes to #1033.** #1029 r1 has the rule in its properties 1 and 2, and #1033 r1 has the search in its property 3. No code or test of this unit changes. The form isn't only of a package that bundles core: a package that leaves core external, with the entries `index` and `composed`, has it too ([probe](probes/trait-module-reach.ts.txt), [readings](checks/trait-module-reach.txt)). The two repairs that the finding didn't have are in #1029 r1, and need no finding of their own.

## The merge of `main`, 2026-12-25

`a92f95e2a` merges `main` at `8bbc48fc7`, which has the Windows unit (#1053) and #1024 as one commit each. Outside this unit's own files, the merged tree is `main`'s.

- **`declarations.ts`, `plugin.ts`, `syntax.ts`, `tests/helpers.ts`, `RD-231.md` and `windows-runs.md` are `main`'s.** This unit doesn't change them. The conflicts came from the Windows unit's commits, which `main` has as a squash.
- **`trait-class.ts` is `main`'s too.** Git reported no conflict there, and kept a second `packageOf`, which #1024 moved to `declarations.ts`.
- **`annotation.ts` has both.** A trait's list is read as this unit reads it, from the declarations that #1024 finds for the import that reaches the trait. The start of a list's errors is `errorPrefix`, because `origin` is now the name of that import.
- **One new row guards the two together,** in `tests/built-supertrait.node.test.ts`: a package whose declarations only the manifest's `types` field gives, bundled and external. Without the import, both of its cases fail with `trait-list`, and no other row does.

### The recheck's open finding, ruled by the architect, 2026-12-25

**`reviewer-3` is real, its tier is C, and it doesn't hold this unit. It is #1107.** The code is right, the line is `main`'s, and no property of #1029 owes a row for it. A row here would need a new head, with a new run and a new recheck, and would change nothing that a user gets.

- **It hides more than the review says.** When the import starts at the module, a valid component fails with a message, as the review says. A tuple static of a listed trait then also builds with no message ([readings](checks/unguarded-origins.txt)). #1107 has both as witnesses.
- **A subpath that `exports` names in full, beside a pattern,** is #1032's property 2, new in r2. It is the same gap in the same file.
- **The other four changes of `declarations.ts` that leave every row passing get no finding:** `D4`, `D11`, `D13` and `D16`. Each needs a name with `$` in it, a target with two `*`, or a target that is neither JavaScript nor TypeScript, and no such package is known. `D12` is #1072.
- **#1023 r3 names this unit's row** in `tests/optimizer.node.test.ts` beside `main`'s.

## Limits

- **A minified package** is `trait-unresolved`, _"Over isn't a class decorated @trait"_, as before.
- **A trait that a package's trait composes from a second package** is #1003's.

## Sentences that no longer hold

The [text for `trait-flattener-plugin.md`](trait-flattener-plugin-text.md) has them. That document changes in the project documents' own pull request.
