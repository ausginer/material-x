# The `.host` invariant, restated as categories — plan

**Status: decided as [`RD-81`](../decisions/RD-81.md) on 2026-11-30, on the owner's answers Q1 (a) and Q2, the names proposed here ([below](#questions-for-the-owner)).** Written by the architect on 2026-11-30 for #376, on the coordinator's task, on `repo/host-categories-1` from `origin/main` at `f93a5641d`. [The last section](#proposed-record-entry) proposed one decision, minted on the owner's answers. The unit changes only documents, and this plan and those documents share one pull request (`RD-32`).

**The owner's words,** 2026-11-30, translated by the coordinator: _"if we have roughly as many exceptions as non-exceptions, isn't that a reason to rethink the approach and make two categories?"_

## The answer in short

- **Recommended: yes.** The invariant and its four exceptions are replaced by one question with four answers. The question is which native element's behavior the component needs. That is the owner's principle for hosts of 2026-11-21, which is already in `CONTRIBUTING.md` §Shadow tree structure. Each answer is a category with its own promise (`HC-1` to `HC-4`).
- **The 25 elements on `main`:** 8 have a native container as `.host`, 5 have a native control inside a host box, 11 are their own box, and 1 is a composite (reading 1). The invariant as stated holds for 8 of them, because the split button's `.host` doesn't take focus.
- **Four categories and not two,** because the shared rules and helpers key on exactly one category, and the three other categories draw focus in three different ways (`HC-5`, Q1).
- **The text on `main` is wrong in three places** (reading 2). `mx-card` fits _Only a slot_ and _The host is the box_ at once. `mx-slider` and `mx-sortable-list` are in neither the invariant nor an exception. _Only a slot_ promises nothing that _The host is the box_ doesn't promise.
- **No source changes.** Two documents change: `architecture.md` §Components, and `CONTRIBUTING.md` §Shadow tree structure's third bullet with its change record (`HC-7`).

## Readings

Read on 2026-11-30 from the source at `f93a5641d`: the templates, the `:host` rules, the `delegatesFocus` arguments, and every `.host` in `packages/material-x/src`.

1. **Where each element's box and focus target are.** `customElements.define` names 25 elements.

   | Category | Shadow root's root | The host | Focus target | Elements |
   | --- | --- | --- | --- | --- |
   | Native container | `<button class="host" part="impl">` or `<a class="host" part="impl">` | `display: contents`, or a box with `listitem` in the list items (`RF-68`) | `.host`, through `delegatesFocus` | `mx-button`, `mx-icon-button`, `mx-link-button`, `mx-switch-button`, `mx-switch-icon-button`, `mx-fab`, `mx-list-button-item`, `mx-list-link-item` |
   | Native control | The control, or a `<label>` or field part before it | A box (`inline-grid`, `grid` or `block`) | The `<input>` or `<textarea>`, through `delegatesFocus` | `mx-checkbox`, `mx-radio`, `mx-slider`, `mx-text-field`, `mx-multiline-text-field` |
   | Host box | Slots, and the parts the component draws | A box (`flex`, `block`, `flow-root` or `inline-block`) | The host when the component takes focus (`mx-select`, and `mx-list-item` with a `tabindex`), or none | `mx-icon`, `mx-list`, `mx-sortable-list`, `mx-button-group`, `mx-connected-button-group`, `mx-list-item`, `mx-card`, `mx-top-app-bar`, `mx-divider`, `mx-select`, `mx-option` |
   | Composite | `<mx-connected-button-group class="host" part="group impl">` | `display: contents` | The nested `mx-button` and `mx-icon-button` | `mx-split-button` |
   - The native controls carry part `impl`, and the text fields carry part `field`. They draw their focus states from the control's `:focus-visible` through later siblings (`.input:focus-visible ~ …` in the checkbox, the radio and the slider), or from `:host(:focus-within)` (the field's styles).
   - `mx-sortable-list` sets itself up through `useListCore`, as `mx-list` does: the same template, one `<slot>`, the role `list` and a `display: flex` host. The slider's plan places the slider under the first exception (`slider-1/slider-plan.md`), and `architecture.md` doesn't name it.

