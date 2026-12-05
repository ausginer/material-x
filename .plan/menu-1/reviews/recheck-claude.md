# `mx-menu`, `mx-menu-item` and the select's popup on `mx-menu` — recheck

**Rechecked 2026-12-02 by the reviewer, in slot e, on `material-x/menu-1`,** for #429, requested by the coordinator.

- **Files read at `54df9ce64`,** the implementer's remediation. The architect's rulings are at `bb8e59b02`: the plan's [_Ruling of 2026-12-02 on the feature proof_](../menu-plan.md#ruling-of-2026-12-02-on-the-feature-proof), its MN-D2, MN-D3, MN-D4, MN-T3 and MN-T4, and `RD-91`'s amendment of property 7.5.
- **The subject** is the [feature proof](feature-proof-claude.md)'s feature-proof-1 to 7, at `d926b5634`, and what `54df9ce64` changes.

## Verdict

**Six of the seven findings are met. feature-proof-1 is met at rest and not on hover.**

- **recheck-1, tier A:** a hovered selected disabled option still draws a state layer, in the three engines.
- **Two tier C findings** are about the listener of MN-D3. No row reads its removal (recheck-2), and a page that cancels the opening leaves it registered on a closed menu (recheck-3).

**`verify`:** 46905198818 at `54df9ce64` fails in `chromium` only, on the four visual rows that proposal #434 records: `menu.visual.browser.test.ts`'s two, which have no reference screenshot on `main`, and `select.visual.browser.test.ts`'s two open-menu rows. Every other row passes in Chromium (6623 passed, 2 expected fail, 14 skipped). `firefox` (5236 passed, 3 expected fail, 264 skipped) and `webkit` (5223 passed, 8 expected fail, 272 skipped) pass. `verify` stays red until #434's baselines are recorded.

## Scope

**Covered:**

- Each of feature-proof-1 to 7, against its ruling.
- My two surviving mutations, m-7.5-overflow and m-7.5-shrink, and the implementer's mutations.
- Three mutations of my own on MN-D3's mechanism.
- The lifetime of the window's listener.
- The states of a selected disabled option beyond rest.
- Whether a fix changes a visual row.

**Not covered:**

- The pressed state of a selected disabled option, which I read in the source but didn't probe (recheck-1).
- What the feature proof didn't cover.

