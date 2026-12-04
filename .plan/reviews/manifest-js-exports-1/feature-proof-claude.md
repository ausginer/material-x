# PR #391, the manifest lists only the names a module exports when it runs (#379 r1): feature proof

**Files were read at:** `88e5b4c40`, the head of `material-x/manifest-js-exports-1` and of PR #391, detached in slot h. The implementation is `0a630b5b3`, and the head changes only the report. **Diff reviewed:** `79d8e5da3..88e5b4c40`, all of it.

**Governing records:**

- #379 r1, read with `.scripts/finding.ts`. Its required property and witness are the contract.
- The [plan](../../manifest-js-exports-1/manifest-js-exports-plan.md): MJ-1 to MJ-3 and the work list.
- The implementer's [report](../../manifest-js-exports-1/manifest-js-exports-report.md), its `checks/` and `probes/type-only-forms.ts`.

**Lens:** feature proof. Every claim below comes from my own reading or from a run I made, unless it says it is read from CI.

- **Runs:** in [`checks/`](checks/).
- **Mutations:** each mutation of `cem.config.ts` or `tests/support/build-package.node.ts` was restored with `git checkout --`.
- **Scratch probe:** a TypeScript file that I placed in `packages/material-x/.review-391/` while it ran is removed.
- **State:** `git status` was clean before this record.

**Verdict: #379 r1's required property holds, and the witness and the manifest diff reproduce exactly. The departure is sound, and the cost is under a second for each run that includes the node project. One Tier C finding stands, and it doesn't block the unit. CI's full `verify` on `0a630b5b3` passed. The unit can be accepted.**

- **`reviewer-1`, Tier C:** the row's oracle reads no `export * from` or `export * as name from`. The analyzer lists either form as an export named `*`, so an entry that used either one would fail the row however correct its manifest and its module were. No entry uses either form today.

## Scope

- **Read:**
  - #379 r1, the plan and the report.
  - `cem.config.ts` whole, the row, and the build module's change.
  - The report's `checks/` and both probes.
  - `.scripts/vitest-config.ts`, for where the node project's global setup is declared.
- **Ran:**
  - Core's build.
  - The node project at the head, and without the plugin.
  - Two manifests from the same tree, without and with the plugin.
  - The report's forms probe.
  - A probe of `verbatimModuleSyntax` on a local type re-export.
  - Timings of the build steps and of the node project.
  - A check of when the global setup runs.
- **Engines:** the unit's code runs in Node, at build time and in a node row, so no engine applies. The row ran in CI's `chromium` job, which runs the node project. Nothing changes what a browser runs.
- **Not read:** which consumer tools read the manifest's exports, as #379 leaves it. Nor `ReorderEvent`'s pointer, which is out of scope (`RF-118`).

## The witness, re-derived

[`checks/witness-without-plugin.txt`](checks/witness-without-plugin.txt) is the node project at the head with `plugins: []` in `cem.config.ts:62`, after deleting `custom-elements.json`.

- **Result:** 8 of 69 rows fail, all in `manifest-exports.node.test.ts`: `card/card`, `divider/divider`, `fab/fab`, `list/sortable-list`, `select/select`, `slider/slider`, `text-field/text-field` and `text-field/multiline-text-field`.
- **The names they report:** `CardVariant`; `DividerInset`, `DividerOrientation`; `FABColor`, `FABExtended`, `FABSize`; `ReorderEventInit`; `OptionCSSProperties`, `OptionEvents`, `OptionProperties`; `SliderSize`; and `TextFieldProperties`, `TextFieldEvents`, `TextFieldCSSProperties`. Vitest prints that last diff once for both text fields.
- **Count:** 17 names, #379's list. `ReorderEvent`, `label` and every `default` pass.
- **At the head,** the node project passes all 69 rows in 5 files, and the manifest it wrote has 27 exports of `kind: "js"` in 25 modules.

## The manifest diff, re-derived

