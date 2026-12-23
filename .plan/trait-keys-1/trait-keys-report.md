# The keys that a component shares with a trait, and the packages that a trait or a base comes from: the report

**By the implementer, 2026-12-23, on `repo/trait-keys-1`,** from #987's `08b89c9c9`. The contracts are #992 r2, #993 r1, #994 r1 and #1002 r0, with `repo:RD-26`.

## The design

- **#992.** The component's own elements are of three sorts: those that define their key, those that exist only in the types, and fields with no value. Only the first win over a trait and silence `trait-member-conflict`. An element of the second sort leaves the class when a trait supplies its key, because `rolldown` refuses a `.ts` class that has one key twice. One of the third is `component-field` over any trait's key.
- **#993.** `checkMergedStatics` compares the keys of the traits' array and object statics with every other trait's static members and with the component's. The base isn't compared.
- **#994.** A static whose value's constant the module already exports is left alone, whatever the static holds.
- **#1002.** `rolldown/experimental`'s `ResolverFactory` has TypeScript's `bundler` resolution, `resolveDtsAsync`. `@ydinjs/macros` uses the same class, and rolldown 1.1.4, the lowest that the package's peer range takes, has the method. The plugin asks it first for the import that reaches the module, from the declarations of the module that imports it. A relative import that finds nothing goes through `exports` backwards, to the subpath that gives the module, and that subpath is resolved in the same way.

## What an author of a component sees

- `declare` over a trait's member changes only its type, in every build. It lost a trait's static string, number or boolean, and failed a library build for most other members.
- A field with no value over a trait's key fails every build, and the error says to write `declare` or a value. In Vite's build it worked with `useDefineForClassFields` off.
- A static getter, setter, method or `accessor` over a trait's array or object static fails every build. The error says to write a static field. Vite's build ignored it.
- Two traits that share a key which the component has only in the types now warn.
- A trait with a static string, number, boolean or `null` can be published and composed from its package.
- A base, a trait or a tuple alias can come from a package whose types are in another directory, in the usual forms of its manifest. A tuple in such declarations is now refused where it passed.

No component of this repository changes: the built files of `@ydinjs/core` and `@ydinjs/material-x`, 757 of them, are byte-identical with #987's plugin and with this one, and neither build warns.

## Verification

- **Rows:** 647 in `vite-traits-plugin` and 280 in `macros`, all passing. Of the 270 in the three files of witnesses, 198 fail with #987's source.
- **Changed expectations:** #987's three rows of a field with no value in Vite's build with the option off, and one row of the emitted text for such a field. They expect `component-field`.
- **Mutations:** ten, each caught ([readings](checks/mutations.txt)).
- **TypeScript's resolution against the plugin's:** 21 of 23 forms agree ([probe](probes/types-resolution.ts.txt), [readings](checks/types-resolution.txt)).
- Format, lint and typecheck of `vite-traits-plugin`.

## A departure from #1002, for the architect

_(Accepted by the architect on 2026-12-23: #1002 r1 states the limit, and `repo:RD-26` property 5 with it. The build doesn't always fail over such a package: a static that its declarations give as a tuple passes ([readings](checks/unread-forms.txt)).)_

_(Changed by the architect on 2026-12-23, on `fp-2` of the [feature proof](../reviews/trait-keys-1/feature-proof-claude.md): only the versioned condition is accepted. With `types` after `default`, a component builds on `main` and a tuple is refused, so "as before" below isn't true of it. #1002 r2 requires the form, and `repo:RD-26` property 5 says so.)_

Property 1 says _every form that TypeScript's `bundler` resolution reads_. Two aren't read, and a component over such a package fails with `static-kind` as before, unless the `.d.ts` is beside the `.js`:

- **`types` after `default`.** TypeScript goes on when `default` gives JavaScript with no declarations. The resolver stops there. `types` after `import` is read.
- **A versioned condition,** such as `types@>=5`. It depends on the author's TypeScript version, which the build doesn't know.

## Limits

- **Not read:** Vite's dev server, a page that runs the built application, and `customConditions`.
- **#988,** at `e6123f3cc`, conflicts with this branch in four files: `declarations.ts`, where its guard for a `null` target is in the code that this unit replaces and `subpathsTo` covers it, and `plugin.ts`, `syntax.ts` and `tests/helpers.ts`, where each side adds a method to `ModuleLoader`, `bundledSpecifier` there and `resolveTypes` here. Whichever comes second keeps both methods.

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
