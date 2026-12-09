# #657's feature proof: a rule that names what it animates and sets no duration

The reviewer's feature proof of pull request #657 (`Fixes #651`). It reviews branch `vite-custom-element-assets/motion-property-only-1` at **`2799c0e35`**, from `main` `833250ec8`, against [#651 r4](https://github.com/ausginer/material-x/issues/651) and [`repo:RD-148`](../../decisions/RD-148.md) properties 2 and 4 at `833250ec8`.

**Verdict: accepted at `2799c0e35`.**

- `verify` 48273109286 passed on that head.
- One test-coverage finding, `reviewer-1`, tier C. It doesn't block.
- Owed: the owner's approval of the size rows that grew. Their cause is traced below: Brotli's encoding of a 28-byte-smaller input, with no added content.
- Routed to the architect: the implementer's observation about the error's names. It is pre-existing and shared with `RD-148` property 4.

## Scope

- **Read:**
  - the diff of `motion.ts`, `motion.node.test.ts`, `elevation.styles.css` and `reduced-motion.browser.test.ts`;
  - the implementer's [report](../../motion-property-only-1/report.md) and its checks;
  - `css.ts` (`compileCSS`), `transform.ts`, `.scripts/css/collect-props.ts`, `size-limit-preset-rolldown` and `@size-limit/file`.
- **Runs, in slot h after `aube exec nx run-many -t build`:**
  - `motion.node.test.ts`, 30 passed;
  - the reduced-motion file in Chromium, 80 passed;
  - 24 visitor probes;
  - six visitor mutations;
  - the 15 card-host rows unmutated and mutated in each of Chromium, Firefox and WebKit;
  - every size row bundled and measured at both base and head;
  - the private-property list at both.
- **Firefox and WebKit, unmutated:** from `verify` 48273109286 on `2799c0e35`, which passed. Its jobs:

  - `chromium` 148196096360: 10968 passed, 25 skipped;
  - `firefox` 148196096355: 8532 passed, 1 expected fail, 373 skipped;
  - `webkit` 148196096253: 8300 passed, 3 expected fail, 603 skipped.

  `reduced-motion.browser.test.ts` passes with 80 rows in each job and skips none, the 15 card-host rows included. `motion.node.test.ts` passes with 30 rows in the `chromium` job's node project. No file fails in any job. Each job skips as many files as `verify` did on #656's head, 48220917139: 2 in WebKit and 1 in Firefox.

- **Not read:**
  - the FAB, list item, menu and button rows of the reduced-motion file in Firefox and WebKit outside `verify`;
  - the visual project, which is CI's. The unit changes what no visual row draws: the deleted declaration applied a `0s` transition to `--_level` only.
- **Baselines:** no proposal, and the unit has no visual change, so the `baselines` pass doesn't apply.

## Property 1: the build refuses a rule that names what it animates and sets no duration

**The four refusal rows of r4, the `none` row and the delay row are present.** They pass at the head (30 of 30). The implementer's record shows that the four refusal rows fail with `833250ec8`'s visitor ([`visitor-rows-base.txt`](../../motion-property-only-1/checks/visitor-rows-base.txt)).

**The visitor at the boundaries that the rows don't reach** ([`checks/visitor-edges.txt`](checks/visitor-edges.txt), [probe](probes/visitor-edges.ts.txt)). All 24 cases behave as r4 says.

- **Refused** when the rule sets no duration of its own kind:
  - the CSS-wide keywords `inherit`, `initial`, `unset` and `revert-layer`;
  - `var()` as the names;
  - `none, scale`, and `all`;
  - an `!important` longhand;
  - names with a delay and no duration;
  - names with a duration of the other kind only;
  - `animation-name: var()`, and `animation-iteration-count: var()` or `infinite`;
  - the rule nested in `@supports`, in `&:hover` or in `@starting-style`;
  - the rule inside `@media`, `@layer`, `@scope` or `@container` at the top level.
- **Built:**
  - names with `transition-duration: 0s`;
  - names followed by a shorthand in the same rule;
  - `animation-name: none`.

**Mutations** ([`checks/visitor-mutations.txt`](checks/visitor-mutations.txt), [script](probes/visitor-mutations.sh)). These are node rows, so they involve no engine.

