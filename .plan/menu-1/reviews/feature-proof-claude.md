# `mx-menu`, `mx-menu-item` and the select's popup on `mx-menu` — feature proof

**Reviewed 2026-12-02 by the reviewer, in slot e, on `material-x/menu-1`,** for #429, requested by the coordinator. **Files read at `f8a96a9fd`.** The first pass read `f3a06f9b9`. `f8a96a9fd` changes only `src/menu/styles/default/main.styles.css`, which gains a `hidden` rule, and `tests/core/hidden.browser.test.ts`. Each finding below was read again at `f8a96a9fd`.

- **Records:** [`repo:RD-90`](../../decisions/RD-90.md), [`repo:RD-91`](../../decisions/RD-91.md) P1 to P13, [`repo:RD-72`](../../decisions/RD-72.md)'s dated note, the [plan](../menu-plan.md) and its readings in [`checks/`](../checks/), and the [report](../menu-report.md).
- **Contracts:** #419, and #414 r2 for the menu's spec rows.
- **The owner's answers:** `RD-91` Q1 (a), dividers as `mx-divider role="separator"`, and #414 Q3 (a), a literal from the spec page.
- **Commits:** `7dfde589a` stage 1, `5fe491851` stage 2, `d7f491fe4` merge of `main`, `2e28b8ee6` records, `f3a06f9b9` fmt, and `f8a96a9fd` the `hidden` rows.

## Verdict

**Not ready to accept at `f8a96a9fd`.** Three tier A findings break properties of `RD-91` and #414 r2 in Chromium, Firefox and WebKit:

- **A selected disabled option** draws as an enabled selected one, where `main` draws it disabled (feature-proof-1).
- **A listener that stops an item's `click`** without cancelling it keeps the menu open (feature-proof-2).
- **Focus moving between foreign content** slotted through a composing element closes the menu (feature-proof-3).

**The plan's stopping boundary isn't reached.** No select row that passes on `main` fails in any engine (P13). The select's existing rows are unedited, except the menu spec rows that #414 replaces. feature-proof-1 is a select regression that no row reads. It isn't `RD-91` P12's condition, and a fix in the item's or the option's styles doesn't need the fallback.

**`verify`:** 46897271276 at `f8a96a9fd` fails in `chromium` only, on the four visual rows: `menu.visual.browser.test.ts`'s two, which have no reference screenshot, and `select.visual.browser.test.ts`'s two open-menu rows, which no longer match theirs. Every other row passes in Chromium (6603 passed, 2 expected fail, 14 skipped). `firefox` (5216 passed, 3 expected fail, 264 skipped) and `webkit` (5203 passed, 8 expected fail, 272 skipped) pass, the `hidden` rows and every affected file included. The visual failures are expected under `record-baselines`, and `verify` stays red until the owner records the baselines.

## Scope

**Covered:**

- `RD-91` P1 to P11 and P13 against the source.
- P5's keys and focus, P6's activation, and P7.1 to P7.6, by mutation in the three engines.
- P8, the select on the menu: its role, anchor, three-option minimum, scroll container and `color`.
- P9, `mx-option` sharing the item's styles.
- The vibrant colour style, in the menu's spec rows and the select's.
- The size growth.
- `f8a96a9fd`'s `hidden` change, and whether it still witnesses `hidden` for the other elements.

**Not covered:**

- Visual rows, which are CI's, and the implementer's proposed finding on `mx-button`'s `popovertarget`.
- Typeahead's timing beyond its row.
- Escape's focus return when the invoker never had focus, as with a WebKit press on macOS. The local WebKit is Playwright's Linux build.
- A screen reader.

**Waiting on the owner, and not counted against the implementation:**

- **The container's block padding (#414 Q3):** the menu draws 8px with no row, and #414 can't close without that row.
- **The space around a divider (`RD-91` Q1 (a)):** it has no value yet.

## Evidence

