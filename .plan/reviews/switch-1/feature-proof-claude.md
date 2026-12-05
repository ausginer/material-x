# `mx-switch` (RD-93, #448) — feature proof

**Files were read at:** `c8b66d64c`, the head of #455 (`material-x/switch-1`), in slot `h`. The diff is `b1564f535..c8b66d64c`: the probe `2d2a87ad0`, the implementation `93e70f066`, and `RD-93`'s status sentence `c8b66d64c` (`[noci]`). Browsers: Playwright's Chromium 158, Firefox 159 and WebKit 27.2, headless, on Linux.

**Subject:** [`repo:RD-93`](../../decisions/RD-93.md) with its four amendments and the owner's answers Q1 (a), Q2 (b), Q3 (b), Q4 (a) and Q5 (a); the [plan](../../switch-1/switch-plan.md) (`SW-D1` to `SW-D4`, `SW-T1` to `SW-T9` and the other rows); the [report](../../switch-1/switch-report.md) and [witnesses](../../switch-1/checks/witnesses.txt); the source, tests and records in the diff.

**Verdict: not ready to merge.** `verify` fails on the head, and one of its failures belongs to this unit: `preflight-restore.css` doesn't list `mx-switch` (`reviewer-2`). The switch's visual rows fail only because their baselines are in #456, which hasn't been merged into the branch. The element otherwise does what `RD-93` says, in the three engines: one `switch` node named four ways, the form contract, the keys, the 48px target, the motion and the anatomy all agree with the contract and with the token store. Four behaviours differ from it. Holding `Space` on an unselected switch with an icon draws a 24px handle instead of the 28px pressed handle in Chromium and WebKit (`reviewer-1`). `input` and `change` fire a task after `click`, but `mx-checkbox` fires them before `click()` returns (`reviewer-3`, routed). In forced colours the focus indicator keeps the token colour (`reviewer-4`, routed). In Firefox and WebKit, a switch disabled while `Space` is held keeps its pressed state until the key is released (`reviewer-6`). One row can't fail (`reviewer-5`). Nothing found changes the architecture or the public surface.

## `verify` and the `[noci]` head

