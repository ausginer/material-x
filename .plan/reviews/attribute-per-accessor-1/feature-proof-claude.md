# PR #386, `RD-80`'s `@attribute(converter)` and `converters(Trait)`: feature proof

**Files were read at:** `f6e440c80`, the head of `core/attribute-per-accessor-1` and of PR #386, in slot d, detached. The head is a `[noci]` commit that changes only `RD-80`'s and the report's status sentences. The implementation is `e9a4afacb`. **Diff reviewed:** `50abedc89..f6e440c80`, where `50abedc89` is `main` and the merge base. Each mutation was reverted with `git checkout`, and `git status` is clean.

**Governing record:**

- [`RD-80`](../../decisions/RD-80.md);
- the [plan](../../attribute-per-accessor-1/attribute-per-accessor-plan.md)'s `AA-1` to `AA-6`, its readings and its proofs 1–6;
- the implementer's [report](../../attribute-per-accessor-1/attribute-per-accessor-report.md), with [`size-rows.tsv`](../../attribute-per-accessor-1/checks/size-rows.tsv) and [`decorator-mutation.txt`](../../attribute-per-accessor-1/checks/decorator-mutation.txt).

**Lens:** feature proof. Every claim comes from my own reading or from a run I made.

**Verdict: accepted.** The implementation meets `RD-80` properties 1–7 and the plan's proofs 1–6. Each point the coordinator asked me to re-derive holds:

- **The decorator's type:** the plan's naive form fails three declaration rows, the wider-converter row among them.
- **The declarations:** the built `.d.ts` keep every trait's class doc and `validatable.ts`'s two accessor docs.
- **The built output:** 31 `.js` files differ from `main`'s, only in the expected ways, and `custom-elements.json` is identical.
- **The size rows:** no row grows, and `complete` is −214 B.

