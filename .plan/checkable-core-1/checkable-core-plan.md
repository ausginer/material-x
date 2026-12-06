# `mx-checkbox` and `mx-radio` move onto the switch's core: the plan

**Status: planned by the architect, no question open. Ready for an implementer.** Written 2026-12-06 on the coordinator's task for #562, on `material-x/checkable-core-1` from `origin/main` at `78e43f05b`, where #560 has merged. It plans [`repo:RD-133`](../decisions/RD-133.md), which supersedes part of [`repo:RD-93`](../decisions/RD-93.md) property 5, and answers RD-133's _Not read_. The implementer continues on this branch, and its pull request says `Refs #148`, because `repo:RF-94` stays open for its other elements (RD-133 property 7).

## The answer in short

- **Three elements, one core.** `HostCheckableCore.ts` becomes `CheckableCore.ts`, with `useCheckableCore` and `useCheckableBehavior`. The `<input>` core is deleted. `mx-checkbox` and `mx-radio` take the switch's activator, and their hosts become the control.
- **The host model was read in the three engines before the move** ([`checks/tree.txt`](checks/tree.txt)). A host with the checkbox or radio role is one node, named by each of the four names, with its checked, mixed, disabled, invalid and required states. Today's elements stay unnamed in each engine.
- **`Enter` submits nothing today** ([`checks/enter.txt`](checks/enter.txt)). On today's `mx-checkbox` and `mx-radio` it fires nothing and submits nothing in any engine, so RD-133 property 4 stands without a new ruling.
- **Firefox activates today's radio on an arrow key** ([`checks/arrows.txt`](checks/arrows.txt)). The move ends that, as property 4 says. RD-133 property 6 is amended on this branch so that it lists the change, with `:state(pressed)`, which the core adds to both elements.
- **The radio's checked activation stays inert.** The component tells the core whether activating a checked control fires `input` and `change`, and the core doesn't read the role.

## Inputs

