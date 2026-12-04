# PR #397, by-name spec rows compare through `resolveMaterialTokens` (`repo:RD-85` property 5): feature proof

**Files were read at:** `781adf1c9`, the head of `repo/by-name-token-rows-2` and of PR #397, detached in slot c. The implementation is `60d70c8aa`. `662317e93` and `781adf1c9` change only `.plan/`. **Diff reviewed:** `b065504db..781adf1c9`, all of it.

**Governing records:**

- #389 (no tier) and [`repo:RD-85`](../../decisions/RD-85.md) property 5.
- The architect's [plan](../by-name-rows-plan.md): BN-1, BN-2, proofs 1 to 3, and its reading [`checks/by-name.txt`](../checks/by-name.txt).
- The implementer's [report](../by-name-rows-report.md), [`checks/witness.txt`](../checks/witness.txt) and [`probes/witness.ts`](../probes/witness.ts).

**Lens:** feature proof. Every claim below comes from my own reading or from a run I made, unless it says it is read from CI or from the implementer's record.

- **Runs:** in [`checks/`](checks/).
- **Scripts:** in [`probes/`](probes/).
  - `witness-engine.ts` is the implementer's `witness.ts` with the engine as an argument. It runs `just test <file>`, because `just test-spec` filters on the project `spec`, which exists only when the engine is Chromium. With `MX_TEST_ENGINES=firefox`, `just test-spec` stops at startup with _"The filter matched no projects: spec"_.
  - `font-name.sh` makes one mutation (below) and runs the top app bar's spec file in the three engines.
  - `bridge-store.ts` and `typefaces.ts` are node probes of the bridge and the token store.
- **Restoring:** each mutation was restored with `git checkout --`. `git status` was clean before this record.

**Verdict: the implementation meets the plan and `RD-85` property 5, and every witness reproduces in the three engines. The PR is ready to merge as far as this lens goes: CI's `verify` passed on `662317e93`, the last commit before the head, and that commit and the head change only `.plan/`. The two findings are Tier C record wording, and neither blocks the merge.**