**CI, `verify` 46889596101 at `f3a06f9b9`** (replaced by 46897271276; see the verdict):

- **`chromium`, `firefox` and `webkit`:** each fails two rows of `tests/core/hidden.browser.test.ts` for `mx-menu`: _should have a box without it_ and _should keep a page's own display_. Reproduced locally in Chromium, that file only. A closed popover has no box, and the user agent's `position: fixed` on `[popover]` blockifies a page's `inline-block` to `block` ([readings](../checks/feature-proof-readings.txt), probe6). `f8a96a9fd` repairs both rows (below).
- **Visual, `chromium`:** `menu.visual.browser.test.ts` fails both of its rows, which have no reference screenshot. `select.visual.browser.test.ts` fails its two open-menu rows, filled and outlined, which no longer match their references. Both are expected, and `record-baselines` proposes the new shots.
- **Every other affected file passes in each engine:**
  - `menu/menu.browser` (36 rows), `menu/menu-a11y` (8; 4 Chromium-only), `menu/menu.spec` (46);
  - `select/select.browser` (111, with 1 skipped, or 3 in WebKit), `select.spec` (125), `option.browser` (11), `select-motion` (2), `select-a11y` (30; 23 Chromium-only);
  - `axe` (92, Chromium-only), `traits-baseline`, and in Chromium `package-entries`.

**Local, Chromium, unmutated:**

- **At `f3a06f9b9`:** the menu files, `tests/select/` and `axe` give 460 passed and 1 skipped.
- **At `f8a96a9fd`:** `core/hidden`, `tests/menu/`, `select.browser` and `select.spec` give 512 passed and 1 skipped.

**Mutations:** 32, each with its result in Chromium, Firefox and WebKit, in [`checks/feature-proof-mutations.txt`](../checks/feature-proof-mutations.txt). The probes are in [`checks/feature-proof-probes.browser.test.ts.txt`](../checks/feature-proof-probes.browser.test.ts.txt), and their output is in [`checks/feature-proof-readings.txt`](../checks/feature-proof-readings.txt).

### Mutations repeated in the three engines

All of them. These include the implementer's five witnesses, which the report ran in Chromium: `popover`, the wrap, the close after `click`, 7.2, and the vibrant rule renamed. None is read only from the implementer's record. A row catches each of the following in each engine:

| Id | Mechanism removed | Property | Rows that fail |
| --- | --- | --- | --- |
| m-popover | `popover="auto"` claim | P4 | 29 menu rows |
| m-placement | the host's `position-area` | P4 | both placement rows |
| m-wrap-down, m-wrap-up | the wrap | P5 | the wrap rows |
| m-open-focus | focus on `toggle` | P5 | 10 |
| m-home | `Home` | P5 | `Home`/`End` |
| m-typeahead | typeahead | P5 | typeahead |
| m-tab | the close on `focusout` | P5 | `Tab` |
| m-tabindex | `tabindex="-1"` claim | P5 | 12 |
| m-close | `hidePopover()` after `click` | P6 | 3 |
| m-cancel | the `defaultPrevented` check | P6 | the cancel row |
| m-disabled | the disabled item's capture stop | P5, P6 | 2 |
| m-aria-disabled | `ariaDisabled` | P1 | 1, plus 1 in Chromium's tree |
| m-7.1 | `#items` takes every slotted element | 7.1 | 2 |
| m-7.2 | opening focuses the first focusable slotted element | 7.2 | 1 |
| m-7.3 | `role="menu"` written on the host | 7.3 | 2 |
| m-7.4 | `!important` on the host's `position-area` | 7.4 | 1 |
| m-vibrant | the vibrant rule renamed | P3, 7.6 | 16 (1 behaviour, 15 spec) |
| m-motion | the entry animation | P11 | 1 spec |
| s-color | the select doesn't write `color` | P3, P8 | 19 |
| s-itemstyles | the option without the item's styles | P9 | 40 |
| s-anchor | the select's `position-anchor` | P8 | 9, 10 in Firefox, 7 in WebKit |
| s-min3 | the three-option minimum at one | P8 | 1 |
| h-important | `display: none !important` in the shared `hidden` rule | RF-121 | the page-display row for all 29 tags |
| h-hostrule | the shared `hidden` rule | RF-121 | 63, every tag's `hidden` rows |

