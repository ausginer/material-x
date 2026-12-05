# `mx-switch` — implementation report

**Written by the implementer on 2026-12-02,** on the coordinator's task for #448, on `material-x/switch-1` from `b1564f535`. It implements the [plan](switch-plan.md) and `repo:RD-93` as amended, with the owner's answers Q1 (a), Q2 (b), Q3 (b), Q4 (a) and Q5 (a). No property of the plan failed, and the unit didn't reach its stopping boundary.

## Outcome

- **Stage 1, the probe:** committed at `2d2a87ad0` ([probe](probes/tree.ts), [reading](checks/tree.txt)). A host with the internals' role `switch` is one node in Chromium, Firefox and WebKit, named by each of the four sources. Its limits are in the reading: WebKit reports no checked state for any switch, native included; Firefox reports neither disabled nor invalid; Chromium's CDP reports no `required`.
- **The core:** `packages/material-x/src/core/elements/HostCheckableCore.ts`, `useHostCheckableCore(host, templates, { role, keys, anchor }, styles)`. It gives the internals the role and `ariaChecked`, and calls `useValidatable` with the template's `anchor`. The form value follows `checked` and `value`. `AttributeClaimer` claims `tabindex="0"`. `Space` activates at `keyup` and `keys` at `keydown`, both through `host.click()`. The `click` listener decides a task later whether to fire `input` and `change`.
- **The press target:** `packages/material-x/src/core/styles/press-target/`, a sheet with one rule for `.press-target`: an absolute box with no paint, at least 48px in each axis and centred on its host's box. It names no switch.
- **The element:** `packages/material-x/src/switch/`, with the element, its template, its token package and sheet in `styles/default/`, its JSDoc, `switch.mdx` and `switch.stories.tsx`. `files.json`, `package.json`'s `files` and `exports`, and `react.ts` have the entry.
- **The icons for tests:** `tests/support/fonts/switch-icons.ttf` (2220 bytes), with the glyphs `check` and `close` from Google Fonts' Material Symbols, which the shared subset doesn't hold. Only `switch.visual.browser.test.ts` loads it, as the family `Switch Icons`. The fonts' README has its section.

## Fixes of the second recheck

**Written by the implementer on 2026-12-02,** on the coordinator's task, on the [second recheck](../reviews/switch-1/feature-proof-recheck-2-claude.md) at `750ed281b`, merged with `origin/main` at `2f9f4216f` as `e5e184158`. [Witnesses](checks/witnesses-recheck-2.txt).

- **The merge:** the one conflict, `tests/support/visual-contracts.node.ts`, keeps both sides: main's circular progress indicator and the switch's tokens. The auto-merged `files.json`, `package.json`, `preflight-restore.css`, `react.ts`, `traits-baseline.json` and `axe.browser.test.ts` keep every line that names the switch.
- **`recheck-2-1`:** the activator's redirect to the host runs at its `focusin` instead of its `focus`. An engine fires no `focusin` for an element that lost focus during its `focus`. Now the press's `focus` and `focusin` both reach the host and the document before the redirect. The move from the activator to the host fires nothing outside the shadow tree, because the host is both its target and its `relatedTarget` there. The switch still ends focused, with no ring and no focus inside the shadow tree, as the ruling's row reads. The ruling's _"focuses where a native checkbox does"_ doesn't change. **Row:** a press on a native checkbox and then on the switch gives each the same `focus` and `focusin`, at itself and at the document's capture. With the redirect at `focus`, it fails with `[document:focus, target:focus]`.
- **`recheck-2-2`:** a tree row, in Chromium, reads that the switch node has no child, text included. Without the activator's `aria-hidden`, it fails with the nameless `button` node.
- **`recheck-2-3`:** a row focuses the switch, presses `Tab`, and reads that a button after it has focus. Without the activator's `tabindex="-1"`, focus stays on the switch.
- **`recheck-2-4`:** the motion rows' helper reads only the transitions whose effect targets `.handle`, which carries the handle's place and, on its `::before`, its two sizes. The ripple's 15ms transitions target its own element. In WebKit, the motion file failed 4 of 16 runs with the old helper, each with `[350, 350, 350, 15]`, and passes 16 of 16 with the new one.
- **The visual rows don't change:** the redirect still leaves the host focused with no ring, and the activator and the sheet are unchanged.
- **Verification,** in Chromium: `tests/switch/`, browser and spec, 150 rows, and `axe.browser.test.ts`, 98 rows. The motion file runs in WebKit too, as above. Format, lint and typecheck pass. One lint error in this pass's own row, an arrow that returned `push`'s value, was corrected in the code. **Not run here:** Firefox and WebKit for the other rows, and the visual rows, which CI runs.