- **`reviewer-1`, Tier C:** the report says that `font-name` of `md.comp.app-bar.small.title.font` can't be told apart, because every typescale draws Roboto. The store's `md.sys.typescale.variable.*` typescales draw `"Roboto Flex"`. With one of them in the package, the two `font-family` rows fail in Chromium, Firefox and WebKit. The row discriminates `font-name`, and only the record says it doesn't.
- **`reviewer-2`, Tier C, routed to the architect:** `RD-85` property 5 and the plan say that the 28 reads are in "nine" files. Both readings have eight files. `core/elevation.spec.browser.test.ts` has two rows in the table.
- **What holds:**
  - **BN-1:** over the whole token store, the bridge resolves every ordinary name as before, every composite's sub-token as a package's `append` gives it, and still throws on unknown names.
  - **BN-2:** each of the 28 reads compares with the plan's token through `resolveMaterialTokens`, and `reads.sh` reports `by-name: 0`.
  - **Witnesses:** all 16 mutations fail on the drawn value, with no bridge throw, in all three engines, and Chromium matches the implementer's record line for line.
  - **Scope:** no production change, and the six `repo:RD-86` reads (#395) are untouched.

## Scope

- **Read:**
  - The bridge and its node test.
  - Every changed hunk of the eight spec files.
  - tproc's `resolveSet` and `resolve`.
  - `RD-85`, the plan, the report, and the implementer's readings and probe.
  - `documentation.md` §6, for the status sentence.
- **Ran, one engine at a time, with nothing else running:**
  - **Unmutated, Chromium:** the eight spec files (634 passed, 2 expected fail), and the bridge's node test (9 of 9). See [`checks/unmutated-and-bn1.txt`](checks/unmutated-and-bn1.txt).
  - **BN-1's mutation,** in node.
  - **The 16 token mutations** in Chromium, Firefox and WebKit, and one `font-name` mutation of my own in the three engines.
  - **`reads.sh`** with the whole spec project in Chromium (1573 passed, 2 expected fail, 1 skipped).
  - **Two node probes** of the bridge and the store.
- **From CI:** `verify` run [46640823940](https://github.com/ausginer/material-x/actions/runs/46640823940) on `662317e93` passed. Its `firefox` job (142619524349) and `webkit` job (142619524328) each passed 152 files and skipped 1. Each of the eight spec files is marked `✓` in both jobs.
- **Not covered:** the visual project, which is CI's. The rows' drawn values don't change, so no baseline moves.

## BN-1: the bridge

`resolveMaterialTokens` (`packages/material-x/tests/support/visual-contracts.node.ts:232`) resolves each requested name together with its name one segment shorter. It keeps only the requested keys, and throws _"Unknown Material token"_ for a key that resolves to nothing. `resolveSet` drops entries that resolve to `null` (`packages/tproc/src/resolve.ts:188`). So a requested sub-token that isn't in the store as a token can't overwrite the composite's expansion, and a parent that isn't a composite adds only a key that wasn't requested.

[`probes/bridge-store.ts`](probes/bridge-store.ts) checks the three properties over every token in tproc's store ([`checks/bridge-store.txt`](checks/bridge-store.txt)):

| BN-1 property | Checked | Result |
| --- | --- | --- |
| 3: a non-composite name resolves as before | 6106 names, against `resolveSet({ [name]: name })[name]`, which is the bridge's resolution before the change; also all 6106 in one request | equal, and the single request resolves |
| 1: a composite's sub-token resolves as a package's `append` gives it | 221 composites, 1068 sub-tokens, against `t.set({}).append('default', { x: name }).build().effective('default')['x.<sub>']` | equal |
| 2: unknown names throw | each composite's `<name>.no-such-sub`; each composite's own name; the 39 names that resolved to nothing before | each throws |

**Mutation:** each requested name resolved alone (`[[token, token]]`). The node test's composite row fails with _"Unknown Material token "md.comp.app-bar.small.title.font.font-size""_, and the other 8 pass. That matches the report.

## BN-2: the rows

Each binding names the plan's token in its spec file. Each row keeps its observation and normalization:

- **Button group:** `namedRadius` derives `md.comp.button-group.connected.<size>.container.shape` from the case's size. `radiusOf` maps both `full` (the bridge's form) and `var(--_shape-full)` (the package's) to half the button's height, as the plan's §Normalization sentence asks.
- **Checkbox:** the icon row names `md.comp.checkbox.selected.icon.color`, as the plan records.
- **FAB elevation and slider disabled colors:** these requests split. The by-name token goes through `resolveMaterialTokens`, and the selected tokens stay on `resolveTokenContract`. The slider's non-disabled states and the text field's hover, focus and disabled edge rows keep `resolveTokenContract`. Those reads aren't by-name in the plan's reading.
- **Top app bar:** `title.color` stays selected. The five `title.font.*` sub-tokens and `container.height` are named.
- **Reads probe:** [`checks/reads-after.txt`](checks/reads-after.txt) gives 780 requests, 1714 token reads, `by-name: 0`, the same as the implementer's [`checks/by-name-after.txt`](../checks/by-name-after.txt).
- **Plan's exclusions:** list item's `focus.default` rows and the slider's focus rows have no hunk in the diff, as the plan's §Not in this unit says.
- **No production change:** `git diff --stat b065504db..781adf1c9` touches only `packages/material-x/tests/` and `.plan/`.
- **Status sentence:** `RD-85` now reads _"**Property 5 is unimplemented.** Property 5 is **implemented** by #397."_ `documentation.md` §6 says that the earlier sentence stays as written, so that sentence is in form.

## Witnesses, repeated in the three engines

Every mutation was repeated in Chromium, Firefox and WebKit, and none was read from the implementer's record alone. The rule asks for this because:

- each of the 16 removes the mechanism of the property that its rows prove;
- colour serialization, opacity, box shadows and layout rounding are mechanisms that engines implement differently.

Runs: [`checks/witness-chromium.txt`](checks/witness-chromium.txt), [`checks/witness-firefox.txt`](checks/witness-firefox.txt) and [`checks/witness-webkit.txt`](checks/witness-webkit.txt). The Chromium run equals the implementer's [`checks/witness.txt`](../checks/witness.txt) line for line, apart from one trailing blank line.

| Named token (mutation as in `witness.ts`) | Failed in Chromium | Firefox | WebKit | Bridge throw |
| --- | --: | --: | --: | --- |
| `md.comp.button-group.connected.<size>.container.shape` | 15 | 15 | 15 | no |
| `md.comp.checkbox.unselected.outline.width` | 1 | 1 | 1 | no |
| `md.comp.checkbox.unselected.outline.color` | 1 | 1 | 1 | no |
| `md.comp.checkbox.selected.icon.color` | 1 | 1 | 1 | no |
| `md.comp.fab.tertiary.container.elevation` | 3 | 3 | 3 | no |
| `md.comp.list.reorder.list-item.shadow-color` | 3 | 3 | 3 | no |
| `md.comp.list.list-item.disabled.label-text.opacity` | 20 | 20 | 20 | no |
| `md.comp.<variant>-select.menu.list-item.label-text.color` | 6 | 6 | 6 | no |
| `md.sys.state.hover.state-layer-opacity` | 2 | 2 | 2 | no |
| `md.sys.state.focus.state-layer-opacity` | 2 | 2 | 2 | no |
| `md.sys.state.pressed.state-layer-opacity` | 2 | 2 | 2 | no |
| `md.comp.slider.disabled.inactive.stop-indicator.container.color` | 1 | 1 | 1 | no |
| `md.comp.slider.disabled.handle.opacity` | 1 | 1 | 1 | no |
| `md.comp.filled-text-field.active-indicator.height` | 2 | 2 | 2 | no |
| `md.comp.app-bar.small.container.height` | 1 | 1 | 1 | no |
| `md.comp.app-bar.small.title.font` → `md.sys.typescale.label-large` | 10 | 10 | 10 | no |
| `md.comp.app-bar.small.title.font` → `md.sys.typescale.variable.title-large` (mine) | 2 | 4 | 2 | no |

**The last row** ([`checks/font-name.txt`](checks/font-name.txt)) changes only `font-name`: `md.sys.typescale.variable.title-large` equals the small app bar's title font in every other sub-token ([`checks/typefaces.txt`](checks/typefaces.txt), and `probes/typefaces.ts`).

- **The `font-family` rows,** _should apply to text_ and _should apply to a slotted h1_, fail in all three engines. They draw `"Roboto Flex"` (Chromium) or `Roboto Flex` (Firefox, WebKit), where `Roboto` is expected.
- **In Firefox, the two wrap rows also fail** (`within: false`). They aren't by-name reads, and nothing in the record says they witness `font-name`. They observe the drawn text box, which changes with the fallback font's metrics in that engine. The rows that carry the property catch the mutation in all three engines, so the difference between engines isn't a finding.

## Findings

### `reviewer-1` — Tier C: the record says that `font-name` can't be discriminated, and it can

- **Finding:** the report's §Verification says: _"Undiscriminated: `font-name` of `md.comp.app-bar.small.title.font`. Material's typescales give `md.ref.typeface.brand` or `md.ref.typeface.plain`, and both resolve to `"Roboto"` in the default theme. So no other typescale draws a different family in the fixture…"_. The coordinator's prompt repeats it as _"every typescale draws Roboto in the default theme"_.
- **Current behavior:**
  - In tproc's store, 30 typography composites give `font-name` as `var(--md-ref-typeface-variable-brand, "Roboto Flex")` or `var(--md-ref-typeface-variable-plain, "Roboto Flex")`. These are the `md.sys.typescale.variable.*` typescales, 14 and 16 of them ([`checks/typefaces.txt`](checks/typefaces.txt)).
  - With `title.font` set to `md.sys.typescale.variable.title-large`, both `font-family` rows fail in Chromium, Firefox and WebKit, on the drawn value, and the bridge doesn't throw ([`checks/font-name.txt`](checks/font-name.txt)).
- **Why it is a problem:** plan proof 3 lets a sub-token go unclaimed only when no other Material typescale draws it differently in the fixture. That condition is false for `font-name`. The record leaves a witness unclaimed and gives a false reason for it. Anyone who reads the record would think that the `font-family` rows are weaker than they are.
- **Tier C:** no program behavior changes, and the instrument is sound: the row catches the mutation in the three engines. Only the record's statement is wrong.
- **Evidence:** [`checks/font-name.txt`](checks/font-name.txt), [`checks/typefaces.txt`](checks/typefaces.txt), [`probes/font-name.sh`](probes/font-name.sh).
- **Required property:** the unit's record states what the witness shows. `font-name` of `md.comp.app-bar.small.title.font` is discriminated by a typescale that draws another family, and no undiscriminated sub-token is claimed on a false reason.

### `reviewer-2` — Tier C, routed to the architect: "nine files" counts table rows, not files

- **Finding:** these passages say that the 28 reads are in nine files:
  - `RD-85` property 5: _"the reading's 28 reads in nine files"_;
  - the plan's §The answer in short, reading 2 and §The unit.
- **Current behavior:** both readings, [`../by-name-rows-1/checks/by-name.txt`](../../by-name-rows-1/checks/by-name.txt) and [`checks/by-name.txt`](../checks/by-name.txt), list 28 reads in eight distinct files: button group 5, checkbox 3, elevation 2, list item 1, select 8, slider 2, text field 1, top app bar 6. The tables have nine rows because `core/elevation.spec.browser.test.ts` has two.
- **Why it is a problem:** someone who checks the unit against `RD-85` looks for a ninth file that doesn't exist. No instrument depends on the number.
- **Tier C:** internal wording only.
- **Routing:** `RD-85` is a decision, and a correction of its count is a non-substantive edit, which is the architect's to make. This review doesn't amend it.
- **Required property:** the decision and the plan give the number of files that their readings list.

## Mutations: where each one ran

- **Repeated in Chromium, Firefox and WebKit:** the 16 token mutations of `witness.ts`, and the `font-name` mutation of `probes/font-name.sh`.
- **Run in node, which no engine changes:** BN-1's mutation, which drops the composite's resolution.
- **Read from the implementer's record only:** none.
