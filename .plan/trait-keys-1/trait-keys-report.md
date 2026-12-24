# The keys that a component shares with a trait, and the packages that a trait or a base comes from: the report

**By the implementer, 2026-12-23, on `repo/trait-keys-1`,** from #987's `08b89c9c9`. The contracts are #992 r3, #993 r3, #994 r2 and #1002 r2, with `repo:RD-26`. The [feature proof](../reviews/trait-keys-1/feature-proof-claude.md) read `3157b554c`, and what it changed is in [its section](#the-repair-of-the-feature-proof).

## The design

- **#992.** The component's own elements are of three sorts: those that define their key, those that exist only in the types, and fields with no value. Only the first win over a trait and silence `trait-member-conflict`. An element of the second sort leaves the class when a trait supplies its key, because `rolldown` refuses a `.ts` class that has one key twice. One of the third is `component-field` over any trait's key.
- **#993.** `checkMergedStatics` compares the keys of the traits' array and object statics with every other trait's static members and with the component's. The base isn't compared. It runs before the check of `super`, so a getter that reads `super.observedAttributes` gets its error.
- **#994.** A static whose value's constant the module already declares or exports is left alone, whatever the static holds. A constant that a shared chunk exports only under a short name is exported under its own name too.
- **#1002.** `rolldown/experimental`'s `ResolverFactory` has TypeScript's `bundler` resolution, `resolveDtsAsync`. `@ydinjs/macros` uses the same class, and rolldown 1.1.4, the lowest that the package's peer range takes, has the method. The plugin asks it first for the import that reaches the module, from the declarations of the module that imports it. A relative import that finds nothing, and an import whose `types` comes after a condition that gives JavaScript, go through `exports` backwards, to the entry that gives the module. The declarations are the first that exist of the paths that this entry gives, in TypeScript's order. The entry that the import names comes first when several give the module.

## What an author of a component sees

- `declare` over a trait's member changes only its type, in every build. It lost a trait's static string, number or boolean, and failed a library build for most other members.
- A field with no value over a trait's key fails every build, and the error says to write `declare` or a value. In Vite's build it worked with `useDefineForClassFields` off.
- A static getter, setter, method or `accessor` over a trait's array or object static fails every build. The error says to write a static field with only the component's own value. Vite's build ignored it.
- Two traits that share a key which the component has only in the types now warn.
- A trait with a static string, number, boolean or `null` can be published and composed from its package, and a package whose entries share the trait's chunk can be bundled.
- A base, a trait or a tuple alias can come from a package whose types are in another directory, in every form of its manifest that TypeScript reads but a versioned condition. A tuple in such declarations is now refused where it passed.

No component of this repository changes: the built files of `@ydinjs/core` and `@ydinjs/material-x`, 757 of them, are byte-identical with #987's plugin and with this one, and neither build warns.

## Verification

- **Rows:** 727 in `vite-traits-plugin`, all passing, and 280 in `macros`, read at `3157b554c`. At `3157b554c`, 198 of the 270 in the three files of witnesses fail with #987's source.
- **Changed expectations:** #987's three rows of a field with no value in Vite's build with the option off, and one row of the emitted text for such a field. They expect `component-field`.
- **Mutations:** ten at `3157b554c` and eight after the repair, each caught ([readings](checks/mutations.txt)).
- **TypeScript's resolution against the plugin's:** 21 of 23 forms agree at `3157b554c`, by the resolver alone ([probe](probes/types-resolution.ts.txt), [readings](checks/types-resolution.txt)). After the repair, the architect's [probe](probes/types-after-default.ts.txt) agrees with TypeScript in every form but the versioned ones ([readings](checks/types-after-default-repaired.txt)).
- Format, lint and typecheck of `vite-traits-plugin`.

## A departure from #1002, for the architect