**`packages/material-x/src`, `files.json` and `packages/material-x/cem.config.ts` are identical at `79d8e5da3` and at the head.** Generating without the plugin is therefore generating with `main`'s configuration. The comparison is in [`checks/manifest-diff.txt`](checks/manifest-diff.txt).

- **Count:** exports of `kind: "js"` go from 44 to 27.
- **Removed:** the 17 names above, in those 8 modules. Nothing is added.
- **Unchanged:** with every module's `exports` deleted, the two manifests are byte-identical. The other kinds of export are identical. The 27 remaining `js` exports are identical, in the same order.

## The plugin

- **Its premise holds.** With `verbatimModuleSyntax`, a local `export { LocalAlias }` of a type alias doesn't compile (TS1205). So every type-only export carries `type` in the source, a local one included, as the plan's reading 3 says.
- **The forms probe reproduces** the report's reading ([`checks/type-only-forms.txt`](checks/type-only-forms.txt)):
  - removed: `export type *`, `export type * as typesNs`, `type A as B`, the local `type L`, and `export type { M }`;
  - kept: `v`, `local`, `export * as valuesNs` and `export *`.
- **The two shortcuts hold for every form the analyzer produces:**
  - the match by exported name, because a module exports a name once, and a tag name of `custom-element-definition` can't be an identifier;
  - the `pop()` of `export type *` (`cem.config.ts:32`), because the core feature appends one export per `export *` declaration, and the plugin runs on the same node right after it.

## The departure

**The row iterates `files.runtime` rather than the manifest's modules** (`manifest-exports.node.test.ts:45`). It is sound:

- **The sets match today.** `createMaterialXCEMConfig` globs exactly `files.runtime`, so the manifest's 25 modules are the 25 runtime entries.
- **It catches more.** Iterating `files.runtime` catches a manifest that lacks an entry's module, which iterating the manifest would pass with nothing to check.
- **What it gives up:** it wouldn't check a manifest module outside `files.runtime`. Such a module needs the glob to change, and the glob is built from the same list.

## Cost

[`checks/cost.txt`](checks/cost.txt):

- **The manifest step** alone takes 0.7–0.9 s, run after `tsdown` (2.0–3.1 s) in the global setup.
- **The node project** took 4.9–6.4 s at the head and 4.3–6.1 s without the step, three runs each. That noise is larger than the step.
- **When it runs:** the global setup is the node project's only (`.scripts/vitest-config.ts:532`). It runs only when that project has files in the run. A browser-only run, or a run of every project filtered to one browser file, left `custom-elements.json`'s modification time unchanged.
- **So** the cost is under a second for each full run and each CI `chromium` job, and nothing for a browser-only run.

## CI

`verify` run 46626287361 on `0a630b5b3`, the last commit that changed more than records, passed. Every job passed but `records` and `deploy`, which were skipped. Its `chromium` job ran 212 files and passed `node/material-x tests/manifest-exports.node.test.ts` with 25 rows. The head's reduced run, 46628808134, passed too.

## Findings

### `reviewer-1` — Tier C: the row's oracle doesn't read `export *`

- **Finding:** `exportedNames` (`packages/material-x/tests/manifest-exports.node.test.ts:30–38`) collects the specifiers of `ExportNamedDeclaration` and `default`, and nothing else. The analyzer lists `export * from` as an export named `*`. It lists `export * as ns from` under the name `*` as well, with `ns` only as its declaration's name ([`checks/type-only-forms.txt`](checks/type-only-forms.txt), `["*","*"]` and `["*","valuesNs"]`). Neither name can be among the collected ones.
- **Consequence:** an entry that adds either form fails the row, whatever its manifest and its built module say. The failure is loud, so the instrument doesn't pass anything wrong. No runtime entry uses either form today: `src/` has no `export *`.
- **Required property:** the row's comparison covers every form of export that the analyzer lists as `kind: "js"`. If not, the row says which forms it doesn't support.