**Unchanged from the feature proof, and not counted:** the block padding (#414 Q3) and the space around a divider (`RD-91` Q1 (a)), which wait on the owner.

## Evidence

**Local, Chromium, unmutated:** the menu's three files, `tests/select/`, `axe` and `core/hidden` give 667 passed and 1 skipped.

**Mutations:** ten, each run in Chromium, Firefox and WebKit ([`checks/recheck-mutations.txt`](../checks/recheck-mutations.txt)). The probes are in [`checks/recheck-probes.browser.test.ts.txt`](../checks/recheck-probes.browser.test.ts.txt), and their output in [`checks/recheck-readings.txt`](../checks/recheck-readings.txt).

**Caught by a row in each engine:**

| Id | Mechanism removed | Rows that fail |
| --- | --- | --- |
| m-7.5-overflow | the menu's slot without `overflow-y: auto` | the menu's own scroll row |
| m-7.5-shrink | `::slotted(*) { flex-shrink: 1 }` | the divider row |
| r-fp1-rule | the option's selected disabled rule | the 16 selected disabled spec rows |
| r-fp1-tokens | `menu-item.selected.disabled.*` left undrawn | the same 16 |
| r-fp3 | `focusout` counting light children and `#items` only | the foreign-content focus row |
| r-fp2-capture | the window's listener not capturing | both stopped-`click` rows |
| r-fp2-microtask | the decision in a microtask | the cancelled-`click` row and the pressed disabled item's row |
| r-fp2-close | no `hidePopover()` in the decision | 5: `Enter`, `Space`, press, and both stopped-`click` rows |

Every one of the implementer's seven, in [`remediation-mutations.txt`](../checks/remediation-mutations.txt), is in this table, and gives the same rows here.

**Survived in the three engines:** r-abort-toggle (no `abort()` on `beforetoggle`) and r-abort-disconnect (no `abort()` on disconnect), on the menu's and the select's behaviour rows. See recheck-2.

**The window listener's lifetime, in each engine** (probe "listener lifetime"):

- One listener while the menu is open, and none after it closes, through five openings and closings by `showPopover()` and `hidePopover()`.
- The same after a close by `Escape`, by light dismiss, and by activation once its task has run.
- The same after a disconnect while open, a move while open, and a press followed by a disconnect before the decision, which throws nothing.
- The same after the `popover` attribute is removed while the menu is open.
- **The exception:** a page that cancels the opening `beforetoggle` leaves one listener on a closed menu until a later toggle or a disconnect (recheck-3).

**Visual:** no fix changes a visual row. #434 records its four shots on GitHub's runner at `f8a96a9fd` (`34560d615`). Run 46905198818's `screenshots` artifact at `54df9ce64` holds the same four images, byte for byte by SHA-256: `menu-standard`, `menu-vibrant`, `select-filled-open` and `select-outlined-open`. No visual fixture has a selected disabled option, and the select's slot was already `display: block` from the field's `slot:has-slotted`.

## The feature proof's findings

- **feature-proof-1, a selected disabled option drawn as enabled: met at rest, not on hover.**
  - **At rest:** in each engine, the label is the selected colour at 0.38, and the container is the selected container colour at 0.38 (probe "a selected disabled option: states").
  - **The rows:** 16 spec rows read the label, the icons and the container, in both variants and both colour styles. Two mutations fail them in each engine.
  - **The vibrant container** compares with the standard set's `selected.disabled.container.opacity`, as MN-D2 rules.
  - **Hover:** see recheck-1.
- **feature-proof-2, a stopped `click` keeping the menu open: met.**
  - **The close:** in each engine, a `click` stopped by a listener on the item closes the menu (probe "stopped click and foreign focus"). MN-T3's two rows fail without the capturing listener, and the cancel rows fail with a microtask decision.
  - **Unchanged:** `RD-91` P6, the JSDoc and `menu.mdx` stand, as the architect ruled.
- **feature-proof-3, focus between foreign content closing the menu: met.**
  - **Foreign content:** in each engine, focus moving between foreign content slotted through a composing element keeps the menu open.
  - **Outside:** focus moving to an element outside the menu still closes it.
  - **The row:** MN-T4's new row fails without the flat-tree walk.
- **feature-proof-4, the scroll row passing with a menu that doesn't scroll: met.** The row scrolls the slot by 100px and reads the result. It fails without `overflow-y: auto` in each engine.
- **feature-proof-5, no row for the slotted children's size: met.** The divider row fails with `flex-shrink: 1` in each engine.
- **feature-proof-6, the mechanism in reading 2: met.**
  - **The record:** reading 2, MN-D2, MN-D4 and `RD-91` 7.5 state that `::slotted(*)` never reaches a composing slot.
  - **The declarations:** the select's `.menu slot` has `display: block` and no `flex`, and so has the test's composing slot.
  - **The comment:** the menu's comment above its slot says the same.
- **feature-proof-7, the Chromium-only comment: met.** The comment names Chromium, and says that only Chromium's `hidden` row fails without the rule.

## Findings

### recheck-1 — A hovered selected disabled option draws a state layer

**Tier A.**

- **Current behaviour:** in each engine at `54df9ce64`, hovering a selected disabled `mx-option` draws its `::before` state layer at opacity 0.08, in the selected hover colour, `#f5fff8`. A hovered disabled option that isn't selected draws none (probe2). On `main` at `be07abc74`, the option's `:host([disabled])::before { opacity: 0 }` followed its hover rule with the same specificity, so no disabled option drew a layer.
- **Cause:** the option's `:host(:state(selected):hover)` at `src/select/styles/option/main.styles.css:49` outranks the item's `:host([disabled])::before`. `:host(:state(selected):active)` at line 71 does the same for a press, by reading the source. The selected disabled rule at line 82 sets the colours, and not the layer's opacity.
- **Why it is a problem:** MN-D2 has a selected disabled option draw as disabled, and the item's styles draw no state layer on a disabled item. feature-proof-1's required property is that the option draws as disabled. Its 16 rows read the option at rest only.
- **Required property:** a selected disabled option draws no state layer on hover or on press, as a disabled item doesn't. A row reads it.

### recheck-2 — No row reads that the window's listener ends

**Tier C.**

- **Current behaviour:** MN-D3 says that _"no listener stays registered"_ after the decision. Without the `abort()` on `beforetoggle` (r-abort-toggle, `src/menu/menu.ts:163`), each opening adds a listener and none ends. Without the `abort()` on disconnect (r-abort-disconnect, line 156), a menu removed while open keeps its listener. Each mutation passes every row of the menu's and the select's behaviour files in the three engines.
- **Why it is a problem:** at this head the listener ends as MN-D3 says (probe "listener lifetime"). A change that broke that would add a listener on `window`, and a timer per press, with each opening, and no row would fail.
- **Required property:** a row fails when a listener of a closed or disconnected menu stays registered.

### recheck-3 — A cancelled opening leaves the listener on a closed menu

**Tier C.**

- **Current behaviour:** the menu registers its listener on `beforetoggle` to open, before a page listener on the same element can cancel that event (`src/menu/menu.ts:163`). When the page cancels it, the menu stays closed and the listener stays registered until the next `beforetoggle` or a disconnect. This happens in each engine (probe "listener lifetime", `cancelledOpening`).
- **Why it is a problem:** MN-D3 says that no listener stays registered after the decision. Nothing is drawn or fired: a press can't reach the items of a closed menu, and the decision checks `:popover-open`.
- **Required property:** a menu that doesn't open holds no listener on `window`.

## Routing

- **recheck-1, 2 and 3:** the implementer, on this branch. None needs a ruling: recheck-1 follows MN-D2 and feature-proof-1's required property, and recheck-2 and 3 follow MN-D3.