| Mutation of `motion.ts` | Caught by |
| --- | --- |
| no refusal (`if (borrower && !hasDuration)` → `if (false)`) | the 4 refusal rows |
| `none` counts as a name | the `transition-property: none` row |
| `animation-iteration-count` isn't a borrower | the iteration-count refusal row |
| the shorthand doesn't count as a duration | _"should class a shorthand by a transition-property after it in the same rule"_ |
| nested declarations aren't checked | 4 rows, among them the rewritten nested row and the new nested refusal row |
| **a delay counts as a duration** | **nothing: it survives** (`reviewer-1`) |

**The rewritten row, _"a duration longhand in nested declarations that name no properties"_.**

- **What it witnessed.** It was #646's witness that a nested block is its own rule. A block that sets a duration longhand and names nothing fails the build, even when the parent names properties ([#646's report](../../reduced-motion-1/reduced-motion-report.md), `reviewer-4`). Its old parent rule, `transition-property: scale`, is now itself refused by property 1, before the nested block is read.
- **What it witnesses now.** The new parent rule, `transition: scale 0s`, still names `scale`, through the shorthand. The row still requires the error to name `transition-duration`, so a parent's refusal can't pass it. It fails when nested declarations aren't checked (table above).
- **What it no longer covers.** A visitor that carried only a parent's `transition-property` longhand into a nested block would no longer be caught. A parent that keeps the longhand and builds, such as `transition-property: scale; transition-duration: 0s`, would have kept that case. Nothing in r4 or `RD-148` asks for it.
- **Verdict:** the row's claim isn't weakened in substance.

**The error names the file and the declaration as the build has rewritten them.**