2. **The text on `main`.** The paragraph [_"`.host` is the root, and it takes focus"_](../../.agents/docs/architecture.md#components-ydinjsmaterial-x) and its four exceptions:
   - The exceptions name 11 elements, and 15 with #375: 4 under _The focus target can't be a container_, 4 under _Only a slot_, 1 composite, and 2 under _The host is the box_, which #375 makes 6. They don't name `mx-slider` or `mx-sortable-list`.
   - _Only a slot_ (_"render their children through one `<slot>`, take no focus of their own, and have no `.host`"_) describes a host-box component that takes no focus. `mx-card`'s template is one `<slot>` and nothing else, so the card fits both exceptions. No rule or helper treats the two groups differently.
   - _"In every material-x component, the shadow root's root element has the class `host`"_ is false for 16 elements, and _"`.host` is the element that takes it"_ is false for the split button, whose exception says so.

3. **What keys on `.host`.**
   - **Style sheets:** `core/styles/focus/focus.styles.css` (`.host:focus-visible`, the focus indicator), `core/styles/elevation/elevation.styles.css` (`.host`, the three elevation boxes), the button family's `default`, `disabled`, `elevated` and `outlined` sheets (the box, the focus layer on `.host:focus-visible > .ripple::before`, and the variants), the FAB's `default` and `extended` sheets, and the list's `default` and `item/interactive-box` sheets.
   - **Helpers:** `useButtonCore` (`ButtonCore.ts`), `mx-fab` and `mx-link-button` get their control with `querySelector('.host')`, and pass it to `useDisableable`, `useARIA`, `useFocusForwarding`, `useRipple` and `useLinkable`. `useListItemCore` with a template puts the shared content into `.host` and returns it.
   - **Who adopts them:** the focus sheet is adopted only by `useButtonCore` and `mx-fab`. The elevation sheet is also adopted by `mx-card`, `mx-select` and every list item, for its tokens and its `:host` transition. In those components its `.host` block matches nothing. The host-box components draw their elevation from `core/styles/elevation/host-box.styles.css`, on `:host` (`RD-53` clause 4).
   - **The split button** adopts only its own sheet, which doesn't select `.host`, and no helper queries its `.host`. Its class `host` is read by nothing.
   - **Tests:** test files query the `.host` of native-container components, the split button's nested members among them, and fall back to the host itself where there is no `.host` (the list item and elevation rows). No test queries the split button's own root.

## HC-1 — Native container

**A component whose semantics come from a native element that can hold the component's parts, a `<button>` or an `<a>`.**

- That element is the shadow root's only root element. It has the class `host` and the part `impl`, and it takes focus: the shadow root delegates focus, and `focus()` on the host reaches it (`FocusForwarding` where an engine doesn't delegate, `RF-33`).
- The host is `display: contents`, so the native element is the component's box (`CONTRIBUTING.md` §Shadow tree structure). The exception is a host that carries a role that its parent requires. Such a host is a box around `.host`, as the list items' `listitem` is (`RF-68`).
- This is the owner's invariant of 2026-11-17, word for word, now limited to this category.

## HC-2 — Native control

**A component whose semantics need a native element that can't hold the component's parts, an `<input>` or a `<textarea>`.**

- The host is the component's box. The control is the focus target, through `delegatesFocus`, and has no class `host`. It carries the part `impl`, or the part `field` in the text fields.
- The control's focus draws the focus indicator and the focus layer, through later siblings or the host's `:focus-within`.
- **`RF-43`'s limit stands.** The criterion is the native element that the component's semantics need, not an element the component chooses. A container that gives the same semantics takes precedence, so a component that can use a `<button>` with a role is a native container. The switch buttons are native containers for this reason.

## HC-3 — Host box

**A component that needs no native element's behavior.**

- It has no `.host` and no part `impl`. Its host is its box, carries its layout and its styles on `:host`, and carries its role and states through its internals.
- When the component takes focus, the host takes it: through a `tabindex` that the component claims (`RD-73`), or through one that the consumer sets.
- Its shadow tree holds slots and the parts that the component draws, and no element that only wraps (`CONTRIBUTING.md` §Shadow tree structure).
- This merges _Only a slot_ and _The host is the box_. A component of this category that takes no focus, such as `mx-icon`, makes no promise that the merged text loses.

## HC-4 — Composite

**A component made of other material-x components, which hold its focus stops.**

- The shadow root's root element is a nested material-x component that is the component's box, and the host is `display: contents`. The root takes no focus. Each focus stop is a nested component, which is in its own category.
- The root keeps its class `host` and its part `group impl`. No rule or helper reads the class, and no source change is needed. The class means nothing for this category.

