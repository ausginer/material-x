# Host styles are defaults — implementation report

**Canonical entry: `repo:RD-78` — a component's host styles are defaults that a page rule overrides, and a page restores the components under its universal reset with the package's restore file.** This report is the implementer's for the [plan](host-defaults-plan.md)'s work list, items 1 to 9, on `material-x/divider-2` from `6442389a1`, for #369.

## What was built

- **`mx-divider`** (`divider/styles/default/main.styles.css`): no `!important`. `box-sizing: content-box` and `padding: 0` leave `:host`. The first comment says the host's styles are defaults, and the flex comment keeps its list of page properties that apply. `divider.ts` passes `{ role: 'none' }` to `useCore`.
- **`mx-card`** (`card/styles/default/` and `outlined/main.styles.css`): no `!important`. The comments about a universal reset are gone. The outlined one keeps its `:focus-visible` sentence, and the `::slotted` comment ends at the contract.
- **Documentation:** `divider.ts`, `divider.mdx`, `card.ts` and `card.mdx` carry item 2's, 3's and 4's sentences. `card.mdx` had no padding sentence. In `divider.ts`, the padding sentence ends the paragraph that says the divider has no margin of its own, because the JSDoc has no paragraph about the insets. The README has the section _Page styles and resets_ after _Usage Notes_: Q2's draft, word for word.
- **`preflight-restore.css`,** at the package root, tracked as source and published as it is, with no build step. It holds `RD-78` property 3's one rule over a hand-written list of the 23 tags, and a comment that says what it undoes and where the page imports it. `package.json`'s `files` names it, and its `exports` has `./preflight-restore.css`. tsdown writes `exports`, so `.scripts/package-files.ts`'s `packageFilesToCustomExports` takes a list of published files that aren't modules, and material-x's `tsdown.config.ts` passes this file. The root `.gitignore` ignores `*.css`, so it un-ignores this one file.
- **A shared test helper:** `tests/browser.ts`'s `restoredReset(reset, layered)` writes the reset and then the published file, read with `?raw`, both in `@layer base` or both unlayered. `RESTORE_LAYERS` names the two placements.

## Rows

| # | Row |
| --- | --- |
| D1 | `divider.spec`: _should replace a %s line's inset with a page's padding on the divider_ |
| D2 | `divider.spec`: _should include a start line's inset in its page size under a page's border-box reset_ (box 200, line 184) |
| D3 | `divider.spec`: _under a universal reset and the restore file %s_ › _should keep a %s line_, in `@layer base` and unlayered |
| D5 | `divider.spec`: _should start the line at the page's margin-inline-start on the divider_ (the line starts at 16 + 56px) |
| D6 | `divider.spec`: _should measure a %s inset from the card's edges under a universal reset and the restore file_ |
| C1 | `card.spec`: _should take the inset from a page's padding on the card_, each variant |
| C2 | `card.spec`: _should keep the inset under a page's universal reset and the restore file_, each variant |
| C3 | `card.spec`: _should keep the outline under a page's universal reset and the restore file_ |
| C4 | `card.spec`: _should apply a page's outline-offset on the outlined card_ |
| C5 | `card.spec`: _should apply a page's outline on the outlined card_. The `outline` shorthand doesn't set `outline-offset`, so the card's offset stays |
| C6 | `card.spec`: _should add the padding to its size under a page's box-sizing_ (232px) |
| R1 | `tests/preflight-restore.node.test.ts`: the file's selectors are `:where(<tags>)`, `:where(<tags>)::before` and `:where(<tags>)::after`, in that order, and each `<tags>` is the set of tags that the runtime entries of `files.json` define |
| R2 | `tests/preflight-restore.browser.test.ts`: the checkbox's `::after` border, 0 under the reset alone, is its own with the restore |
| R3 | The same file: `mx-card { padding: 8px }` in `@layer base` before the restore applies |
| R4 | The same file: a restore before the reset in `@layer base` leaves the card's inset at 0 |

## Witnesses