## The recheck's ruling on the click

**Written by the implementer on 2026-12-02,** on `1f5d4a93a`: `RD-93`'s sixth amendment and the plan's [ruling](switch-plan.md#ruling-of-2026-12-02-on-the-rechecks-recheck-3) on the [recheck](../reviews/switch-1/feature-proof-recheck-claude.md). It replaces the replay of `7182ee982`. [Witnesses and the paint reading](checks/witnesses-click.txt).

- **The activator:** `useHostCheckableCore` wraps the shadow tree's content in `<button class="activator" type="button" tabindex="-1" aria-hidden="true">`, whose `command` is its own. The switch's sheet draws it with `all: unset`, absolute over the host's box. Every part that a press can hit is in it: the track, the handle, the target and the slotted icons. So the DOM makes it the activation target of the press's own `click`, which every listener sees once, trusted, with its coordinates, `detail` and modifier keys. Its `command` fires `input` and `change` once that `click`'s dispatch has ended, unless a listener cancelled it.
- **The keys** call the activator's `click()`, so a listener sees one `click`. They prevent `Space`'s `keyup` and `Enter`'s `keydown` defaults, so the button's own key activation doesn't run beside them.
- **A `click` aimed at the host,** a `<label>`'s or a page's, is replaced at the host's capture by the activator's `click()`, unless a listener has cancelled it.
- **Focus:** a press that focuses the activator focuses the host, so the host is the only focus, with no ring, where a press focuses a native checkbox. The activator is disabled while the host is, so a disabled switch takes no press.
- **`press-target.styles.css`** says that the element's containing block is the host's box: the host, or a positioned element that fills it.
- **Rows** (SW-T1's `click` rows): a press with `Shift` on the track and on the target gives the window's capture, the host and the document one trusted `click`, with the press's `clientX`, `detail` 1 and `shiftKey`. A cancel at the window's capture stops `input` and `change`, and a stop there doesn't. `Space` and `Enter` give the window's capture one `click`, and stopping it doesn't stop them. A `<label>`'s `click`, cancelled at the window's capture, fires neither. A press focuses the switch where it focuses a native checkbox, with no ring and no focus inside the shadow tree. **Witnesses** in the three engines: without the cancel check, a task later, with the replay, and without reading the cancel before the replacement. Each fails its rows.
- **The visual rows don't change:** the activator paints nothing and fills the host's box in each state that they draw, and the spec rows of the geometry pass in the three engines.
- **Verification:** `tests/switch/`'s browser rows: 75 in Chromium, and 65 with 10 skipped in Firefox and WebKit. The spec rows: 72 in Chromium and Firefox, and 71 with 1 skipped in WebKit. In Chromium, `axe`, `validatable` and `traits-baseline` pass (227 rows), and so does the node project (78). Format, lint and typecheck pass.

## The feature proof's remediation

**Written by the implementer on 2026-12-02,** on the coordinator's task, on `material-x/switch-1` at `b5ddafa51` (the [feature proof](../reviews/switch-1/feature-proof-claude.md)) merged with `286fc69e6` (`RD-93`'s fifth amendment and the plan's ruling). The sections below it are of `93e70f066` unless they say otherwise. [Witnesses](checks/witnesses-remediation.txt), by [the script](probes/witness-remediation.py.txt).

- **`reviewer-2`:** `preflight-restore.css` lists `mx-switch` in its three selector lists. Its row failed in CI before, and fails again without the entry.
- **`reviewer-3`, property 2's point:** `HostCheckableCore.ts` appends a hidden `<button type="button">` to the shadow root, whose `command` is its own. The host's capture listener replaces a `click` at the host or at a part of its shadow tree with the button's `click()`, and swallows it while the host is disabled. The button's `command` runs as its activation behaviour, as `SwitchCore.ts`'s does: once the replayed `click`'s dispatch has ended, after the window's listeners, in its task, and only if no listener cancelled it. So `input` and `change` fire before `click()` or `dispatchEvent()` returns, and a stopped propagation doesn't stop them. The button is hidden: it takes no focus and has no node, and the a11y rows hold. **The cost is `useClickActivation`'s:** the host's own listeners see one `click`, but an ancestor's capture listener sees the first `click` and then the replayed one, as it does for `mx-checkbox`. `:active` and `:state(pressed)` don't change: the replay happens at `click`, after the press. Rows: the `click()` and `dispatchEvent()` rows, with a window listener, fail with a task's delay. The cancel row fails with `input` and `change` fired at the click. The stopped-propagation row is synchronous. The JSDoc of `switch.ts` and `useHostCheckableCore`, and `switch.mdx`, name the point.
- **`reviewer-4`, SW-T10:** in forced colours, `:host(:focus-visible) { outline-color: Highlight }` follows the ring's rule at its specificity. The ineffective `outline-color: CanvasText` is gone. The spec row reads `Highlight` in Chromium and Firefox, and skips WebKit, which doesn't emulate forced colours. Without the rule it fails in both.
- **`reviewer-1`:** the icon's rule sets `--_rest-inline-size` and `--_rest-block-size`, which only the unselected handle at rest reads, so no state's rule competes with it. `:host(:state(pressed))` has `:not(:disabled)`, which also gives it the `:has()` rule's specificity. The spec rows size the handle with `Space` held, in both selections, with and without an icon. They fail in Chromium and WebKit with both rules as before. `:not(:disabled)` alone passes them, as the witnesses' first reading found.
- **`reviewer-5`:** the row reads whether `Space`'s `keydown` default was prevented, from a window listener, which runs after the host's. Without the `preventDefault`, it fails in the three engines. The scroll itself starts after the key's events, which is why the old row couldn't fail.
- **`reviewer-6`:** `formDisabled` releases a held `Space` when the switch becomes disabled, and the pressed rules have `:not(:disabled)`. The row reads `:state(pressed)` and the handle's size after `disabled` is set with `Space` held. It fails in Firefox and WebKit as before, and passes in Chromium either way, because Chromium blurs the switch.
- **`reviewer-7`:** `switch.mdx` says that an element painted over the target takes the presses there. No row reads the page.
- **`reviewer-8`:** each selection's hover, focus and pressed rules have one specificity, with `:not(:disabled)`, in that order, and the sheet's comment says so. The rows give the three states' track colours distinct values on the host, because the store's tokens are the same, and read the focused track over the hovered one and the pressed track over both. They fail with the old selectors.
- **The visual rows:** none changes. The pressed rows press with a pointer, which drew 28px before in each engine. No row draws hover with focus, or a focused switch in forced colours. The selected handle with an icon was 24px from the icon's rule and is 24px from `selected.handle.*` now.
- **Verification:** `tests/switch/` in the three engines: browser 65 rows in Chromium, 55 and 10 skipped in Firefox and WebKit; spec 72 in Chromium and Firefox, 71 and 1 skipped in WebKit. In Chromium, the browser rows of `switch`, `axe`, `validatable` and `traits-baseline`, 273, and the node project, 78. Format, lint and typecheck pass. Two lint errors in this pass's own rows were corrected in the code.

## What the plan doesn't state

- **The core's name is `HostCheckableCore`,** for the host that is the checkable control, beside `CheckableCore.ts`, whose control is an inner input.
- **`ariaDisabled` is set in `formDisabled`,** which runs for the element's own `disabled` and for a disabled fieldset alike.
- **The ripple is on the handle's box,** `.handle`, a circle of `state-layer.size` centred on the handle that moves with it. The handle is that box's `::before`. The focus layer and the press wave are written more specifically than the ripple's own rules, so the focus layer shows over the hover layer and the press wave draws the pressed state layer's opacity, hovered or not.
- **The unselected outline is an inset `box-shadow`,** so the host's box stays the track's 52 by 32 at any outline width.
- **The has-slotted polyfill** gives `:host:has(.unselected-icon:has-slotted)` as `:state(has-unselected-icon)`. The build doesn't rewrite `:host(:has(...))`.
- **Forced colours:** the track, the outline, the handle and the selected track are `RD-93` property 12's. The icons' colours aren't in it: an icon is `Canvas` on a `CanvasText` handle, `Highlight` on a selected `HighlightText` handle, and `GrayText` on a disabled selected handle, so it contrasts with its handle.
- **The `error` attribute draws nothing,** because `md.comp.switch` has no error token. It sets `:state(error)` and the internals' `ariaInvalid`.

## Rows

- **`tests/switch/switch.browser.test.ts`:** SW-T1 to SW-T6 and SW-T9. The unchecked form row checks and unchecks the switch before it reads the form, because a switch that was never checked has no form value whatever the mechanism.
- **`tests/switch/switch-motion.browser.test.ts`:** SW-T7, and SW-T8 as a plain row. **#401's row passes in WebKit**, so #401 doesn't change and `switch.mdx` has no Safari sentence.
- **`tests/switch/switch-a11y.browser.test.ts`:** in Chromium's tree, one `switch` named by each of the four sources, with `group` then `switch` as the path, no glyph name under it, its checked state, disabled by itself and by a fieldset, and invalid. In the three engines, the internals' role, `ariaChecked`, `ariaDisabled`, `ariaInvalid` and `ariaRequired`, and no `aria-*` that the host writes.
- **`tests/switch/switch.spec.browser.test.ts`:** each part against its token through `resolveTokenContract('switch')`, in both selections and five states. The parts are the track's size, shape, colour and outline, with no outline on a selected track; the handle's colour, shape and six sizes; the icons' colour, size and centre; the state layer's size, hover, focus and press colours and opacities, and none while disabled; and the focus indicator. The handle's curve and duration compare with tproc's motion table at `expressive.fast-spatial`. The target's 48 is a literal with `RD-86` property 2's provenance, source `RD-93` property 8.1.
- **`tests/switch/switch.visual.browser.test.ts`:** both selections with and without icons, in both directions, disabled, hovered, focused, pressed and in forced colours. CI records the baselines (`RD-13`).
- **Shared rows:** `mx-switch` is in `axe.browser.test.ts` (five states, no violation), in `validatable.browser.test.ts`, whose cases now take a `null` control for a host that carries its ARIA in its internals, and in `traits-baseline.json`, where only its entry was added. `package-entries` and `manifest-exports` read `files.json` and cover the entry.

## Witnesses

[Nine mutations](checks/witnesses.txt), by [the script](probes/witness.py.txt), each read in Chromium and restored. Each makes its rows fail: SW-T1 to SW-T7, SW-T9, and `switch-a11y`'s with the role on a shadow element instead of the internals, which fails every tree row, the `<label for>` row included.

## Size

Brotli, from `aube exec just size` on one build:

- `switch/switch`: 4.62 kB.
- `complete`: 36.01 kB, against 34.82 kB with `switch/switch` taken out of `files.json` for one run, so the switch adds 1.19 kB to it.

No other row's source changed: the switch adds modules and edits none that another entry reaches.

## Verification

- **Chromium:** the browser project with `tests/switch/`, `axe`, `validatable` and `traits-baseline`, 285 passed. The spec project with `tests/switch/`, 67 passed. The node project's `package-entries` and `manifest-exports`, 56 passed.
- **WebKit:** `switch-motion.browser.test.ts`, 5 rows, run because the #401 row needs WebKit.
- Format, lint and typecheck pass. Three lint errors in this unit's own test code (two regular expressions without `u`, one arrow that returned a value) were corrected in the code.
- **Not run here:** the visual rows, which run only in CI; Firefox and WebKit for the other files, which CI runs; `docs-build` and `docs-smoke`, which CI runs.

## Next

- `RD-93`'s status sentence, naming the pull request, in a commit after it opens.
- The plan's three queue items for the coordinator, after the merge: the documentation item, the press target for every control, and a drag if the owner wants one.
