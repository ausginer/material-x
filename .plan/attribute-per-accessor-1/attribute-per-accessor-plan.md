# One `@attribute(converter)` per `accessor` — plan

**Status: answered, and decided as [`repo:RD-80`](../decisions/RD-80.md).** The owner answered Q1 with (a), and named the intrinsic `converters`, on 2026-11-30 ([below](#questions-for-the-owner)). The unit starts after `RD-79`'s unit (#371) merges, as [The unit](#the-unit) says. The paragraph below is as first written.

Written by an architect on 2026-11-30, on the coordinator's task for #370, on `core/attribute-per-accessor-1` from `origin/main` at `2b7141fc4`. No decision is minted until the owner answers. The unit starts after #371's unit merges, whose plan is `.plan/trait-modules-1/trait-modules-plan.md` on `material-x/trait-modules-1` ([The unit](#the-unit)).

**The owner's choice,** 2026-11-30, as #370 states it, relayed by the coordinator: one `@attribute(converter)` decorator per `accessor` replaces `@attributes(TABLE)`, which amends `repo:RD-26`'s form. Of the explainer's two options, he chose **(b):** _"the flattener generates the trait's converter table as a static, runtime consumers read it, and every use migrates at once, with no coexistence period."_ He set aside **(a),** hand-written table constants beside the decorators, because they state each converter twice. His sketch, against `SliderLike`: `@attribute(Num) accessor value!: number | null;`, and the same for each member.

## The answer in short

- **The source form** is `@trait` above `export class T extends Bound`, and `@attribute(Converter)` in front of each `accessor name!: T` ([`AA-1`](#aa-1--the-source-form)). `@attributes(TABLE)`, `AttributeTable`, `AttributesDecorator` and every hand-written table constant go in the same pull request ([`AA-6`](#aa-6--what-goes)).
- **The decorator's type checks the converter against the accessor's type, exactly.** A converter for a wider type, such as `Str` on a `SliderSize | null` accessor, is a type error. The form that infers the accessor's type from the converter misses that case ([`AA-2`](#aa-2--the-decorators-type), [probe](checks/probes.txt)).
- **The lowering is today's:** a getter and a setter per accessor, and a static `observedAttributes` with the accessors' names, in source order ([`AA-3`](#aa-3--the-lowering)).
- **The generated table, and how a consumer reads it, is Q1.** Recommended: the table is generated as a module-level constant with a build-only name, as every trait static is hoisted today. Source reads it with `converters(Trait)`, which the plugin compiles into a link to that constant, so no class and no component carries it ([`AA-4`](#aa-4--the-generated-table-and-how-a-consumer-reads-it)).
- **A member's JSDoc reaches the declarations.** tsdown keeps a JSDoc in front of a member decorator, so the `load` stage stays as it is and needs nothing new ([reading 3](#readings)).
- **Two units, and #371's goes first.** #371 moves six traits into their own modules. This unit then rewrites every trait's declaration wherever it lives ([The unit](#the-unit)).

## Inputs

`repo:RD-26`, with its amendments of 2026-11-20 (`@trait`, `@attributes(TABLE)`, the `load` stage); `RD-33` (private members and constructors); [`trait-flattener-plugin.md`](../../.agents/docs/trait-flattener-plugin.md); `architecture.md` §Traits and attributes; `CONTRIBUTING.md` Part II §4, §7, §8 and §16; the [`@attributes(TABLE)` plan](../attributes-decorator-1/attributes-decorator-plan.md) and its P46; issues #370 and #371, and RF-66 (#77).

## Readings

Taken on 2026-11-30 at `origin/main` `2b7141fc4`.

1. **What uses the table form.** 17 layer (b) traits use `@attributes(TABLE)`:
   - core's `Checkable`, `Disableable`, `Linkable`, `Nameable`, `Selectable`, `Typeable`, `Validatable` and `Valuable`, each with an exported constant, `CHECKABLE_ATTRS` to `VALUABLE_ATTRS`;
   - material-x's `ButtonLike`, with the exported `BUTTON_ATTRS` and a type of the same name, and 8 traits with inline tables: `IconButtonLike`, `SplitButtonLike`, `CardLike`, `Indeterminable`, `DividerLike`, `FABLike`, `SliderLike` and `TextFieldLike`.

   Also: the plugin's `attributes/lower.ts`, `composition/trait-module.ts`, `composition/trait-class.ts` and `diagnostics.ts`; seven of its test files and two fixtures; core's `README.md`, `attribute-traits.browser.test.ts` and `attribute-traits.declaration.test.ts`; and `architecture.md` and `trait-flattener-plugin.md`.

2. **Four runtime consumers read the tables.** The coordinator's brief names three, and `split-button.ts` is the fourth:

   | Module | Reads | For |
   | --- | --- | --- |
   | `button/ButtonCore.ts` | `{ ...BUTTON_ATTRS, ...DISABLEABLE_ATTRS }` | `useContext`, which converts each value with the table's `from` |
   | `button/SwitchCore.ts` | `VALUABLE_ATTRS` | `useContext` |
   | `button-group/ButtonGroupCore.ts` | `Object.keys({ ...BUTTON_ATTRS, ...DISABLEABLE_ATTRS, ...VALUABLE_ATTRS })` | names only |
   | `button/split-button.ts` | `Object.keys({ ...BUTTON_ATTRS, ...DISABLEABLE_ATTRS })` | names only, for `transfer` |

   Each reads one or two traits' tables, not the whole component's. A group forwards only the attributes that the button family shares, so a table of every attribute of the host would forward others too, such as a switch's `value`.

3. **A member decorator keeps the member's JSDoc in the declarations** ([probe](probes/member-doc/), [transcript](checks/probes.txt)). tsdown 0.23.7, with core's `tsconfig.json`, emits `/** doc */` before `accessor error: boolean;` for a decorator on the accessor's line and for one on the line above. oxc-transform 0.158's `isolatedDeclarationSync` gives the same. So the defect that the `load` stage repairs (`RD-26`'s third amendment) applies to a class's decorators and not to a member's, and `validatable.ts`'s two documented accessors keep their docs. A JSDoc written after the decorator, `@attribute(Bool) /** doc */ accessor x`, is dropped. That isn't this repository's form.

4. **The naive decorator type isn't exact** ([probe](probes/decorator-type/t.ts), [transcript](checks/probes.txt)). With `attribute<V>(converter: ConverterFor<V>)` returning a `ClassAccessorDecoratorContext<This, V>` decorator, TypeScript 7.0.2 refuses `Bool` on a `number | null` accessor, `Num` on a `boolean` accessor, and the decorator on a plain field (TS1240). It accepts `Str` on a `SliderSize | null` accessor, because `V` is inferred from the converter as `string | null`. `@attributes(TABLE)` refuses that converter today: `Fits` reads each member's type from the class.

5. **A trait static is hoisted, and then merged into every component.** The trait module's transform hoists each static field's value into an exported module-level constant with a build-only name (`staticValueName`), and the class reads it. The flattener merges each static field into each composing component by its kind, and an object static becomes `{ ...(Base.k ?? {}), ...$a, ...$b }` in the component's class. The source's declarations don't have what the plugin generates: `observedAttributes` has a type only because `HTMLElement`'s chain declares it.

6. **Reading a trait class's static keeps the class in a bundle.** Today a consumer imports `DISABLEABLE_ATTRS`, a constant, and a bundler drops the `Disableable` class. If a consumer read `Disableable.someStatic`, the class would stay with its getters and setters in every bundle that doesn't run the plugin's application build (`RD-26` property 8). That includes a consumer of `@ydinjs/material-x` without the plugin, which bundles core's `disableable.js` through `ButtonCore.js`.

## AA-1 — The source form

```ts
@trait
export class SliderLike extends AnyElement {
  @attribute(Num) accessor value!: number | null;
  @attribute(Num) accessor min!: number | null;
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  @attribute(Str as ConverterOf<SliderSize>) accessor size!: SliderSize | null;
  @attribute(Bool) accessor indicator!: boolean;
}
```

- **`attribute`** is exported by `@ydinjs/core/traits/attribute-traits.js`, the module that exports `attributes` today. The plugin recognizes it by the name that the module imports it under, aliases included, as it does `trait` and `attributes`.
- **Its argument** is one converter: an identifier or a member expression, under a type assertion or not. That is the shape a table's value has today.
- **Where it goes:** on an instance `accessor name!: T` of a module-scope class that `@trait` decorates. Each accessor of a trait has one `@attribute`, and the decorator is the accessor's only one. `@trait` becomes the class's only decorator.
- **The order of the accessors** is the order of `observedAttributes`, as a table's key order is today. Migration keeps each trait's current table order, so `observedAttributes` doesn't change.
- **A converter is written once.** Nothing else in source states it (the owner's reason for setting aside option (a)).

## AA-2 — The decorator's type

- **The converter reads exactly the accessor's type:** `ConverterFor<T>` of the accessor's declared type, as `AttributeTable` requires per key today. TypeScript reads `T` from the decorated accessor, not from the converter. Reading 4's form doesn't meet this.
- **The cases that refuse today still fail,** written per accessor: each case of `attribute-traits.declaration.test.ts` and P46's extra key that still has a meaning in the new form. That means a converter of another type, a narrower converter, a wider one (`Str` on a literal union), and `@attribute` on a field, a method, a getter or a static member. A key with no member and a member with no key have no per-accessor form, so those two cases go.
- **The decorator changes no type,** as `@trait` and `@attributes` don't (P1), and declarations drop it ([reading 3](#readings)).
- **Its body throws** with a message that names the plugin, as `trait`, `attributes` and `compose` do.
- **`Props<T>`, `ConverterFor<M>`, `AnyElement` and `Controlled` don't change.**

The implementer chooses the signature. A declaration test row for each case above is the proof.

## AA-3 — The lowering

Layer (b) lowers a class decorated `@trait` with at least one `@attribute` accessor. The output is today's for an inline table:

- each `@attribute(C) accessor name!: T` becomes a getter that reads the attribute through `C` and a setter that writes it through `C` and core's `setAttribute`;
- each `@attribute` decorator and the import that only `attribute` used are removed, by the rule for emptied imports;
- a static `observedAttributes`, first in the class body, lists the accessors' names in source order;
- `@trait` stays for the trait module's transform, which places the brand method after `observedAttributes`, as today.

For the 8 material-x traits with inline tables, the built trait class is unchanged apart from positions. For the 9 traits that read a module constant today (core's 8 and `ButtonLike`), a getter reads `Bool.from(…)` in place of `DISABLEABLE_ATTRS.disabled.from(…)`, and the constant goes.

Layer (b) stays a part of its own. Nothing in the plugin's `composition/` imports its `attributes/`, and the boundary's node test stays.

## AA-4 — The generated table, and how a consumer reads it

**Required, whichever Q1 answer:**

- the table maps each accessor's name to its converter, in source order, and is generated once per trait from the decorators;
- a consumer reads one trait's table, or spreads several traits' tables, and gets the type `{ readonly [K in AttributeKeys]: ConverterFor<T[K]> }` of that trait's attribute members, which is what `useContext` takes;
- `observedAttributes` and the component's runtime behaviour don't change: `traits-baseline.json` is the proof.

**Recommended, Q1 (a):** the table is a module-level constant with a build-only name, and source reads it with `converters(Trait)`.

- **The constant.** Layer (b) emits the table as an exported module-level constant, named as `staticValueName` names a hoisted static, so a component or another package's build links it by a name derived from the trait's class. The class has no new static, so no component's class changes ([reading 5](#readings)).
- **The intrinsic.** `converters`, exported by `attribute-traits.js`, takes a trait class and returns its table's type. Its body throws, as `compose`'s does. In every module the plugin transforms, a call `converters(T)` whose `T` resolves to a layer (b) trait is replaced with a link to that trait's constant. That is the linking that the flattener already does for a trait's hoisted statics, from source and from built JavaScript.
- **Resolution** follows the flattener's rule: `T` is imported from the module that declares it, or is declared in the module. An `import { ButtonLike }` that only the call read is removed by the rule for emptied imports, so a built module keeps no bare import of it.
- **Every runtime consumer reads through it:** `{ ...converters(ButtonLike), ...converters(Disableable) }` in `ButtonCore.ts`, and `Object.keys(…)` of such a spread where only the names are read.
- **What it costs:** one more transform in the plugin, the call's replacement, and one diagnostic. What it saves: no trait class is kept for its table ([reading 6](#readings)), no component carries a table it doesn't read, and core exports no table constant (`CONTRIBUTING.md` Part II §4: no consumer has to write the table).

**Q1 (b), the static as the owner's words have it,** is in [Q1](#questions-for-the-owner), with its costs.

## AA-5 — Diagnostics

| Code | Change |
| --- | --- |
| `attribute-decorator` | **New, in place of `attributes-decorator`.** `attribute` is used other than as `@attribute(C)` with one converter, as the only decorator of an instance `accessor` in a module-scope class that `@trait` decorates. That includes `@attribute` not called, called with other than one argument, on a class, a field, a method, a static or private member, or in a class without `@trait`, twice on one accessor, and any other reference, such as a re-export or passing it as a value. A converter that isn't an identifier or a member expression is reported here too. |
| `attribute-accessor` | **Kept and widened.** An `accessor` in a trait has an initializer, isn't `accessor name!: T`, or has no `@attribute`. It takes over `attribute-table`'s _"a key has no `accessor`"_ and _"an `accessor` has no key"_ in their per-accessor form. |
| `attribute-table`, `attributes-decorator` | **Removed.** No table and no class decorator are left. Their misuse forms are type errors once `attributes` is deleted, and a build fails on the missing export. |
| `trait-decorator` | **Narrowed.** `@trait` is the class's only decorator. The exception for `@attributes(TABLE)` goes. |
| `attribute-converters` | **New, with Q1 (a).** `converters` is used other than as a call with one identifier that resolves to a layer (b) trait. |

Each error keeps its position through the `load` stage, as `RD-26`'s third amendment requires.

## AA-6 — What goes

In the same pull request, with no period where both forms exist (`CONTRIBUTING.md` Part II §8, and the owner's _"every use migrates at once"_):

- core: `attributes`, `AttributesDecorator`, `AttributeTable` and `Fits` from `attribute-traits.ts`, and the 8 `*_ATTRS` constants;
- material-x: `BUTTON_ATTRS` and its type, and `BUTTON_CORE_ATTRS` and `BUTTON_CORE_ATTR_NAMES`, which read through `converters` instead;
- the plugin: the table's reading in `attributes/lower.ts`, and the two removed codes.

`trait-flattener-plugin.md` and the layer (b) sentence of `architecture.md` change with the code. They state what the plugin and the traits do, so they are documentation that the implementation owes ([`agent-workflow.md`](../../.agents/docs/agent-workflow.md#one-branch-and-one-pull-request-per-unit)), as #343 changed `architecture.md` with its feature. The plugin document's change record gets a row.

## The unit

**Two units, this one second.** #371 moves `SplitButtonLike`, `Indeterminable`, `FABLike`, `CardLike`, `DividerLike` and `SliderLike` into their own modules (its plan is on `material-x/trait-modules-1`). Its proofs compare built output and the traits baseline, and a move with nothing else changed reads cleanly there. This unit changes the plugin, core's API and every trait's declaration, and its built output changes on purpose. The two overlap only in the six declarations, which this unit rewrites wherever #371 leaves them. So this unit's implementer merges `origin/main` into this branch after #371 merges, and starts then. Its owner question (Q1) is independent of #371's.

**Commits** don't need to build in between (the owner's decision 5 for `RD-26`). A suggested order: the plugin and its tests, core's API and traits, material-x's traits and consumers, then the documents.

**Proofs before the pull request opens:**

1. **Runtime equivalence.** `tests/traits-baseline.browser.test.ts` passes against the unchanged `traits-baseline.json`: every component's traits, `observedAttributes` and prototype keys are what they were.
2. **Declarations.** Every case of [`AA-2`](#aa-2--the-decorators-type) is a row in `attribute-traits.declaration.test.ts`, and each fails without the exact type: the implementer replaces the signature with reading 4's form, and the wider-converter row fails. The built `.d.ts` of `validatable.ts` keeps its two accessors' docs, and of every trait its class doc.
3. **The plugin's tests.** Each new and changed code at its position, against expected text, with the `load` stage on. Layer (b)'s lowering of the per-accessor form under an aliased import. The import boundary. With Q1 (a): `converters` from source and from another package's built JavaScript, the emptied import removed, and runtime equivalence of a consumer reading two traits' tables.
4. **Built output.** `@ydinjs/core` and `@ydinjs/material-x` build with no `trait-member-conflict`. The built JavaScript differs from `main`'s only in the getters that read a constant table today, the deleted constants and their imports, and the four consumers. The implementer lists each changed file.
5. **Size.** The size rows before and after, with the reason for each delta (`CONTRIBUTING.md` Part II §15). With Q1 (a), no component's row should grow.
6. **The repository's checks:** format, lint, typecheck, and every test project in Chromium. CI reads the other engines.

**Visual rows:** none changes what it draws, so the pull request doesn't take `record-baselines`.

## Questions for the owner

**Q1 — How does a consumer reach the table that the build generates, and under what name?** It is the open part of _"generates the trait's converter table as a static, runtime consumers read it"_. The source's types don't show anything the plugin generates ([reading 5](#readings)), so in both answers a consumer reads the table through something that core declares.

- **(a) `converters(Trait)`, compiled to a link, recommended** ([`AA-4`](#aa-4--the-generated-table-and-how-a-consumer-reads-it)). The table is generated, as a module-level constant like every hoisted static, and isn't a member of the class. Nothing is public but the name `converters`, a core export. No trait class is kept for its table, and no component carries one. It costs one more transform in the plugin and one diagnostic.
- **(b) A static on each layer (b) trait,** such as `static attributeConverters`, which the flattener merges into every composing component as it merges `observedAttributes`. A consumer reads it through a typed helper that core exports, such as `convertersOf(Trait)`, at runtime. The plugin adds no transform. Costs: every component's class carries a merged table that nothing reads, a bundle keeps each trait class whose table it reads, with its members where the plugin's application build doesn't run ([reading 6](#readings)), and every component has a static that no declaration shows. Neither cost is measured yet. The implementer measures the one that is chosen.

**The name** is the owner's in both: `converters` for (a), or the static's and the helper's for (b). The decorator is `attribute`, as his sketch writes it.

## Proposed record entry

**Minted as [`RD-80`](../decisions/RD-80.md),** with `RD-26`'s dated note. As first written: **one decision, minted on the owner's answer to Q1:** `AA-1` to `AA-6`, with Q1, pointing here. It supersedes `RD-26` property 6's first bullet as its second amendment of 2026-11-20 states it, the `@attributes(TABLE)` form. A dated note on `RD-26` names it. The rest of `RD-26` stays: layer (b) is still lowered in the trait's own build into a getter and setter pair per accessor and a static `observedAttributes`. The architect who records it mints its number with `.scripts/next-id.sh repo:RD` (`RD-76`).

No finding is proposed.

## Not adopted

- **Option (a) of #370, hand-written constants beside the decorators:** set aside by the owner, because each converter is stated twice.
- **A table of the whole host, read from the component's class:** a consumer needs one or two traits' tables, and the whole host's would forward attributes that a group doesn't own ([reading 2](#readings)).
- **A `declare static` table in each trait, for its type:** it states each key and converter a second time.
- **Widening the `load` stage for member decorators:** nothing is lost ([reading 3](#readings)).
- **Keeping `attributes-decorator` to refuse the old form:** after the deletion, the old form is a type error and a missing export, and a diagnostic for a removed API is a legacy form (`CONTRIBUTING.md` Part II §8).

## Revisions

- **2026-11-30:** the first plan, with Q1 open.
- **2026-11-30, this revision:** the owner answered Q1 with (a) and the name `converters`, relayed by the coordinator: _"(a), a good idea 😮 Even better than a plain static. Respect to the architect. As for the name, yes, let it be `converters`."_ The decision is minted as `RD-80` with `.scripts/next-id.sh`, and `RD-26` has a dated note. Read against `origin/main` at `f93a5641d`: #362, merged after the plan was written, adds `SelectLike` with an inline table, `@attributes({ outlined: Bool })`, in `select/select.ts`, and no reader of a table. So reading 1 counts 18 layer (b) traits, 9 of them in material-x with inline tables, and reading 2's four consumers stand. `RD-79`'s unit moves `SelectLike` to `select/select-like.ts` with the other six, before this unit starts.