**Caught in some engines and not in others:**

- **s-role,** the select's popup without `role="listbox"`, is caught in Chromium only. The rows that read the role are the tree rows, which read Chromium's tree by CDP, as the header of `select-a11y.browser.test.ts` says. No row in Firefox or WebKit observes 7.3's precedence of a written role over the internals' role. That is a limit of the instrument, not a finding.
- **s-overflow,** the select's slot without `overflow-y: auto`, is caught in Chromium and Firefox by 5 rows. In WebKit those rows are `itFailsInWebKit` or skipped, for #365, as the file says.
- **h-transition,** `f8a96a9fd`'s `transition: none` removed, is caught in Chromium only, by _should be rendered as before when it is removed_ for `mx-menu`. Firefox and WebKit hide an open menu at once without the rule (probe7), so the mutation is equivalent there. See feature-proof-7.

**Survived in the three engines:**

- **m-7.5-overflow,** the menu's slot without `overflow-y: auto`. See feature-proof-4.
- **m-7.5-shrink,** `::slotted(*) { flex-shrink: 1 }`. See feature-proof-5.
- **s-flex,** the select's slot without `flex: 0 1 auto`. Equivalent, see feature-proof-6.
- **m-7.5-slot,** the menu's slot without `min-block-size: 0`. Equivalent: a flex item whose `overflow` isn't `visible` already has an automatic minimum size of 0.

### `f8a96a9fd`'s `hidden` rows

**The change still witnesses `hidden` for the other elements.**

- **`create()` opens only a popover element.** `element.popover` is `null` for every other tag, which `create()` then leaves as before. The list item's own popover row now opens the item twice. A second `showPopover()` on an open popover returns without an exception, and the row passes.
- **The page-display row with `flex` fails for every one of the 29 tags** in the three engines when the page's rule loses to the shared `hidden` rule (h-important).
- **What the change loses:** for an element whose own display is `flex`, the row alone no longer tells the page's `flex` from the element's own. Both the page's rule and the `hidden` rule would have to fail for that to matter, and _should be hidden with it_ reads the second.
- **The menu's `transition: none`** is a runtime change: an open menu that becomes `hidden` disappears at once, where in Chromium it stayed drawn for the exit's 400ms (probe7).

### Size

Brotli, from `aube exec just size`, with `@ydinjs/core` built from the same source:

| Row              | `main` `be07abc74` | `f3a06f9b9` | Change |
| ---------------- | -----------------: | ----------: | -----: |
| `menu/menu`      |                  — |        4000 |    new |
| `menu/menu-item` |                  — |        2079 |    new |
| `select/option`  |               1548 |        2132 |   +584 |
| `select/select`  |               6880 |        8329 |  +1449 |
| `complete`       |              34784 |       36056 |  +1272 |

These agree with the report's stage-2 changes against `432fd08c2`: +1418, +581 and +1265. The difference is within the merge of `main`. No limit applies before the first release (`RD-24`).

## Findings

### feature-proof-1 — A selected disabled option draws as an enabled selected one

**Tier A.**

