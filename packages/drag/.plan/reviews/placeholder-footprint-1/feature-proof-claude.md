# #635, the placeholder takes the lifted visual's margins with its size: feature proof

**Files read at `d0734da8d`**, the head of `drag/placeholder-footprint-1` and of #635, from `origin`, in slot d with a detached head. Diff reviewed: `origin/main...d0734da8d`, all of it. The branch has merged `main` at `1a39fad2c`, which is `main`'s head at the time of reading.

Written by the reviewer on 2026-12-08.

**Governing records:**

- #289 r1 (`drag:DRF-57`), decisions at `origin/main` `1a39fad2c`.
- [`drag:DRD-74`](../../decisions/DRD-74.md), on the branch, decided by the owner with answer (a) to its Q1.
- [`drag:DRD-68`](../../decisions/DRD-68.md) property 3, as [`drag:DRD-76`](../../decisions/DRD-76.md) amends it, at `1a39fad2c`, for the size ceilings. The owner's approval of +13, +19 and +17 B on `sortable + y`, `sortable + xy` and `complete` is as the coordinator relayed it.
- The implementer's [report](../../placeholder-footprint-1/placeholder-footprint-report.md), with his [witnesses](../../placeholder-footprint-1/checks/witnesses.txt) and size readings ([`size-trim.txt`](../../placeholder-footprint-1/checks/size-trim.txt), [`size-trim-trials.txt`](../../placeholder-footprint-1/checks/size-trim-trials.txt)).

**Verdict: the implementation meets #289 r1's required properties and witnesses at `d0734da8d`, and isn't accepted yet.** One tier B finding, `reviewer-1`, is routed to the architect. The unit's new text says that every block column with collapsing margins meets `y()`'s term, and two rows that the unit changed show a column that doesn't. The text follows `drag:DRD-74` property 4's wording, so the ruling is the architect's.