_(Accepted by the architect on 2026-12-23: #1002 r1 states the limit, and `repo:RD-26` property 5 with it. The build doesn't always fail over such a package: a static that its declarations give as a tuple passes ([readings](checks/unread-forms.txt)).)_

_(Changed by the architect on 2026-12-23, on `fp-2` of the [feature proof](../reviews/trait-keys-1/feature-proof-claude.md): only the versioned condition is accepted. With `types` after `default`, a component builds on `main` and a tuple is refused, so "as before" below isn't true of it. #1002 r2 requires the form, and `repo:RD-26` property 5 says so.)_

_(Added by the architect on 2026-12-23, on `fp-4` of the [recheck](../reviews/trait-keys-1/feature-proof-recheck-claude.md): two more forms are accepted as limits, which entry of `exports` counts when several give one `.js`, and a `.ts` beside the `.js`. #1002 r3 and `repo:RD-26` property 5 say so. The recheck's `fp-5`, a missing row, is #1032 and doesn't hold the merge.)_

_(Added by the architect on 2026-12-24, on `fp-6` and `fp-7` of the [recheck of the merge](https://github.com/ausginer/material-x/pull/1024#issuecomment-8001055064): both are repaired in this unit. The [ruling](merge-recheck-ruling.md) has the work, and #1002 r4 the witnesses.)_

**A versioned condition,** such as `types@>=5`, isn't read. It depends on the author's TypeScript version, which the build doesn't know. A component over such a package is as it was: `static-kind` when the kind can't be read from the value, unless a plain `types` or a `.d.ts` beside the `.js` gives it. `types` after `default` was a second such form until the repair below.

## The repair of the feature proof

| Finding | Repair | Rows |
| --- | --- | --- |
| `fp-1` | The transform also looks for the constant's declaration, and exports it under its own name when only a short one is exported | A package of three entries that share the trait's chunk, for each value and each builder, bundled by `rolldown` and in an application |
| `fp-2` | The declarations are read from the entry of `exports`, in TypeScript's order. It takes the place of the second resolution, which found `types` after `import` | `types` after `default` in one entry, in `import`, with no subpath, in a pattern, in an array, for the second of two subpaths, for a relative import, with a tuple, and with a `.d.ts` beside the `.js` |
| `fp-3` | `checkMergedStatics` runs before `checkLayers`, and its message says _with only the component's own value_ | The getter that returns `[...super.observedAttributes, 'label']`, and a static field that reads `super`, which stays `class-super-trait-member` |

**A consumer can't compose a trait through an entry that takes it from a shared chunk.** Such an entry is a re-export, which the flattener doesn't follow (`repo:RF-66`, #77), whatever the static is. The rows for `fp-1` import a finished component and a function that reads the trait.

## The merge with #1053 and the repair of the merge's recheck

**By the implementer, 2026-12-24.** The merge takes `main` at `29c2de1b7`, with #1053. The repair is the commit after it, by the [ruling](merge-recheck-ruling.md) on `fp-6` and `fp-7`.

**The merge:**

- **`annotation.ts`.** A listed trait has #1053's `rawSpecifier` and this unit's `origin`. `reachTraits` stays as #1053 has it.
- **`plugin.ts`.** The loader has `loadDeclared`, `isExternal` and `externalSpecifier` of #1053, and `resolveTypes` of this unit.
- **One function in place of two, where git found no conflict.** #1053's `packageOf` and this unit's `manifestOf` both found the nearest manifest with a name. `packageOf` stays. It is now in `declarations.ts`, because `trait-class.ts` already imports that module.
- **Windows, where git found no conflict.** The types' resolver gets the importer with the system's separators, as #1053's own resolver does, and the loader gives the file that it finds with the host's. One row of `package-types.node.test.ts` expected `/` in a path that rolldown and tsdown write, and now accepts both.

**`fp-7`.** `resolveTypes` also takes the module that the build takes the import to. It gives nothing when that module is in another package than the one that the import names, and `declarationFile` then goes on to `exports` and the file beside the module.

- The two packages are compared by the real paths of their directories. So separators don't matter, nor a symbolic link that Vite's `preserveSymlinks` keeps in its ids.
- The resolver also reads a manifest's `module`. Without it, it finds no module for a package with only `module` and `types`, and an alias over such a package still gave the wrong declarations. The [sketch](probes/aliased-package.patch.txt) has that gap.
- The [probe](probes/aliased-package.ts.txt) gives the sketch's [readings](checks/aliased-package.txt), line for line.

**`fp-6`.** The rows of #1002's property 4: an array of targets with `null` first, in the three builds, and #988's two rows with `types` after `default` and the `.d.ts` in another directory.

**Rows:** 869 in `vite-traits-plugin`, 304 in `macros` and 75 in `vite-custom-element-assets`, all passing on Linux through `just test-build-plugins`. The merge alone has 844. With the source of `71293140d`, 18 of the new rows fail, which are all those of `fp-7`. The [mutations](checks/mutations.txt) have the rest. The 772 built files of `core` and `material-x` are byte-identical with the plugin of `29c2de1b7` and with this one.

## The package of a module, and the import of a trait

**By the implementer, 2026-12-24,** from `881c2357f`, by the [ruling](manifest-recheck-ruling.md) on `fp-8` and `fp-9`. The contract is #1002 r6.

**`fp-8`.** `packageOf` first reads the manifest of the module's directory in `node_modules`, the last one of its path, with its scope. When that directory has no manifest with a name, or the module isn't in `node_modules`, the nearest manifest above the module with a name decides, as before. No caller changes. The [probe](probes/named-manifest.ts.txt) gives the sketch's [readings](checks/named-manifest.txt), line for line.

**Rows,** in `package-types.node.test.ts`, each in the three builds. The readings of `a3dd7cc40` are its source with these rows:

| Row | `a3dd7cc40` | Now |
| --- | --- | --- |
| Property 1: `dist/package.json` has a name, with `types` and `default`, and with `types` after `default` | 6 fail | pass |
| Property 2: the same with a tuple, `types` and `default` | 3 fail | pass |
| Property 2: the tuple of `pkg/sub`, whose directory has a manifest | 1 fails, in `tsdown` | pass |
| Property 5, `fp-9`: a trait with `main` and `types`, through a tuple alias and through the component's own import | pass | pass |
| Property 6: a copied method that uses a module beside the trait's | 3 fail | pass |
| The first of these in a scope, with `types` after `default` | 3 fail | pass |
| A superclass in a package that is installed inside the package | pass | pass |
| A copied method of a trait in a directory of `node_modules` that is no package | pass | pass |

The last three aren't in #1002. The mutations need them: without them, no row of this file reads the last `node_modules`, the scope or the way back to the nearest manifest.

**All rows:** 899 in `vite-traits-plugin`, 304 in `macros` and 75 in `vite-custom-element-assets`, all passing on Linux. The [mutations](checks/mutations.txt) have the rest. The 772 built files of `core` and `material-x` are byte-identical with the plugin of `29c2de1b7` and with this one.

## Limits

- **Not read:** Vite's dev server, a page that runs the built application, and `customConditions`.
- **#988,** at `e6123f3cc`, conflicts with this branch in four files: `declarations.ts`, where its guard for a `null` target is in the code that this unit replaces and `subpathsTo` covers it, and `plugin.ts`, `syntax.ts` and `tests/helpers.ts`, where each side adds a method to `ModuleLoader`, `bundledSpecifier` there and `resolveTypes` here. Whichever comes second keeps both methods. _(Merged on 2026-12-23, with #988 on `main` at `d49db633b`: `declarations.ts` is this unit's, and the other three files keep both methods. The rows of #988 in `tests/optimizer.node.test.ts` pass, the two of a `null` target included.)_

## The sentences for `repo:RD-26`

_(Written on 2026-12-23, as the second amendment of that date in [`repo:RD-26`](../decisions/RD-26.md).)_

An architect writes them. Each replaces the text named before it, or is added where it says.

**Property 2,** in the parenthesis of its amendment of 2026-12-23, _"The two cases that #987 leaves"_: both are done, by #992 and #993.

**Property 3,** a new bullet:

> A static method, getter, setter or `accessor` field has no kind that merges. When a trait supplies a key as an array or object static, and another trait, in either order, or the component has the key in one of these forms, the build fails with `static-kind-mismatch`. The base isn't such a source: its static getter's value is read and merged, and a trait's static getter over an array of the base alone replaces it.

**Property 4,** its last bullet, _"The warning is silent when the component declares the key, and the component's declaration wins over every trait"_, becomes three:

> - The warning is silent when the component defines the key, and the component's definition wins over every trait.
> - **A key that the component has only in the types doesn't win over a trait.** That is a `declare` field, an `abstract` field, method or accessor, and a method with no body. The class has what it has without the element, and the warning is given as without it.
> - **A component's field with no value and without `declare` or `abstract` is a build error, `component-field`, when a trait supplies its key,** whatever `useDefineForClassFields` is. What such a field defines depends on that option, which the plugin doesn't read. An author who wants to change only the type of a trait's member writes `declare`.

**Property 5,** its item _"A `.js` module's static and member kinds come from the `.d.ts` that its package's `types` condition names"_:

> A `.js` module's static and member kinds come from the file that TypeScript's `bundler` resolution finds for the import that reaches the module, in every form of the package's manifest but a `types` after `default` and a versioned `types@…`. A module that no import and no entry of `exports` gives declarations for has the `.d.ts` beside it.

## The sentences for `.agents/docs/trait-flattener-plugin.md`

_(The final text, by the architect, is [`trait-flattener-plugin-text.md`](trait-flattener-plugin-text.md). It takes the place of the sentences below.)_

**_Statics merged by kind_, the first paragraph.** _"the trait's TypeScript source, or the `.d.ts` that its package's `types` condition names for a `.js`"_ becomes:

> the trait's TypeScript source, or, for a `.js`, its declarations.

**After that paragraph,** a new one:

> **The declarations of a `.js` module** are the file that TypeScript's `bundler` resolution finds for the import that reaches the module, through rolldown's resolver. When it finds none, as for a relative import of a built module whose declarations are elsewhere, they are the file that TypeScript finds for a subpath that the package's `exports` maps to the module, and else the `.d.ts` beside it. Two forms of a manifest that TypeScript reads aren't read: a `types` condition after `default`, and a versioned one, such as `types@>=5`.

**The same section, the row of the simple kind,** _"the last trait's value, or nothing when the component declares the key"_:

> the last trait's value, or nothing when the component defines the key or a later trait's static method or accessor wins it

**The same section, after its last paragraph:**

> **A static method, getter, setter or `accessor` field has no kind that merges.** When a trait supplies a key as an array or object static, and another trait, in either order, or the component has the key in one of these forms, the build fails with `static-kind-mismatch`. So a component of a trait with attributes writes its own `observedAttributes` as a static field, `static observedAttributes: readonly string[] = ['label']`, whose value merges with the trait's, and not as a static getter. A base's static getter isn't refused: its value is read and merged. A trait's static getter over an array of the base alone replaces it.

**_Layers keep their meaning_,** _"unless the component declares the key itself"_ becomes _"unless the component defines the key itself"_. After the first paragraph:

> **A component's element that exists only in the types changes only the types.** That is a `declare` field, an `abstract` field, method or accessor, and a method with no body. The class has the trait's method, accessor pair or static as it has without the element, two traits that supply the key still give the warning, and the plugin leaves the element out. To change only the type of a trait's member, write `declare`: `declare static observedAttributes: readonly string[]`.

**The same section, in the list of errors:**

> - a component's field with no value and without `declare` or `abstract`, over a key that a trait supplies, because `useDefineForClassFields` decides whether it defines `undefined` or nothing, and the plugin doesn't read that option. An `accessor` field without `abstract` always defines its key.

**_Diagnostics_, the row of `static-kind-mismatch`,** added at its end:

> Or a trait supplies the key as an array or object static, and another trait or the component has it as a static method, getter, setter or `accessor` field. The message names both sources and what each has. It is reported at the component's member when the component is one of them, and otherwise at the composition.

**The row of `component-field`,** added at its end:

> Or a field of the component, instance or static, has no value and no `declare` or `abstract`, and a trait supplies its key. Reported at the field. The message names the key and the last trait that supplies it.

**The row of `trait-member-conflict`,** _"Silent when the component declares the key"_:

> Silent when the component defines the key.

**_Plugin architecture_,** a new row of the table:

> | `types-resolver.ts` | The file that TypeScript finds for an import's types |

**_Verification_,** new items of the list:

> - a key that a trait shares with another trait or the component, in a `.ts` component that is built and run (`tests/shared-key.node.test.ts`), by rolldown, tsdown and Vite: the source that wins, the component's elements that exist only in the types, a static that merges beside a static method or accessor, and the field with no value with `useDefineForClassFields` on and off;
> - a built trait's static of each literal, built again in a library that bundles the package and in an application (`tests/built-static.node.test.ts`);
> - the declarations of a package with its JavaScript and its types in two directories, in each form of its manifest (`tests/package-types.node.test.ts`).

_What the plugin does to each module_, on a built trait module (_"Each step leaves its result recognizable…"_), stays, as #994 says.