- **At the head.** In a production build, with the elevation rule as at `833250ec8`, the error reads:

  > `elevation.css: … in "transition-property: --mx-sm"`

  This is [the implementer's reading](../../motion-property-only-1/checks/build-elevation-rule-restored.txt).

- **Where the two names come from.**
  - `elevation.css` is `basename` of the module path less `.ts`. That module is `elevation.css.ts`, which joins the tokens with `elevation.styles.css`. The declaration lives in `elevation.styles.css`.
  - `--mx-sm` comes from `compileCSS`, which renames private properties from `css-private-props.json` before `transform` runs, and only when `isProd` is set (`css.ts` lines 29–40). A development build names `--_level`.
- **Not new.** Every error of the visitor has this shape, `RD-148` property 4's since #646, whose property also says _"The error names the file and the declaration"_.
- **What it means for #657.** Property 1 is met as `RD-148` property 4 is met. Whether a production error that names a renamed property and a module's basename meets _"names the file and the declaration"_ is a question for the architect about both properties, not a defect of this unit (_Routed_).

## Property 2: no component animates differently

**The 15 card-host rows** ([`checks/card-hosts.txt`](checks/card-hosts.txt), [script](probes/card-hosts.sh)).

| Engine | Head | `:host { transition: --_level 1s; }` added to the elevation sheet |
| --- | --- | --- |
| Chromium | 15 passed | 15 failed |
| Firefox | 15 passed | 15 failed |
| WebKit | 15 passed | 15 failed |

- No row skips itself in WebKit for #655, at the head or under the mutation.
- The mutation is the r4 witness's own declaration with the head's visitor. The visitor multiplies it, so the reduced reading is `0` and the rows fail on their unreduced reading. The implementer read the same mutation with `833250ec8`'s visitor in Chromium ([`card-hosts-mutation.txt`](../../motion-property-only-1/checks/card-hosts-mutation.txt)).
- The rows filter the reading to the host's own keys with a duration above 0, so a `0s` transition of `all` passes, as r4 allows.

**The other elements' rows** (button, FAB, list item, menu) pass in Chromium, in the reduced-motion file's 80 rows. Firefox and WebKit: `verify` (_Scope_).

## Property 3: the elevation sheet sets no transition

- The diff deletes the four lines of `:host { transition-property: --_level; }`, and nothing else in the sheet changes.
- The sheet has no `transition` declaration. Its remaining rules are `.host`'s shadows and the layered `--_level: 0`.
- The build passes at the head. With the rule restored, it fails ([implementer's reading](../../motion-property-only-1/checks/build-elevation-rule-restored.txt)).
- The FAB's, the list item's and the menu's own `:host` shorthands are unchanged.

## Size: the cause of select's +39

[`checks/size-cause.txt`](checks/size-cause.txt), from [`probes/size-bundles.ts.txt`](probes/size-bundles.ts.txt) and [`probes/compression.ts.txt`](probes/compression.ts.txt).

**The built files:**

- Of the 209 built `.js` files of `packages/material-x`, only `core/styles/elevation/elevation.css.js` differs between base and head.
- It loses exactly `;transition-property:--mx-sm`, 28 bytes. In the minified sheet, the deleted rule had merged into the layer-free `:host` rule.
- The private-property list is identical at base and head: 656 names, none renamed. So the implementer's hypothesis, that renaming shifted, is false.

**The bundles:**

- The probe bundles each row as `size-limit-preset-rolldown` does and measures it as `@size-limit/file` does. It reproduces every reading of the implementer's table, at base and at head.
- The 21 rows that changed are exactly the rows whose bundle contains the elevation sheet. Select bundles it through the menu, text-field and button-group through what they import. Each of those bundles differs from base only by those 28 bytes, at one place.
- The other 21 rows' bundles are byte-identical. No row that lacks the sheet changed.

**The growth is Brotli's, at quality 11.** For select's bundle, 28 bytes shorter:

| Compressor | Base | Head | Δ |
| --- | --: | --: | --: |
| raw | 43534 | 43506 | −28 |
| gzip −9 | 10937 | 10932 | −5 |
| Brotli q5, q7, q9 | 10269, 10208, 10184 | 10264, 10201, 10178 | −5, −7, −6 |
| Brotli q10 | 9704 | 9674 | −30 |
| Brotli q11 (the size rows) | 9506 | 9545 | **+39** |

- **Select.** The +39 holds at q11 whatever the window (18 to 24 bits), the mode or a size hint. Brotli's q11 encoder chooses its block splits and context modelling by a cost search over the whole input, so its output isn't monotonic in its input. A 28-byte deletion moves those choices.
- **Complete.** It shows the same thing: +1 at q11, +102 at q10, and −22 at q11 with a window of 18 bits.
- **The other rows.** The +17, +16, +8, +2 and +1 rows are the same 28-byte deletion.

The growths are an artefact of measuring a smaller input with Brotli q11, not added content. The size rows have no limits yet (`.size-limit.ts`), so nothing fails. Whether the growth stands is the owner's approval, owed: select +39, switch-icon-button +17, list-item +16, switch-button +8, fab +2, link-fab +1 and complete +1.

## Findings

### reviewer-1: a mutation that counts a delay as a duration survives the rows

- **Tier:** C (test coverage).
- **Finding.** In `motion.ts`, `} else if (entry.durations) {` → `} else if (entry.durations || entry.delays) {` passes all 30 rows of `motion.node.test.ts`.
- **Current behavior.** The head refuses `:host(:hover) { transition-property: scale; transition-delay: 1s; }` (probe case _names + delay only_), as r4 property 1 says: such a rule sets _"neither `transition` nor `transition-duration`"_.
- **Why it is a problem.** Nothing pins that boundary. A later change could let a rule with names and a delay through, and that rule takes another rule's unmultiplied duration, the escape that #651 closes.
- **Evidence.** [`checks/visitor-mutations.txt`](checks/visitor-mutations.txt), _"a delay counts as a duration"_: 30 passed.
- **Required property.** r4 property 1 as written. r4's own witness list doesn't name this row, so the unit meets the witnesses that r4 asks for. This finding doesn't block acceptance. Whether to add the row is the implementer's to propose, or the architect's to require.

## Routed

- **To the architect, pre-existing: the error's file and declaration in a production build** (_Property 1_). The implementer's observation stands. Every visitor error names the module's basename, for example `elevation.css` for `elevation.css.ts` composing `elevation.styles.css`. In a production build, it names a private property by its renamed form, for example `--mx-sm` for `--_level`. That holds for `RD-148` property 4 since #646 and for #651 property 1 alike. Neither name is text that a developer finds in the source. The reviewer agrees that this matters enough to route, as a question on both properties' wording and not as a defect of #657. Tier, if it becomes a finding: B, because an instrument that the repository relies on points at the wrong place.

## Mutations

**Repeated in the three engines by the reviewer:** the card-host mutation above. It is property 2's mechanism, and transitions are an engine-differing mechanism.

**Node only, no engine:** the six visitor mutations.

**Read from the implementer's record (Chromium):**

- the four refusal rows against `833250ec8`'s visitor;
- the card-host mutation with `833250ec8`'s visitor;
- the build with the elevation rule restored.

## Records

The report's _Size_ section says the cause wasn't traced and proposes a renaming shift. That proposal is false (_Size_), and this review records the cause.
