# `mx-switch` — plan

**Planned 2026-12-02 by the architect, on `material-x/switch-1`,** for #448, requested by the coordinator. Read at `origin/main` `0a1eb8443`. The decision is [`repo:RD-93`](../decisions/RD-93.md), recorded on this branch, with five questions for the owner. **It is ready for implementation:** the owner answered Q1 (a) ([ruling](#ruling-of-2026-12-02-on-q1s-answer)), Q2 (b), Q4 (a), Q5 (a) ([ruling](#ruling-of-2026-12-02-on-the-owners-answers)) and Q3 (b) ([ruling](#ruling-of-2026-12-02-on-q3s-answer)). The spec page's measurements table and redline figures, read 2026-12-02, give #420's confirmation of the component in the web spec ([ruling](#ruling-of-2026-12-02-on-the-spec-page)). The labels `SW-…` are local to this plan.

**Ruled 2026-12-02 by the architect on the feature proof's `reviewer-3` and `reviewer-4`** ([ruling](#ruling-of-2026-12-02-on-the-feature-proofs-reviewer-3-and-reviewer-4)), with `RD-93` amended a fifth time. SW-D2, SW-D3 and SW-T1 changed, and SW-T10 is new.

**Ruled 2026-12-02 by the architect on the recheck's `recheck-3`** ([ruling](#ruling-of-2026-12-02-on-the-rechecks-recheck-3)), with `RD-93` amended a sixth time. SW-D2 and SW-T1 changed.

## The answer in short

- **One element, `mx-switch`, drawn from `md.comp.switch`,** the store's only switch set. It is controlled and form-associated, with the published contract of `mx-checkbox` and `mx-switch-button`.
- **The host is the switch** (Q1 (a)), and the switch's core is its own. Its internals carry the role `switch` and its states, as the select's carry the combobox's, so a `<label for>` and a host `aria-label` name one node. `mx-checkbox`'s core puts a native `<input>` inside the host, which nothing can name today (`RF-94`), so the switch doesn't share it now. Its core holds nothing that only a switch needs, so the checkbox can move onto it in `RF-94`'s repair. That answers the owner's question why the switch isn't built like `mx-checkbox`: the shared core comes with that repair.
- **It shares a contract with the checkbox and the switch buttons, and no styles** (`RD-93` property 5). The switch buttons' core is a native button's, and their drawing is a button's.
- **The spec page confirms the anatomy and every size of the expressive switch,** which is the switch the page measures, and its figures put the handle and the state layer where Compose does. Nothing on it differs from the token store. It adds one value that no token gives, a 48dp target.
- **The owner's answers:** the switch's own core, with the host as the switch (Q1 (a)), icons are two slots for any icon (Q2 (b)), a 48dp press target outside the layout (Q3 (b)), Compose's motion (Q4 (a)), and no drag (Q5 (a)). No question waits.

## Inputs

