# PR #377, seven material-x traits in their own modules (`RD-79`): feature proof

**Files were read at:** `5295091aa`, the head of `material-x/trait-modules-1` and of PR #377, detached in slot d. The implementation is `4b1e99814`, and the head adds only `RD-79`'s status sentence. **Diff reviewed:** `0ffe1c8cb..5295091aa`, all of it.

**Governing records:**

- [`RD-79`](../../decisions/RD-79.md), with the owner's answer (a): the entry exports only the accessor types, and the trait classes and `*LikeProps` become internal.
- The [plan](../../trait-modules-1/trait-modules-plan.md): `TM-1`, `TM-2`, _The unit_ and its six proofs, and its revision that adds `SelectLike`.
- The implementer's [report](../../trait-modules-1/trait-modules-report.md), and `documentation.md` §6 for the status sentence.

**Lens:** feature proof. Every claim below comes from my own reading or from a run I made, unless it says it is read from CI or from the implementer's record.

- **Runs:** in [`checks/`](checks/).
- **Scripts:** in [`probes/`](probes/).
- **Restoring:** each of the two mutations was reverted with `git checkout --` on the one file it changed. The probe directory `packages/material-x/.review-rd79/` is removed, and `git status` showed only this record before the commit.

**Verdict: `RD-79` is implemented as decided. I re-derived proofs 1 to 4, and they hold. One Tier B finding and one Tier C finding stand, and neither blocks the unit. CI's `verify` passed on `4b1e99814`, and every affected file passed in Firefox and WebKit ([CI](#ci)). The unit can be accepted.**

- **`reviewer-1`, Tier B:** the published `custom-elements.json` gains seven `js` exports for type-only re-exports, which `card.js`, `divider.js`, `fab.js` and `slider.js` don't export at runtime. This extends a pattern already on `main` (`select.ts`, `text-field.ts`). The report discloses it. It is routed to the architect.
- **`reviewer-2`, Tier C:** PR #377's description says the manifest differs only in the trait classes and their exports, and leaves those seven rows out.
- **What holds:**
  - Each trait is in its own kebab-case module beside its component, with its `*LikeProps` and its accessor types, and its source is unchanged.
  - Each entry exports neither the trait nor its `*LikeProps`, and no `exports` path or `files.json` entry names the new modules.
  - `IndeterminatableProps` is gone from source and from the built declarations. The only remaining mentions are in records that predate the change.
  - Every `*Properties` type and every re-exported accessor type is the same type as at `0ffe1c8cb`.
  - The runtime shape is unchanged.

## Scope

- **Read:**
  - The seven new modules and the seven entries.
  - `traits-baseline.browser.test.ts`'s imports.
  - The new item in `architecture.md` §Traits and attributes.
  - `RD-79`'s status sentence.
  - The plan, the report, its probes and `size-rows.tsv`.
  - PR #377's description and the two commit messages.
  - material-x's `package.json` `exports` and `files.json`.
- **Ran:**
  - Builds of material-x at `0ffe1c8cb` and `4b1e99814`, from `just clean-build` and `just build`, after core's `just build`. Core doesn't change in the diff.
  - A file-by-file comparison of the two outputs.
  - A type probe and a manifest comparison.
  - The affected files unmutated in Chromium.
  - Two mutations in Chromium.
- **Not re-derived:**
  - Proof 5, the size rows. I read them from [`checks/size-rows.tsv`](../../trait-modules-1/checks/size-rows.tsv) and the report. The removal of a class that each entry exported is consistent with the seven negative deltas I saw in the build diff.
  - Proof 6's `fmt-check`, `lint`, `typecheck` and `typecheck-declarations`. I read them from CI's `static` job on `4b1e99814`, which passed.
- **Not read:** Storybook rendered, and the visual project, which is CI's.

## Proof 2: the built output, re-derived

[`checks/build-diff.txt`](checks/build-diff.txt) has `diff -rq` of the two builds, over every directory that `files.json` names, plus `core/`, `react.d.ts` and `custom-elements.json`.

- **Changed files:** the seven entries' `.js`, `.js.map` and `.d.ts`, and `custom-elements.json`.
- **New files:** the seven trait modules' `.js`, `.js.map` and `.d.ts`.
- **Every other file is byte-identical,** `react.d.ts` included.

**Each entry's `.js` diff has exactly four hunks:**

- one `import { $xLike, __mxflat_XLike_observedAttributes_… } from "./x-like.js"` is added;
- the `AnyElement` import is removed;
- the brand, the `observedAttributes` array and the trait class are removed;
- the export list becomes `X as default`.

The flattened element class is untouched. Each trait module's `.js` holds the brand and the array, plus two bare imports of `@ydinjs/core/attribute.js` and `@ydinjs/core/traits/attribute-traits.js`. It doesn't hold the class. The report's description matches what I see.

## Proof 3: the declarations, re-derived

**My own probe,** [`probes/declarations-equal.ts`](probes/declarations-equal.ts), ran against the two builds ([`checks/declarations-equal.txt`](checks/declarations-equal.txt)). It is independent of the implementer's probe, and it checks three things:

- **Types:** 14 `IsEqual` assertions on the seven `*Properties` types and the seven re-exported accessor types (`CardVariant`, `DividerInset`, `DividerOrientation`, `FABSize`, `FABColor`, `FABExtended`, `SliderSize`). All hold.
- **Instance keys:** 7 `IsEqual` assertions on `keyof InstanceType<typeof Default>` for each element. All hold.
- **Removed names:** each of the 15 names must be gone from its entry: the seven traits, the seven `*LikeProps` and `IndeterminatableProps`. All 15 fail to resolve, with TS2694 or TS2724.