- **`verify` run [48187068316](https://github.com/ausginer/material-x/actions/runs/48187068316) passed on the head** ([CI](checks/ci.txt)). In the `firefox` and `webkit` jobs, each affected file passes in drag's `browser` and `consumer` projects, and so do material-x's three sortable-list files. `static`, `measurements` and `chromium` pass.
- **No baselines proposal is owed, so there is nothing to inspect.** #635 has no `record-baselines` label. The only visual row that draws a placeholder is material-x's forced-colors _"sortable list in flight"_. No rule in material-x gives an `mx-list-item` a margin, so the written margins are 0, as the placeholder's were before. This review didn't measure them. That row passes in `verify`'s `chromium` job.
- **#639** changes `sortable/operation.ts` and the same three ceilings. Whichever of the two merges second merges `main` again and measures again. This review doesn't read that merge.
- **`01a6d3260`'s message** says that the margin is _"read as a property"_. The committed code destructures it, `const { margin } = …`, because lint's autofix reverted the change before the commit. The report says so. This review reads the code as committed.

## Scope

- **Read:**
  - `SortableBehavior.activate` in `src/sortable/behavior.ts`, and `createPlaceholder` and `PlaceholderFactory` in `src/sortable/placement.ts`.
  - `Lifter.acquire` in `src/lift.ts`, where the lift writes `margin: 0` on the visual.
  - The new `tests/placeholder-footprint.browser.test.ts`, and the changed rows in `tests/y-geometry.browser.test.ts` and `tests/equivalence-check.browser.test.ts`.
  - The changed texts: `DRI-14`, `DRI-15`, `DRI-22` and the change record in `.plan/contract.md`; the README's item _Row animations and the placeholder_; `y.ts`'s module comment and `y()`'s JSDoc; `placement.ts`'s module comment and JSDoc.
  - The three ceilings in `bench/size/measure.ts`.
  - `verify`'s engine jobs on the head.
  - Placeholder rules in material-x and in drag's stories, for margins that the inline write would now replace. There are none.
- **Ran,** in slot d, one engine at a time:
  - the three affected drag files unmutated in Chromium, and four mutations in Chromium, Firefox and WebKit ([transcript](checks/mutations.txt), [script](probes/mutate.sh));
  - drag's whole suite unmutated in Chromium, with 72 files and 1330 tests passed, and material-x's three sortable-list files in Chromium against drag built at the head, with 276 tests passed ([transcript](checks/chromium.txt));
  - `aube exec just size` in `packages/drag`, with `src` as at `1a39fad2c` and at the head ([readings](checks/size.txt)).
  - Another session's test process was running in slot h during the runs. Nothing else of this review ran at the same time.
- **Not read:**
  - Safari, touch and a pen, as #289 says.
  - `DRD-74` property 2's limit, a visual that isn't the item. #289 says that no row witnesses it, and that the plan's readings are its evidence. This review didn't read those readings again.
  - Right-to-left lists, other writing modes, transformed ancestors and a scrolling list, as #289 says.

## Properties

### Property 1, the visual's four computed margins are written inline on the placeholder at activation

- **Mechanism.** `activate` reads `getComputedStyle(state.visual).margin` before `Lifter.acquire`. The lift then writes `margin: 0` and the visual's other inline geometry. `createPlaceholder` takes the margin as its last parameter. It writes `style.margin` after the factory returns, and after `box-sizing`, before the width and the height. So the default placeholder and a factory's get the margins, and an inline margin on the factory's element is replaced.
- **Timing.** No write comes between the read and the lift's own reads. `activate` can return `null` after the read, when the item left or the key move isn't possible. That costs one read and writes nothing.
- **The shorthand.** One read of the computed `margin` shorthand gives the four margins. Witness 3 reads the four longhands back as `3px 5px 8px 2px` in each engine, in CI and locally. So each engine serializes the shorthand.
- **Rule precedence.** An inline declaration outranks a `[data-drag-placeholder]` rule that isn't `!important`. The equivalence-check row that moves the placeholder along x now needs `!important`, and passes with it.
- **Mutations,** each in the three engines ([transcript](checks/mutations.txt)). The same rows fail in each engine:
  - `none`, the margin isn't written: 14 rows fail. They are the cases of witnesses 1 and 2 that fail before the repair, witness 3, witness 4 and the y-geometry agreement row.
  - `default-only`, the margin is written only on the default placeholder: witness 3 fails.
  - `late-read`, the margins are read after the lift's writes, from the live computed style: the same 14 rows fail.
  - `item`, the item's margins and not the visual's: the drop and `Escape` cases of witness 2 fail.

### Property 2, the placeholder stands for the visual and never for the item

- **Code.** Nothing in the unit changes the item's box, cell or gaps. The placeholder takes `lift.boxWidth` and the visual's margins, as before plus the margins.
- **Text.** `DRI-22`'s _Limit: the placeholder's footprint_ and the README state where the rows hold, where they jump, and the remedy, as property 2 says. The margin instruction is removed from both.
- **Witness.** None, as #289 says. The `item` mutation shows that witness 2 distinguishes the visual's margins from the item's.

### Property 3, no API changes the placeholder's inline geometry

- `createPlaceholder` is internal. `sortable.ts` re-exports only the types `PlaceholderContext` and `PlaceholderFactory`, whose shapes don't change. No option was added.
- `DRI-15`, `PlaceholderFactory`'s JSDoc and the README say that a rule changes the size and the margins only with `!important`.

### Property 4, `y()`'s term in a block column whose margins collapse on both sides of an item

- **Witness 4** passes in the three engines. In the column with `margin: 8px 0`, the equivalence oracle checks a pointer drop and records no mismatch. It fails under `none` and `late-read` in each engine.
- **The y-geometry agreement row** now installs no `[data-drag-placeholder]` rule, and passes. It fails under `none` and `late-read`.
- **The text** is `reviewer-1`.

### Property 5, the cost

Brotli bytes, `aube exec just size` ([readings](checks/size.txt)):

| Row | `src` as at `1a39fad2c` | `d0734da8d` | Change | Approved | Ceiling at the head |
| --- | --: | --: | --: | --: | --: |
| `sortable + y` | 6772 | 6785 | +13 | +13 | 6785 |
| `sortable + xy` | 6719 | 6736 | +17 | +19 | 6736 |
| `complete` | 7637 | 7653 | +16 | +17 | 7653 |

- The other seven rows and the control (2189) read the same on both trees, and their ceilings don't change.
- Every rise is within the owner's approval and under property 5's 60 B, and nothing outside `sortable`'s compositions rises. The ceilings move to the readings, as `DRD-68` property 3 says. The readings match the implementer's.
- The read is one computed-style read at activation. No resolution or sample reads more.

## Engines

- **Repeated in the three engines,** by this review: `none` and `late-read`, which remove property 1's mechanism and its timing; `default-only`, property 1's _which placeholders_; `item`, the margins to mirror. Layout of margins and computed-style serialization are engine-dependent, so all four ran in each engine. Each mutation fails the same rows in each engine.
- **Read from the implementer's Chromium record and three-engine record:** `before`, `behavior.ts` and `placement.ts` as at `5a751bd06`, which fails 14 rows in each engine. Those two files don't differ between `5a751bd06` and `1a39fad2c`, so that mutation is the same at the head. `default-only` is in both records, with the same result.
- **The unmutated pass in Firefox and WebKit** is from `verify` run 48187068316 on the head.

## Findings

### reviewer-1 — Tier B: the contract says that every block column with collapsing margins meets `y()`'s term, and the unit's own rows show one that doesn't

- **Finding.** The unit's text says that a block column whose vertical margins collapse on both sides of an item meets `y()`'s term with the library's placeholder, without a condition. The term holds only where the dragged row's margins are the other rows' margins. Two rows that this unit changed assert that a collapsing column whose dragged row has other margins is outside the term, and they pass in the three engines.
- **Current text,** at `d0734da8d`:
  - `DRI-14`'s **Geometry** paragraph: _"Such a list meets the term with the library's placeholder, which has the lifted visual's margins, so they collapse as the item's did."_ _"Such a list"_ is _"a block column in which vertical margins collapse into each other on both sides of an item"_.
  - The change record's row for #289: _"A block column whose margins collapse on both sides of an item meets `y()`'s term with the library's placeholder."_
  - `y.ts`'s module comment, which ships in `sortable/y.d.ts`: _"Such a column satisfies it, because the placeholder has the lifted visual's margins, which collapse as the row's did."_
  - `y()`'s JSDoc, in the same file, states the condition: _"so a column whose rows have the visual's margins meets the rule."_
  - The text before the unit had the condition: _"Such a list meets the term when the placeholder has the items' margins."_
  - `drag:DRD-74` property 4 has the same unconditional wording: _"`y()`'s term holds for a block column whose vertical margins collapse on both sides of an item, with the library's placeholder and no rule of the consumer's."_ The decision's _Costs_ name a list whose rows' margins differ, and don't say that it is outside the term.
- **Why it is a problem.** An integrator who reads `DRI-14` or `y.d.ts` would expect `y()` to resolve correctly in a collapsing column whose rows have different margins. In such a column, where the placeholder sits changes the spacing of rows it didn't cross. By the collapsing rule, and not measured here: with the rows of the y-geometry row below, a row moves by the placeholder's height when the placeholder leaves the list's first gap, and by that height plus 6 px when it leaves a gap between two rows. The unit made the text less accurate than it was.
- **Evidence,** at `d0734da8d`:
  - `tests/y-geometry.browser.test.ts`, _"should report a block column whose margins collapse on both sides of each row, when the dragged row's margins differ"_. The dragged row has no margins, the others have `6px` and `10px`, and the instrument reports disagreements.
  - `tests/equivalence-check.browser.test.ts`, _"should report a slot in a block column whose margins collapse on both sides of each row but the dragged one's"_. The equivalence oracle reports a mismatch.
  - Both pass in Chromium locally, and in `verify`'s `firefox` and `webkit` jobs.
- **Required property.** `DRI-14`'s **Geometry** paragraph, the change record's row and `y.ts`'s module comment say under which condition a block column with collapsing margins meets `y()`'s term with the library's placeholder. The condition agrees with `y()`'s JSDoc and with the two rows above. Where the condition comes from `DRD-74` property 4, the decision's text and the contract's text agree.
- **Routing.** To the architect: `DRD-74` property 4 is the text that the contract follows, and a review doesn't amend a decision. The affected texts are all on this branch.

## Not findings

- **`DRD-74`'s status sentence** keeps _"**Unimplemented:** #289 is its unit."_ and adds _"**Implemented** by #635."_ That is the form that `documentation.md` §6 _A decision's status_ prescribes.
- **The witness script's `before` mutation** restores two files from `5a751bd06`. They don't differ from `1a39fad2c`, so it is still a mutation of the head and not of an older tree.
