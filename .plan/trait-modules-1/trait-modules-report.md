# material-x's component traits in their own modules — implementation report

**Canonical entry: `repo:RD-79` — a material-x component's trait is declared in a module of its own, named after it, and its component's entry doesn't export it.** This report is the implementer's for the [plan](trait-modules-plan.md)'s [unit](trait-modules-plan.md#the-unit) and `RD-79`. Written on 2026-11-30 on `material-x/trait-modules-1`, from `0ffe1c8cb`, requested by the coordinator for #371. In Chromium, and CI reads Firefox and WebKit.

## What was built

- **Seven trait modules,** each holding the trait, its `*LikeProps` and the types its accessors read, with the trait's source unchanged: `button/split-button-like.ts` (`SplitButtonLike`), `checkbox/indeterminable.ts` (`Indeterminable`), `fab/fab-like.ts` (`FABLike`, `FABSize`, `FABColor`, `FABExtended`), `card/card-like.ts` (`CardLike`, `CardVariant`), `divider/divider-like.ts` (`DividerLike`, `DividerInset`, `DividerOrientation`), `slider/slider-like.ts` (`SliderLike`, `SliderSize`) and `select/select-like.ts` (`SelectLike`). No `exports` path names them, and `files.json` doesn't list them, because none is a runtime entry.
- **The seven entries** import the trait and its props type with `import type`, and no longer export either. `fab.ts`, `card.ts`, `divider.ts` and `slider.ts` re-export their accessor types with `export type { … } from`. The converter imports that only the trait used are removed.
- **`IndeterminatableProps` is `IndeterminableProps`** (`RD-79` property 4).
- **`tests/traits-baseline.browser.test.ts`:** the seven imports read the new modules.
- **`architecture.md` §Traits and attributes:** one item states `RD-79` property 1.

## Proofs

Base: material-x built from `0ffe1c8cb`, after `aube exec just build` in `packages/core`. Branch: built from the final source with `aube exec just clean-build` and `aube exec just size`, which builds the library and the manifest.

1. **Runtime.** `traits-baseline.browser.test.ts` passes against the unchanged `tests/__snapshots__/traits-baseline.json`. `git status` shows the snapshot unchanged after the run.
2. **Built output.** `diff -rq` of the two builds: the seven entries' `.js`, `.js.map` and `.d.ts` differ, the seven trait modules' `.js`, `.js.map` and `.d.ts` are new, and every other file, `react.d.ts` included, is byte-identical. In each entry's `.js`, the only changes are these:
   - the trait class, its brand and its `observedAttributes` array are gone;
   - the `AnyElement` import is gone;
   - one import is added: the brand and the hoisted `observedAttributes` from the new module's `.js`, such as `import { $fABLike, __mxflat_FABLike_observedAttributes_c99eb312 } from "./fab-like.js"`;
   - the export list is only `X as default`.

   The flattened class's text is unchanged. Each new module's `.js` holds the brand and the array, and the bare imports `@ydinjs/core/attribute.js` and `@ydinjs/core/traits/attribute-traits.js`. The class isn't in it, because nothing imports the class as a value.

3. **Declarations.** Each entry's `.d.ts` no longer declares or exports the trait class or its `*LikeProps`. It imports them from the trait module's `.d.ts`, and `fab.d.ts`, `card.d.ts`, `divider.d.ts` and `slider.d.ts` export their accessor types with `export type { … }`. [`probes/properties-equal.ts`](probes/properties-equal.ts) type-checks with `IsEqual` that each of the seven `*Properties` and each re-exported accessor type is the same type in both builds. The 11 assertions hold, and the negative control (`CardProperties` against `DividerProperties`) fails as intended. `aube exec just typecheck` in `packages/material-x`, which includes stories and tests, passes. The root `just typecheck-declarations`, which type-checks every built declaration file as a consumer does, passes.
4. **The manifest.** A per-module comparison of the two `custom-elements.json` files: only the seven entries' modules differ. Each loses the trait's class declaration and its export. `fab.ts`, `card.ts`, `divider.ts` and `slider.ts` gain one `js` export for each re-exported accessor type, whose declaration names the trait module, as `text-field.ts`'s `TextFieldProperties` already names `./TextFieldCore.ts`. The trait modules aren't in the manifest, because `cem.config.ts` analyzes the runtime entries. Every custom element's declaration is unchanged.
5. **Size,** in Brotli bytes, from [`checks/size-rows.tsv`](checks/size-rows.tsv). The rows have no limits yet (`repo:RD-24`).

   | Row                   | Before | After | Delta |
   | --------------------- | -----: | ----: | ----: |
   | `button/split-button` |   7869 |  7802 |   −67 |
   | `card/card`           |   1390 |  1303 |   −87 |
   | `checkbox/checkbox`   |   4418 |  4327 |   −91 |
   | `divider/divider`     |   1075 |   980 |   −95 |
   | `fab/fab`             |   4223 |  4129 |   −94 |
   | `select/select`       |   7051 |  6940 |  −111 |
   | `slider/slider`       |   4062 |  3981 |   −81 |
   | `complete`            |  29738 | 29750 |   +12 |

   The other 18 rows don't change. That is the control: none of their modules changes. **The seven entry rows** lose the trait class. An export of a bundle's entry is kept, so the bundle shipped the class's getters and setters. The class is now in a module that no bundle imports as a value, and it is dropped. **`complete`** is 24 bytes smaller minified (160 812 to 160 788) and 12 bytes larger after Brotli. The class was already dropped there, because `complete` imports the entries without using their exports. [`probes/complete-bundle.ts`](probes/complete-bundle.ts) reproduces both figures. Without the path comments, the unminified bundles differ only in order: each trait's brand and `observedAttributes` array come earlier, with its module, and the slider's template and two style sheets come later. No statement is added or removed. Brotli is the figure that governs, and the 12 bytes are a cost of order alone.

6. **The repository's checks.** Each changed file went through `fmt`, `lint-fix`, `fmt` and `lint` with no error left. The root `just fmt-check`, `just lint`, `just typecheck` and `just typecheck-declarations` pass, and so does `git diff --check`. `aube exec just test` in `packages/material-x` runs every test project in Chromium: 59 files, with 3253 tests passed, 2 expected failures and 2 skipped. No other package changes, so no other package's tests were run. CI reads Firefox and WebKit.

**Visual rows:** none changes what it draws, so the pull request doesn't take `record-baselines` (`RD-77` property 1).
