# The menu item's label accessor (#588, #573 r0): feature proof

**Files were read at:** `4b430c4a0` (`material-x/menu-label-accessor-1`, slot `g`, detached, clean). **Diff reviewed:** `d7c9010ae..4b430c4a0`. That is `f9d71d0d1`, the implementation, and `4b430c4a0`, `RD-125`'s status sentences.

**Governing records:** #573 r0, read with `.scripts/finding.ts`, with decisions at `d7c9010ae`, as the coordinator pinned them: [`repo:RD-125`](../../decisions/RD-125.md) property 5, [`repo:RD-126`](../../decisions/RD-126.md) properties 4, 5 and 9, and [`repo:RD-128`](../../decisions/RD-128.md) property 1. Also `CONTRIBUTING.md` Part I, _Parent and child components_. Between `d7c9010ae` and the head, `RD-125` changes only in its two status sentences. The implementer's [report](../../menu-label-accessor-1/menu-label-accessor-report.md) and [witnesses](../../menu-label-accessor-1/checks/witnesses.txt).

**Lens:** feature proof under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). The unit changes `src/menu/menu-item.ts`, `menu.ts` and `utils.ts`. `mx-option` imports `readLabel` from `menu/utils.ts`. So the affected files are `tests/menu`, `tests/select`, `tests/package-entries.node.test.ts` and `tests/parent-child.node.test.ts`. Nothing is repaired, and no record is amended. The evidence is in [`checks/`](checks/).

**Verdict: no finding against the unit.** Both of #573's required properties hold. Each mutation fails its row, and the browser mutations fail in each of the three engines. `menuItemLabels` is within the record (§[The map and `RD-126`](#the-map-and-rd-126)). One pre-existing observation is outside the unit: `reviewer-1`, tier C. **Accepted at `4b430c4a0`:** `verify` run 47709371006 passes on the head, and the affected files pass in its `chromium`, `firefox` and `webkit` jobs (§[CI](#ci)).

## Scope

**Covered.**

- Each source and test change in `d7c9010ae..4b430c4a0`, against #573's two properties and the decisions above.
- **The build at the head,** after `just build` in `packages/material-x`:
  - `menu/menu-item.js` has one export, `export { MenuItem as default }`.
  - `menuItemLabels` is in `menu/utils.js`, which `menu-item.js` and `menu.js` import. `package.json`'s `exports` maps only `./menu/menu.js` and `./menu/menu-item.js` under `menu/`, and its one pattern is `./shape/*.css`, so nothing maps `menu/utils.js`. No `menu/utils.d.ts` is emitted, and no built `.d.ts` names `menuItemLabels`. This is the same placement as `optionReceivers` in `select/utils.js`.
  - `menu/menu-item.d.ts` doesn't declare `label`.
