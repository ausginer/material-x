# One source for each key of a flattened class (#987, #967 r1): feature proof

**Files were read at:** `5d3a4c389`, the head of `repo/duplicate-member-1`, in slot `l`. **Diff reviewed:** `c0c661a77...5d3a4c389`. It is one commit, so it is also the last commit that changed more than records.

**Governing records:** #967 r1, read with `.scripts/finding.ts 967 r1`; `repo:RD-26` property 4; the implementer's [report](../../duplicate-member-1/duplicate-member-report.md).

**Rechecked at `f90bc34fb`:** accepted, with `verify` pending. See the [recheck](#recheck-at-f90bc34fb).

**Verdict: not accepted at `5d3a4c389`.** Every witness of #967 holds in the three builds. `fp-1` blocks: some components that kept their trait's method on `main` now lose it, with no warning. `fp-2` blocks nothing in this pull request. `fp-3` to `fp-6` are on `main` too and are outside #967.

| Finding | Tier | On `main` | Claim |
| --- | --- | --- | --- |
| `fp-1` | A, blocks | no | A component's member that exists only in the types removes the trait's method |
| `fp-2` | C | no | The implementer's list of sentences that no longer hold lacks three |
| `fp-3` | B | yes | A component's `declare` or `abstract` field over a trait's method fails in `rolldown` and `tsdown` |
| `fp-4` | A | yes | A component's `declare static` field removes a trait's simple static |
| `fp-5` | A | yes | A trait's static method doesn't win over an earlier trait's array static |
| `fp-6` | B | yes | A built trait with a literal simple static can't be bundled again |

## The contract's witnesses

Each is a component in a `.ts` file, built and then run, with `main`'s plugin and the branch's ([probe](probes/shared-keys.ts.txt), [readings](checks/shared-keys.txt)).

| Witness | `rolldown` and `tsdown` | Vite's build |
| --- | --- | --- |
| A trait and the component have one method | the component's, no warning. `main` fails | the component's, no warning, as on `main` |
| Two traits have one method | the later trait's, with `trait-member-conflict`. `main` fails | the same as on `main` |
| Two traits have one static method | the later trait's, with the warning. `main` fails | the same as on `main` |
| Two traits have one accessor pair | the later trait's, with the warning, as on `main` | the same as on `main` |

**Beyond the witnesses, these also hold:**

- a subtrait's method over its supertrait's, and the component's over both;
- a trait in another package's built JavaScript, which the implementer hadn't read ([readings](checks/packages-and-supertraits.txt));
- a method with overload signatures, a getter, a field with a value, a quoted key and a computed literal key;
- another member of the trait that calls the overridden method, and a subclass that calls it through `super`.

**A component in a `.js` file,** which #967 and the report leave unread, isn't a case: a composition is read from a type annotation.

## The coordinator's questions

### The two changes beyond the issue

- **A later trait's static method over an earlier trait's simple static: right.** It is property 4, _"the last trait wins any other shared key: a method, a whole accessor pair or a simple static"_. Vite's build on `main` gave the earlier value with no warning. The branch gives the method, with the warning, in the three builds. The same now holds for a later static accessor pair.
- **One more change follows from it, and the pull request doesn't name it.** A static accessor pair, then a later trait's simple static, then the component's lone static getter was `class-accessor-half` on `main` and now builds with the component's getter. That is also right, because the pair has already lost. The description says that every error is otherwise as before.
- **The accessor pairs of `option.js`, `slider.js` and `TextFieldCore.js`: nothing observable goes with them.** In Chromium, with the plugin built from each side, `mx-option`, `mx-slider`, `mx-text-field` and the multiline text field have the same `value` descriptors, the same `observedAttributes`, the same sets of own keys, and the same readings after each write of the attribute and the property and after a form reset ([readings](checks/value-pairs.txt)).
  - **What differs** is the place of `value` among the prototype's own keys, which only `Reflect.ownKeys` and its like show. The keys aren't enumerable. The traits baseline already leaves this order out, and says that engines disagreed on it for a key that a class defines twice.
  - No class in the packages reads the trait's pair through `super.value`, and in the component itself that is a build error.

### A component's `declare` field with a trait's method

**It is outside #967 r1.** The contract is about a component that _"declares a method"_, and each witness is a method, a static method or an accessor pair. A `declare` field has no member at runtime, so property 4 gives it nothing to win. The branch fails there exactly as `main` does, and the report says so.

It is still a defect that valid code reaches, with the same cause and the same symptom as #967. It is `fp-3`, for the architect to register or to add to #967.

### The list of sentences

**The five sentences are correct, and the list isn't complete.** See `fp-2`.

## `fp-1`: a component's member that exists only in the types removes the trait's method

- **Behavior.** The plugin leaves out the trait's member when the component has any element of that key other than a `declare` field. Two other elements also have no member at runtime, and then the class has neither.

  | The component has | Build | `main` | `5d3a4c389` |
  | --- | --- | --- | --- |
  | `override describe?(): string;`, with no body | the three | the trait's method | **no `describe`** |
  | `override describe!: () => string;`, with `useDefineForClassFields: false` | Vite | the trait's method | **no `describe`** |
  | the same | `rolldown`, `tsdown` | the build fails | **builds, no `describe`** |
  | `static make: () => string;`, with the same option | Vite | the trait's method | **no `make`** |

  The uninitialized field also removes a trait's accessor pair in the same way. No build warns.

- **Evidence.** The [readings](checks/shared-keys.txt) of the optional method, also [with `override`](checks/packages-and-supertraits.txt), and those of the [field](checks/field-semantics.txt) with the option on and off. With the option on, the field defines `undefined` on both sides, which is right.
- **TypeScript accepts them** ([readings](checks/types.txt)): the optional method when the trait's method is optional too, and the field over a method, or over the pair of a trait that lost another key. I didn't typecheck the static field.
- **What it violates.** Property 4: the component's _declaration_ wins, and here nothing is left to win at runtime. The report's own rule is the same: a `declare` field _"defines nothing at runtime, so the trait's member stays"_. The comment on `defined` in `rules.ts`, _"Those that exist at runtime: all but the `declare` fields"_, isn't true.
- **No row shows it.** With methods that have no body also taken out of `defined`, all 400 rows pass (M4 in the [mutations](checks/mutations.txt)).
- **Whom it reaches by correct use.** An author of a component outside this repository. The field needs a project that sets `useDefineForClassFields: false`, where redeclaring a member's type without `declare` is ordinary. The optional method is rare. No component of this repository has either.
- **If it stays.** The component loses a method that its types still promise, or that they call optional, and the author gets no message.
- **Required property.** A component's element that has no member at runtime doesn't remove a trait's member. No build that gives the trait's member on `main` loses it, and no build that fails on `main` succeeds without it.

## `fp-2`: the list of sentences lacks three

I searched the documents, the READMEs, the skills, the decisions and the source comments. The report's five are right: property 2 of `repo:RD-26`, two in `trait-flattener-plugin.md`, one in `architecture.md` and one in `packages/core/README.md`.

**Missing, all in `.agents/docs/trait-flattener-plugin.md`:**

1. _A composition_, on a trait's members: _"methods, getters and setters, instance and static, are copied as their source text"_. One that loses its key isn't copied.
2. _Statics merged by kind_, the row of the simple kind: _"the last trait's value, or nothing when the component declares the key"_. Nothing is emitted either when a later trait's static method or accessor wins.
3. _The copy_ and the `trait-binding-shadowed` row, which speak of a name that _"copied source reads"_. The check also refuses a name that only a left out member reads ([reading](checks/field-semantics.txt)). The report says that the checks read every trait's members, and the document doesn't.

**Two comments, less exact than before and not false enough to repair alone:**

- `compose`'s JSDoc in `packages/core/src/traits/composition.ts`: _"copies the traits' members into the class"_. It is published in the declarations, so it can go with the README's sentence.
- `sortedKeys` in `packages/material-x/tests/traits-baseline.browser.test.ts` gives _"a key that one class body defines twice"_ as a reason. No flattened class of the package has one now.

**Required property.** The documents' pull request covers these with the five.

## `fp-3`: a `declare` or `abstract` field over a trait's method fails in `rolldown` and `tsdown`

- **Behavior.** `declare describe: () => string;` in the component, or `abstract describe: () => string;` in an abstract one, over a trait's method: both builds fail with _"Identifier `describe` has already been declared"_, and Vite builds with the trait's method. `declare label: string;` over an accessor pair fails too. The report names the `declare` field and not the `abstract` one.
- **Evidence.** The [readings](checks/shared-keys.txt), the same on `main`. [TypeScript accepts](checks/types.txt) both fields over a method, and the `declare` field over the pair of a trait that lost another key.
- **What it violates.** Nothing that is written for this case. It is #967's symptom: the component works in an application and can't be built as a library.
- **If it stays.** The build fails with an error that doesn't name the trait.
- **Required property.** A component that TypeScript accepts, with a field that exists only in the types, builds in the three builds and keeps the trait's member.

## `fp-4`: a `declare static` field removes a trait's simple static

- **Behavior.** With `static make: string = 'a'` in the trait and `declare static make: string;` in the component, the class has no `make` in any build, on `main` and on the branch.
- **Evidence.** The [readings](checks/shared-keys.txt). [TypeScript accepts it](checks/types.txt).
- **What it contradicts.** The report says that a `declare` field leaves the trait's member. That is true of a method and not of a simple static. The document says _"nothing when the component declares the key"_, which can be read either way. **Routed to the architect:** which reading is meant.
- **If it stays.** The types promise a string and the value is `undefined`, with no warning.

## `fp-5`: a static method doesn't win over an earlier trait's array static

- **Behavior.** The first trait has `static make: readonly string[]` and the second `static make(): string`. `rolldown` and `tsdown` fail, as in #967. Vite gives the array, although the types say the method, and doesn't warn. In the other order the array is the right one, and the first two builds fail as well.
- **Evidence.** The [readings](checks/shared-keys.txt), the same on `main`. [TypeScript accepts](checks/types.txt) both orders. The report names the case as not read. I read an array and not an object.
- **What it violates.** Property 4: the last trait wins a shared key that is a method. #967's witnesses don't have it. The header of `rules.ts` now says _"Each key has one source"_, which isn't true here.
- **Required property.** The class has the last trait's member, with the warning, or the build fails with a code of the plugin. Which one is the architect's.

## `fp-6`: a built trait with a literal simple static can't be bundled again

- **Behavior.** A trait with `static make: string = 'pa'` is built by `tsdown` or `rolldown`. A component of another package composes it, and its build bundles the trait's module. The three builds fail with _"Duplicated export '__mxflat_PA_make_…'"_.
- **Evidence.** The end of the [readings](checks/field-semantics.txt), with `main`'s plugin. The trait's build writes the literal back into the static field, so the plugin doesn't see that the value was already moved to a constant, and moves it again.
- **What it violates.** `trait-flattener-plugin.md`: _"Each step leaves its result recognizable, so the transform of another package's built trait module changes only what is missing"_.
- **Whom it reaches.** An author of a trait package. No trait of this repository has a simple static. I didn't read a build that leaves the trait's module external.
- **It has no relation to this unit.** I met it while reading built traits.

## Runs

- **Node, at `5d3a4c389`:** `vite-traits-plugin` 400 of 400 and `macros` 280 of 280. With `main`'s source, 17 of the 27 new rows fail, as the report says.
- **Chromium, at `5d3a4c389`:** the traits baseline and the `browser` rows of `select`, `slider` and `text-field`: 8 files, 803 passed, 5 skipped. The plugin's built file that those rows use is byte-identical to a fresh build of the branch.
- **Firefox and WebKit:** pending. `verify` run 51299581396 on `5d3a4c389` was still in its `chromium`, `firefox` and `webkit` jobs when this was written. Its `static`, `docs` and `measurements` jobs passed.
- **Mutations.** The mechanism is in a build plugin, and its rows run in Node alone, so no mutation was repeated in the three engines.
  - **Repeated in Node** ([record](checks/mutations.txt)): the component's own key no longer wins, 7 rows fail; every member is kept, 18; the first trait wins, 23. My own M4 fails none, which is part of `fp-1`.
  - **Read from the implementer's [record](../../duplicate-member-1/checks/mutations.txt):** a `declare` field counts as a definition, a simple static doesn't take part, and a simple static that lost is emitted.
- **Baselines:** no proposal exists and none is owed, because no row draws differently by the contract. The visual rows are CI's.

## Not covered

- The built packages as whole files. I read the implementer's [comparison](../../duplicate-member-1/checks/built-packages.txt) and didn't build them again. My readings of the three elements are from source, through each plugin.
- Vite's dev server and an application build. The implementer's probe shows that the dev server serves each case.
- An object static with a static method, and a trait's module that stays external in the component's build.
- The neighbours of the change. That is the integrity lens.

## Recheck at `f90bc34fb`

By another reviewer session, 2026-12-23. **Diff reviewed:** `dca6378a0..f90bc34fb`, the repair of `fp-1` and `fp-2`.

**Verdict: accepted at `f90bc34fb`, once `verify` passes there.** `fp-1` is repaired in every form that it named, and `fp-2` is resolved. One narrower form of `fp-1` is left, `fp-7`. It is Tier A, and I don't hold the unit for it, for the reasons that it gives.

| Finding | Tier | State | Claim |
| --- | --- | --- | --- |
| `fp-1` | A | repaired in the forms that it named | A component's member that exists only in the types removes the trait's method |
| `fp-2` | C | resolved | The list of sentences lacks three |
| `fp-7` | A | new, doesn't block, routed | A static that exists only in the types removes both traits' members when the later one is a simple static |
| `fp-8` | B | new, on `main` too | An `abstract accessor` over a trait's accessor pair fails in `rolldown` and `tsdown` |

### `fp-1` and `fp-2`

- **Every form in `fp-1`'s table reads as on `main`:** the method with no body, instance and static, in the three builds, and the field with no value over a method, an accessor pair and a static method in Vite's, with `useDefineForClassFields` on and off. The field fails again in `rolldown` and `tsdown` ([readings](checks/recheck-shared-keys.txt) of this proof's first probe, and the implementer's [readings](../../duplicate-member-1/checks/types-only-members.txt)).
- **The ordinary cases of #967 hold.** The 42 cases of that probe give what they gave at `5d3a4c389`, except the forms that the repair is about.
- **`fp-2`:** the report lists the three sentences, and both comments are now exact.
- **The packages don't have the case.** None of the 58 classes in `packages/core/src` and `packages/material-x/src` whose modules call `compose` has a public member that exists only in the types, so the repair changes nothing in their JavaScript. I read this from the source and didn't build the packages.

### Other forms

I built 31 more cases with `main`'s plugin and the branch's ([probe](probes/recheck-type-only.ts.txt), [readings](checks/recheck-type-only.txt)).

- **These keep the trait's member as on `main`:** a method with no body under a quoted key, a computed literal key or a constant's key; two signatures with no body; an abstract getter; an index signature; a merged interface; and a later trait's own member that exists only in the types.
- **These fields with no value also read as on `main`:** optional, `readonly`, decorated, and over two traits' methods or pairs.
- **A parameter property** defines the instance's own value, as on `main`.
- **Two traits with one method and the component's method with no body** now build in `rolldown` and `tsdown` with the later trait's method and no warning, as in Vite's build on `main`. #992 r0, property 2, covers the missing warning.

### `fp-7`: a static that exists only in the types removes both traits' members

- **Behavior.** The first trait has `static make(): string` or a static accessor pair, the second has `static make: string = 'b'`, and the component has one of these:

  | The component has | Build | `main` | `f90bc34fb` |
  | --- | --- | --- | --- |
  | `declare static make: string;` | Vite | the first trait's member | **no `make`** |
  | the same | `rolldown`, `tsdown` | the build fails | **builds, no `make`** |
  | `static make: string;`, with `useDefineForClassFields: false` | Vite | the first trait's member | **no `make`** |
  | the same | `rolldown`, `tsdown` | the build fails | **builds, no `make`** |

  No build warns. With the option on, `static make: string;` gives `undefined` in Vite on both sides, and `rolldown` and `tsdown` now build it with `undefined`.

- **Evidence.** The [readings](checks/recheck-type-only.txt), which also show the same loss with `5d3a4c389`'s `rules.ts`: the unit's first commit brought it, and neither this proof nor the repair saw it. [TypeScript accepts](checks/recheck-types.txt) the four combinations. `static make?(): string;` loses the member too, in the three builds, and TypeScript refuses it.
- **How it happens.** The later simple static wins the key, so the first trait's member is left out. The simple static is then not emitted either, because the component has a static of that key.
- **What it violates.** Property 4, by which the second trait's `'b'` wins, and `fp-1`'s required property. The report says that such an element _"doesn't remove a trait's method or accessor pair"_, and its exception names only the simple static.
- **Why I don't hold the unit for it.**
  - No build on `main` gives the right value either: Vite's gives the first trait's member, where the types say the second's string.
  - What is left on the branch is #992's first row, a simple static that a type-only static removes. The same loss is on `main` with one trait.
  - It needs two traits that share one static key as two kinds of member, and a redeclaration of that key. No component of this repository has it.
- **If it stays.** The types promise a string, the value is `undefined`, and a library build that failed now succeeds without it.
- **Required property.** The class has the second trait's value in the three builds, as it has without the component's field.
- **Routed.** #992 r0 requires this in its property 1 for the `declare` field, but its witnesses have one trait each, and it says that `c0c661a77` and `5d3a4c389` give the same results, which isn't true here. **To the architect:** whether #992 gets this witness, and whether it also covers the field with no value, which it leaves as it is. Repairing it in this unit instead is the coordinator's call.

### `fp-8`: an `abstract accessor` over a trait's accessor pair

`abstract accessor label: string;` in an abstract component, over a trait's pair, fails in `rolldown` and `tsdown` with the parse error, and builds with Vite, on `main` and on the branch ([readings](checks/recheck-type-only.txt)). [TypeScript accepts it](checks/recheck-types.txt), also over a pair of a trait that lost no key. It is `fp-3`'s defect in a form that `fp-3`, the report and #992 r0 don't name: #992 has the `abstract` field over a method only. **To the architect,** for #992.

### Runs at `f90bc34fb`

- **Node:** `vite-traits-plugin` 412 of 412 and `macros` 280 of 280.
- **Chromium:** `traits-baseline.browser.test.ts`, the one browser file that the repair changes, passes with the plugin built from this commit. I didn't repeat the rows of `select`, `slider` and `text-field`, because the repair doesn't change what the packages build.
- **Firefox and WebKit: pending.** `verify` run 51302901317 on `f90bc34fb` had passed `static`; its `firefox` job was running and `chromium`, `webkit`, `docs` and `measurements` were queued.
- **Mutations** ([record](checks/recheck-mutations.txt)). All are in a build plugin whose rows run in Node alone, so none was repeated in the three engines. Repeated in Node: the whole exception removed, 13 rows fail; a method with no body counts, 7; a field with no value counts, 4; a `declare` field counts, 1; the component's own key no longer wins, 7. The last four agree with the implementer's record. No row has `fp-7`'s case.
- **Baselines:** no proposal exists and none is owed.

**Not covered:** Vite's dev server, and an object static with a static method of the same key.