- **Run [46972017769](https://github.com/ausginer/material-x/actions/runs/46972017769) on `c8b66d64c`** ran in full mode: `scope` makes a run reduced only when every change since the last fully verified commit is a record or Markdown, and the branch's source has never been fully verified. So the `[noci]` head doesn't leave the implementation without a full run. The run on `93e70f066` (46971973157) was cancelled by the concurrency group when `c8b66d64c` was pushed. This run is the only full run, and it is on the reviewed head.
- **Result: failure.** `firefox`, `webkit`, `static`, `docs` and `measurements` pass. `chromium` fails on:
  - the 10 rows of `switch.visual.browser.test.ts`, with _No existing reference screenshot found_. The baselines workflow recorded them on `93e70f066` and proposed them as #456, into this branch;
  - `preflight-restore.node.test.ts`, which is `reviewer-2`.
- **Firefox and WebKit, from that run:** the affected files pass in both jobs: `switch.browser` (39), `switch-a11y` (14, 10 Chromium-only), `switch-motion` (5), `switch.spec` (67), `validatable` (132, 9 skipped) and `traits-baseline` (1). `axe` is Chromium-only by design. Readings in [`checks/probes.txt`](checks/probes.txt).

## Scope

**Covered:**

- **The affected files, unmutated, in Chromium:** 9 files, 408 rows (285 browser, 67 spec, 56 node), as the report says. `preflight-restore.node.test.ts` also reads the runtime entries that `files.json` changes. The report doesn't list it, and it fails (`reviewer-2`).
- **Mutations** ([`checks/mutations.txt`](checks/mutations.txt)): the implementer's nine repeated in Firefox and WebKit, because each one's mechanism is engine-dependent (event dispatch, forms, focus and Tab, `:has-slotted` with its fallback, layout, animation and reduced motion, pointer hit testing, the accessibility tree). Each fails its rows in both engines, as in the implementer's Chromium record. Two of mine ran in the three engines. `R-FIELDSET` (`formDisabled` reading the host's own attribute instead of `:disabled`) fails the fieldset row in each engine. `R-SPACE` (no `preventDefault` on `Space`'s `keydown`) survives in each engine (`reviewer-5`). The Chromium reading of the implementer's nine is the implementer's record.
- **Tokens** (`use-tokens-db`): `md.comp.switch` read from the store has 78 tokens, 6 of them deprecated, as `RD-93` property 1 lists them. `tokens.ts` drops exactly those six. Each `var(--_…)` that `main.styles.css` reads is either defined by the rendered token package or set by the sheet itself, so the sheet has no unresolved name. The spec rows read the set's tokens through `resolveTokenContract('switch')`. They compare it with an independent reading of the drawn part: a bounding box, the computed colour of the `::before`, the host's `box-shadow` or `outline`. No row compares a variable with itself. `handle.easing` and `handle.duration` compare with tproc's motion table, and the 48 is a literal with `RD-86` property 2's provenance.
- **Accessibility:** the probe's reading ([`tree.txt`](../../switch-1/checks/tree.txt)) shows one `switch` node named four ways in the three engines. The Chromium tree rows hold it with icons slotted, and the platform rows hold the role and states in each engine. The engines' limits that the reading records (no checked state in WebKit's inspector, no disabled or invalid in Firefox's Marionette, no `required` in Chromium's CDP) are the engines', and the native switch shows the same.
- **Form participation:** `value` or `"on"` while checked, nothing unchecked, reset keeps `checked`, own and fieldset `disabled`: rows pass in the three engines, and `SW-T2` and `R-FIELDSET` discriminate.
- **The icons in the test font:** `switch-icons.ttf` holds `check` and `close` as single 1em ligature glyphs, the same glyphs as U+E5CA and U+E5CD. The fonts README records their source and licence, and only the visual file loads them. The proposed baselines in #456 draw a cross and a check in the handle, not text.
- **The press target's sheet, for #449 (`RD-95`):** read as the note below the findings.
- **CI's run** on the head, above.

**Not covered:** Safari; assistive technology; touch; the visual project, which stays CI's, and #456's images beyond the two I opened; forced colours in WebKit, which doesn't emulate them; a wrapping `<label>`'s name with slotted icons in Firefox and WebKit (Chromium's row holds it, and `mx-icon` hides its slot); the size figures, which I didn't measure again; the spec copy on `repo/spec-copy-1` (#452, unmerged), which no finding needed.

## Findings

### reviewer-1

**Tier A.** Holding `Space` on an unselected switch whose `unselected-icon` has content draws the handle at `with-icon.handle.*` (24px) instead of `pressed.handle.*` (28px), in Chromium and WebKit. Firefox draws 28px.

- **Contract:** `RD-93` property 7: the handle is `pressed.handle.*` (28) "while pressed, in either selection", and "**Pressed** is a pointer's press on the switch, and `Space` held down on it before its `keyup`." Property 9: an unselected handle is 24 with content in `unselected-icon`, at rest.
- **Observed** ([`checks/probes.txt`](checks/probes.txt)): with `unselected-icon` content, `Space` held gives `:state(pressed)` and a 24px handle in Chromium and WebKit, and 28px in Firefox. A pointer's press gives 28px in each engine, and so does `Space` without an icon.
- **Cause, read from the built sheet:** the build writes `:host:has(.unselected-icon.has-slotted),:host(:state(has-unselected-icon))` for the icon size. Where `:host:has()` matches, its specificity (0,3,0) beats `:host(:state(pressed))` (0,2,0). Firefox doesn't match `:host:has()` (`has-slotted.ts`), so only the (0,2,0) fallback applies there, and the later pressed rule wins. A pointer's press uses `:host(:active:not(:disabled))` (0,3,0), which comes later in the sheet, so it wins in each engine.
- **Rows:** the spec size rows press only with a pointer, and `unselected and pressed` has no icon. No row reads the handle's size under `Space`.
- **Required property:** while `Space` is held on the switch, the handle is `pressed.handle.*` in either selection, with or without an icon, in each engine.

### reviewer-2

**Tier B. Blocks the merge:** `verify` fails on it. `preflight-restore.css` doesn't list `mx-switch`, so the package's restore file doesn't cover the new element, and `preflight-restore.node.test.ts` fails.

- **Contract:** `preflight-restore.css` "gives the components their own styles back under a page's universal reset". Its row holds that it selects exactly the tags that the runtime entries define, with their `::before` and `::after`.
- **Observed:** in CI's `chromium` job on `c8b66d64c`, and locally: the row expects `mx-switch` in each of its three selector lists, and the file has none. The report's affected node rows are `package-entries` and `manifest-exports`. This row also reads the entries.
- **Consequence:** under Tailwind's preflight, the four properties that the file restores don't change the switch's drawing today: the host sets `box-sizing: border-box` itself and none of the others. So no consumer sees a different rendering now. The published file and its row disagree, and the gate is red.
- **Required property:** the restore file selects every element that a runtime entry defines, `mx-switch` included.

### reviewer-3

**Tier A, routed to the architect:** whether `RD-93` property 2's "published contract of `mx-checkbox` and `mx-switch-button`" includes when `input` and `change` fire. `mx-switch` fires them in a task after the `click`'s dispatch. `mx-checkbox` fires them during the activation, before `click()` returns, and the switch buttons fire them from their activation behaviour too.

- **Contract:** property 2: "with the published contract of `mx-checkbox` and `mx-switch-button`: a press, the keys … and a `<label>` … fire `click`, then `input` and `change`, unless a listener cancelled the `click`." `SW-D2`: "After the `click`'s dispatch, unless a listener cancelled it, the host fires `input` and then `change` … The mechanism is the implementer's, within these properties." The JSDoc says "`input` and `change` follow once the `click`'s dispatch has ended."
- **Observed** ([`checks/probes.txt`](checks/probes.txt), the three engines): after `element.click()`, a `change` listener has run for `mx-checkbox` and has not yet run for `mx-switch`. It runs for `mx-switch` a task later (`setTimeout` in `HostCheckableCore.ts`'s `click` listener). I didn't measure the switch buttons. `SwitchCore.ts` fires them from the native button's `command` event, which the button's activation behaviour dispatches, as its comment says.
- **Consequence:** a page that calls `click()` and then reads what its `change` handler set sees the old state for `mx-switch` and the new one for `mx-checkbox`. Other tasks, such as a second activation, can run between the `click` and its `input` and `change`. The JSDoc's "once the `click`'s dispatch has ended" names a point earlier than the one observed.
- **Required property:** either the switch fires `input` and `change` at the same point as its siblings, or `RD-93` states the difference and the JSDoc names the point where they fire. Choosing between them is the architect's call.

### reviewer-4

**Tier A, routed to the architect:** whether `RD-93` property 12 covers the focus indicator. In forced colours the switch's focus indicator is drawn in `focus.indicator.color`, the theme's `secondary`, and not in a system colour. The sheet declares `outline-color: CanvasText` for forced colours, and that declaration never applies.

- **Contract:** property 12 sets system colours for the track, the outline, the handle and the state layer, and doesn't name the focus indicator. The switch sets `forced-color-adjust: none`, so the platform doesn't replace any colour that the switch doesn't set. The sheet's forced-colours `:host` rule sets `outline-color: CanvasText`.
- **Observed** ([`checks/probes.txt`](checks/probes.txt), emulated forced colours, keyboard focus): `outline-color` is `rgb(75, 102, 42)`, the test theme's `secondary`, in Chromium and Firefox. `CanvasText` resolves to `rgb(0, 0, 0)` there. `:host(:focus-visible)`'s `outline` shorthand (0,2,0) overrides the forced-colours `:host` rule (0,1,0).
- **Consequence:** with a dark high-contrast theme, the ring is a theme colour on `Canvas`, with no guaranteed contrast. No visual row draws a focused switch in forced colours.
- **Required property:** in forced colours, the focus indicator is drawn in a system colour, if property 12 is meant to cover it, as the sheet's own declaration intends.

### reviewer-5

**Tier B.** The row _should not scroll the page on Space_ can't fail: without `preventDefault` on `Space`'s `keydown`, it passes in the three engines.

- **Contract:** `SW-D2`, "`preventDefault` on `Space`'s `keydown` so that the page doesn't scroll". `SW-T1`, "`Space` doesn't scroll the page". `switch.mdx`: "`Space` doesn't scroll the page."
- **Observed** ([`checks/mutations.txt`](checks/mutations.txt), `R-SPACE`; [`checks/probes.txt`](checks/probes.txt)): under the mutation, the row passes in each engine. The page then scrolls to 630px in Chromium and 576px in WebKit within 600ms, but the row reads `scrollY` before the scroll starts. Firefox doesn't scroll in this setup either way.
- **Required property:** a row that fails in at least one engine when `Space`'s default isn't prevented.

### reviewer-6

**Tier A, low priority.** In Firefox and WebKit, a switch that is disabled while `Space` is held stays focused and keeps `:state(pressed)` until the key is released. Its pressed rules apply over the disabled ones in that time.

- **Contract:** property 7: "**Disabled:** the track's colour and outline at `disabled.track.opacity` … A disabled switch draws no state layer". Property 2: `disabled` "takes it out of focus, activation and form participation".
- **Observed** ([`checks/probes.txt`](checks/probes.txt)): after `disabled = true` with `Space` down, `:state(pressed)` is `true` and the switch is still `document.activeElement` in Firefox and WebKit. Chromium blurs it, and `blur` clears the state. No event fires on release in any engine, and the state clears at `keyup`. `:host(:state(pressed))` has no `:not(:disabled)`, unlike `:host(:active:not(:disabled))`, and it comes after `:host(:disabled)` in the sheet at the same specificity. So its colours and its 28px handle replace the disabled drawing until the key is released. I read that from the sheet, not from the pixels.
- **Required property:** a disabled switch draws its disabled state, whatever key is held.

### reviewer-7

**Tier B.** `switch.mdx` doesn't say that a press goes to another element painted over the target. `RD-93` property 8.1 asks the component page to say it.

- **Contract:** property 8.1: "Where an ancestor clips its overflow, or another element is painted over the target, the press goes there, and the component page says so."
- **Observed:** `switch.mdx` line 127 says that a clipping container cuts the target. For neighbours it gives only the other direction: "a control placed within 8 px above or below the switch is covered by it, so that switch takes the presses there". The JSDoc has property 8.1's sentence ("except where an ancestor clips it or another element is painted over it").
- **Required property:** the component page states both cases of property 8.1.

### reviewer-8

**Tier C.** The sheet's interaction states don't have the precedence that its comment states. `:host(:hover:not(:disabled))` (0,3,0) beats `:host(:focus-visible)` and `:host(:state(pressed))` (0,2,0), so a hovered switch draws its hover colours while it is focused or while `Space` is held. The comment says "in rising precedence: hovered, focused and pressed".

- **Observed:** in `md.comp.switch` at the store's release, each selection's hover, focus and pressed values of the track, outline, handle and icon colours are the same tokens (read with `use-tokens-db`). `SwitchCSSProperties` is empty, so no consumer can make them differ. Nothing is drawn differently today.
- **Required property:** the sheet's order of the states and its comment agree.

## Note for #449 (`RD-95`): is the press target general enough?

Not a finding of this unit. `RD-93` property 8.1 says that "each control adopts the sheet and adds the element". Read against the other controls at `c8b66d64c`:

- **The rule is general.** `press-target.styles.css` names no switch, sizes the element from its containing block with `min(0px, (100% - 48px) / 2)`, and leaves an axis of 48px or more alone. It needs a positioned containing block, which its comment says, and no clipping ancestor inside the control.
- **A press on the element activates only a control whose host is the control,** such as the switch. In the other controls, the element isn't the control that activates:
  - `mx-checkbox` and `mx-radio`: the `<input>` can't contain the element. `useClickActivation` forwards a click to the input only when `event.composedPath()[0]` is the host. A press on a sibling `.press-target` span has the span first, so it would be neither forwarded nor activate anything.
  - The buttons, `icon-button.tpl.html` for example: the element activates the button only when it is inside `<button class="host">`. Then the button, not the host, is its containing block, and the button must be positioned and fill the host's box.
- So #449 will need, for each control, a way for the target's press to reach the native control, or `RF-94`'s host model, as well as the sheet and the element. That is `RD-95`'s design. Nothing here asks for a change to this unit's sheet.

## Routing

- **Implementer:** `reviewer-2`, which blocks `verify`; `reviewer-1`, `reviewer-5`, `reviewer-6` and `reviewer-7`; `reviewer-8` at the implementer's discretion.
- **Architect:** `reviewer-3` (property 2's timing) and `reviewer-4` (property 12 and the focus indicator); and the note above for `RD-95`.
- **Owner:** #456's baselines, before the visual rows can pass on this branch.
- **Recheck:** after the remediation, the changed rows and `reviewer-1`'s and `reviewer-6`'s readings in the three engines, and `verify` on the new head.