- **Unmutated, Chromium and Node, slot `g`:** the affected files, `Test Files 11 passed (11)`, `Tests 558 passed | 1 skipped (559)`, the implementer's count. `lint` and `fmt-check` on the five changed files and material-x's `typecheck` exit 0.
- **Three mutations,** [below](#mutations) ([`feature-proof-mutations.txt`](checks/feature-proof-mutations.txt), [runner](checks/feature-proof-mutations.sh)).

**Not covered.**

- Visual rows, which are CI's. The unit draws nothing new.
- Size. The implementer measured none. CI's `measurements` job passes on the head.
- `mx-select`'s typeahead reads `optionReceivers`, which the unit doesn't change. Its rows run unmutated only.
- The base's failure of the new entry row, _"fails at `d7c9010ae` with `label`"_, is read from the implementer's record.

## The required properties

**Property 1, no entry exports the accessor and no published declaration names it: holds.** The build shows it (§Scope).

The new row in `package-entries.node.test.ts` doesn't import `menu/menu-item.js`, as #573's witness says. It parses the module and lists its export declarations, because the module defines a custom element and Node has no `HTMLElement`. The row lists:

- `export default` as `default`;
- each name of an `export { … }` without a source;
- any other export form by its node type, `ExportNamedDeclaration` with a declaration or `ExportAllDeclaration`, for example.

So any export besides `default` fails `toEqual(['default'])`. The row checks what the witness asks for by another means, and the re-export mutation fails it.

**Property 2, the menu's typeahead matches typed text against each item's label: holds.** `mx-menu`'s row _"should focus the next item whose label starts with a typed character"_ passes. The reader is `() => readLabel(slot)`, which the item's constructor registers. It reads the default slot's text at each match, so text that the page sets after the item's construction is matched, as the row's fixture does.

## The map and `RD-126`

**Question.** `RD-126` (property 4, last bullet) and `CONTRIBUTING.md` Part I, _Parent and child components_, forbid a module that maps a child to a parent or a parent to its children. `menuItemLabels` is a module-level `WeakMap`.

**Reading: within the record.**

- `menuItemLabels` maps each `mx-menu-item` to a function over that item's own default slot. No parent is a key or a value. The item sets its entry in its constructor, the same for every item and whether or not a menu holds it, and it names no menu.
- That is the accessor form of `RD-125` property 5 and `RD-126` property 5: package-internal, not a public member of the child, exported by no entry, and named by no published declaration. `optionReceivers` (`select/utils.ts`) and `groupMembers` (`button/ButtonCore.ts`) have the same form. Both were accepted in #572 at `d7c9010ae`.
- `RD-126` property 9 makes the menu item's read of its default slot's text an exception by `RD-125` property 2. The reader is `readLabel`, as at `d7c9010ae`, and the menu observes no item's content.
- `RD-128` property 1: no member outside the constructor reads the slot now, so it is a local variable and `#slot` goes. Property 1 names _"`mx-menu-item`'s `label`"_ as an example of a static-block accessor that justifies a private field. That is a dated example in a decision. It doesn't require the form.

## Mutations

| Mutation | Rows | Engines | Result |
| --- | --- | --- | --- |
| reexport: `menu-item.ts` appends `export { menuItemLabels } from './utils.ts'` (property 1's mechanism) | `package-entries.node.test.ts`, `parent-child.node.test.ts` | Node: the rows read built files and run in no browser | both fail: `menuItemLabels` among the runtime exports, and in `menu/menu-item.d.ts` and `menu/utils.d.ts` |
| empty-reader: the item registers `() => ""` (property 2's mechanism) | `tests/menu/menu.browser.test.ts` | Chromium, Firefox, WebKit: typeahead runs on keyboard input and focus | the typeahead row fails in each |
| cached-label: the item reads its label once in its constructor and registers that text (the reviewer's) | `tests/menu/menu.browser.test.ts` | Chromium, Firefox, WebKit: custom element timing | the typeahead row fails in each |

After the reexport mutation, its build left `menu/utils.d.ts` behind, as the implementer's record also says. `just clean-build` and `just build` removed it, and the two node files pass again, 84 of 84.

**From the implementer's Chromium record:** none beyond the base's failure of the entry row. The implementer's two mutations are the first two above, and the reviewer repeated them. The results match the implementer's.

**No mutation is caught in one engine and missed in another.** No mutation survived, and none was called equivalent.

## CI

`verify` run 47709371006 on `4b430c4a0`, event `pull_request`, concluded **success**. The earlier run 47709344066, on `f9d71d0d1`, was cancelled.

- **`chromium`** (job 146271478514): `Test Files 296 passed (296)`. `tests/menu` and `tests/select` pass, the visual files included, and so do `package-entries.node.test.ts` (82) and `parent-child.node.test.ts` (2).
- **`firefox`** (job 146271478594): `Test Files 211 passed | 1 skipped (212)`. `tests/menu` and `tests/select` pass.
- **`webkit`** (job 146271478597): `Test Files 210 passed | 2 skipped (212)`. `tests/menu` and `tests/select` pass.

The node files run in the `chromium` job alone, because they run in no browser.

## Observations outside the unit

### `reviewer-1` — `CONTRIBUTING.md`'s example of a static-block accessor names one that doesn't exist (tier C, pre-existing)

- **Finding.** `CONTRIBUTING.md` Part I, _Class encapsulation_ (line 103), justifies a `#private` member by _"a package-internal accessor in a static block, such as `mx-option`'s `label`"_.
- **Current behavior.** At `d7c9010ae`, `mx-option` has no static block. #572 replaced its `label` with `optionReceivers`. At this head, `mx-menu-item` has none either. The only package-internal accessor in a static block in material-x is `TextFieldCore`'s `input` (`src/text-field/TextFieldCore.ts:179`).
- **Why it is a problem.** The rulebook illustrates a current rule with code that isn't there. The rule itself stays correct. No consumer observes it, and no instrument reads it.
- **Evidence.** `grep -rn "static {" packages/material-x/src` finds only `TextFieldCore.ts:179`. `git show d7c9010ae:packages/material-x/src/select/option.ts` has no `static {`.
- **Required property.** `CONTRIBUTING.md`'s examples name code that exists.

This unit doesn't cause it, so it isn't this branch's to repair. It is proposed to the architect in the closing message.