- **Current behaviour:** an `mx-option` that is selected and disabled draws its label in the selected label colour at full opacity. In each engine at `f3a06f9b9`, its computed `color` is `rgb(245, 255, 248)`. On `main` at `be07abc74`, the same option's label is the label colour at 0.38 opacity: `color(srgb 0.098 0.114 0.075 / 0.38)` ([readings](../checks/feature-proof-readings.txt), probe "a selected disabled option").
- **Cause:** `src/select/styles/option/main.styles.css:31`'s `:host(:state(selected))` comes after the item's `:host([disabled])`, with equal specificity, so it overrides the disabled colours. `src/menu/styles/utils.ts:26` leaves out `menu-item.selected.disabled.*`, described as _"parts that the menu doesn't draw"_. The option does draw that state, and both colour sets give it: the standard set its colours and opacities, and the vibrant set its opacities.
- **Why it is a problem:** #414 r2 property 1 has the menu draw each part that `md.comp.menus`, or the colour style's set, gives a current token for, a disabled item's opacities included. `RD-91` P9 has the option share the item's disabled opacities. The disabled state of a selected option is lost, against `main`. No row reads it: the select's spec fixture disables an unselected option.
- **Required property:** a selected disabled option draws as disabled, at the colours and opacities that the colour style's set gives for a selected disabled item, in both variants and both colour styles. A row reads it.

### feature-proof-2 — A listener that stops an item's `click` keeps the menu open

**Tier A.**

- **Current behaviour:** a listener on an item calls `event.stopPropagation()` and doesn't cancel the `click`. When a press activates that item, the `click` reaches the item and the menu stays open, in each engine (probe "a listener that stops the click without cancelling it"). The menu closes from a `click` listener on `window`, at `src/menu/menu.ts:220`, which a stopped `click` never reaches. The source comment says so, and that listener then stays registered until the next `click`. The [report](../menu-report.md) says only that _"a cancelled `click` keeps it open"_.
- **Why it is a problem:**
  - **The contract:** `RD-91` P6 says the menu closes _"unless a listener cancelled that `click`"_. The published JSDoc of `mx-menu` and of `mx-menu-item`, and `menu.mdx`'s _Activation_, say the same.
  - **The consequence:** stopping propagation isn't cancelling. A page that stops propagation for its own reasons, such as a framework handler or a guard against a document-level listener, gets a menu that doesn't close.
- **Required property:** after activation, the menu closes unless the `click` was cancelled, whatever the propagation, or the contract and the documentation state another condition. Changing P6 is the architect's call.

### feature-proof-3 — Focus moving between foreign content slotted through a composing element closes the menu

**Tier A.**

