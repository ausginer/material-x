# #580, `@withParts`: recheck of the feature proof's findings

**Files read at `cdd29d9c5`**, the head of `repo/template-parts-1` and of #580, from `origin`, checked out detached in slot g. Since the [feature proof](feature-proof-claude.md) at `2cada6ca1` (recorded in `834b774d2`) there are two commits:

- `1ebe8d069`, the architect's rulings: `RD-136` property 8 as amended, and the plan's [_The feature proof's findings, ruled 2026-12-06_](../../template-parts-1/template-parts-plan.md#the-feature-proofs-findings-ruled-2026-12-06);
- `cdd29d9c5`, the fixes, recorded in the [report](../../template-parts-1/template-parts-report.md)'s §"The feature proof's fixes".

`origin/main` has gained `e6274724c` (#569), which the branch hasn't merged. Written by the reviewer on 2026-12-06.

**Governing records:** [`repo:RD-136`](../../decisions/RD-136.md) with property 8 as amended on 2026-12-06, and the [plan](../../template-parts-1/template-parts-plan.md) with its new row 2 item and its owed mutation.

**Verdict: findings.**

- `reviewer-2`, `reviewer-3` and `reviewer-4` are repaired;
- `reviewer-1` is #581's, out of the unit by the architect's ruling;
- **`recheck-1` (B) is new.** A misuse in a part's module is reported, in a build, at the class's module with the part module's offset. The code that the feature proof read has the defect too, and that review missed it.

**`verify` fails on the head**, on a WebKit row outside the unit that also fails on `main`'s merge queue.

## `verify`

Run [47703990429](https://github.com/ausginer/material-x/actions/runs/47703990429) on `cdd29d9c5`. The runs on `834b774d2` and `1ebe8d069` were cancelled.

- passed: `scope`, `static`, `system-deps` (3), `docs`, `measurements`, **`chromium`** and **`firefox`**. #552's split-button row passed in this `chromium` job;
- **`webkit` failed:** 1 failed, 7716 passed, 7 expected fail, 577 skipped. The failure is `tests/menu/menu.browser.test.ts` _mx-menu alone > should keep a divider at its thickness while it scrolls_: the height is 0.8446 against 0.8000. The delta changes only the traits plugin's checks, which change no compiled template (row 3 below). The file isn't an affected file. The same row fails in the `webkit` job of #569's merge-queue run [47696046676](https://github.com/ausginer/material-x/actions/runs/47696046676), whose code has none of this unit. Run alone in WebKit, at the head, it passes 3 of 3. No issue holds it. The closing message proposes it.

The gate stands: the unit isn't proposed for merging until `verify` passes on its head.

## Readings

The transcript is [`checks/recheck.txt`](checks/recheck.txt), and the probes' outputs are [`checks/recheck-probes.txt`](checks/recheck-probes.txt).

1. **`reviewer-3`, a shared sub-part.** `checkComposition` maps each name to the descriptor that first takes it, and refuses a second descriptor under that name. `resolvePart` refuses a descriptor listed twice in one `definePart`. The specifier states a shared part under each parent, and its sub-parts once. `parsePartsParameter` gives one object for each name. [Probe 2](probes/parts-misuse-2.ts.txt):
   - **E**, `a` and `b` share `c`, which lists `d`: builds `<div><a><i><u></u></i></a><b><i><u></u></i></b></div>`, from `a@…,a/c@…,c/d@…,b@…,b/c@…`;
   - **F**, the class lists `a`, then `c`, which `a` lists: builds `<div><a><i><u></u></i></a><i><u></u></i></div>`;
   - **G**, two descriptors named `c`: fails as `part-duplicate`;
   - **H**, `c` listed twice in one `definePart`: fails as `part-duplicate`.

   This is amended property 8's second item. Row 2's two new items pass. m11 fails them, and the traits plugin's two specifier rows.

2. **`reviewer-2`, two reads.** `export * from` and `export * as` of a part's module fail as `part-reference` at the `export` (probe 2's J). A namespace of a part's module passes by a static member that isn't a descriptor (I). Read any other way, it fails as `part-reference` at the read: passed whole, or by a computed member (K). The feature proof's [probe](probes/parts-misuse.ts.txt) now refuses A, A2, C and D and builds B, as [the implementer's output](../../template-parts-1/checks/parts-misuse.txt) says.
3. **`reviewer-4`.** Row 8's line in the report's table states how its witness departs from the row's wording.
4. **Unmutated, in Chromium:**
   - the two plugins' suites: 14 files, 321 tests, the implementer's 309 + 12;
   - material-x's `browser`, `spec` and `node` projects with core's browser and declaration projects: 155 files, 7386 passed, 13 skipped. That is 6793 + 593, the feature proof's figures;
   - row 3, after `just build-lib`: 21 of 21 byte for byte.

## Findings

### recheck-1 (B): a misuse in a part's module is reported, in a build, at the class's module with the part's offset

- **Current behavior.** `viteTraitsPlugin`'s error handler (`packages/vite-traits-plugin/src/plugin.ts`, lines 375 to 386) passes `context.error({ id: error.id ?? id, pos })`, where `error.id` is the part's module when `parts.ts` fails there. Rolldown and Vite's build keep the id of the module being transformed. The error names the class's module, and its `pos` is an offset of the part's module. In [probe 3](probes/error-place.ts.txt), `a.ts` lists `$c` twice and `host.ts` lists `$a`. Rolldown and `vite build` both report `{ id: "/host.ts", pos: 164 }`. Offset 164 is `$c]);` in `a.ts`, and `atic t = tp` in `host.ts`.
- **Which errors.** Each `fail` that `parts.ts` raises with another module's id, when the class's module is transformed:
  - `readDeclarations`'s `part-definition` and `part-reference` in a part's module read through `resolvePart`;
  - `resolvePart`'s `part-unresolved`, `part-cycle` and `part-definition` for a sub-part;
  - the new duplicate in a `definePart` list;
  - `checkComposition`'s `part-duplicate` and `part-marker` for a sub-part.

  A malformed declaration is also refused when its own module is transformed, at the right place, if that transform runs first. The class's module usually runs first, as the entry or its importer.

- **Why it is a problem.** Property 8: _"The build fails at the place of each misuse."_ The [report](../../template-parts-1/template-parts-report.md) says: _"A `FlattenerError` can now name a module other than the one being transformed, so the error is reported at the misuse in that module."_ That holds for the `FlattenerError` that row 5 reads from `flattenModule` directly, and not for the error that a build gives. An author is sent to the wrong file, at an offset that means nothing there. Nothing that a correct consumer runs changes.
- **Evidence.** Probe 3 and its output. Code at `cdd29d9c5`: `plugin.ts` lines 375 to 386, which `2cada6ca1` has as lines 375 to 386 too, and `parts.ts`'s `fail` calls with `file`, `at.id`, `part.at.id` and `sub.at.id`. The feature proof's readings named row 5 as passing on the `FlattenerError`, and didn't read a build's error.
- **Required property.** In a build, through Rolldown and Vite, each misuse of property 8 is reported at its own module and position, whichever module the build was transforming.

## Mutations

[Transcript](checks/recheck.txt). Every row involved is a Node test, so no engine applies.

| Mutation | Fails |
| --- | --- |
| m11 (owed): the duplicate check counts each place where a name is reached | the traits plugin's 2 specifier rows, and row 2's 2 new items (with the traits plugin rebuilt) |
| R2a: `export *` of a part's module isn't refused | the `export * from` and `export * as` rows |
| R2b: a namespace read whole isn't refused | the namespace-read-whole row |

The feature proof's mutations are unaffected by the delta, which leaves the composition, the removal and the watch unchanged.

## Scope

**Covered:**

- the delta `834b774d2..cdd29d9c5`;
- property 8 as amended;
- the three fixes, their new rows and their mutations;
- two probes of the amended property: its shared parts, its refusals, and where a build reports an error;
- the affected suites and row 3 in Chromium;
- `verify` on the head;
- the WebKit failure alone.

**Not covered:** what the delta doesn't change, which the feature proof read, and `reviewer-1`, which #581 holds.
