# A trait of a built package that composes another trait (#1029): the report

**By the implementer, 2026-12-23, on `repo/built-supertrait-1`,** from `d378e07ef` of `repo/windows-plugins-1`. The contract is #1029 r0 and `repo:RD-26` property 2.

## What was wrong

- **The list was read only from the module's code.** Built JavaScript has no annotation, so the trait went on as if it composed nothing. This is the finding's cause.
- **A build that bundles the package failed before that,** with `composition-shape`, when the package imports `@ydinjs/core` and doesn't hold a copy of it. The plugin transforms the package's own module too, and refused its `compose(TBase)`, which has no annotation there. The finding's probe didn't meet this, because its package had core bundled in.
- **A trait whose bound has two type arguments, `Bound<I, S>`, failed with `trait-list` from source.** The plugin took the second argument for a trait list. The same condition decided it, so it is repaired here. No package of this repository has such a trait.

## The design

- **The call tells whether a trait composes others.** `compose(TBase)` has an argument and `bound()` has none, in source and in built JavaScript, also where a bundler renamed or moved the two functions.
- **The list comes from the module's declarations:** the source itself, or the `.d.ts` of a built module. The class there names the constant that has the annotation, so the constant's name in the JavaScript doesn't matter.
- **A trait that composes others and has no list that can be read is `trait-list`.** The error names the trait and its module.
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

## For the architect: a list that names a trait with no module

**Property 1 doesn't hold for one form of a package, and the build fails there.** It is the form of the finding's own probe: a package of two entries that bundles core. `tsdown` puts `Described`'s declaration in a chunk, and `composed.d.ts` imports it from `./traits-….js`. That name is of a `.d.ts` file alone. The JavaScript of `composed.js` has no import of `Described` either, so nothing in the package leads from the list to the trait's module. The error is `trait-unresolved`: _"trait Described can't be resolved from …/composed.js"_. At `d378e07ef` such a component was built without `Described`, with no message.

- **How `tsdown` divides the declarations decides it.** With a third entry in the same package, `Described` stayed in the declarations of its own module, and the component was built right. So the row in `tests/built-supertrait.node.test.ts` writes the form itself.
- **By reading and not measured:** a package can have the same form without core in it, when the declarations of two entries share a file that isn't an entry.
- **What it would take:** to search the modules that `exports` names for one that exports the class that the chunk declares. #1033 has the same form of a package for a base's static and for a list alias.
- **The question:** is this error enough for #1029, with the form left to #1033 or to a finding of its own, or does #1029 ask for the search?

**Answered 2026-12-23 by the architect: the error is enough for #1029, and the form goes to #1033.** #1029 r1 has the rule in its properties 1 and 2, and #1033 r1 has the search in its property 3. No code or test of this unit changes. The form isn't only of a package that bundles core: a package that leaves core external, with the entries `index` and `composed`, has it too ([probe](probes/trait-module-reach.ts.txt), [readings](checks/trait-module-reach.txt)). The two repairs that the finding didn't have are in #1029 r1, and need no finding of their own.

## Limits

- **A minified package** is `trait-unresolved`, _"Over isn't a class decorated @trait"_, as before.
- **A trait that a package's trait composes from a second package** is #1003's.

## Sentences that no longer hold

The [text for `trait-flattener-plugin.md`](trait-flattener-plugin-text.md) has them. That document changes in the project documents' own pull request.
