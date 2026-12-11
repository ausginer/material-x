# #712's feature proof: the open extended FAB's leading and trailing space (#706)

The reviewer's feature proof of pull request #712, the repair of #706. **Files read at `919f189e2`**, the head of `material-x/fab-extended-padding-1`: one commit on `main` at `aa58c2840`. Read from `origin`, in slot e with a detached head. Written by the reviewer in slot e on 2026-12-11, on the coordinator's task.

**Governing records:**

- #706 at revision 0 (`tier:A`), read with `node .scripts/finding.ts 706 r0`, and its four required properties.
- #603's transition rows, whose property 1 #706's property 3 replaces.
- The implementer's account in #712's description. The branch carries no implementation record besides the commit.

**Verdict: accepted at `919f189e2` on #706's four properties,** which hold in Chromium, Firefox and WebKit, and `verify` [48784354754](https://github.com/ausginer/material-x/actions/runs/48784354754) passes on that head (see [`verify`](#verify)). Two findings, both tier C, concern only the test files: `reviewer-1` and `reviewer-2`. They change no behaviour, and the coordinator decides whether they are repaired before the merge.

## Scope

- **Read:**
  - the diff from `aa58c2840` to `919f189e2`: `src/fab/styles/utils.ts`, `src/fab/styles/extended/main.styles.css`, `tests/fab/fab.spec.browser.test.ts` and `tests/fab/fab-extended-transition.browser.test.ts`;
  - at the head: `src/fab/styles/default/main.styles.css`, `src/fab/styles/extended/tokens.ts`, `src/fab/FABCore.ts`'s `extended` attribute handler, `tests/fab/fab.spec.fixtures.ts`, and the FAB's documentation pages (`fab.mdx`, `extended-fab.mdx`, `link-fab.mdx`);
  - the visual rows that draw a FAB: `tests/forced-colors/forced-colors.visual.browser.test.ts` and `tests/navigation/navigation-rail.visual.browser.test.ts`.
- **Rendered,** with a node script: the three FAB token sheets through `renderFABStylesInOrder`. Only the extended sheet declares `--_leading-space` and `--_trailing-space`: `16px` under `:host(:state(extended))`, `26px` under `:host(:state(medium):state(extended))` and `28px` under `:host(:state(large):state(extended))`. No colour package declares them, and the size and default sheets don't either.
- **Ran,** in slot e at `919f189e2`, one engine at a time, with no other Vitest running ([readings](checks/feature-proof.txt)):
  - unmutated, in Chromium: `tests/fab`, 139 rows in 5 files. Also the files beyond `tests/fab` that read the FAB's sheets: `private-properties`, both reduced-motion files, `tests/navigation`, the forced-colours spec, the elevation spec, `settle-animations` and `traits-baseline`. 700 rows in 15 files pass;
  - unmutated, in Firefox and WebKit: the two changed test files, 74 rows, which the coordinator's task asked for. They don't replace `verify`;
  - the mutations below ([script](probes/mutations.py));
  - a probe of the open large extended FAB in a right-to-left context, in the three engines ([probe](probes/rtl-probe.browser.test.ts.txt)).