- **Current behaviour:** a composing element slots a `<button>` and an `<input>` from its light tree into an `mx-menu` of its shadow tree, and opens the menu. Focus moves from the button to the input. The menu closes, and focus leaves the input, so `document.activeElement` isn't the input. This happens in each engine (probe "focus moving between two pieces of foreign content slotted through a composer").
- **Cause:** the `focusout` listener at `src/menu/menu.ts:142` treats a target as inside the menu only if the menu `contains()` it or it is one of `#items`. Content slotted through a composing slot is neither. As the menu's own children, the same two elements keep the menu open (control row).
- **Why it is a problem:** `RD-91` P7.1 says that the menu _"lays out and draws other slotted content, and does nothing else with it"_, and the close on focus loss is for focus leaving the menu (the plan's MN-D3). Here the menu acts on a move inside its own flat tree. The select's options take no focus, so the select doesn't show it today. A composing element with focusable content does, #418's filter included if it is slotted that way.
- **Required property:** focus moving to an element inside the menu's flat tree doesn't close the menu. A composition row reads it.

### feature-proof-4 — The menu's own scroll row passes with a menu that doesn't scroll

**Tier B:** the instrument is unsound.

- **Current behaviour:** without `overflow-y: auto` on the menu's slot (m-7.5-overflow), _should scroll its own slot, with each item at its height_ passes in the three engines. The menu then doesn't scroll at all: `scrollTop` stays 0, and in a menu bounded at 200px the last item's bottom is at 888px (probe "menu alone"). The row reads `scrollHeight > clientHeight`, which an element with `overflow: visible` also satisfies.
- **Why it is a problem:** that row is the alone-case witness of `RD-91` P7.5 and the plan's MN-D2, that the menu's slot is its scroll container. A menu that spills its items past its surface passes it.
- **Required property:** the row fails when the menu's slot isn't a scroll container.

### feature-proof-5 — No row reads why the menu's slotted children don't shrink

**Tier C.**

- **Current behaviour:** with `::slotted(*) { flex-shrink: 1 }` (m-7.5-shrink), every menu row passes in the three engines. Items keep their 44px because of their own `min-block-size`. An `mx-divider` between them doesn't: in a menu bounded at 200px it shrinks from 1px to 0, and the separator disappears (probe "slotted").
- **Why it is a problem:** `src/menu/styles/default/main.styles.css:76` keeps the separation of `RD-91` P2 and Q1 (a) in a scrolling menu, and no row would see it go. The divider's spacing row, which waits on the owner, is a natural place for it.
- **Required property:** a row fails when a divider in a bounded, scrolling menu loses its size.

### feature-proof-6 — The plan's reading 2 names a mechanism that doesn't operate

**Tier C.**

- **Current behaviour:** the plan's reading 2 says that the composing slot's own rule, `flex: 0 1 auto; …`, _"stands over the menu's `::slotted(*) { flex-shrink: 0 }`"_, and MN-D4 adds `flex: 0 1 auto` to the select's slot for that reason (`src/select/styles/default/main.styles.css:101`). The test's composing element at `tests/menu/menu.browser.test.ts:354` does the same.
- **What the engines do:** in each engine, `::slotted(*)` matches the flattened assigned nodes, the options, and never the select's `<slot>`. That slot's `flex-shrink` is 1 without the declaration (probe "slotted"). s-flex, which removes the declaration, survives in the three engines.
- **What still holds:** the select's slot is the scroll container in each engine (probe5). The menu's source comment at line 56 is right for a slotted child that isn't a slot.
- **Why it is a problem:** the record explains the select's scroll container by a rule that doesn't apply. The declaration it adds has no effect, and a reader who follows the reading for another composing element writes it again.
- **Required property:** the record states the mechanism that makes a composing slot shrink, and the select's sheet carries no declaration for a rule that doesn't apply to its slot.

### feature-proof-7 — `f8a96a9fd`'s comment states a Chromium-only effect as general

**Tier C.**

- **Current behaviour:** the comment above `:host([hidden]…) { transition: none }` at `src/menu/styles/default/main.styles.css:92` says that the exit's discrete transitions _"would keep the hidden menu drawn until they end"_. Without the rule, only Chromium keeps the menu drawn: its display stays `flex` with one box through the next frame, and is `none` by 400ms. Firefox and WebKit hide it at once (probe7). h-transition is caught in Chromium alone.
- **Why it is a problem:** the test architecture's rule asks that a row caught in one engine only say why. Neither the row nor the comment says that the effect is Chromium's.
- **Required property:** the comment or the row names the engine where the exit keeps a hidden menu drawn.

## Observations, not findings

- **The report's _Verification_** says that the shared files pass, and gives `verify` 46889196214 on `d7f491fe4` as pending. At `f3a06f9b9`, `tests/core/hidden.browser.test.ts` failed for `mx-menu` in the three engines, and `f8a96a9fd` repairs it. The report's next revision owes the current head and its `verify`.
- **The select's three-option minimum** reads the menu's private `--_menu-item-height` and `--_menu-container-padding-block` on the `mx-menu` host. These come from the menu's `:host` rules, not from its shadow tree, so `RD-90` P3 holds. The select's sheet names this coupling, as `RD-91` P13 asks.

## Routing

- **feature-proof-1, 3, 4 and 5:** the implementer, on this branch.
- **feature-proof-2:** the implementer, unless the architect changes `RD-91` P6.
- **feature-proof-6:** the plan's reading is the architect's. The select's declaration and the test's are the implementer's.
- **feature-proof-7:** the implementer.
- **The block padding's and the divider's values and rows:** the owner's answers first. Then the visual baselines, which the owner records under `record-baselines`.
