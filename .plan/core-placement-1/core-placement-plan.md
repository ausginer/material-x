# Step (c) — what goes in `@ydinjs/core`, `AttributeClaimer`, and two moves from material-x — plan

**Status: accepted by the owner on 2026-11-27, with Q1 (a) and Q2 (a). [Unit 1](#unit-1--attributeclaimer-and-the-moves) is implemented on this branch, as its dated note says, and [the ruling on its feature proof](#ruling-on-the-feature-proof-2026-11-29) is ready for an implementer. [Unit 2](#unit-2--the-rule-in-architecturemd) is #342, and unit 3 isn't needed.** Until 2026-11-27 it said: _"proposed, waiting for the owner's checkpoint and his answers to Q1 and Q2"_, and until 2026-11-29 it ended at _"as its dated note says."_ Written by the architect on 2026-11-27, on the coordinator's task, on `repo/core-placement-1` from `origin/main` at `2ed4b96ab`. The owner approved the three items on 2026-11-26 (_"Ага, подтверждаю"_, "Yes, I confirm"), after a conversation with Mx Architect Explainer. They were due after `RF-118`, which merged with `RF-117` as #321 (`fe101808b`), and after `RF-152`'s `parseMs`, which merged as #315 (`085be1e2b`).

**The decisions were proposed here as `CP-D1` to `CP-D3`, and are minted:** `CP-D1` is [`RD-73`](../decisions/RD-73.md) and `CP-D3` is [`RD-74`](../decisions/RD-74.md), on this branch, and `CP-D2` is `RD-75`, on `repo/core-placement-rule-1` (#342). `RD-71` (#337) is the highest on any branch, and the coordinator reserves `RD-72` for `material-x/select-1`. The decision files are the statement, and [_The decisions_](#the-decisions) says what each is.

## The owner's words

Translated by the coordinator, from Explainer's notes, read at `d6f6cf60b`:

- **On the claims:** _"There are many calls of the `claim` function in sortable-item. I think it has the potential to move to the `core` package."_ And: _"If it's a class, better make it exactly `class AttributeClaimer` or something like that. We suffered enough with factory functions in drag... Although for controllers factory functions are simpler to use."_
- **On what core is for:** _"I put into core not only what has many users. It is rather the place for universal utilities that anyone who wants to build their own design system can use. That differs from material-x/core, which holds shared utilities that are meaningless without material-x itself."_
- **On the moves:** _"useClickActivation & parseMs — yes."_ The `useContext` wrapper stays, _"on purpose, in case a user wants to use, for example, signals"_.
- **On the workarounds that expire:** _"By rights they should go too, but I don't want to, precisely because they have an expiry date."_

## Readings at `2ed4b96ab`

Each of Explainer's claims was read again at today's `origin/main`. #321 and #325 changed `sortable-item.ts` and `events.ts` since `d6f6cf60b`.

- **`packages/material-x/src/list/sortable-item.ts`:**
  - `claim`, `unclaim` and `release` write a value on a consumer's element only while it doesn't have the attribute, or still has the item's own value. Each element's claims are recorded in an `owned` set, one for the handle and one for the control.
  - One `MutationObserver`, `disown`, watches both elements with one `attributeFilter` (`tabindex`, `role`, `aria-label`, `aria-description`, `aria-disabled`). A record that reaches it is another writer's, and ends the item's claim on that attribute.
  - `write(run)` applies the pending records first and drops the records of the item's own writes. `update` and `release` both run inside it.
  - **`touch-action` is a claim on the inline style,** in the same `owned` set. It is written only while the element has no inline `touch-action`, and removed only while the value is still `none`, because no observer sees a style.
  - **A new handle** releases the old one's claims, disconnects the observer and observes the control and the new handle again.
  - **`aria-label`** is claimed only while the handle has no `aria-labelledby`. Otherwise there is no call, so a label that the item wrote earlier stays. The item's `update` runs on a change of the `lead` or `trail` slot (`ListItemCore.ts`) and of the host's `disabled`. So the handle gaining `aria-labelledby` changes nothing until the next update.
  - #325 added `draggable="false"` on a link item's anchor, which is in the item's shadow tree. It isn't a claim, and stays in the item.
- **No other module writes an attribute on a consumer's element.** The other writes in `src/` are on a shadow tree's elements: split-button's `trailing`, the icon's slot, the text field's input and the slider's input. `useARIA`'s _own value_ is the reverse direction: the component's value under the host's.
- **`packages/material-x/src/core/utils/events.ts`** now holds `useClickActivation` and `useFormActivation`. #321 removed `notify`.
  - `useClickActivation(host, target)` cancels a click whose target is the host, stops it, and clicks `target`. Its users are `SwitchCore.ts` and `CheckableCore.ts`.
  - `useFormActivation(host)` makes a form-associated host a submit or reset button of its form. It skips a click whose default was prevented, which is the host click that `useClickActivation` cancels (wrong: that click never reaches it, as the [ruling on the feature proof](#ruling-on-the-feature-proof-2026-11-29) reads). Its users are `button.ts` and `icon-button.ts`. Explainer's list doesn't name it ([Q2](#q2--useformactivation)).
- **`packages/material-x/src/core/utils/fns.ts`** holds `identity` and `parseMs`, with #315's change: a value is read in milliseconds when it ends in `ms` in any case, and in seconds otherwise. Its users are `ripple.ts` and `useSortable.ts`. Its rows are `tests/core/utils/fns.browser.test.ts`.
- **`@ydinjs/core`:**
  - It is unpublished. The only release tag is `@ydinjs/box-quad@1.0.0`, so `CONTRIBUTING.md` §8 leaves its shape free.
  - `src/utils/` has `DOM.ts` and `runtime.ts`, and `useCSSProps.ts` exports `CSSPropParser` and `CSSVariableError`, and no parser. The public modules are listed in `files.json`, `docs/api.ts` and the README's tables.
  - Its build is tsdown, unbundled, with no transform for a CSS or HTML import, and no core module imports one.
  - Its README's _Controllers_ table names `@ydinjs/core/controllers/useAnchor.js`, which doesn't exist.
- **The three workarounds,** in material-x's `src/core/`, which isn't a public entry of material-x (`files.json`):
  - **`FocusForwarding` and `useFocusForwarding`** (`traits/focus-forwarding.ts`): Firefox doesn't delegate focus from a host whose box is `display: contents` (`repo:RF-33`), and the trait goes once it does. It is a trait with no asset.
  - **`useHasSlottedPolyfill`** (`polyfills/has-slotted.ts`): it works only with the build's `hasSlottedFallbackVisitor`, in `@ydinjs/vite-custom-element-assets`, which is private. It goes once every supported engine matches `:has-slotted` and `:host:has()`.
  - **`useAriaNotifyPolyfill`** (`polyfills/aria-notify/`): it imports a CSS sheet and an HTML template. Its TODO deletes it once Playwright's WebKit has `Element.ariaNotify` and a VoiceOver check passes.

## The decisions

Proposed here as `CP-D1` to `CP-D3` and minted on 2026-11-27, after the owner's answers. Each decision file is the statement: the plan held the same text until then, and `CP-D2` and `CP-D3` now carry the answers. The proposed text is at `21025aa80`.

- **`CP-D1` is [`RD-73`](../decisions/RD-73.md): `AttributeClaimer` in `@ydinjs/core`,** with `sortable-item.ts` using it, `touch-action` staying in the item, and one change of behavior for `aria-label`.
- **`CP-D2` is `RD-75`: what goes in `@ydinjs/core`, and what in material-x's `src/core`.** Its property 4, under Q1 (a): a workaround with a deletion condition stays where its users are until the condition holds. It is written in `architecture.md` by [unit 2](#unit-2--the-rule-in-architecturemd), and its file is on that unit's branch, `repo/core-placement-rule-1` (#342).
- **`CP-D3` is [`RD-74`](../decisions/RD-74.md): `useClickActivation`, `useFormActivation` and `parseMs` move to `@ydinjs/core`,** with `useFormActivation` under Q2 (a), and material-x's `events.ts` deleted.

## Questions for the owner

**Both are answered.** The owner answered at his checkpoint on 2026-11-27, relayed by the coordinator: Q1 (a) and Q2 (a). The questions stay as he read them.

### Q1 — the workarounds that expire

**Do `FocusForwarding`, `useHasSlottedPolyfill` and `useAriaNotifyPolyfill` move to `@ydinjs/core`, or stay in material-x until they are deleted?**

- **(a) All three stay in material-x until their condition holds,** and the rule says so: _a workaround with a deletion condition stays where its users are, until the condition holds._ **Recommended.**
  - In material-x they are internal, because `src/core` isn't a public entry. Each is deleted with its condition, in one unit, and no consumer sees it.
  - In core each would be a public export. Once core is published, deleting it at its expiry breaks a consumer who imported it, and §4(b)'s _permanence_ applies: _"an exported value is a promise you cannot withdraw"_. So a public core would carry each until a major release, past its condition.
  - Two of them aren't universal today in any case. `useHasSlottedPolyfill` works only with a private build package's rewrite. `useAriaNotifyPolyfill` imports CSS and HTML, which core's build doesn't transform.
- **(b) All three move.** That meets _"by rights they should go too"_. It needs a transform for CSS and HTML in core's build, `hasSlottedFallbackVisitor` published, or core documenting that it needs that private package, and a breaking release at each expiry.
- **(c) `FocusForwarding` moves, and the two polyfills stay.** It has no asset and no build dependency, so it is the only one that is universal today. It still expires with Firefox, and its deletion is still a breaking change of a published core.

**Recommended: (a).** It is what the owner said he wants, and the expiry is the reason: core is the package whose exports are a promise, and these are the code that is meant to go.

**Answered (a), 2026-11-27.** `RD-75` property 4 states it, and unit 3 isn't needed.

### Q2 — `useFormActivation`

**Explainer's list doesn't name `useFormActivation`, which is in `events.ts` beside `useClickActivation`. Does it move too?**

- **(a) It moves with `useClickActivation`.** **Recommended.**
  - It is universal by the owner's test: any form-associated button in any design system needs to submit or reset its form through `ElementInternals`.
  - It depends on `useClickActivation`'s cancellation: it skips a click whose default was prevented, which is the host click that `useClickActivation` replaces. If only one moved, the two halves of one sequence would be in two packages. (Wrong, 2026-11-29: that host click never reaches `useFormActivation`, as the [ruling on the feature proof](#ruling-on-the-feature-proof-2026-11-29) reads. The first item holds without it.)
  - It uses `Typeable` and `internals`, which are core's.
- **(b) It stays in material-x,** as the owner's _"yes"_ named only `useClickActivation`. Then material-x's `events.ts` keeps it, and its JSDoc names core's `useClickActivation`.

**Recommended: (a).** The owner named the function he saw, and the second is the other half of it.

**Answered (a), 2026-11-27.** [`RD-74`](../decisions/RD-74.md) property 1 states it.

## The units, in order

### Unit 1 — `AttributeClaimer`, and the moves

On this branch, by an implementer. **Ready since 2026-11-27,** when the owner accepted the plan and answered Q2. It implements [`RD-73`](../decisions/RD-73.md) and [`RD-74`](../decisions/RD-74.md). **Size: medium.**

- **Core:**
  - `src/utils/AttributeClaimer.ts` (`RD-73`), `src/controllers/useClickActivation.ts` and `src/controllers/useFormActivation.ts` (`RD-74`). `parseMs` goes into `src/controllers/useCSSProps.ts`.
  - The entries in `files.json` and `docs/api.ts`, and rows in the README's tables. The README's `useAnchor.js` row is removed, because the module doesn't exist.
- **material-x:**
  - `sortable-item.ts` uses `AttributeClaimer` (`RD-73` properties 8 to 10);
  - the imports of `SwitchCore.ts`, `CheckableCore.ts`, `button.ts`, `icon-button.ts`, `ripple.ts` and `useSortable.ts`;
  - `events.ts` deleted, and `fns.ts` keeps `identity`;
  - `parseMs`'s rows move to core, and `tests/core/utils/fns.browser.test.ts`, which holds only them, goes.
- **Rows, in core's browser project:**
  - **`AttributeClaimer`:**
    - a value is written on an element without the attribute, and rewritten while it is still the instance's own;
    - after a consumer removes a claimed attribute, a later `set()` with a string writes it again;
    - a consumer's value present before `set()` isn't written over;
    - `null` removes the own value and leaves a consumer's;
    - a name that `values` doesn't list is left;
    - `release()` removes only the own values;
    - **another writer's change ends the claim:** after a consumer writes the attribute, `set()` with a new value and `release()` both leave the consumer's value. **Witness:** the row fails when the observer is removed;
    - **a change earlier in the same task is seen:** a consumer writes the attribute, then `set()` runs in the same task with another value, and the consumer's value stays. The same with `release()`. **Witness:** the row fails when `set()` doesn't take the pending records first;
    - **the instance's own writes don't end its claim:** after `set({ role: 'button' })` and a microtask, `set({ role: null })` removes it. **Witness:** the row fails when the instance's own records reach the observer.
  - **`useClickActivation`:** a click on the host clicks the target once, its default is prevented, and a listener on the host's parent receives one click, the target's. A click on the target passes unchanged. **Witness:** the first row fails without `stopImmediatePropagation`, because the parent then receives two.
  - **`useFormActivation`:** the rows that `button.ts`'s form behavior has in material-x stay there, and core gets one row on a plain form-associated host for `submit`, `reset` and `button`.
  - **`parseMs`:** `fns.browser.test.ts`'s rows, moved to core's `useCSSProps` rows unchanged.
- **Rows, in material-x:**
  - **`sortable-list.browser.test.ts`'s rows pass unedited,** among them _"should keep the values the consumer set on the handle"_, the tab-stop rows, the description rows, _"should keep the aria-disabled that the page writes on a disabled handle"_ and _"should keep the touch-action that the page writes on a handle after the claim"_.
  - **One new row for `RD-73` property 10:** the item claims `Reorder`, the page sets `aria-labelledby` on the handle, the item is then disabled, and the handle has no `aria-label`. **Witness:** it fails on today's code.
  - **A handle that already has `aria-labelledby` and a consumer's `aria-label`** keeps both.
  - The switch, checkbox, radio, button and icon-button rows pass unedited.
- **Size:** `complete`, every row that imports a moved function and `list/sortable-list` are read before and after. Every other material-x row is the control and stays byte for byte. Core's `.size-limit.json` rows stay within their limits. No new limit is added.
- **Stopping boundary:** the implementer stops and returns if a row of material-x other than the import paths and the new row needs an edit, if `AttributeClaimer`'s rows can't hold in an engine at the floor, or if the move changes the built `custom-elements.json` or `react.d.ts` of material-x beyond module paths.
- **The pull request** is this branch's, so it carries the plan and the two decisions with the implementation. Its description says `Closes #341`. After it opens, the implementer adds _"**Implemented** by #N"_ to `RD-73`'s and `RD-74`'s status sentences ([`documentation.md` §6](../../.agents/docs/documentation.md#a-decisions-status)).

**Dated 2026-11-27 by the implementer: unit 1 is implemented,** on `repo/core-placement-1`, from `2c6a65ad3` with `origin/main` merged, in Chromium (`RD-62`), requested by the coordinator.

- **Core:**
  - `src/utils/AttributeClaimer.ts`: one `MutationObserver` per instance, on every attribute of its element, and the claimed names in a `#private` set. `set()` and `release()` apply the pending records first and drop the records of their own writes, as `sortable-item.ts`'s `write` did.
  - `src/controllers/useClickActivation.ts` and `src/controllers/useFormActivation.ts`, with the bodies of material-x's `events.ts`. `useFormActivation`'s JSDoc names the click that `useClickActivation` cancels.
  - `parseMs` in `src/controllers/useCSSProps.ts`, as a function declaration with the same parameters as `CSSPropParser<number>`.
  - `files.json`, `docs/api.ts` and the README. The build writes the three `exports` entries in `package.json` from `files.json`. The README's _Controllers_ table loses `useAnchor.js` and gains the two controllers and `useCSSProps.js`, which it didn't list. _Utils_ gains a table with `DOM.js` and `AttributeClaimer.js`. `docs/api.ts` also gains `useCSSProps`, which it didn't list, because `parseMs` is documented there.
- **material-x:**
  - `sortable-item.ts`: one `AttributeClaimer` for the control, for the item's lifetime, and one for each handle. A new handle releases the old handle's instance. With a handle, the control's claims end through `set({ tabindex: null, 'aria-description': null })`, because the control's instance lives on. `touch-action` stays in the item with today's rule, as a flag. The handle's `aria-label` is `null` while it has `aria-labelledby` (`RD-73` property 10).
  - The six call sites change only their import. `events.ts` and `tests/core/utils/fns.browser.test.ts` are deleted, and `fns.ts` keeps `identity`.
- **Core rows,** in core's browser project:
  - `tests/utils/AttributeClaimer.browser.test.ts`, 13 rows, those that the unit lists. The removal by another writer and the write of a later `set()` are one row, _"should write a value again after another writer removed it"_.
  - `tests/controllers/useClickActivation.browser.test.ts`, 4 rows. The three properties of a host click are one row each: the target is clicked once, the click is cancelled, and the parent receives only the target's click.
  - `tests/controllers/useFormActivation.browser.test.ts`, 3 rows on a plain form-associated host, for `submit`, `reset` and `button`.
  - `parseMs`'s 13 rows, unchanged, at the end of `tests/controllers/useCSSProps.browser.test.ts`.
- **Core witnesses** ([reading](checks/core-witnesses.txt)), each a mutation of the module, restored after:
  - the observer's callback disowns nothing: _"should keep that writer's value on a later set"_ and _"on release"_ fail;
  - `set()` and `release()` don't take the pending records first: the two same-task rows fail;
  - the instance's own records reach the observer: _"should keep the claim after its own writes"_ fails, and so do the rewrite, `null` and `release` rows, which also need the claim;
  - no `stopImmediatePropagation`: _"should let the host's parent receive only the target's click"_ fails.
- **material-x rows,** in `tests/list/sortable-list.browser.test.ts`, _handle semantics_:
  - _"should remove its Reorder label at an update after the handle gains aria-labelledby"_, on a button item, disabled after the handle gains `aria-labelledby`. **Witness** ([reading](checks/sortable-label-witness.txt)): with `2c6a65ad3`'s `sortable-item.ts`, it fails, reading `aria-label` present.
  - _"should keep the consumer's aria-label and aria-labelledby on the handle"_. It passes on today's code too.
  - No other row is edited. The file's 225 rows pass.
- **Checks:** core's tests (423) pass. material-x's `browser` (1,438), `spec` (1,399, 2 expected failures) and `node` (38) projects pass in Chromium. Format, lint and typecheck are clean in both packages. Firefox and WebKit are read from CI.
- **Stopping boundary:** not reached. No material-x row other than the new ones is edited. The built `custom-elements.json` and `react.d.ts` are byte-identical before and after.
- **Size** ([reading](checks/size.txt)), Brotli bytes, before and after:
  - `complete`: 26,920 → 26,931 (+11). `list/sortable-list`: 10,045 → 10,042 (−3).
  - The rows that import a moved function move by −25 to +19.
  - The seven controls, which reach none of the changed modules, are unchanged: `card`, `icon`, `list`, `list-item`, `slider`, `multiline-text-field` and `top-app-bar`.
  - Core's `element` (277, limit 340) and `emitter` (198, limit 210) are unchanged. No limit is added.

#### Ruling on the feature proof, 2026-11-29

**By the architect, on [the feature proof of #345](../reviews/core-placement-1/feature-proof-claude.md)** at `6f35b2f1a`, which reviews `bc7336894`, relayed by the coordinator. Its verdict stands: the moves meet `RD-74`, and `sortable-item.ts` meets `RD-73` properties 8 to 10. **Ready for an implementer,** on this branch and in #345. **Size: small.** No public signature changes, and nothing here goes beyond what the owner approved.

- **`fp-2`: the implementation is fixed, and property 4 isn't narrowed.** `AttributeClaimer` is for elements that a consumer passes, and a consumer's custom element that rewrites its own semantics in reaction to an attribute is the case the claim rule exists for. A narrowed property 4 would make a public core class write over a consumer's value whenever the write happens to be synchronous. [`RD-73`](../decisions/RD-73.md) is amended in place, not substantively: property 4 names the reaction as another writer, and property 10 names the item's correction. **Required property:** a write or removal that the element makes inside the instance's own write ends the claim, and the instance's next write in the same `set()` or `release()` sees it. **Rows,** in `tests/utils/AttributeClaimer.browser.test.ts`, on a custom element whose `attributeChangedCallback` writes `role="note"` when its `aria-disabled` becomes `true`, after the instance has claimed `role="button"`:
  - **a later `set()`:** `set({ 'aria-disabled': 'true' })`, then `set({ role: 'button' })`, and `role` stays `note`;
  - **`release()`:** after the same reaction, `release()` leaves `role="note"`;
  - **the same `set()`:** `set({ 'aria-disabled': 'true', role: 'button' })` in one call, and `role` stays `note`.
  - **Witness:** each row fails with `bc7336894`'s `AttributeClaimer.ts`. The probe's readings show the first two failing in the three engines ([probes](../reviews/core-placement-1/checks/probes.txt), section 1), and the third is read from the code: the loop's `role` write sees its own claim and writes over `note`. The third also refuses a fix that sorts the records only after `run()`, which would end the claim but still write over the value.
  - The probe's control row, where the same `aria-disabled` comes from outside `set()`, may be kept, and the existing 13 rows pass unedited.
- **`fp-1`: [`RD-74`](../decisions/RD-74.md) is amended in place, not substantively.** Its _Why_ and its _Not adopted_ rested on the guard skipping `useClickActivation`'s cancelled host click, and that click never reaches `useFormActivation`. The move stands on `RD-75` property 1, under which `useFormActivation` is universal by itself, and on the owner's Q2 (a). Q2's recommendation gave the false reason too, but its first item doesn't depend on it, so no question returns to the owner. **Required property:** `useFormActivation`'s JSDoc and its comment on the guard state what amended property 1 says. The cancelled host click doesn't reach the listener, because `useClickActivation` stops it at the host, and the control's click that replaces it does. The guard skips a click whose default was already prevented, such as a consumer's cancel. `useClickActivation`'s own row, _"should let the host's parent receive only the target's click"_, already witnesses the stop. No row is added for the two together: with the stop removed, the guard still keeps one submission, so no single mutation would fail it.
- **`fp-3`: one row is added.** **Required property:** a click whose default a consumer prevented before `useFormActivation`'s listener runs submits nothing. **Row,** in `tests/controllers/useFormActivation.browser.test.ts`, on the plain form-associated host with the default `type`: a consumer's click listener on the host, added before the host connects, prevents the default, and the form receives no `submit`. **Witness:** the row fails without the `defaultPrevented` guard (the proof's `f5`, which fails the probe's third row in the three engines).
- **Status:** after the fix is pushed, the implementer adds _"**Implemented** by #345"_ to the amendment paragraph of `RD-73` and of `RD-74`. The decisions' own sentences stay as written.
- **Checks:** core's suite and material-x's `sortable-list`, `button` and `icon-button` rows in Chromium, the three witnesses, `size` before and after for `complete` and `list/sortable-list`, and format, lint and typecheck in core. The proof's recheck reads the new rows in the three engines.
- **Stopping boundary:** the implementer stops and returns if a material-x row needs an edit, if property 4's reaction can't hold in an engine at the floor, or if the fix changes `AttributeClaimer`'s signature.

**Dated 2026-11-29 by the implementer: the ruling is implemented,** on `repo/core-placement-1`, from `d18c65456`, requested by the coordinator ([readings](checks/feature-proof-remediation.txt)). No stop applied: no material-x row changed, the reaction holds in Chromium, Firefox and WebKit, and `AttributeClaimer`'s signature is unchanged.

- **`fp-2`:** after each of its own writes and removals, `AttributeClaimer` takes the pending records. The first is the write's own, and each other is the element's reaction, which ends that attribute's claim before the next write. The three rows are in `tests/utils/AttributeClaimer.browser.test.ts`, and each fails with `bc7336894`'s `AttributeClaimer.ts` in the three engines, the third included. The 13 rows before them pass unedited.
- **`fp-1`:** `useFormActivation`'s JSDoc and its comment on the guard say what `RD-74` property 1 says.
- **`fp-3`:** the row is in `tests/controllers/useFormActivation.browser.test.ts`, and it fails without the `defaultPrevented` guard in the three engines.
- **Checks,** in Chromium: core's suite, 427 rows, and material-x's `sortable-list` and `button` files, with the icon-button rows, 374 rows. Format, lint and typecheck in core.
- **Size,** Brotli: `list/sortable-list` 10042 → 10051 (+9), `complete` 26931 → 26975 (+44). No row is over its limit.

#### Ruling on the recheck, 2026-11-29

**By the architect, on [the recheck of #345](../reviews/core-placement-1/recheck-claude.md)** at `4eaad29e5`, which reads `fd3212b16`, relayed by the coordinator. Its verdict stands: the remediation implements the ruling above, and the code holds `RD-73` property 4 in the three engines. **Ready for an implementer,** on this branch and in #345. **Size: small.** Two rows and no source. No decision changes: property 4 already names the instance's own removals and the element's reaction to one, and only its rows were missing.

- **`recheck-1`: two rows are added,** in `tests/utils/AttributeClaimer.browser.test.ts`, as the recheck's [probe](../reviews/core-placement-1/probes/claimer-removal.browser.test.ts.txt) has them. **Required property:** a row fails, in the three engines, when the instance doesn't take the records after its own removal.
  - **A write after the instance's own removal stays its own** (the probe's P1). On a plain element, after `set({ 'aria-disabled': 'true' })`: `set({ 'aria-disabled': null, role: 'button' })`, then `set({ role: 'link' })`, and `role` is `link`.
  - **The element's reaction to the instance's removal ends the claim later in the same `set()`** (P2). On a custom element whose `attributeChangedCallback` writes `role="note"` when its `aria-disabled` is removed, after `set({ 'aria-disabled': 'true', role: 'button' })`: `set({ 'aria-disabled': null, role: 'link' })`, and `role` stays `note`. It is the removal's counterpart of the ruling above's _"the same `set()`"_ row, which reacts to a write.
  - **Witness:** each row fails without the `#disownReactions()` call after `#remove`'s `removeAttribute` (the recheck's M2), in Chromium, Firefox and WebKit ([readings](../reviews/core-placement-1/checks/recheck.txt), section 3). P1 is the row that the required property asks for: it fails under M2 with no reaction at all. P2 is kept with it because nothing else reads property 4's reaction to a removal.
  - The 16 existing rows pass unedited. The new rows reuse the file's helpers and its custom element where they fit, and add one element class for P2's reaction.
- **Re-entrancy: nothing is owed.** An `attributeChangedCallback` that calls the same instance's `set()` would disown the outer write's own record, as the recheck says. That callback belongs to the element whose attributes the instance claims, which is the consumer's, and the instance is a private object of the component that writes, so the consumer's code can't reach it. The component's own code could call it only from a reaction to its own write, which is recursion that the component writes for itself. So the state doesn't arise under correct use: the class's JSDoc already says that it writes on _"an element that someone else owns"_, and `CONTRIBUTING.md` §1.1's gate (a) stops there. No caller does it, so no property, row or JSDoc sentence is added for it. If a caller ever needs it, that is a decision then.
- **Status:** `RD-73`'s and `RD-74`'s sentences don't change. The rows guard what `fd3212b16`'s status already says is implemented by #345.
- **Checks:** core's suite in Chromium, and the witness, M2, in Chromium. Format, lint and typecheck in core. The rows' Firefox and WebKit runs are CI's. Size doesn't change, because no source changes.
- **Stopping boundary:** the implementer stops and returns if either row fails unmutated in an engine, or if a row needs a source change.

### Unit 2 — the rule in `architecture.md`

On its own branch from `origin/main`, by the architect, after Q1's answer, with its own pull request. **Size: small,** Markdown only. It writes `CP-D2` and mints it. It may merge before or after unit 1. **Done 2026-11-27:** `repo/core-placement-rule-1`, #342, which mints `CP-D2` as `RD-75`.

### Unit 3 — the workarounds, only under Q1 (b) or (c)

Not planned until the answer. Under (b) it needs a build decision for core, and so it is a plan of its own. **Not needed:** the owner answered Q1 with (a).

## Not adopted

The alternatives that lost are under each decision's _Not adopted_: [`RD-73`](../decisions/RD-73.md)'s for `AttributeClaimer`, [`RD-74`](../decisions/RD-74.md)'s for the moves, and `RD-75`'s for the workarounds, with Q1's (b) and (c).