- **From CI:** `verify` [48784354754](https://github.com/ausginer/material-x/actions/runs/48784354754) on `919f189e2` (see [`verify`](#verify)). The measurement job's size report on #712.
- **Not read:** the compiled library's sheets. The FAB's Storybook pages and visual images were not viewed. No image changes (see [Baselines](#baselines)).

## The required properties

**1. An open extended FAB draws its size's leading and trailing space: holds.**

- `fabAllowedTokensSelector` selects `leading-space` and `trailing-space`. Only `md.comp.extended-fab.{small,medium,large}` give them, so the rendered sheets carry them only in the extended size scopes.
- `:host(:state(open)) .host` sets `padding-inline: var(--_leading-space) var(--_trailing-space)`. `:state(open)` is set only when `extended="open"` (`FABCore.ts`, the `extended` handler), and the extended small set's scope covers every extended FAB. So every open extended FAB has both properties declared.
- The witness is `$tag $name extended box`, one row per element and size. It reads `leading-space`, `trailing-space`, `icon.size` and `icon-label-space` from the extended size's registered package, which #706's property 1 asks for. The row compares the icon's start offset, the label's end offset and the box width. It replaces #702's row, whose large case was `it.fails`. The link FAB's row has the same form.
- The probe reads an open large extended FAB with `dir="rtl"`, for both elements, in the three engines: 28 px from the box's right edge to the icon, and 28 px from the label to the box's left edge.

**2. A closed extended FAB keeps the FAB's square: holds.** The spaces' padding is declared only under `:state(open)`, so a closed FAB keeps the default sheet's `(container − icon) / 2` padding. The witness, `should keep its size's FAB square when closed`, compares the closed box's `DOMRect` with the FAB size package's `container.width` and `container.height`, for each element and size.

**3. Opening and closing change the inline padding without a step: holds.**

- The anchor's `transition-property` is `grid-template-columns, gap, padding-inline-start, padding-inline-end`, with the unfold's duration and easing.
- **The longhands satisfy the property's wording.** `padding-inline-start` and `padding-inline-end` are, together, exactly the inline padding, and they name no other property. The property names `gap` as a shorthand too, so it doesn't require the shorthand's own name.
- **The implementer's reason holds.** With the `padding-inline` shorthand named instead (mutation `shorthand-transition`), WebKit fails the opening and closing rows for both elements, because it starts no padding transition. Chromium and Firefox fail only the `transition-property` row, which expects the longhands' names. The CSS comment states this.
- The opening and closing rows run on the large size. Its closed padding of 30 px differs from its open 28 px. For small and medium the two values are equal, so no transition starts for those sizes, which is correct. In the right-to-left probe, opening starts `padding-left` and `padding-right` transitions in the three engines.

**4. Nothing else renders differently: holds.**

- A FAB that isn't extended, and a closed extended FAB, still take their padding from the default sheet's rule, which is unchanged. That rule reads `--md-fab-container-width`, `--md-fab-container-height` and `--md-fab-icon-size`.
- The unset layer gains the two new private properties. With them removed (mutation `no-unset`), `private-properties` fails for both elements.
- No public custom property is added or removed.
- For small and medium, the open padding is unchanged: `(56 − 24) / 2 = 16` and `(80 − 28) / 2 = 26`.

**Observed and within the contract:** an open extended FAB's inline padding no longer reads `--md-fab-container-width`, `--md-fab-container-height` or `--md-fab-icon-size`. Before the patch it was `(container width − icon size) / 2` open too. Property 4 limits its guarantee to the non-extended and the closed extended FAB, so this is the repair's intended effect, not a defect. It is recorded for the architect's closure reading. The documentation says only that `--md-fab-container-width` _Overrides container width._

## Mutations

Each mutation was run in the files named in the [script](probes/mutations.py), one engine at a time, and the file was restored after the run.

| Mutation | Property | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| unmutated |  | 74 passed | 74 passed | 74 passed |
| `no-open-padding`: the open box's `padding-inline` removed | 1 | 6 failed: large open row ×2, `[30, 30, 214.64]` against 28; opening and closing ×4 | the same | the same |
| `padding-on-closed`: the spaces' `padding-inline` moved to the extended rule | 2 | 6 failed: large closed row ×2, `[92, 96]` against `[96, 96]`; opening and closing ×4 | the same | the same |
| `no-padding-transition`: `transition-property` back to `grid-template-columns, gap` | 3 | 6 failed: the `transition-property` row ×2; opening and closing ×4 | the same | the same |
| `shorthand-transition`: `padding-inline` named as the shorthand | 3 | 2 failed: the `transition-property` row ×2 | 2 failed, the same | **6 failed:** also opening and closing ×4 |
| `no-token-selection`: the selector without the two spaces | 1 | 6 failed: every open row | — | — |
| `no-unset`: the two spaces removed from the unset layer | 4 | `private-properties` fails for both elements | — | — |
| `swapped-spaces`: `padding-inline` trailing then leading | 1 | 66 passed | — | — |

- **Repeated in the three engines:** the mutation that removes each property's mechanism (`no-open-padding`, `padding-on-closed`, `no-padding-transition`), and `shorthand-transition`, whose mechanism, transitions of a logical shorthand, engines implement differently.
- **The other runs were in Chromium only.** `no-token-selection` corresponds to the implementer's _at main, all six fail_. `no-unset` is a property-4 mechanism that doesn't differ between engines.
- **`swapped-spaces` survives and is equivalent.** Each extended size set gives equal leading and trailing spaces (16/16, 26/26, 28/28), so swapping them draws the same box. No row can tell them apart while Material's values are equal.
- **Not repeated, read from the implementer's account:** _with the token selection but main's CSS, only the two large cases fail_. That is `no-open-padding` with the selection kept, and the review's own run reproduces it.
- **The engines agree.** `shorthand-transition` fails in all three, more rows in WebKit. That difference is the reason the CSS comment gives for naming the longhands.

## Size

The measurement job of `verify` 48784354754 reports, Brotli at the head against the merge base: `fab/fab` 5127 B (+40), `fab/link-fab` 5173 B (+38), `complete` 47333 B (+3). These are the numbers in #712's description.

## Baselines

**No proposal exists, and no image is expected to change.**

- **The visual rows that draw an extended FAB:**
  - the forced-colours `forced-colors-fabs` and `forced-colors-link-fabs` images. Each FAB in them carries one attribute, so `size="large"` and `extended="open"` are never on the same FAB;
  - the navigation rail's expanded images, where the FAB is the default size, extended and open, with no size or sizing custom property set.
- **Where an open extended FAB is drawn,** it is small, whose open padding stays 16 px. The patch doesn't change a closed or non-extended FAB. So the implementer's claim holds by reading.
- **`verify`'s `chromium` job compares these rows with the committed baselines,** and on `919f189e2` it passes `forced-colors.visual` (27 rows) and `navigation-rail.visual` (4 rows). So no image changed. No `baselines` pass was launched, because there is no proposal to inspect.
- **Process note for the coordinator:** [test-architecture.md](../../../.agents/docs/test-architecture.md#what-screenshots-prove--and-dont) asks for the `record-baselines` label when a unit changes "a style that a visual row reads". #712 changes `extended/main.styles.css`, which those rows read, and has no label. Since `verify` passes those visual rows on the head, a recording run would propose nothing. Whether the label is still owed is the coordinator's reading of that rule, not a defect of the implementation.

## Findings

### `reviewer-1`: the size cases keep a field without a reader, and its comment is false (tier C)

- **Finding:** `FABSizeCase.extendedSet`, in `tests/fab/fab.spec.fixtures.ts`, lines 80–81, and its three values have no reader at `919f189e2`. Its comment says _The extended size's Material set, whose spaces no package selects._ Since this unit, the extended packages select those spaces.
- **Current behaviour:** #702's large-case row read `testCase.extendedSet` to resolve the two spaces from Material's store. This unit replaces that row with one that reads them from the registered package. The only remaining reader of an `extendedSet` is the colour cases', on `FABColorCase` (spec, line 189).
- **Why it is a problem:** a reader of the fixture is told that no package selects the spaces, which is now false. The field suggests that a row reads Material's set directly, and none does. It is internal to the tests, and no row's result depends on it.
- **Evidence:** `grep -rn extendedSet packages/material-x/tests` at `919f189e2` gives the two type declarations, the fixture values and the colour row at line 189 only.
- **Required property:** the size cases' fields are ones that a row reads, and their comments are true at the head.

### `reviewer-2`: `createFAB`'s comment breaks its sentence after "It" (tier C)

- **Finding:** in `tests/fab/fab.spec.browser.test.ts`, the edited doc comment of `createFAB` ends a line with _is extended. It_ and continues the sentence on the next line, _unfolds and changes its level at once_. The rest of the comment is wrapped at the formatter's width.
- **Why it is a problem:** it is cosmetic. The comment reads as if a line was lost, and `oxfmt` doesn't reflow comments, so it stays until someone edits it.
- **Required property:** the comment's lines are wrapped as one paragraph.

**No other finding.** The CSS comments state true reasons. The row titles say what each row observes. The transition rows' comment says why they use the large size.

## `verify`

**[48784354754](https://github.com/ausginer/material-x/actions/runs/48784354754), `pull_request`, on `919f189e2`: success, every job** ([readings](checks/feature-proof.txt)).

- **The affected files** pass in each engine job: `fab.spec` 66 of 66, `link-fab.spec` 33 of 33, `fab-extended-transition` 8 of 8, `link-fab` 25 (3 skipped in Firefox and WebKit), `fab-disabled-press` 7 of 7, `private-properties` 51 of 51, and both reduced-motion files.
- **The visual rows** pass in `chromium`, as [Baselines](#baselines) says.
- **Each job's totals:** `chromium` 345 files passed. `firefox` 242 passed and 1 skipped, with 1 expected failure. `webkit` 241 passed and 2 skipped, with 3 expected failures. No affected file is among the skipped files or the expected failures.

## Closure

#706 has a tier label, so the merge also needs the architect's closure acceptance.

- **Nothing in this record blocks it on #706's properties.** Each holds, each has its witness, and each witness fails under the mutation that removes its mechanism, in the three engines.
- **For the architect's reading:** the observed change to an open extended FAB's response to `--md-fab-container-width` and its neighbours ([property 4](#the-required-properties)), and the label question under [Baselines](#baselines).
- **`reviewer-1` and `reviewer-2` change only test files.** If they are repaired on this branch, the new head needs `verify`. The recheck covers only that diff.