**`verify`** passes on `e9a4afacb`, the last commit before the head that changes more than records ([run 46615764966](https://github.com/ausginer/material-x/actions/runs/46615764966), [reading](checks/ci.txt)). In its `firefox` and `webkit` jobs, the affected files pass.

On the implementer's three points, all three stand, with no finding (see _The implementer's three points_).

There is one finding, `reviewer-1`, in a row outside this unit's diff. It is pre-existing and doesn't block the merge.

## Scope

- **Read:**
  - The whole diff: core's `attribute-traits.ts` and its 8 traits; material-x's 10 traits and four consumers.
  - The plugin's `attributes/lower.ts`, `composition/converters.ts`, `trait-module.ts`, `plugin.ts` and `diagnostics.ts`, and its test files and fixtures.
  - `.scripts/vitest-config.ts`.
  - `trait-flattener-plugin.md`, `architecture.md` and core's `README.md`.
  - The PR's `Closes #370`.
- **Ran:**
  - **The plan's naive decorator type** against the declaration rows ([run](checks/decorator-type.txt), [probe](probes/naive.py)).
  - **The declaration project without the collector shim** ([run](checks/collector-without-shim.txt)).
  - **Built output:** the root build at `50abedc89` and at the head, every built file of core and material-x compared ([reading](checks/built-output.txt), [probe](probes/snap.sh)).
  - **Size:** `just size-reading` at both commits ([table](checks/size-rows.tsv)).
  - **Unmutated, in Chromium:** the plugin's tests, core's tests and material-x's tests ([run](checks/unmutated-chromium.txt)).
  - **A probe of the split button's leading part**, at the head and with M3, in the three engines. It was copied into `tests/button/` and then removed ([run](checks/probe-leading.txt)).
  - **My mutations** ([probe](probes/mutate.py)):
    - three in the plugin, in Node ([run](checks/mutations-plugin.txt));
    - four in the consumers, one engine at a time: [Chromium](checks/mutations-chromium.txt), [Firefox](checks/mutations-firefox.txt) and [WebKit](checks/mutations-webkit.txt).
  - **`verify` on `e9a4afacb`**, read from CI.
- **Not run:**
  - **Visual rows:** CI's. No visual row changes, and the PR has no `record-baselines`.
  - **`docs-build` and lint:** CI's `docs` and `static` jobs passed.

## Re-derived

### The decorator's exact type (`AA-2`, proof 2)

I replaced `AttributeDecorator<C>` and `attribute`'s signature (`packages/core/src/traits/attribute-traits.ts:56`) with the plan's reading 4, word for word: `attribute<V>(converter: ConverterFor<V>)` returning a decorator over `ClassAccessorDecoratorTarget<This, V>`. Then I ran core's declaration project ([run](checks/decorator-type.txt)).

| Form | Rows that fail (64 rows) |
| --- | --- |
| The head's exact type | none |
| Reading 4, word for word | the wider converter (`Str` on `Size \| null`), the nullable converter on a non-null accessor, the private accessor |
| Reading 4, with the head's `static: false` and `private: false` on the context | the wider converter, the nullable converter |

- **The wider-converter row is what `RD-80` property 2 names,** and it fails under both naive forms.
- **The implementer's [mutation](../../attribute-per-accessor-1/checks/decorator-mutation.txt) used another form** (`C extends ConverterFor<infer V> ? V : never`). It names it as reading 4. My run of reading 4 itself fails the same three rows.
- **The rows read the real `accessor` source,** not the shim's blanked text. If `tsc` read `@attribute(Str) size!: Size | null` as a field, both the exact and the naive types would reject it, and the wider-converter row would pass under reading 4. It doesn't.

### The declarations keep the JSDoc (proof 2)

- **`validatable.d.ts`:** the head's built file keeps both accessors' JSDoc in front of `accessor error: boolean;` and `accessor required: boolean;`, and the class doc in front of the class.
- **The other declarations:** among the 17 `.d.ts` files that differ from `main`'s, only `attribute-traits.d.ts` loses JSDoc, the doc of the removed `attributes`, `AttributeTable`, `Fits` and `AttributesDecorator`. Every other change is a deleted `*_ATTRS` constant, `BUTTON_ATTRS`, or an import ([reading](checks/built-output.txt)).

### The built output (proof 4)

- **31 `.js` files and 17 `.d.ts` files differ** from `main`'s. They are the report's files, by name.
- **`custom-elements.json` is identical.**
- **Every changed line is expected.** I read the diffs of `attribute-traits.js` and the four consumers in full. In the other 26 files, every changed line matches one of these:
  - a getter or setter reading `Bool`, `Str` or `Num` where it read `X_ATTRS.k`;
  - a deleted constant;
  - a `__mxflat_converters_<Class>__<hash>` constant;
  - an import or export line whose names differ only by those.

  536 lines, none outside these.

- **The consumers link the tables.** `ButtonCore.js` passes `{ ...__mxflat_converters_ButtonLike__…, ...__mxflat_converters_Disableable__… }`. `ButtonGroupCore.js` imports no `Disableable` or `Valuable` class, only their tables.
- **The build reports no `trait-member-conflict`.**

### The size rows (proof 5)

My `size-reading` at `50abedc89` and at the head gives a table identical to the implementer's ([table](checks/size-rows.tsv)):

- no row grows;
- `complete` goes from 29804 to 29590, −214;
- the seven controls, which compose only inline-table traits, don't move;
- core's, drag's and box-quad's rows don't move.

## Mutations

| Mutation | What it removes | Fails | Engines |
| --- | --- | --- | --- |
| M1, `ButtonCore.ts:124` without `...converters(Disableable)` | the button's context table for `disabled` | 25 rows in Chromium, 22 in Firefox and WebKit: group and split-button `disabled` | 3 |
| M2, `ButtonGroupCore.ts` without `...converters(Valuable)` | the group forwarding `value` | 4 rows: switch selection in a connected group | 3 |
| M3, `split-button.ts` without `...converters(Disableable)` | the split button transferring `disabled` | 21 rows in Chromium, 18 in Firefox and WebKit | 3 |
| M4, `SwitchCore.ts` with `{}` for `converters(Valuable)` | the switch's context table | 5 rows: switch selection | 3 |
| P1, the generated table in reverse order | source order | _should export the converter table in source order after the class_ | Node |
| P2, the generated table without its last entry | an entry | 10 rows, the runtime `converters` row and a Vite build among them | Node |
| P3, a trait import that only the calls read, kept | the import's removal | _should remove the imports that only the calls read_ | Node |

- **Repeated in the three engines:** M1–M4. Each removes the mechanism of `RD-80` property 5 for one runtime consumer: a `converters` link that `useContext` or a forwarding list reads. Each also reads custom element and slot timing, which engines implement differently.
- **Run in Node:** P1–P3. They are compile-time and engine-independent.
- **Read from the implementer's record:** the decorator mutation, which I redid with the plan's own form (above). Also the plugin's per-code diagnostics. I read those rows, and I didn't mutate the diagnostics.
- **M1 and M3 fail three rows fewer in Firefox and WebKit.** The rows are _should fire no event for a key on the leading button_, for each of the three ways of setting `disabled`. They fail in Chromium and pass in Firefox and WebKit ([run](checks/leading-key-row.txt), [probe](checks/probe-leading.txt)). Every mutation is still caught in each engine by other rows. The row is `reviewer-1`.

## The implementer's three points

1. **`.scripts/vitest-config.ts`'s collector shim** (`:477`, used at `:499`). It stands, with no finding.
   - **It is needed.** Without it, core's declaration project collects no test and stops with _"No walker function defined for node type AccessorProperty"_ ([run](checks/collector-without-shim.txt)). AA-2's rows can't be declaration rows without it.
   - **It is narrow.** It runs in the declaration projects only, on files named `*.declaration.test.ts` that contain `accessor`. It replaces the keyword with eight spaces, so offsets stay.
   - **Its regex matches only accessor declarations.** I checked the repository's 11 declaration test files, and it matches no other text in them.
   - **`tsc` reads the source as written,** as the wider-converter row shows above.
   - **What it leaves:** it names neither Vitest's version (5.1.0) nor an upstream issue, so nothing records when it can go. It is in shared test configuration, but it changes nothing for any other project or file.
2. **The generated table after the class** (`lower.ts:318`). It stands.
   - **The built layout is `main`'s.** In built JavaScript, the brand symbol and the hoisted `observedAttributes` already sit between the class's doc and the class, as on `main`, and the table after the class adds nothing between them. Declarations are unaffected.
   - **No new evaluation-order hazard.** A module-level read of `converters(T)` in the trait's own module, before the class, would already be a TDZ error in source. The table comes right after the class statement, so every later statement sees it.
3. **The spreads at setup, in place of `BUTTON_CORE_ATTRS` and `BUTTON_CORE_ATTR_NAMES`** (`ButtonCore.ts:124`, `ButtonGroupCore.ts:75`, `split-button.ts:126`). They stand.
   - **They are what the plan specifies.** `AA-4` names exactly these call-site spreads, and `AA-6` lists both constants under _What goes_.
   - **The cost is small.** It is one object of four keys per button at setup, and one `Object.keys` per group and per split button. Nothing a consumer observes changes, and no size row grows.
   - **A module constant after the class would still be possible.** It would be the implementer's choice, and nothing requires it.

## Findings

### reviewer-1 — Tier B, pre-existing — In Firefox and WebKit, the split button's leading-key row passes when the leading button isn't disabled

- **Where:** `packages/material-x/tests/button/split-button.browser.test.ts:445`, _should fire no event for a key on the %s button_, `leading`, in each of the three `disabled` blocks. The row and the split button's keyboard path aren't in this unit's diff.
- **Observed with M3,** where `split-button.ts` no longer transfers `disabled` to its group ([rows](checks/leading-key-row.txt), [probe](checks/probe-leading.txt), [probe source](probes/zz-review-split-leading.browser.test.ts.txt)):
  - **The leading button is enabled in all three engines.** Its native button isn't `disabled`, and the row's `focus()` focuses it. _Should disable both native buttons_ and _should draw the leading button as disabled_ fail in each engine.
  - **Chromium:** Enter and Space give two `click` events at the host, and the row fails.
  - **Firefox and WebKit:** they give none, and the row passes.
  - **At the head,** the leading native button is disabled in each engine, and nothing reaches the host.
- **What the probe doesn't establish:** what keeps the keys' clicks from the host in Firefox and WebKit. The host itself is a form-associated element with `disabled` set, which is one candidate.
- **Related:** the leading pointer-click row, _should fire no event for a click on the leading button_, passes under M3 in all three engines. It doesn't witness the transfer in any engine, which is consistent across engines and so isn't this finding.
- **The rows give no reason.** No engine condition or comment says why the keys produce no event in Firefox and WebKit. The `describe.runIf(chromium)` at `:199` is the accessibility-tree block, not this one.
- **Why it matters:** in two of three engines, the row passes whether the leading button is disabled or not, so there it doesn't witness the `disabled` transfer. That is the review rule's case of a mutation that a row catches in one engine and not another. Other rows still catch M1 and M3 in every engine, so this unit's property stays witnessed.
- **Required property:** the row fails in each engine where the leading button is enabled. Otherwise the row states why it can't.
- **Proposed** as an issue that outlives this unit. The architect registers it.

## Records

- The status sentences of `RD-80` and the report name #386 (`f6e440c80`).
- `RD-26` has its dated note (from the plan's commits).