The negative control, `FABSize` against `SliderSize`, fails as intended (line 58).

**Each entry's `.d.ts`** imports the trait and its props type from `./x-like.js`. `card`, `divider`, `fab` and `slider` end with `export type { … }` of their accessor types, which `RD-79` property 3 asks for.

## Proof 4: the manifest, re-derived

The manifest comparison is [`probes/manifest-modules.ts`](probes/manifest-modules.ts), and its output is [`checks/manifest-modules.txt`](checks/manifest-modules.txt).

- **Only the seven entries' modules differ.** In each, every declaration other than the trait is identical.
- **Each module loses** the trait's declaration and its `js` export.
- **Four modules gain** the `js` exports that `reviewer-1` describes.

## Proof 1 and the affected files, in Chromium

The affected files, unmutated, at `4b1e99814`:

- `traits-baseline.browser.test.ts` and `package-entries.node.test.ts`;
- the non-visual test files of split-button, card, checkbox, divider, fab, select and option, and slider.

That is 17 files: **900 passed, 1 skipped**. `git status` was clean afterwards, so `traits-baseline.json` is unchanged.

**Mutations, Chromium.** The implementer's record lists none. No property of this unit has a mechanism that engines implement differently: the unit moves declarations, and the runtime shape is the same JavaScript. So nothing is repeated in Firefox and WebKit.

| Mutation | Result |
| --- | --- |
| `fab.ts` composes without `typeof FABLike`, which removes the trait module's members from `mx-fab` | `traits-baseline` fails, `should keep the runtime shape of every element`: **caught** |
| `fab-like.ts` drops `tonal` from `@attributes` | the flattener stops the build (`the table has no entry for accessor tonal`): **caught before a row runs** |

**`RD-79` properties 1 to 3 are properties of the source layout and of the published declarations.** No row guards them. The plan asks only for these one-time proofs, so this isn't a finding. A later change that re-exports a trait from its entry would pass every test.

## CI

`verify` run 46482410023 (attempt 2) ran on `4b1e99814`, the last commit that changed more than records, and **passed**. The head `5295091aa` carries `[noci]`.

- **Jobs:** `scope`, `static`, `measurements`, `docs`, `chromium`, `firefox`, `webkit` and `verify` passed. `records` and `deploy` were skipped.
- **Firefox and WebKit:** the 16 affected browser files are the ones listed under [Proof 1](#proof-1-and-the-affected-files-in-chromium), minus `package-entries.node.test.ts`. Each is marked `✓` in the `firefox` job's log (142073970869) and in the `webkit` job's log (142073970981). Each job ran 149 files and skipped 1.
- **`package-entries.node.test.ts`** is a Node test, and no engine runs it.

## Findings

### `reviewer-1` — Tier B: the manifest declares type-only re-exports as `js` exports

- **Finding:** `custom-elements.json`, which the package publishes (`files` lists it), now lists seven exports of `kind: "js"` that no module exports at runtime:
  - `CardVariant` in `src/card/card.ts`;
  - `DividerInset` and `DividerOrientation` in `src/divider/divider.ts`;
  - `FABColor`, `FABExtended` and `FABSize` in `src/fab/fab.ts`;
  - `SliderSize` in `src/slider/slider.ts`.

  Each `declaration.module` is a relative path, such as `./card-like.ts`, to a module that the manifest doesn't contain.

- **Current behavior:**
  - At `0ffe1c8cb`, the same types were declared locally with `export type`, and the analyzer listed none of them.
  - At `4b1e99814` they are re-exported with `export type { … } from` (`packages/material-x/src/card/card.ts:20`, `divider/divider.ts:14`, `fab/fab.ts:34`, `slider/slider.ts:36`), and the analyzer lists each one as a `js` export.
  - The built `card.js`, `divider.js`, `fab.js` and `slider.js` export only `default`.
- **Why it is a problem:** an integrator who reads the manifest's `js` exports, such as a wrapper generator, is told that `card.js` exports `CardVariant` as a value, and is pointed to a module that isn't there. The plan's proof 4 says the manifests _"differ only in the seven traits' declarations and exports"_ (`trait-modules-plan.md:65`). That doesn't hold literally. The report states the difference (`trait-modules-report.md:27`).
- **The pattern predates the unit.** At `0ffe1c8cb`, `select.ts` already lists `OptionProperties`, `OptionEvents` and `OptionCSSProperties` this way, and `text-field.ts` and `multiline-text-field.ts` list their `TextField*` types. The unit adds four modules to it, because `RD-79` property 3 asks for exactly this re-export.
- **Evidence:** [`checks/manifest-modules.txt`](checks/manifest-modules.txt), and `jq '.modules[]|select(.path=="src/card/card.ts").exports'` on the built manifest.
- **Required property:** the manifest's `js` exports name only bindings that the module exports at runtime. If not that, a record says the manifest also lists type-only re-exports.
- **Routing:** to the architect. Whether this is a defect of the manifest setup, which outlives this branch, or an accepted reading is a decision about published metadata. This unit doesn't need to change for it.

### `reviewer-2` — Tier C: the pull request's proof 4 understates the manifest's difference

- **Finding:** PR #377's description, proof 4, says _"The manifest differs only in the seven entries' trait class and exports."_ It doesn't mention the seven type-export rows of `reviewer-1`. The report, `trait-modules-report.md:27`, does.
- **Why it is a problem:** a reader who accepts proof 4 from the pull request alone misses a published-metadata change. The record is correct, and nothing a consumer runs is affected.
- **Required property:** the pull request's proof 4 states the same difference that the report states.
