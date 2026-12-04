# One `@attribute(converter)` per `accessor` — implementation report

**Canonical entry: `repo:RD-80` — a layer (b) trait declares each attribute with `@attribute(converter)` on its `accessor`, and a consumer reads the generated converter table as `converters(Trait)`.** This report is the implementer's for the [plan](attribute-per-accessor-plan.md)'s [unit](attribute-per-accessor-plan.md#the-unit). Written on 2026-11-30 and 2026-12-01 on `core/attribute-per-accessor-1`, from `9035493f7` with `origin/main` at `50abedc89` merged in (`eb1383c10`), requested by the coordinator for #370. Checks ran in Chromium; CI reads Firefox and WebKit.

## What was built

- **`@ydinjs/core/traits/attribute-traits.js`** exports `attribute(converter)` and `converters(Trait)`, and no longer exports `attributes`, `AttributesDecorator` or `AttributeTable`. `Fits` is gone. Both new functions throw with a message that names the plugin. `attribute`'s decorator type reads the accessor's type `M` from the decorator's context and accepts the converter only when it is a `ConverterFor<M>`, so a narrower, wider or other converter is a type error. It also requires an instance, non-private accessor of an `HTMLElement`. `converters(Trait)` returns `{ readonly [K in AttributeKeys<I>]: ConverterFor<I[K]> }` for the trait's instance type `I`. The decorator's type and the table's type aren't exported.
- **Every layer (b) trait migrated:** core's 8 traits, whose `*_ATTRS` constants are deleted, and material-x's 10: `ButtonLike`, with `BUTTON_ATTRS` and its type deleted, `IconButtonLike`, `SplitButtonLike`, `CardLike`, `Indeterminable`, `DividerLike`, `FABLike`, `SliderLike`, `SelectLike` and `TextFieldLike`. Each accessor keeps its table's order.
- **The four runtime consumers read through `converters`:** `ButtonCore.ts` passes `{ ...converters(ButtonLike), ...converters(Disableable) }` to `useContext`, `SwitchCore.ts` passes `converters(Valuable)`, and `ButtonGroupCore.ts` and `split-button.ts` read `Object.keys(…)` of such a spread. `BUTTON_CORE_ATTRS` and `BUTTON_CORE_ATTR_NAMES` are deleted. The spreads are now at the call sites, so a button allocates its table when it is set up, and a group its names, where both were module constants.
- **The plugin** (`packages/vite-traits-plugin`):
  - `attributes/lower.ts` lowers `@attribute(C) accessor name!: T` into the same getter and setter, and a static `observedAttributes` first in the body. After the class statement, it emits an exported table constant, `converterTableName(Class)`, which is `__mxflat_converters_<Class>__<hash>`. The table goes after the class, so the class's JSDoc stays in front of the class in built JavaScript.
  - The new `composition/converters.ts` replaces each `converters(Trait)` call with a link to that constant, for a local trait, an imported source trait or another package's built trait. It removes `converters`' import and the import of a trait that only the calls read. `flattenModule` runs it before the compositions, and the flattener's transform also runs for a module that names `converters`.
  - Diagnostics: `attribute-decorator` and `attribute-converters` are new, `attribute-accessor` is widened, `attribute-table` and `attributes-decorator` are removed, and `trait-decorator` is narrowed.
- **Documents:** `trait-flattener-plugin.md`, with a new section on `converters(Trait)`, the diagnostics table, the architecture table, the verification list and a change-record row; `architecture.md`'s layer (b) item; and core's `README.md` examples.
- **`.scripts/vitest-config.ts`:** the declaration projects get a pre-transform that blanks an accessor declaration's `accessor` keyword, at the same offsets, for Vitest's typecheck collector alone. That collector walks the file's transform to find `describe` and `it`, and its walker has no `AccessorProperty`, so a declaration test with an `accessor` member failed to collect. That is why the old test declared its members as `declare` fields. `tsc` reads the file itself, so the type checks see the real source. Without the transform, AA-2's rows can't be declaration test rows.

## Proofs

Base: `origin/main` at `50abedc89`, built with the root `aube exec just build` in a scratch worktree. Branch: the final source, built the same way.

1. **Runtime equivalence.** `tests/traits-baseline.browser.test.ts` passes against the unchanged `traits-baseline.json`, in material-x's full run: 59 files, 3253 passed, 2 expected failures and 2 skipped. The snapshot is unchanged after the run.
2. **Declarations.** Each case in AA-2 is a row in `packages/core/tests/traits/attribute-traits.declaration.test.ts`:
   - accepted: a converter that reads its accessor, and a narrowed converter on a literal union;
   - refused: a converter of another type, a nullable converter on a non-null accessor, a narrower converter, a wider converter (`Str` on `Size | null`), the decorator on a field, a method, a getter, a static accessor, a private accessor and a class, and `@attribute` without a converter;
   - for `converters`: one trait's table, no key for a trait without attribute members, and two tables spread together.

   **Mutation:** with the decorator's type replaced by the form that reads the accessor's type from the converter, three rows fail, the wider converter among them ([transcript](checks/decorator-mutation.txt)). The built `validatable.d.ts` keeps both accessors' JSDoc, and every trait keeps its class doc. The plugin's declarations test checks a member doc in front of `@attribute`, on the accessor's line and on its own line. The root `just typecheck-declarations` passes.

3. **The plugin's tests:** 12 files, 280 passed.
   - Every new and changed code is checked at its position. `attribute-decorator` has 20 misuse forms, and `attribute-converters` has 8. `attribute-decorator` and `attribute-accessor` are also checked through the `load` stage.
   - Layer (b) lowering is checked under aliased imports and with `export` before the decorator, against expected text.
   - The import boundary holds.
   - `converters` (`tests/converters.node.test.ts`) links a local trait, an imported source trait, a trait in another package's built JavaScript (`fixtures/packages/forwarding/openable.mjs`) and an aliased `converters`, with one import for two calls. It removes the trait import that only the calls read, and keeps one that is read otherwise. At runtime, three traits' tables spread together give each converter in source order.
   - A Vite build and the dev server read `converters` from source.
4. **Built output.** Core and material-x build with no `trait-member-conflict`. Against `main`, 31 built `.js` files differ:
   - core's `traits/attribute-traits.js` and its 8 traits;
   - material-x's `ButtonCore.js`, `SwitchCore.js`, `ButtonGroupCore.js` and `split-button.js`;
   - the material-x modules whose flattened classes copy a getter that read a constant table: `button-group/button-group.js`, `button-group/connected-button-group.js`, `button/button.js`, `button/icon-button.js`, `button/link-button.js`, `button/switch-button.js`, `button/switch-icon-button.js`, `checkbox/checkbox.js`, `core/elements/CheckableCore.js`, `fab/fab.js`, `list/ListInteractiveItemCore.js`, `list/list-button-item.js`, `list/list-link-item.js`, `radio/radio.js`, `select/option.js`, `select/select.js`, `slider/slider.js` and `text-field/TextFieldCore.js`.

   Every change is one of these:
   - a getter or setter that reads its converter (`Bool.from(…)`) where it read a constant (`DISABLEABLE_ATTRS.disabled.from(…)`);
   - a deleted constant, its export and its imports;
   - a table constant and its export;
   - a consumer's link and spread;
   - the order of import statements;
   - `attribute-traits.js`'s functions.

   The 8 material-x traits with inline tables build to unchanged files: their getters already read the converter, and the bundler drops a table that nothing in the package reads. `custom-elements.json` is identical to `main`'s. Among the `.d.ts` files, core's 9 trait files and 8 material-x files differ, only in the deleted constants, `BUTTON_ATTRS`, and import order.

5. **Size,** in Brotli bytes, from [`checks/size-rows.tsv`](checks/size-rows.tsv): no row grows, and no row is over its ceiling.
   - Each row that composes a trait with a constant table shrinks: by 10 to 104 bytes per component, and by 214 for `complete` (29804 to 29590). The getters read the converter directly, and the constants and their imports are gone.
   - The rows of components that compose only inline-table traits don't move: `card`, `divider`, `icon`, `list`, `list-item`, `sortable-list` and `top-app-bar`. They are the control, and they were expected not to move.
   - core's and drag's rows don't move.
6. **The repository's checks:**
   - `fmt`, `lint-fix`, `fmt` and `lint` pass on every changed file in core, material-x and the plugin, and on `.scripts/vitest-config.ts`. The root `fmt-check` passes.
   - `typecheck` passes in core, material-x and the plugin.
   - In Chromium: core's tests (33 files, 476 passed), the plugin's tests, and material-x's full run.
   - Markdown: `git diff --check` is clean. No link or anchor was added.

## Not done, and limits

- **No component's `react.d.ts` or story changed.** None read the tables.
- **A trait module that a package doesn't export as an entry keeps no table in its build** unless something in the package reads it. That covers material-x's trait modules. `trait-flattener-plugin.md` states it.
- **The `useContext` spread now runs once per button,** a small allocation at setup.

## Status

- The pull request is #386. `RD-80`'s status sentence names it, in the commit after the one that opened it.
- Next: the coordinator, for the feature proof.
