# `mx-switch` — implementation report

**Written by the implementer on 2026-12-02,** on the coordinator's task for #448, on `material-x/switch-1` from `b1564f535`. It implements the [plan](switch-plan.md) and `repo:RD-93` as amended, with the owner's answers Q1 (a), Q2 (b), Q3 (b), Q4 (a) and Q5 (a). No property of the plan failed, and the unit didn't reach its stopping boundary.

## Outcome

- **Stage 1, the probe:** committed at `2d2a87ad0` ([probe](probes/tree.ts), [reading](checks/tree.txt)). A host with the internals' role `switch` is one node in Chromium, Firefox and WebKit, named by each of the four sources. Its limits are in the reading: WebKit reports no checked state for any switch, native included; Firefox reports neither disabled nor invalid; Chromium's CDP reports no `required`.
- **The core:** `packages/material-x/src/core/elements/HostCheckableCore.ts`, `useHostCheckableCore(host, templates, { role, keys, anchor }, styles)`. It gives the internals the role and `ariaChecked`, and calls `useValidatable` with the template's `anchor`. The form value follows `checked` and `value`. `AttributeClaimer` claims `tabindex="0"`. `Space` activates at `keyup` and `keys` at `keydown`, both through `host.click()`. The `click` listener decides a task later whether to fire `input` and `change`.
- **The press target:** `packages/material-x/src/core/styles/press-target/`, a sheet with one rule for `.press-target`: an absolute box with no paint, at least 48px in each axis and centred on its host's box. It names no switch.
- **The element:** `packages/material-x/src/switch/`, with the element, its template, its token package and sheet in `styles/default/`, its JSDoc, `switch.mdx` and `switch.stories.tsx`. `files.json`, `package.json`'s `files` and `exports`, and `react.ts` have the entry.
- **The icons for tests:** `tests/support/fonts/switch-icons.ttf` (2220 bytes), with the glyphs `check` and `close` from Google Fonts' Material Symbols, which the shared subset doesn't hold. Only `switch.visual.browser.test.ts` loads it, as the family `Switch Icons`. The fonts' README has its section.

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