## HC-5 — What the shared rules and helpers rely on

- **Every style sheet and helper that keys on `.host` relies only on `HC-1`:** that `.host` is the root, is a `<button>` or an `<a>`, takes focus, and holds the component's parts. Only native containers adopt them, with the elevation sheet's exception below. A new shared rule or helper that keys on `.host` serves native containers only.
- **The elevation sheet's `.host` block matches nothing** in `mx-card`, `mx-select` and the list items, which adopt the sheet for its tokens and its `:host` transition. Splitting the tokens from the block would save no bytes, because the sheet is one shared module. No change.
- **No shared sheet serves the other categories.** Native controls draw their own focus states, as `HC-2` says. Host boxes share `host-box.styles.css` for elevation, and `core/styles/host/host.styles.css` serves every component.

## HC-6 — A new component

- **Its record states its category,** chosen by asking these questions in order:
  1. Is it made of other material-x components that hold its focus stops? Then it is a composite.
  2. Does its semantics need a native element's behavior? If not, it is a host box.
  3. Can that element, or a container that gives the same semantics, hold the component's parts? Then it is a native container. Otherwise it is a native control.
- **A component that fits none of the categories** stops for the owner. A new category amends the decision that this plan proposes.
- `CONTRIBUTING.md`'s rule stands: a template change that adds or removes the shadow root's root element states the component's category.

## HC-7 — The documents

- **`architecture.md` §Components:** the paragraph that begins _"**`.host` is the root, and it takes focus.**"_ and its four exceptions are replaced by:
  - one paragraph that names the question, cites `RF-43`, `RF-68` and the proposed decision, and says that the shared rules keyed on `.host` serve native containers only;
  - four bullets, one for each category, each with its promise and its elements. The elements follow reading 1. The bullets state each category's promise as `HC-1` to `HC-4` do, without the reasons;
  - the sentence on a new component, as `HC-6`.
- **`CONTRIBUTING.md` §Shadow tree structure,** third bullet: _"These rules don't change the `.host` invariant"_ becomes _"These rules don't change the categories of material-x components"_, linking `architecture.md` §Components. _"which case of the invariant the component is in"_ becomes _"the component's category"_. A row in the change record names the proposed decision.
- **Unchanged:** `accessibility.md` and the `test-component` skill say `.host` only of native containers, and stay true.
- **Checks:** `oxfmt` on both files, the changed links and anchors, and `git diff --check`.
- **Size:** _small_. One unit with this plan, on this branch, after #375 is on `main` and `main` is merged into this branch.

## Questions for the owner

**Q1 — How is the rule stated?**

- **(a) Four categories, as `HC-1` to `HC-4`. Recommended.** Each category has one promise. The shared rules key on exactly one category, and focus is drawn in three ways: by `.host`, by a native control, and by the host itself.
- **(b) Two categories, as you put it:** _a native element carries the behavior_, with two forms, the container and the control, and _the host is the box_. The split button is a note under the first. This is the same rule with fewer names. The two forms of the first category still make different promises, so each form needs its own bullet, and the shared rules still key on one form.
- **(c) Keep the invariant with its exceptions.** Merge _Only a slot_ into _The host is the box_, and add `mx-slider` and `mx-sortable-list`. That fixes reading 2, and keeps a rule that holds for 8 of 25 elements.

**Q2 — The names, if Q1 is (a) or (b).** The architect proposes _Native container_, _Native control_, _Host box_ and _Composite_. _Host box_ and _Composite_ keep the names of today's exceptions, _The host is the box_ and _A composite_, in shorter form. Any names you prefer.

`mx-slider`'s place under native controls and `mx-sortable-list`'s under host boxes follow from the readings under every answer, so the owner isn't asked about them.

## Proposed record entry

On the owner's answers, the architect mints one `RD-` with `.scripts/next-id.sh`. Its title: _"Each material-x component is in one of four categories, chosen by the native element whose behavior it needs, and only native containers have `.host`"_, or with the owner's names. Its properties are `HC-1` to `HC-7`. It quotes in full the `architecture.md` paragraph, its exceptions and `CONTRIBUTING.md`'s third bullet as they are on `main` when the documents change, because those documents keep no change history of their own (`documentation.md` §6). It holds without code, by this unit's pull request.