- [`repo:RD-133`](../decisions/RD-133.md), properties 1 to 7, and its amendment of 2026-12-06 on this branch.
- [`repo:RD-93`](../decisions/RD-93.md) properties 2 to 5: the switch's contract, its host and its keys.
- [`repo:RD-129`](../decisions/RD-129.md) properties 2, 3 and 5: the core's two functions, the template's elements, and the elements passed to helpers.
- `repo:RF-94` (#148) in [`00-index.md`](../00-index.md), and its probe, [`form-validation-1/probes/aria-states.ts`](../form-validation-1/probes/aria-states.ts), whose readers this plan's probe reuses.
- Code at `78e43f05b`: `src/core/elements/CheckableCore.ts`, `HostCheckableCore.ts` and `styles/main.css.ts`; `src/checkbox/`, `src/radio/` and `src/switch/`, with their templates and sheets; `src/core/animations/ripple/ripple.ts`; `src/core/styles/press-target/`. Tests: `tests/checkbox/`, `tests/radio/`, `tests/switch/`, `tests/core/elements/`, and the shared files that name either element (_Rows_).
- `.agents/docs/architecture.md`, §Components, the four categories.

## Readings

All three were run in slot e at `78e43f05b`, built with `aube exec just build` in `packages/core` and `packages/material-x`, with Playwright's Chromium 158, Firefox 159 and WebKit 27.2. The probes are in [`probes/`](probes/), as `.ts.txt`, and run as `node <probe>.ts <packages/material-x> <engine>`.

1. **Each engine's own tree** ([`checks/tree.txt`](checks/tree.txt), [`probes/host-model.ts.txt`](probes/host-model.ts.txt)). The readers are RF-94's: CDP in Chromium, the inspector in WebKit, Marionette in Firefox. The host model is `mx-switch` with its internals' role set to `checkbox` or `radio` once defined, because the core takes its role from the element.
   - **Today's elements, in each engine and for each of the four names:** the `<input>` is an unnamed `checkbox` or `radio`, and the host is a second node that carries the name. The host is `generic` in Chromium and Firefox, and `group` in WebKit. This is RF-94 again.
   - **The host model, in each engine and for each of the four names:** one `checkbox` or `radio` node, the host, carrying the name. The activator is ignored in Chromium and WebKit and has no accessible in Firefox.
   - **States on the host:** `checked` is `true` or `false`, and `mixed` once the internals' `ariaChecked` is `mixed`, as a native checkbox with `indeterminate` reads. `error` reads as invalid in Chromium and WebKit, where Firefox's reader reports no invalid state. `required` reads in Firefox and WebKit. `disabled` reads in Chromium and WebKit, where Firefox's reader reports no disabled state.
   - **Chromium reports no `required` for the checkbox or radio role,** on the host model or on a native `<input type="checkbox" required>` (RF-94's reading). A row reads `ariaRequired` on the internals, as the switch's platform rows do.
2. **`Enter`** ([`checks/enter.txt`](checks/enter.txt), [`probes/enter.ts.txt`](probes/enter.ts.txt)). The probe puts each control alone in a form, with a submit button and without one.
   - **Today's `mx-checkbox` and `mx-radio`:** `focus()` reaches the inner `<input>`. `Enter` fires no `click`, `input` or `change` and submits nothing, in each engine and in either form.
   - **A native checkbox or radio** submits a form that has a submit button, in each engine, and does nothing in a form without one.
   - **`mx-switch`** activates on `Enter` (RD-93 property 4) and submits nothing.

   RD-133 makes a new ruling on property 4 a condition only if an engine submits. None does, so property 4 stands. After the move, `Enter` on either element does nothing, as it does today. That `Enter` submits a form from a native checkbox and not from these elements is a difference from the native control that both have today, and the move doesn't change it.

3. **The arrow keys, `Home` and `End`** ([`checks/arrows.txt`](checks/arrows.txt), [`probes/arrows.ts.txt`](probes/arrows.ts.txt)), on a control alone and beside a second one of the same name.
   - **Today's `mx-radio` in Firefox:** each arrow key fires `click`, `input` and `change` at the focused radio, alone or beside another. Its inner `<input>` is the only radio of its shadow root, so Firefox selects it. Chromium and WebKit fire nothing.
   - **Today's `mx-checkbox`:** nothing, in each engine.
   - **A native radio:** beside another, an arrow key moves the selection and the focus in each engine. Alone, Firefox selects it on an arrow key and the other two don't. From the first radio, WebKit moves on `ArrowDown` and `ArrowRight` only.

   After the move, no key but `Space` activates the radio (RD-133 property 4), so Firefox's arrow keys stop activating it. Single selection and arrow keys stay the page's (property 6), as `radio.mdx` already says.

4. **The sizes before the move,** with material-x's size bench, Brotli: `checkbox/checkbox` 4.81 kB, `radio/radio` 4.27 kB, `switch/switch` 5.25 kB.
5. **Users of the two cores:** only the three elements. `CheckableCoreProps` is imported by `mx-checkbox` and `mx-radio`, and `mx-switch` writes the same intersection as `SwitchProperties`.

## Design

### C1 — The core

- **`src/core/elements/CheckableCore.ts` is `HostCheckableCore.ts`** under RD-133 property 1's names: `useCheckableCore`, `useCheckableBehavior`, `CheckableCore`, `CheckableCoreTraits`, and `CheckableCoreProps`, which the three elements use. Today's `CheckableCore.ts` is deleted, and its use of `useClickActivation` and of the traits' `use*` functions on an `<input>` goes with it. No name with `Host` remains.
- **The core reads no role.** Its two functions keep the form of RD-129 property 2, and the component passes the role in the core's `aria`, as the switch does.
- **The radio's checked activation is inert** (RD-133 property 5). `useCheckableBehavior` takes from the component whether activating the control while it is checked fires `input` and `change`. The radio says no, and the checkbox and the switch say yes. The `click` fires either way, and so does the ripple that it starts. The implementer names the argument for what it means.
- **The core adopts the sheets that its contract needs,** before the component's own: the press target's sheet, and the activator's rule, which fills the host's box with no paint, as the switch's sheet has it today (`.activator`). The switch's copy of the rule goes. The order is the switch's today, so its drawing doesn't change.
- **The focus indicator's tokens** in `src/core/elements/styles/main.css.ts` are `md.comp.checkbox`'s, which `mx-checkbox` and `mx-radio` draw today. The file stays where it is. The two elements adopt it themselves, and the core doesn't.
- **The keys:** the core's `keys` argument is empty for the checkbox and the radio, so `Space` alone activates them (RD-133 property 4). The switch keeps `['Enter']`.

### C2 — The templates

- The `<input>` and its part `impl` go from both templates (RD-133 property 6).
- **Each template has the core's activator:** the switch's `<button id="activator" class="activator" type="button" tabindex="-1" aria-hidden="true" commandfor="activator" command="--activate">`, around every part that a press can hit, the `.press-target` element first. That makes every press inside the shadow tree the press's own `click` (RD-93 property 3). A part outside it, such as the checkbox's box on `:host::after`, takes no pointer events, as it doesn't today.
- **`.ripple` stays in the template** (RD-129 property 3), and each element passes it to `useRipple`, as the switch does. The ripple's wiring row (`ripple-wiring.browser.test.ts`) gains the checkbox and the radio as they are rewired.
- The checkbox keeps `.indicator` and `.icon`, and the radio `.off` and `.on`. Where the activator changes their containing block, the sheet keeps their boxes where they are today.

### C3 — The components

- **`mx-checkbox`:** role `checkbox`. While `indeterminate` is set, the internals' `ariaChecked` is `mixed`, whatever `checked` is. When it is cleared, it follows `checked` again (RD-133 property 3). The checkbox's `checked` handler runs after the core's, so a change of `checked` while indeterminate leaves `mixed`. `input.indeterminate` and the `change` listener that restored it go. The icon and `:state(indeterminate)` follow `indeterminate` as they do today.
- **`mx-radio`:** role `radio`, with its checked activation inert (C1).
- **The validation anchor:** each element passes the core an element of its own drawing that reported messages point at, as the switch passes its handle. The report names it.
- **The JSDoc** of both elements:
  - `@csspart impl` goes;
  - the description says that the element is the control, and names the four ways to name it, as the switch's JSDoc does;
  - the radio's sentence that it renders its own `<input type="radio">` goes, and the sentence about single selection stays (RD-133 property 6);
  - `@state` lists `checked`, `error` and `pressed`, and the checkbox's `indeterminate`, as the switch lists its states.

### C4 — The sheets

- **The focus indicator and the focus layer follow `:host(:focus-visible)`,** in place of `.input:focus-visible ~ …`. They draw what they draw today (RD-133 property 6).
- `.input { all: unset; }` goes, and so does `CheckableCore`'s comment on the order of the press target's sheet.
- `:host(:disabled)` and `:host(:state(…))` rules don't change. `:state(pressed)` draws nothing on either element, because neither draws a pressed state other than the ripple today.

### C5 — The documents

- `.agents/docs/architecture.md`, §Components: `mx-checkbox` and `mx-radio` move from _Native control_ to _Host box_ (RD-133 property 6). After the move, _Native control_ lists `mx-slider` and the text fields.
- `checkbox.mdx` and `radio.mdx`:
  - _With label_ names the four ways to name the element, and _Name_ under accessibility does too;
  - the `impl` line goes;
  - the radio's sentence that each `mx-radio` renders its own `<input type="radio">` goes, and the reason that same-named radios don't group becomes that each radio is its own control.
- `checkbox/spec-consistency.md`: the `indeterminate` line names the mixed state in place of the native `input.indeterminate`.
- **RD-133's status sentence** names the pull request once it is open (`documentation.md` §6). RD-93 property 5's date line already states the supersession.

## Rows

**Existing rows pass unchanged,** except those listed under _Changed rows_. That covers each behaviour and spec row of `mx-checkbox`, `mx-radio` and `mx-switch` that reads the host, every visual row of the three elements with no baseline recorded again, and the shared files: `forced-colors`, `press-target`, `ripple`, `validatable`, `preflight-restore`, the cards' and the lists' rows that hold either element, and `CheckableCore.spec`.

### New rows

Each runs in the three engines on CI, unless it says otherwise.

| Row | Property |
| --- | --- |
| N1 | **One node, named four ways** (RD-133 property 2). For `mx-checkbox` and for `mx-radio`, with a host `aria-label`, a host `aria-labelledby`, a `<label for>` and a wrapping `<label>`: the tree below the fixture holds one node of the element's role, named by the name. Chromium only, by `readAccessibilityTree`, as `switch-a11y`'s tree rows run |
| N2 | **No node inside.** Neither element has a node between the host and its parent, or inside the host. Chromium only, as N1 |
| N3 | **The platform's states** (RD-133 property 2). The internals carry the role, `ariaChecked` following `checked`, `ariaDisabled` for its own `disabled` and a disabled fieldset's, `ariaInvalid` while `error` is set, and `ariaRequired` while `required` is set. The host's own `aria-*` attributes stay the consumer's. As `switch-a11y`'s platform rows |
| N4 | **Mixed** (RD-133 property 3). While `indeterminate` is set, the checkbox's `ariaChecked` is `mixed` with `checked` set and unset, and after `checked` changes. Once `indeterminate` is cleared, it is `true` or `false`, following `checked`. In Chromium, N1's tree reads `mixed` too |
| N5 | **Focus** (RD-133 property 6). `Tab` focuses the host, and `focus()` does as well. The shadow root's `activeElement` stays `null`, and the root doesn't delegate focus. A press focuses the host with no `:focus-visible`. A consumer's `tabindex` stands. A disabled element, or one in a disabled fieldset, isn't reached by `Tab` |
| N6 | **`Space`** (RD-133 property 4). Held down on the host, it gives `:state(pressed)`, and its `keyup` fires one `click`, then `input` and `change`. A `Space` that goes down elsewhere and comes up on the host fires nothing. A blur while it is held fires nothing at the `keyup` |
| N7 | **No other key** (RD-133 property 4). `Enter`, the four arrow keys, `Home` and `End` on a focused element fire no `click`, `input` or `change`, and no `Enter` submits a form that has a submit button. The radio's row has a same-named sibling |
| N8 | **The events** (RD-133 property 5). For each of the three elements: a press, `Space`, a `<label>`'s click and `click()` each fire one `click`, then `input` and `change`, before `click()` returns. A cancelled `click` stops both. A capture listener above the host sees a `click` aimed at the host and then its replacement. Activation changes no state. A checked radio fires the `click` and neither `input` nor `change`. A checked checkbox fires both |
| N9 | **No part `impl`** on either element, and no element of its shadow tree takes focus or has a role |

**Witnesses** (Chromium, by the implementer, as `test-architecture.md` says). Each mutation removes a row's mechanism and fails it:

- the role left out of either element's `aria`, for N1 and N3;
- the activator without `aria-hidden`, for N2;
- the checkbox's `mixed` branch removed, for N4, and its handler ordered before the core's, for N4's change of `checked`;
- `delegatesFocus: true` on the root, for N5;
- `'Enter'` in either element's `keys`, for N7;
- the radio's inert flag set to fire, for N8's checked radio;
- `part="impl"` left on the activator, for N9.

Firefox's arrow-key activation is today's behaviour, so the plan's [`checks/arrows.txt`](checks/arrows.txt) stands for N7's arrow rows in place of a mutation.

### Changed rows

Each row below reads the inner `<input>` or a mechanism that the move removes. Each is rewritten to read the host, or it goes, and the report names each one.

- **`tests/core/elements/CheckableCore.browser.test.ts`** becomes the one core's rows, over `mx-checkbox`, `mx-radio` and `mx-switch`, by RD-93 property 5's rule that a shared module runs each of its elements' rows. N5 to N8 are its rows, with the form rows it already has.
  - **They go:** _"should synchronize the checked property to the control"_, _"… the checked attribute …"_, _"should reflect the value attribute to the control"_, _"… the name attribute …"_, _"… the disabled property …"_, _"should retarget a host click to the internal control"_ and _"should delegate focus to the native control"_.
  - **They read the host:** _"should preserve the native event interfaces"_ and _"… flags"_ click the host, and the `click`, `input` and `change` keep their interfaces and flags. _"should leave the host and the control unchecked …"_ and _"… checked when a change handler sets checked"_ read the host alone, and _"should activate the internal control through an external label"_ reads that a `<label>` activates the host.
- **`tests/checkbox/checkbox.browser.test.ts`:** _"should use a native checkbox control"_ and _"should synchronize indeterminate to the native control"_ go, and N4 replaces the second. _"should stay indeterminate in the host and the control after a click without a handler"_ reads the host.
- **`tests/radio/radio.browser.test.ts`:** _"should use a native radio control"_ goes. The grouping rows stay: same-named radios still don't group.
- **`tests/validatable.browser.test.ts`:** the two elements' `control` is `null`, as the switch's is.
- **`tests/core/focus-layer.spec.browser.test.ts`:** the two elements' `control` is the host.
- **`tests/axe.browser.test.ts`:** the expected `label` violations owned by `repo:RF-94` for `mx-checkbox > #input`, `mx-radio > #input` and `#c > #input` go, and the run must report none for the two elements.
- **`tests/core/animations/ripple.browser.test.ts`:** `pressAfterShow` presses at the centre of `.host, input`, which neither element has after the move. It presses at the host's centre for them.
- **`tests/core/elements/CheckableCore.spec.browser.test.ts` and its fixtures** keep their rows. They read the checkbox's and the radio's shared drawing, not the core, so their name and their description say so.

**Engines.** The rows read focus, keys, accessibility and the press, which engines implement differently, so the unit asks for a feature proof. The feature proof runs the plan's three probes again on the built elements, without the role override, and reads Firefox's and WebKit's trees from them, because no row can read those trees.

## Size

Report the Brotli size of `checkbox/checkbox`, `radio/radio` and `switch/switch` before (_Readings_ 4) and after, and of any other entry that changes. Explain any entry that grows by more than 1%. The checkbox and the radio lose the `<input>` core, `useClickActivation` and the traits' `use*` functions, and gain the activator's keys and events, which the switch's entry already carries.

## The work

1. C1, the core: the rename, the deletion and the inert flag. The switch's rows pass at this step, before either element moves.
2. C2 to C4 for `mx-checkbox`, with N1 to N9 for it, and the changed rows that it touches.
3. The same for `mx-radio`.
4. C5, the documents.
5. The report, `checkable-core-report.md`: the rows, the witnesses, the sizes, each changed row and its reason, and the validation anchors.

## Order against other work

- **#555** (`repo:RD-126`, slot c) changes how parents reach slotted children. By its plan on `material-x/parent-child-1`, read 2026-12-06, it doesn't name either element or either core, so the two units share no file by reading. If one changes a file that the other changes, the second to merge merges `main`.
- **`repo:RD-136`** (#565) composes each hook's markup into the templates at build, the ripple's among them. Its plan isn't written yet. If #562 merges first, that plan reads the three templates as this unit leaves them.

## Stopping boundary

The implementer stops and returns to the architect when:

- an existing row outside _Changed rows_ changes its outcome in an engine;
- a visual row draws differently, or a baseline would have to be recorded again;
- the core needs a branch on the element's role, or a part that only one element needs;
- an engine activates either element on a key other than `Space`, or submits a form on one, and the core can't prevent it;
- an entry grows by more than 1% with no reason that the report can give.

The unit is done when C1 to C5 hold, every row passes in the three engines on `verify`, and the report is written.

## Out of scope

- `repo:RF-94`'s other elements: the controls that copy the host's `aria-*` to a second node (RD-133 property 7).
- Single selection, arrow-key roving and a radio group, which stay the page's.
- An `Enter` that submits a form, which neither element has today or after the move (_Readings_ 2).
- `repo:RD-136`'s parts.
