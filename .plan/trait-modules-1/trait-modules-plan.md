# material-x's component traits in their own modules — plan

**Status: answered, and decided as [`repo:RD-79`](../decisions/RD-79.md).** The owner answered Q1 with (a) on 2026-11-30 ([below](#questions-for-the-owner)). The unit is ready for an implementer on this branch. Since the plan was first written, #362 added a seventh trait in an entry module, `SelectLike`, which the unit moves too ([Revisions](#revisions)). The paragraph below is as first written.

Written by an architect on 2026-11-30, on the coordinator's task for #371, on `material-x/trait-modules-1` from `origin/main` at `2b7141fc4`. No decision is minted until the owner answers. #370's unit, one `@attribute(converter)` per `accessor`, follows this one, and its plan is `.plan/attribute-per-accessor-1/attribute-per-accessor-plan.md` on `core/attribute-per-accessor-1`.

**The owner's wish,** 2026-11-30, as #371 states it, relayed by the coordinator: the six material-x traits that are declared in their component's entry module move into their own modules, as `ButtonLike`, `IconButtonLike`, `TextFieldLike` and `ButtonGroupLike` already are. The component's file then imports only the trait's brand and its generated `observedAttributes`.

## The answer in short

- **Each of the six traits moves into a module named after it in kebab case, beside its component,** with the types its accessors read ([`TM-1`](#tm-1--the-module)).
- **What the entry exports is Q1.** Recommended: the entry exports neither the trait class nor its `*LikeProps`, as for the four traits already in their own modules. It re-exports the accessors' types, which its `*Properties` use ([`TM-2`](#tm-2--what-the-entry-exports)).
- **Nothing a consumer runs changes:** the traits baseline, `observedAttributes` and every prototype key stay as they are. The seven entries' built files lose the trait class ([The unit](#the-unit)).
- **This unit goes first, and #370's follows it.** #370 rewrites every trait's declaration, these six included, wherever they live.

## Readings

Taken on 2026-11-30 at `origin/main` `2b7141fc4`.

1. **The six, and what their entry declares with them:**

   | Trait | Entry | Types its accessors read | Its props type |
   | --- | --- | --- | --- |
   | `SplitButtonLike` | `button/split-button.ts` | none | `SplitButtonLikeProps` |
   | `Indeterminable` | `checkbox/checkbox.ts` | none | `IndeterminatableProps` |
   | `FABLike` | `fab/fab.ts` | `FABSize`, `FABColor`, `FABExtended` | `FABLikeProps` |
   | `CardLike` | `card/card.ts` | `CardVariant` | `CardLikeProps` |
   | `DividerLike` | `divider/divider.ts` | `DividerInset`, `DividerOrientation` | `DividerLikeProps` |
   | `SliderLike` | `slider/slider.ts` | `SliderSize` | `SliderLikeProps` |

   Each entry is a public `exports` path, so each trait class and its props type are public today. Each props type is part of the entry's `*Properties`, which stays public.

2. **The four traits already in their own modules aren't public.** `ButtonLike` and `IconButtonLike` (`button/ButtonCore.ts`, `button/IconButtonCore.ts`), `ButtonGroupLike` (`button-group/ButtonGroupCore.ts`) and `TextFieldLike` (`text-field/TextFieldCore.ts`) are in modules that no `exports` path names, and no entry re-exports them. `text-field.ts` re-exports its `TextField*` types from `TextFieldCore.ts`. material-x's build is unbundled, so each module is its own file, and a module's `.d.ts` reaches another's by a relative path.

3. **The modules are named two ways.** A `*Core.ts` module holds a family's shared core, a trait with the `use*Core` function and the types that several components share. A module that holds one trait is named after the trait in kebab case: core's `traits/disableable.ts`, and material-x's `core/traits/focus-forwarding.ts`. None of the six has a shared core.

4. **The flattener doesn't follow `export … from`** (RF-66, #77). A trait re-exported by an entry can be imported as a value and used with `instanceof`, but a composition can't name it through the entry.

5. **Who reads the six outside their entry:** `tests/traits-baseline.browser.test.ts`, which imports each from its entry. No source, story, page or other test imports them. The custom elements manifest, which `just build-cem` generates and git ignores, lists a trait as a class and an export of the module that declares it.

## TM-1 — The module

- **The name** is the trait's in kebab case, beside the component: `button/split-button-like.ts`, `checkbox/indeterminable.ts`, `fab/fab-like.ts`, `card/card-like.ts`, `divider/divider-like.ts` and `slider/slider-like.ts`. The module holds one trait, so it is named as core's and material-x's other one-trait modules are, and not `*Core.ts` ([reading 3](#readings)).
- **It holds** the trait class, its `*LikeProps`, and the types its accessors read. The entry imports the trait for the `Composed` annotation and its props type with `import type`, which the flattener resolves.
- **The trait's source doesn't change,** so #370's diff for it is the same wherever it lives.
- **No `exports` path** names the module, unless the owner answers Q1 (c).
- **`IndeterminatableProps` becomes `IndeterminableProps`,** named after its class like every other props type. With Q1 (b) or (c) that renames a public type, which `CONTRIBUTING.md` Part II §8 allows before release.

## TM-2 — What the entry exports

**Recommended, Q1 (a):** the entry exports neither the trait class nor its `*LikeProps`. It re-exports the accessors' types with `export type { … } from`, because its `*Properties` use them and a consumer writes them, such as `FABSize`. Its `*Properties`, `*Events` and `*CSSProperties` stay where they are.

- **Why:** the four traits already in their own modules are internal ([reading 2](#readings)), and the six are public only because they were declared in a public module. A consumer uses `instanceof Slider`, not `instanceof SliderLike`. A consumer writes the props through `SliderProperties`, and no supported use asks them to compose a material-x trait into a class of their own. A public value is a promise that can't be withdrawn once it ships (`CONTRIBUTING.md` Part II §4).
- **What a consumer loses:** the six classes and props types as named exports, before material-x's first release.

## The unit

**Files:** seven new modules and seven entries, `select/select-like.ts` and `select/select.ts` among them since [the revision of 2026-11-30](#revisions); `tests/traits-baseline.browser.test.ts`'s seven imports, whose comment already says that only its import lines change with the trait API; and one sentence in `architecture.md` §Traits and attributes: a material-x component's trait is declared in a module of its own and not in the component's entry, so the published entry doesn't carry the trait class. That sentence is documentation the unit owes, as #343 changed `architecture.md` with its feature.

**Proofs before the pull request opens:**

1. **Runtime.** `traits-baseline.browser.test.ts` passes against the unchanged `traits-baseline.json`.
2. **Built output.** In each of the seven entries' built `.js`, the trait class is gone, and the file imports the trait's brand and its hoisted `observedAttributes` from the new module's `.js`. The flattened class is the same as on `main` apart from those imports' names and positions. Every other built `.js` is byte-identical to `main`'s. The implementer lists each changed file.
3. **Declarations.** Each entry's `.d.ts` exports what Q1's answer says, and `*Properties` is the same type as on `main`. A typecheck of material-x's stories and tests passes.
4. **The manifest.** `just build-cem` on this branch and on `main` gives manifests that differ only in the seven traits' declarations and exports.
5. **Size.** The seven entries' size rows before and after, with the reason for each delta (`CONTRIBUTING.md` Part II §15).
6. **The repository's checks:** format, lint, typecheck, and every test project in Chromium. CI reads the other engines.

**Visual rows:** none changes what it draws, so the pull request doesn't take `record-baselines`.

## Questions for the owner

**Q1 — What does a component's entry export of its trait after the move?**

- **(a) Neither the class nor its `*LikeProps`, recommended** ([`TM-2`](#tm-2--what-the-entry-exports)). The entry re-exports the accessors' types. The six become internal, as `ButtonLike`, `IconButtonLike`, `TextFieldLike` and `ButtonGroupLike` are.
- **(b) The entry re-exports both,** `export { SliderLike, type SliderLikeProps } from './slider-like.ts'`. The public surface doesn't change. A re-exported trait works with `instanceof`, but a composition can't name it through the entry until RF-66 (#77) is fixed. A bundle that doesn't use the class drops it, so the size gain is the same as (a)'s.
- **(c) An `exports` path for each trait module,** such as `./slider/slider-like.js`. The six are public and composable. Six subpaths are permanent once published, and the four traits already in their own modules would differ from them.

## Proposed record entry

**Minted as [`RD-79`](../decisions/RD-79.md).** As first written: **one decision, minted on the owner's answer:** `TM-1` and `TM-2` with Q1's answer, pointing here. It is a new decision and supersedes none. The architect who records it mints its number with `.scripts/next-id.sh repo:RD` (`RD-76`).

No finding is proposed.

## Not adopted

- **`*Core.ts` names for the new modules:** that name says a module holds a family's shared core, and these hold one trait each ([reading 3](#readings)).
- **Landing with #370 as one unit:** this unit is a move whose proofs are byte-level and baseline comparisons, and #370 changes the plugin, core's API and every trait on purpose. Its owner question is a separate one. The two overlap only in six declarations, which #370 rewrites wherever they are.

## Revisions

- **2026-11-30:** the first plan, with Q1 open.
- **2026-11-30, this revision:** the owner answered Q1 with (a), _"for now"_, relayed by the coordinator, and the decision is minted as `RD-79` with `.scripts/next-id.sh`. Read against `origin/main` at `f93a5641d`: #362, merged after the plan was written, declares `SelectLike` (one accessor, `outlined`) in `select/select.ts`, its entry, and `traits-baseline.browser.test.ts` imports it from there. `RD-79` property 1 is a rule for every material-x component trait, so the unit moves it too, to `select/select-like.ts`, and `select.ts` stops exporting `SelectLike` and `SelectLikeProps`. No accessor type moves with it. The unit is seven traits where the readings say six. #367 changes no trait.