`RD-12`, `RD-13`, `RD-20`, `RD-24`, `RD-71`, `RD-72`, `RD-73`, `RD-79`, `RD-81`, `RD-84`, `RD-86`, `RD-87`, `RD-90`, `RD-93`; `RF-43`, `RF-94` (#148), `RF-107` (#183); #401 r5, #420, #448; the switch spec page's measurements table and four redline figures, read 2026-12-02; `architecture.md` §Components; `accessibility.md`; `CheckableCore.ts`, `SwitchCore.ts`, `ButtonCore.ts`, `checkbox.ts`, `radio.ts`, `select.ts` and `useARIA.ts` at `0a1eb8443`; the token set `md.comp.switch`, at the store's release `2026-11-19_06-20-01`; Jetpack Compose's `Switch.kt` and `SwitchTokens.kt` at androidx `71a9187cbddf`.

## Readings

1. **The store has one switch set, `md.comp.switch`,** with 78 tokens, 6 of them deprecated ([reading](checks/switch-tokens.txt)). Its contexts differ by theme, contrast and iOS alone: there is no expressive set, no `motion.scheme` context and no motion token. It gives:
   - **the track:** 52 by 32, `shape.corner.full`, an outline of 2, and its colours by selection and state;
   - **the handle:** 16 unselected, 24 selected or with an icon, 28 pressed, `shape.corner.full`, and its colours by selection and state;
   - **the icon:** 16, and its colours by selection and state;
   - **the state layer:** 40, `shape.corner.full`, and its colours and opacities for hover, focus and press, by selection;
   - **disabled:** the track's opacity, 0.12, each selection's handle opacity, 1 selected and 0.38 unselected, and the icon's, 0.38;
   - **the focus indicator:** `secondary`, 3 thick, 2 outside.

   It gives no selected outline, no handle position, no box for the host and no motion.

2. **The switch spec page** ([reading](checks/spec-redline.txt)): its switch is the expressive switch, as the owner reads the page. Its measurements table gives one set of values, each equal to its token in reading 1, and a target of 48dp, which no token gives. Its four figures draw the track, the handle, the cross and the check, at rest and pressed. They dimension no place, and measured from their pixels, every handle's centre is 16dp from its inline edge, at 16, 24 and 28dp, and the pressed state layer is a 40dp circle on it. A selected track has no outline. The figures' primary colour is another theme's: the token is `primary` in both.
3. **Compose's switch** ([reading](checks/compose-switch.txt)) has the store's sizes. Its handle is vertically centred, with its centre at half the track's height from the inline start while unchecked and from the inline end while checked, at any size, mirrored in a right-to-left direction. Its state layer is a 40 circle on the handle. It has no selected border. It moves and resizes the handle on its fast spatial scheme, and changes its colours at once. Its handle takes any content and follows a drag. A minimum interactive size of 48 wraps its 52 by 32 drawing.
4. **The library's switch-like elements, at `0a1eb8443`:**
   - `mx-checkbox` and `mx-radio` are native controls: an `<input>` in the shadow tree, through `useCheckableCore`. `RF-94` reads them unnamed by a host `aria-label` and by a `<label>`, in the three engines.
   - `mx-switch-button` and `mx-switch-icon-button` are native containers: a `<button role="switch">`, through `useSwitchCore` on `useButtonCore`, which also gives the button group's context and the buttons' sheets. A host `aria-label` names the button and leaves a second node (`RF-94`). Their content names them.
   - `mx-select` is a host box whose internals carry the combobox. `RD-72`'s reading shows one node in the three engines, named by a host `aria-label`, a `<label for>`, a wrapping `<label>` and internal `ariaLabelledByElements`.
5. **Reduced motion:** `RF-107`'s package-wide repair isn't built. The select, the loading indicator and the linear progress indicator each have an `@media (prefers-reduced-motion: reduce)` rule in their adopted sheet, and the three have #401's limit in WebKit, the linear indicator only when first drawn indeterminate. The slider's plan applies `RF-107` property 1 to its own motion, without Safari.

## Design

### SW-D1 — The files

- `src/switch/switch.ts` (`mx-switch`), its template, its sheet and its tokens in `src/switch/styles/default/`, `switch.mdx` and `switch.stories.tsx`. One entry in `files.json`, `react.ts` and `package.json`'s `files`.
- **The traits are `@ydinjs/core`'s** `Checkable`, `Valuable`, `Disableable`, `Nameable` and `Validatable` (`RD-93` property 5).
- **The switch's core** (Q1 (a)) is a module of `src/core/elements/`, beside `CheckableCore.ts`, because `mx-checkbox` and `mx-radio` may move onto it (`RD-93` property 5). The element passes it the role and the template, and its keys beyond `Space`.
- **The press target** (`RD-93` property 8.1): a sheet of its own in `src/core/styles/`, with one rule for an element of no paint and no layout, at least 48px in each axis and centred on its host's box, and nothing of the switch. The switch adopts it and adds the element to its template. The package-wide item for every control's target reuses the sheet and the element, so they name no switch.
- **No change to the switch buttons, the checkbox or the radio** is needed. A helper that the implementer extracts to share with them, such as the form value that follows `checked` and `value`, is allowed, and then their rows pass unedited.

### SW-D2 — The host and its behaviour

The host is the switch (Q1 (a), `RD-93` properties 2 to 4):

- **The internals** carry the role `switch`, `ariaChecked` from `checked`, `ariaDisabled` while disabled, and `error` and `required` as invalid and required. The host writes no ARIA attribute of its own. The consumer's `aria-*` on the host stands, as it does on any element.
- **Focus:** `tabindex="0"` while the consumer has set none, by `AttributeClaimer`, as the select writes it. A disabled form-associated element isn't focusable, its own `disabled` or a disabled fieldset's.
- **Activation:** a pointer's `click` on the host, a `<label>`'s, and the keys' each end in one `click` at the host. The keys dispatch it: `Enter` at `keydown`, `Space` at `keyup` after a `keydown` on the host, with `preventDefault` on `Space`'s `keydown` so that the page doesn't scroll. Once the `click`'s dispatch has ended, unless a listener cancelled it, the host fires `input` and then `change`, in the `click`'s task: before the `click()` or `dispatchEvent()` that dispatched it returns, as a native checkbox does (`RD-93` property 2). A disabled switch fires nothing. A press is its own `click`, and only a `click` aimed at the host itself may be replaced (`RD-93` property 3). The mechanism is the implementer's, within these properties.
- **The form value** follows `checked` and `value` as `useCheckableCore`'s does. A form reset changes nothing, and the element has no `formResetCallback`.

### SW-D3 — The drawing

- **The host's layout box is the track** (`RD-93` property 8.1): `track.width` by `track.height`, `track.shape`, the track's colour, and the unselected outline inside the box, so the box stays 52 by 32. **The press target** extends 8 above and 8 below it, through SW-D1's sheet and element. A hover or a press on it is the switch's, so it draws the switch's hover and pressed states.
- **The handle** is an element of the shadow tree, centred in the block axis, with its centre at half of `track.height` from the inline start while unselected and from the inline end while selected, by logical properties or by `:dir()`, so that it mirrors in a right-to-left direction. Its size is `RD-93` property 7's.
- **The state layer** is a circle of `state-layer.size` on the handle's centre, which moves with it, outside the host's box where it is larger, with the hover, focus and press layers of each selection, and the press wave of the ripple. The focus layer shows on keyboard focus, as the checkbox's does. A disabled switch has none.
- **The icons** (`RD-93` property 9, Q2 (b)): two slots in the handle, `selected-icon` shown while selected and `unselected-icon` while unselected, each centred, at `*.icon.size`, in the icon colour of the selection and state, which a slotted `mx-icon` inherits. An unselected handle is `with-icon.handle.*` while `unselected-icon` has assigned content.
- **The focus indicator** is an outline of the host's box, `focus.indicator.thickness` thick and `focus.indicator.offset` outside, in `focus.indicator.color`, while the host matches `:focus-visible`.
- **Disabled:** `RD-93` property 7's opacities, each on its part. The selected track has no outline in any state.
- **Forced colours:** `RD-93` property 12, with the focus indicator in `Highlight`.

### SW-D4 — Motion

By Q4 (a), the handle's `inset-inline-start` or its transform, and its `inline-size` and `block-size`, transition on `expressive.fast-spatial` from tproc's motion table, as the button's press does. The colours have no transition. Under `prefers-reduced-motion: reduce`, an `@media` rule in the switch's sheet sets those durations to 0s.

**#401.** The rule has #401's limit in WebKit if the switch's shadow tree has no inline style at its first drawing, as #401's readings have it. The implementer reads it with #401's sequence: a switch drawn and removed, then reduced motion turned on, then a new switch whose `checked` changes, and whose handle's transitions are read. If WebKit fails the row, it stays a WebKit expected-fail whose title names #401, `switch.mdx` says, beside its sentence on reduced motion, that in Safari, if a switch was shown earlier on the page and none is on it when the setting changes, the switches added afterwards keep their handle's motion, and the implementer stops for the architect, who amends #401's property 3 to name the switch. If WebKit passes it, it is a plain row and #401 doesn't change. No inline style is added to avoid the limit: whether one repairs #401 is #401's to decide.

## Stages

One unit, on this branch and one pull request:

1. **The probe:** a host with `role="switch"` and `ariaChecked` in its internals, named by a `<label for>`, a wrapping `<label>`, a host `aria-label` and a host `aria-labelledby`, read in each engine's accessibility tree as `RD-72`'s reading reads the combobox. It is committed under `probes/` with its reading under `checks/`. It decides nothing that Q1's answer hasn't, and stops the unit if it fails (_Stopping boundary_).
2. **`mx-switch`,** with SW-D1 to SW-D4, its JSDoc, `switch.mdx`, its stories and its rows.

## Waiting on the owner

Nothing. #420's confirmation is in: the spec page's table and figures ([ruling](#ruling-of-2026-12-02-on-the-spec-page)). `RD-93`'s Q1 to Q5 are answered.

## Stopping boundary

The implementer stops and returns to the architect if:

- **the stage-1 probe** finds the host unnamed by a source of SW-D2, or a second node, in an engine;
- **a row of the switch buttons, the checkbox or the radio** that passes on `main` fails because of a shared module;
- **WebKit fails the #401 row** (SW-D4), or reduced motion needs a script.

## Tests by layer

The rows name no engine, and CI runs each in Chromium, Firefox and WebKit, except where a row says otherwise. Each witness removes the mechanism, and its row fails.

- **`switch/switch.browser.test.ts`** (`test-component`)
  - **SW-T1, activation:** a press, `Space`, `Enter` and a click on a `<label for>` each fire `click`, `input` and `change` once, in that order, and leave `checked`, `:state(checked)` and the form value as they were. A `click` cancelled by a listener fires neither `input` nor `change`. `Space` doesn't scroll the page. **The point** (`RD-93` property 2): when the host's `click()` returns, and a `<label>`'s, its `input` and `change` have fired; a pointer's press fires them before a task that a window `click` listener queued; a window `click` listener that cancels it stops them, and a host listener that stops its propagation doesn't. **The `click`** (`RD-93` property 3, `recheck-1` to `recheck-3`): for a pointer's press with `Shift` held, on the track and on the target, a `window` capture listener, a host listener and a `document` bubble listener each see one `click`, trusted, with the press's `clientX`, `detail` 1 and `shiftKey`; a `window` capture listener that cancels it stops `input` and `change`, and one that stops its propagation doesn't; for `Space` and `Enter`, a `window` capture listener sees one `click`, and stopping it there doesn't stop `input` and `change`; for a `<label>`'s `click`, a `window` capture listener that cancels it stops them. **Witnesses:** without the cancel check, the cancelled row fails; with `input` and `change` a task later, the `click()` row fails; with every press replayed, as at `7182ee982`, the press rows fail; with the replacement of a host `click` made without reading whether it was cancelled, the `<label>` row fails.
  - **SW-T2, the form:** `value` or `"on"` under `name` while checked, nothing while unchecked; a form reset leaves `checked` as it was; a disabled switch and one in a disabled fieldset submit nothing, take no focus and fire nothing. **Witness:** with the form value set whatever `checked`, the unchecked row fails.
  - **SW-T3, focus:** `tabindex="0"` while the consumer has set none, and the consumer's `tabindex` stands. **Witness:** without the claim, the host isn't reached by `Tab`.
  - **SW-T4, states:** `:state(checked)` and `:state(error)` follow their attributes both ways; `setCustomValidity()` sets the validity, and `required` doesn't. **Witness:** without the `error` state, its row fails.
  - **SW-T5, icons:** an `mx-icon` in `selected-icon` shows while selected and one in `unselected-icon` while unselected, both ways; an unselected handle is 24 with content in `unselected-icon` and 16 without. **Witness:** with the unselected handle's size not following the slot's content, its row fails.
  - **SW-T6, the handle's place:** the handle's centre is half of `track.height` from the inline start unselected and from the inline end selected, in each direction. **Witness:** without the right-to-left rule, its row fails.
  - **SW-T7, reduced motion** (`RF-107` property 1): under an emulated `prefers-reduced-motion: reduce`, a change of `checked` and a press run no transition of the handle's position or size; without it, they run on `expressive.fast-spatial`'s duration. Not in Safari, where the preference can't be emulated (`RD-12` property 5). **Witness:** without the `@media` rule, the reduced row fails.
  - **SW-T8, #401's sequence** (SW-D4): a plain row, or a WebKit expected-fail whose title names #401.
  - **SW-T9, the press target** (`RD-93` property 8.1): the host's layout box is 52 by 32; a pointer's press 7px above the track's top edge and one 7px below its bottom edge each fire `click`, `input` and `change`, and one 9px away fires nothing; a hover 7px above draws the hover state. **Witness:** without the target's sheet, the 7px rows fail.
  - **SW-T10, the focus indicator in forced colours** (`RD-93` property 12): under emulated forced colours, a switch with keyboard focus draws its outline in `Highlight`, unselected and selected, compared with an element whose computed colour is `Highlight`. It runs where the engine emulates forced colours. **Witness:** without the forced-colours rule for the outline, its row fails.
- **`switch/switch-a11y.browser.test.ts`:** one `switch` node, with no `generic` or `group` around it, named by each of SW-D2's four sources; its checked state following `checked`; disabled, invalid and required. In Chromium's tree by CDP and in the three engines through the internals, as `select-a11y.browser.test.ts` does. **Witness:** with the role on a shadow element instead of the internals, the `<label for>` row fails.
- **`switch/switch.spec.browser.test.ts`** (`test-visual-contract`): each part of reading 1 compares with its token, in each selection and state, with and without an icon: the track's size, shape, colour and outline, the handle's size, shape and colour, the icon's size and colour, the state layer's size, colour and opacity, the disabled opacities, and the focus indicator. The geometry of `RD-93` property 8 compares with its expectation computed from the track's tokens. A value that the switch's package gives by hand compares as `RD-86` property 2 says, with `RD-93` as its source. The target's 48 is a literal, compared with the target element's box as `RD-86` property 2 says, with `RD-93` property 8.1 as its source.
- **`switch/switch.visual.browser.test.ts`:** unselected and selected, with and without slotted icons, enabled and disabled, hovered, focused and pressed, in both directions and in forced colours. CI records the baselines (`RD-13`).
- **The package's shared rows:** `axe.browser.test.ts`, `validatable.browser.test.ts` and `traits-baseline` with `mx-switch`; `package-entries` and `manifest-exports` with its entry.

## Size

No limit applies before the first release (`RD-24`). The implementer reports Brotli for `switch/switch` and for `complete`, by composition (`CONTRIBUTING.md` §15).

## What the unit delivers

On this branch, one pull request, with `Closes #448`, opened with `record-baselines`:

- `packages/material-x/src/switch/`: the element, its template, sheet and tokens, its JSDoc, `switch.mdx` and `switch.stories.tsx`;
- `files.json`, `react.ts`, `package.json`'s `files`;
- the rows above, and the probe and its reading;
- `RD-93`'s status sentence, and a report in this directory.

## Out of scope

- **The press target of every other control,** which the package-wide item adds with this unit's sheet and element.

- **`RF-94`'s repair** for the other elements, and moving `mx-checkbox` and `mx-radio` onto the switch's core.
- **A switch inside a list item,** which the list's own items would place.
- **`architecture.md`'s host boxes, `accessibility.md`'s switch section, the README's list of elements and its form-participating sentence (#417):** a documentation unit after the merge, with its own pull request.

## Questions for the owner

In [`RD-93`](../decisions/RD-93.md#questions):

- [Q1: which core is the switch built on: its own, with the host as the switch, or `mx-checkbox`'s?](../decisions/RD-93.md#q1--which-core-is-the-switch-built-on-its-own-with-the-host-as-the-switch-or-mx-checkboxs) Answered (a), its own, which the checkbox can move onto in `RF-94`'s repair.
- [Q2: how does a page show icons in the handle?](../decisions/RD-93.md#q2--how-does-a-page-show-icons-in-the-handle) Answered (b), two slots.
- [Q3: does the switch take presses in the spec page's 48dp target?](../decisions/RD-93.md#q3--does-the-switch-take-presses-in-the-spec-pages-48dp-target) Answered (b), a target outside the layout.
- [Q4: how does the switch move?](../decisions/RD-93.md#q4--how-does-the-switch-move) Answered (a), Compose's.
- [Q5: does the handle follow a drag?](../decisions/RD-93.md#q5--does-the-handle-follow-a-drag) Answered (a), no.

## Record entries

- **[`repo:RD-93`](../decisions/RD-93.md)** — `mx-switch`. Its number came from `.scripts/next-id.sh` on 2026-12-02.

## Proposed queue items

For the coordinator, under the epic #420, each in [`work-queue.md`](../../.agents/docs/work-queue.md)'s form, after this unit merges:

1. **A documentation item:** _`architecture.md`, `accessibility.md` and the README don't list `mx-switch`. When done, each lists it. Size: small._ It can go with #417.
2. **A press target for every control:** registered by the coordinator as its own issue, on the owner's request with Q3 (b). Its form is `RD-93` property 8.1's sheet and element, which this unit adds.
3. **A drag,** if the owner later wants it: _`mx-switch`'s handle doesn't follow a drag. When done, it follows one as Compose's does. Size: medium._

## Ruling of 2026-12-02 on the spec page

**Ruled by the architect** on the switch spec page's measurements table and four redline figures, relayed by the coordinator and read 2026-12-02 ([reading](checks/spec-redline.txt)). The images aren't committed: the reading is their record. `RD-93` is amended with it.

- **#420's confirmation is in.** The page draws a track, a handle and an optional icon, a cross unselected and a check selected, at rest and pressed. The switch it measures is the expressive switch, as the owner reads the page, and its table gives one set of values. Hover, focus and disabled aren't in the figures, and their tokens apply (`RD-90` property 1).
- **Nothing differs from the token store.** Each value of the table equals its `md.comp.switch` token: the track, the outline, each handle size, the state layer and the icons. The selected track has no outline, as `RD-93` property 7 has it. The figures' selected track is another theme's primary, which is the same token.
- **Q3 (b) is answered by the page for the place, and Q3 is restated for the target.** The figures dimension no place, and their pixels put each handle's centre 16dp from its inline edge, and the pressed state layer's 40dp circle on it, where Compose puts them. So `RD-93` property 8 is decided for the handle, the state layer and the icon, and its rows compute the expectation from `track.height`, with no literal.
- **The 48dp target** is the one value that no token gives. It is a press area of 48dp around the 52 by 32 track, as Compose's minimum interactive size is, so it bears on what takes a press, not on what the switch draws. No material-x control has one, so `RD-93`'s restated Q3 recommends (a), the host's box as the track, and the proposed queue item 2 asks whether every control should have one.

## Ruling of 2026-12-02 on the owner's answers

**Ruled by the architect** on the owner's answers, relayed by the coordinator, with the owner's remark on the anatomy and question on Q1. `RD-93` records them, and is amended with them.

- **Q2 (b):** two slots, `selected-icon` and `unselected-icon`, for any icon (SW-D3, SW-T5).
- **Q4 (a):** Compose's motion (SW-D4). **Q5 (a):** no drag.
- **Q3 isn't answered,** and the plan keeps (a) as the recommendation. A first relay read the owner's answers to Q4 and Q5 as Q3's and Q4's, and the coordinator corrected it the same day.
- **The anatomy:** the switch that the spec page measures is the expressive switch, as the owner reads it. `RD-93` property 1 and this plan's wording say so.
- **Q1 is restated** on the owner's question why the switch isn't built like `mx-checkbox`. The checkbox's core puts a native `<input>` in the shadow tree, and nothing names it today in any engine (`RF-94`). `RD-90` property 5 lets the two share a core with their own styles, and what decides is the model of that core. The recommendation is the switch's own core with the host as the control, holding nothing that only a switch needs, so that the checkbox can move onto it in `RF-94`'s repair. `RD-93`'s Q1 states the checkbox's core from its source, the options and their costs.

## Ruling of 2026-12-02 on Q3's answer

**Ruled by the architect** on the owner's answer (b) to `RD-93`'s Q3, relayed by the coordinator, with the owner's word that the checkbox's spec page marks a 48dp target too, and the owner's request for a queue item that gives every control the target. `RD-93` property 8.1 is amended with it.

- **The switch's layout box stays the 52 by 32 track,** and a 48dp target centred on it takes presses 8 above and 8 below (SW-D3, SW-T9).
- **Its form is one every control can take:** an element of the shadow tree, sized by one rule of a shared sheet in `src/core/styles/` that names no switch (SW-D1). A pseudo-element of the host can't be the shared form, because `mx-checkbox` draws on `:host::after` and `mx-loading-indicator` on `:host::before`. The package-wide item adds the element to each control and adopts the sheet.
- **The 48 is a literal** from the spec pages' measurements tables, because no token gives a general target size. Its row states `RD-86` property 2's provenance.

## Ruling of 2026-12-02 on Q1's answer

**Ruled by the architect** on the owner's answer (a) to `RD-93`'s Q1, relayed by the coordinator. `RD-93` records it, and is amended with it.

- **The switch has its own core, and the host is the switch** (SW-D1, SW-D2). The answer is the recommendation, so the design, the stages, the stopping boundary and the rows don't change.
- **It answers the owner's question on a core shared with `mx-checkbox`:** the core holds nothing that only a switch needs, and `mx-checkbox` and `mx-radio` move onto it in `RF-94`'s repair, which stays out of this unit's scope.
- **Each question is answered,** so the implementation can start.

## Ruling of 2026-12-02 on the feature proof's reviewer-3 and reviewer-4

**Ruled by the architect** on the [feature proof](../reviews/switch-1/feature-proof-claude.md) at `c8b66d64c`, relayed by the coordinator. `RD-93` is amended a fifth time with it. No question goes to the owner: property 2 already gives the switch the contract of `mx-checkbox` and `mx-switch-button`, and the sheet's forced-colours rule already meant a system colour for the ring.

- **`reviewer-3`: the switch matches its siblings.** Property 2 includes the point where `input` and `change` fire, and now states it: once the `click`'s dispatch has ended, after every listener, the window's included, in the same task, so before `click()` or `dispatchEvent()` returns. A listener that stops propagation without cancelling doesn't stop them. `mx-checkbox` and the switch buttons fire them there through a native element's activation behaviour. A task later is observable, and nothing in the switch needs it.
- **`reviewer-4`: property 12 covers the focus indicator.** In forced colours it is `Highlight`, as the slider's ring is, and every colour that the switch draws there is a system colour.
- **What the implementer changes:**
  - **`HostCheckableCore.ts`:** `input` and `change` at property 2's point. The mechanism is the implementer's. One that gives this point is a native element's activation behaviour, as `SwitchCore.ts` takes the switch buttons' through `command`. Whatever it is, property 3 holds: one node in the accessibility tree, the host the only focus stop, a disabled switch fires nothing, and a press on any part of the switch, the target of property 8.1 included, is one `click` at the host.
  - **The JSDoc** of `switch.ts` and `useHostCheckableCore`, and `switch.mdx`'s controlled item, name the point: before `click()` returns.
  - **The sheet:** in forced colours, the focus indicator's outline is `Highlight`, in a rule that applies over `:host(:focus-visible)`'s `outline`.
- **The rows owed:** SW-T1's point, with its witness, and SW-T10, with its witness. The recheck reads both in the three engines, SW-T10 where the engine emulates forced colours, and `reviewer-1`'s and `reviewer-6`'s pressed state again if the mechanism changes what `:active` or `:state(pressed)` matches.
- **For #449 (`RD-95`):** the review's note, that a press on the target activates only a control whose host is the control, is already in `RD-95` on `material-x/touch-target-1` at `e1f4b0a43`: property 3 and its reason, and the plan's reading of the native containers as a positioned `<button>` or `<a>` that is the control's box. Nothing is added there.

## Ruling of 2026-12-02 on the recheck's recheck-3

**Ruled by the architect** on the [recheck](../reviews/switch-1/feature-proof-recheck-claude.md) at `e76d09ca4`, relayed by the coordinator. `RD-93` is amended a sixth time with it. No question goes to the owner: the answer keeps for the switch what `mx-checkbox` has.

- **`recheck-3`: the one `click` of a press is the press's own,** with its coordinates, `detail`, modifier keys and `isTrusted`, and every listener sees it once, a capture listener above the host included (`RD-93` property 3). The replay at `7182ee982` doesn't meet it, so the mechanism changes. The keys dispatch one `click`, which every listener sees once.
- **A `click` aimed at the host itself,** a `<label>`'s or a page's `click()` or `dispatchEvent()`, may still be replaced at the host, as `useClickActivation` replaces it for `mx-checkbox`. A capture listener above the host then sees two. A cancel anywhere stops `input` and `change`, and a stop above the host stops them too, as on the checkbox. Property 2 names that case.
- **What the repair of `recheck-1` and `recheck-2` achieves:** for a press and for the keys, a cancel by any listener, wherever it is, stops `input` and `change`, and a stop of propagation, wherever it is, doesn't. For a `click` aimed at the host, a cancel before the host stops them.
- **Why the mechanism can meet it:** a press on `mx-checkbox` lands on its `<input>`, a native element with activation behaviour, and the press's own `click` activates it once its dispatch has ended. The DOM makes the nearest ancestor of a `click`'s target that has activation behaviour its activation target. A native element with activation behaviour around every part of the switch that a press can hit, the target included, gives the switch the same. The switch buttons' `command` is one such activation. Nothing is an ancestor of the host in its shadow tree, so a `click` aimed at the host needs the replacement.
- **What the implementer changes:**
  - **`HostCheckableCore.ts`:** a press is the press's own `click` and activates the switch at property 2's point. The keys dispatch one `click` that activates it without a replacement. A `click` aimed at the host itself is replaced only after reading whether a listener has cancelled it. The mechanism is the implementer's.
  - **What still holds, with its rows:** one node in the accessibility tree, and `axe`'s rows; the host the only `Tab` stop; a press focuses the switch where a press focuses a native checkbox, and draws no ring; `Space` and `Enter` activate once, whatever element of the switch has focus; a disabled switch fires nothing; the pressed and hover states of property 7 on the target and the track; the visual rows draw what they draw at `e76d09ca4`, so #456's baselines stand.
  - **The JSDoc** of `useHostCheckableCore` and `switch.ts` say which `click` a listener sees.
- **The rows owed:** SW-T1's `click` rows, with their four witnesses ([Tests by layer](#tests-by-layer)). The recheck reads them, the existing focus, accessibility and pressed rows, and the probe's three readings in the three engines.
- **For `RF-94`:** the switch's core then treats every `click` as the checkbox's does, so the checkbox can move onto it without a change to its own behaviour.

## Revisions

- **2026-12-02** — written, with `RD-93`.
- **2026-12-02, the ruling on the spec page** ([above](#ruling-of-2026-12-02-on-the-spec-page)), with `RD-93` amended. Until then:
  - The status sentence said _"**It waits on the owner:** #420 has the owner confirm the component in the web spec before its implementation, and `RD-93`'s Q1 to Q5 are open."_
  - _The answer in short_ said _"**The tokens leave four things open,** each a question: the icons' API (Q2), the geometry that no token gives (Q3), the motion (Q4) and a drag (Q5). Each recommendation is Compose's, or the spec's drawing where Compose's API is wider."_
  - _Readings_ had no reading of the spec page, so today's readings 3 to 5 were 2 to 4. SW-D3's first item named property 8 alone. _Stages_ said _"after the owner's confirmation and answers"_.
  - _Waiting on the owner_ said _"**The confirmation of #420:** the web spec's switch page shows the component as `RD-93` properties 6 and 7 draw it: a track, a handle and an optional icon, in those states, with no expressive variant. A difference that the page shows, in a screenshot, amends `RD-93` before the implementation."_ and _"**`RD-93`'s Q1 to Q5,** each with a recommendation. The implementation starts once each is answered, and the architect amends `RD-93` and this plan first for an answer other than the recommendation."_
  - _Stopping boundary_ ended _"**a value that `RD-93` derives** differs from what the owner's confirmation shows."_
  - _Questions for the owner_ listed Q3 as _"where does the geometry that no token gives come from?"_, recommended (a), Compose's, derived from the tokens, unless the spec's redline differs. _Proposed queue items_ had no target item, and the drag was item 2.
- **2026-12-02, the ruling on the owner's answers** ([above](#ruling-of-2026-12-02-on-the-owners-answers)), with `RD-93` amended. Until then:
  - The status sentence said _"**It waits on the owner:** `RD-93`'s Q1 to Q5 are open."_
  - A line said: _"- **The host is the switch** (Q1 (a), recommended). Its internals carry the role `switch` and its states, as the select's carry the combobox's. So a `<label for>` and a host `aria-label` name one node. A switch has no text, and a `<button role="switch">` in the shadow tree would leave it nameable only by a mirrored `aria-label`, with `repo:RF-94`'s second node."_
  - A line said: _"- **It shares a contract with the switch buttons, and no core and no styles** (`RD-93` property 5). Their core is a native button's, and their drawing is a button's."_
  - A line said: _"- **The spec page confirms the anatomy, every size and the single set,** and its figures put the handle and the state layer where Compose does. Nothing on it differs from the token store. It adds one value that no token gives, a 48dp target."_
  - A line said: _"- **Four things wait on the owner,** each a question: the icons' API (Q2), the 48dp target (Q3), the motion (Q4) and a drag (Q5). Each recommendation is Compose's, the spec's drawing where Compose's API is wider, or the package's rule."_
  - A line said: _"- **The traits are `@ydinjs/core`'s** `Checkable`, `Valuable`, `Disableable`, `Nameable` and `Validatable` (`RD-93` property 5). The trait that holds `icons` is in a module of its own (`RD-79`), if Q2 is (a) or (c)."_
  - A line said: _"For Q1 (b), this section is replaced before implementation: a native `<button type="button" role="switch">` with the switch buttons' switch behaviour, moved out of `useButtonCore`'s group context and the buttons' sheets into a core that both use. The architect amends the plan and `RD-93` first."_
  - A line said: _"- **The icon,** for Q2 (a): an `mx-icon` in the handle with `check` while selected and `icons` is set, and `close` while unselected and `icons="both"`. Its size is `*.icon.size`, and its colour the selection's and state's."_
  - A line said: _"- **`RD-93`'s Q1 to Q5,** each with a recommendation. #420's confirmation is in: the spec page's table and figures ([ruling](#ruling-of-2026-12-02-on-the-spec-page))."_
  - A line said: _" - **SW-T5, icons,** for Q2 (a): the icon follows `icons` and `checked`, both ways. **Witness:** with the cross drawn for `icons="selected"`, its row fails."_
  - A line said: _"- Q1: is the host the switch, or a `<button role="switch">` inside it? (a link to Q1 as first stated) Recommended (a), the host."_
  - A line said: _"- [Q2: how does a page show icons in the handle?](../decisions/RD-93.md#q2--how-does-a-page-show-icons-in-the-handle) Recommended (a), `icons="selected"` or `icons="both"`, with the spec's check and cross."_
  - A line said: _"- [Q4: how does the switch move?](../decisions/RD-93.md#q4--how-does-the-switch-move) Recommended (a), Compose's: the handle on `expressive.fast-spatial`, the colours at once."_
  - A line said: _"- [Q5: does the handle follow a drag?](../decisions/RD-93.md#q5--does-the-handle-follow-a-drag) Recommended (a), no."_
  - SW-D4 began _"For Q4 (a)"_. The visual rows had _"with each `icons` value"_. _Out of scope_ had _"and `mx-switch` under Q1 (b) until that repair."_ Queue item 3 said _"if Q5 is (a) and the owner later wants it"_. Reading 2 and the ruling on the spec page said that the page's table gives one set of values _"and no expressive variant"_.
- **2026-12-02, the ruling on Q3's answer** ([above](#ruling-of-2026-12-02-on-q3s-answer)), with `RD-93` amended. Until then:
  - _"**It waits on the owner:** `RD-93`'s Q1 and Q3 are open. The owner answered Q2 (b), Q4 (a) and Q5 (a)"_
  - _"- **The owner's answers:** icons are two slots for any icon (Q2 (b)), the motion is Compose's (Q4 (a)), and there is no drag (Q5 (a)). **Two questions wait:** Q1, the core, and Q3, the 48dp target."_
  - _"- **The host's box is the track** (`RD-93` property 8.1, for Q3 (a)): `track.width` by `track.height`, `track.shape`, the track's colour, and the unselected outline inside the box, so the box stays 52 by 32. For Q3 (b) or (c), the architect amends this item first."_
  - _"- **`RD-93`'s Q1 and Q3,** each with a recommendation."_
  - _"Q2, Q4 and Q5 are answered (["_
  - The spec rows had no target row, and _Out of scope_ had no item on other controls' targets.
  - _"2. **A press target for every control,** if Q3 is (a) and the owner wants the spec's target: \_no material-x control takes presses in Material's 48dp target around its drawing. When done, each control does, without changing its layout box. Size: large.\_"_
  - _"- [Q3: does the switch take presses in the spec page's 48dp target?](../decisions/RD-93.md#q3--does-the-switch-take-presses-in-the-spec-pages-48dp-target) Recommended (a), no: the host's box is the track, and no material-x control has a target."_
- **2026-12-02, the ruling on Q1's answer** ([above](#ruling-of-2026-12-02-on-q1s-answer)), with `RD-93` amended. Until then:
  - _"**It waits on the owner:** `RD-93`'s Q1 is open. The owner answered Q2 (b), Q3 (b), Q4 (a) and Q5 (a) ([ruling](#ruling-of-2026-12-02-on-the-owners-answers))."_
  - _"- **The host is the switch** (Q1 (a), recommended)"_, and the item ended _"Q1 is restated on the owner's question why the switch isn't built like `mx-checkbox`."_
  - _"**One question waits:** Q1, the core."_
  - SW-D1 said _"**The switch's core,** for Q1 (a), is"_, and SW-D2 began _"For Q1 (a), the host is the switch"_ and ended: _"For another answer to Q1, the architect amends `RD-93` and this section before implementation: for (b), `useCheckableCore` with an `<input type="checkbox" role="switch">` and `Space` alone; for (c), the same core as (a) with `mx-checkbox` moved onto it; for (d), a native `<button type="button" role="switch">` with the switch buttons' switch behaviour, out of `useButtonCore`'s group context and the buttons' sheets."_
  - _Stages_ said _"after the owner's answers"_ and _"It decides nothing that Q1 hasn't"_.
  - _Waiting on the owner_ said _"- **`RD-93`'s Q1,** with a recommendation."_, then that #420's confirmation was in and Q2 to Q5 were answered, and _"- The implementation starts once each question is answered. For an answer other than the recommendation, the architect amends `RD-93` and this plan first."_
  - _Out of scope_ ended _"unless Q1 is (c)."_, and _Questions for the owner_ said _"Recommended (a), its own"_.
- **2026-12-02, the ruling on the feature proof's `reviewer-3` and `reviewer-4`** ([above](#ruling-of-2026-12-02-on-the-feature-proofs-reviewer-3-and-reviewer-4)), with `RD-93` amended. Until then:
  - SW-D2's activation item said _"After the `click`'s dispatch, unless a listener cancelled it, the host fires `input` and then `change`."_
  - SW-D3's last item said _"- **Forced colours:** `RD-93` property 12."_
  - SW-T1 ended _"`Space` doesn't scroll the page. **Witness:** without the cancel check, the cancelled row fails."_ There was no SW-T10.
- **2026-12-02, the ruling on the recheck's `recheck-3`** ([above](#ruling-of-2026-12-02-on-the-rechecks-recheck-3)), with `RD-93` amended. Until then:
  - SW-D2's activation item ended _"A disabled switch fires nothing. The mechanism is the implementer's, within these properties."_
  - SW-T1's witnesses were _"without the cancel check, the cancelled row fails; with `input` and `change` a task later, the `click()` row fails."_, and it had no row on which `click` a listener sees.