[Reading](checks/witnesses.txt), [script](probes/mutate.py), Chromium, R1 in Node.

- **D1,** `!important` back on the `start` and `middle` padding: D1's `start` and `middle` rows fail. The full-width row has no inset to keep.
- **D2,** `box-sizing: content-box !important` back: D2 fails, alone.
- **D3 and D6,** `mx-divider` removed from the file: D3's `start` and `middle` rows fail in both placements, and D6's full-width and `start` rows fail (6). **D6's `middle` row doesn't fail** by coincidence: without the divider's restore the reset takes both its margin and its padding, and the line then runs from the card's content edges, 16px from each side, which is where a middle line is.
- **D5,** `!important` back on the card's `::slotted` margin: D5 fails, alone.
- **C1,** `!important` back on the card's padding: C1 fails for the three variants.
- **C2 and C3,** `mx-card` removed from the file: C2 for the three variants and C3 fail (4).
- **C4,** `!important` back on `outline-offset`: C4 fails, alone. **C5,** on `outline`: C5 fails, alone. **C6,** `box-sizing: border-box !important` back: C6 fails, alone.
- **R1,** `mx-slider` removed, `mx-nothing` added, and `::before` removed from its selector: R1 fails each time.
- **R2,** the `::after` selector removed: R2 fails, alone.
- **R3,** `:where()` replaced by the plain tag list: R3 fails, and so does R4, whose reset the plain list then outranks by specificity. R4 owes no witness.

## Checks

- **`publint`:** _All good_, on the tarball that `aube pack` writes. The tarball holds `package/preflight-restore.css`.
- **Size,** Brotli bytes, `just size`, with `src/` at `6442389a1` and then at the implementation: `divider/divider` 1076 → 1052 (−24), `card/card` 1394 → 1393 (−1), `complete` 27291 → 27299 (+8). No other row moves. The joint figure is the one that governs (CONTRIBUTING §15): the two rows that shrink share their tokens with the rest of `complete`, and the restore file isn't in any row, since no module imports it.
- **Rows,** Chromium: the divider's, the card's, the checkbox's and the restore file's files pass. material-x without the visual project, after the merge of `main`: 61 files, 3260 passed, 2 expected failures and 2 skipped. `docs-build` passes, and `docs-smoke` reads 136 of 136 pages. `typecheck` is clean once `@ydinjs/core` is rebuilt; this worktree's build of it was stale.
- **Visual baselines:** no story has a reset, so none changes. They are compared on GitHub's runner only.

## Remaining search hits in `src/` (item 4)

- `top-app-bar/styles/default/main.styles.css`: _"a page rule such as a universal reset beats `:host` and none reaches the shadow tree"_, on why the insets are the slots' margins. `RD-78` property 1 keeps that structure, which has its own reason, so the comment stays.
- `list/styles/item/static-box.styles.css:28`: the same sentence, on why the item's spacing is margins of its shadow children. `RD-78` property 1 keeps that structure too (`RF-68`), so the comment stays.
- `button/split-button.tpl.html` and `list/sortable-list.ts` say _"doesn't apply"_ about axe-core's name computation and about a drag. Neither is about a page rule.
- `list/styles/item` and `list/styles/sortable`: three `!important` declarations against `@ydinjs/drag`'s inline styles, left as they are for #373.

## After the feature proof

The [feature proof](../reviews/host-defaults-1/feature-proof-claude.md), read at `fb0b9280c`, and the plan's note _D4 and R1 after the feature proof_:

- **`reviewer-1`:** `main` defines `mx-option` and `mx-select` since #362, and CI tests the merge with `main`, so R1 failed there. The branch merges `origin/main`, and the file names both tags: 25 tags.
- **`reviewer-2`:** D4 is deleted, and no row replaces it. The rows on the tokenized thickness keep it.
- **`reviewer-3`:** R1 reads each selector's pseudo-element as well as its tag list.
- **`reviewer-4`:** the list item's comment is in _Remaining search hits_.

The witnesses were read again after the merge, all of them, because the divider file lost a row.
