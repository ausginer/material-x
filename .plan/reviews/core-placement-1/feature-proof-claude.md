# Feature proof of #345: `AttributeClaimer` (`RD-73`) and the moves to `@ydinjs/core` (`RD-74`)

**Verdict: the moves meet `RD-74`, and `sortable-item.ts` meets `RD-73` properties 8 to 10, but `AttributeClaimer` breaks `RD-73` property 4 for a write that the element itself makes in reaction to the claimer's write.** The bodies move unchanged, the public surface lists the three modules, the built manifest and React types are byte-identical, and the size rows reproduce the implementer's byte for byte. Every mutation of a required mechanism fails the same rows in Chromium, Firefox and WebKit. **Three findings:**

- `fp-2`, tier A, is the implementer's, against property 4. It is inherited from `2c6a65ad3`'s `sortable-item.ts`, and it is now public core API.
- `fp-1`, tier B, goes to the architect: `RD-74` property 1 requires a JSDoc sentence that is false in the three engines, and the decision's _Why_ rests on it.
- `fp-3`, tier C, goes to the architect: the plan names no row for the one path where `useFormActivation`'s guard has an effect.

**`verify` passed on the head:** run [46067148662](https://github.com/ausginer/material-x/actions/runs/46067148662), in full despite the `[noci]` subject, with `chromium`, `firefox` and `webkit` green.

- **Reviewed:** `repo/core-placement-1` at `bc7336894`, by Mx Implementer, closing #341. The implementation is `f207ab0a2`, and `bc7336894` changes only records. Paused at `f8671a9dc` on 2026-11-27, at the owner's direction, and finished on 2026-11-29 on the same tree.
- **Contract:** [the plan](../../core-placement-1/core-placement-plan.md)'s _Unit 1_, its stopping boundary and the implementer's dated note; [`RD-73`](../../decisions/RD-73.md); [`RD-74`](../../decisions/RD-74.md); `RD-75`, which merged as #342 (`29d323668`) during this review. `RD-62` decides the engines, and `RD-68` the status sentences.
- **Engines:** Chromium runs locally. Firefox and WebKit's unmutated pass is read from CI. The mutations of `RD-62` property 5 and the probes run locally in each engine, one at a time.
- **Not merged with `origin/main`.** The pull request is behind by three commits: `aca446b94` and `29d323668`, which change only records, and `b8b21286f`, `@ydinjs/mutator`. None of them touches a file this unit changes, and the branch merges cleanly (`git merge-tree` with `b8b21286f`). This proof doesn't depend on them.

## Scope

**Covered:** the diff `f2969dd70..bc7336894`. That is `AttributeClaimer`, `useClickActivation`, `useFormActivation` and `parseMs` in core, their rows, `files.json`, `docs/api.ts` and the README, `sortable-item.ts` and its two new rows, the six call sites, the deleted `events.ts` and `fns.browser.test.ts`, the status sentences of `RD-73` and `RD-74`, and the pull request's description.

**Not covered:** visual rows, which are CI's. The whole suite in Firefox and WebKit, which is CI's run, as above. material-x components other than the nine affected files.

## Verified

- **CI, `verify` run 46067148662 on `bc7336894`:** the `firefox` and `webkit` jobs pass these core files: `AttributeClaimer` (13 rows), `useClickActivation` (4), `useFormActivation` (3) and `useCSSProps` (27, which is 14 rows plus `parseMs`'s 13). In material-x they pass `sortable-list` (225, of which 14 are skipped by the file's existing engine conditions), `button`, `SwitchCore`, `CheckableCore`, `ripple`, `checkbox` and `radio`.
- **Locally in Chromium, unmutated:** core's suite passes (423 rows, after a rebuild of core). material-x's nine affected files pass (477 rows): `sortable-list`, `button`, `SwitchCore`, `split-button`, `ripple`, `CheckableCore`, `checkbox`, `radio` and `list-item`.
- **The built `custom-elements.json` and `react.d.ts` of material-x are byte-identical** at `f2969dd70`, the base with `origin/main` merged, and at `bc7336894` (`cmp`).
- **The size rows reproduce** ([reading](checks/size.txt)). Every material-x row and core's two rows equal the _after_ column of the implementer's [record](../../core-placement-1/checks/size.txt), and none is over its limit.
- **The moves keep their bodies:**
  - `useClickActivation`'s body is the same as in `2c6a65ad3`'s `events.ts`.
  - `useFormActivation`'s body is the same too, and its JSDoc gains the sentence that `RD-74` property 1 asks for (`fp-1`).
  - `parseMs` is a function declaration with `CSSPropParser<number>`'s parameters, and its body is unchanged. Its 13 rows are the same text as the deleted `fns.browser.test.ts`.
  - The six call sites change only their import.
  - No re-export is left: nothing in the tree outside `.plan/` names `utils/events` or `fns.browser`.
  - `fns.ts` keeps `identity`.
  - The three workarounds stay in material-x's `src/core` (`RD-75` property 4).
- **The public surface (`RD-73` property 7, `RD-74` property 6):**
  - `files.json`, the `exports` that the build writes in `package.json`, and `docs/api.ts` each list the three modules.
  - `docs/api.ts` also gains `useCSSProps`, where `parseMs` is documented.
  - The README's _Controllers_ table loses `useAnchor.js` and gains the two controllers and `useCSSProps.js`. A _Utils_ table with `DOM.js` and `AttributeClaimer.js` is new.
  - Both additions beyond the brief are what property 7 and property 6 need, since _Utils_ had no table to hold a row and `parseMs` needs a documented module.
- **`AttributeClaimer`, read against `RD-73` properties 1 to 6:**
  - It is a class in its own module, with `#private` state, and it takes `new AttributeClaimer(element)`.
  - `set()` follows the rule for a string, for `null` and for an unlisted name.
  - Another writer's write or removal disowns the attribute, through the observer, or through `takeRecords()` when it happened in the same task.
  - A removal leaves the attribute absent, so a later `set()` writes it again: the row _"should write a value again after another writer removed it"_.
  - `release()` removes only the own values and disconnects the observer.
  - The JSDoc states the reverse of `setOwnARIA`.
  - The one exception is `fp-2`.
- **`sortable-item.ts`, read against `RD-73` properties 8 to 10 and against the code at `2c6a65ad3`:**
  - There is one claimer for the control for the item's lifetime, and one for each handle. A new handle releases the old one first.
  - `touch-action` stays in the item, with the same rule.
  - A handle ends the control's claims through `set({ tabindex: null, 'aria-description': null })`. Those are the only two names that the control ever claims, so this is equivalent to the old `release(control)`.
  - `aria-label` is `null` while the handle has `aria-labelledby`.
  - No other change of behaviour was found:
    - The observer now watches every attribute, but a record for a name that the claimer doesn't own deletes nothing.
    - Each claimer takes its own pending records, while `write` took the records of both elements at once. No write on one element changes the other.
    - `update` isn't called after `release`: `ListItemCore` clears it, and `state.disconnect()` drops pending records.
  - No existing row of `sortable-list.browser.test.ts` is edited. The diff only adds the two rows.
- **Status sentences (`RD-68`, `documentation.md` §6):** `RD-73` and `RD-74` each keep _"**Unimplemented.** … ready for an implementer."_ and add _"**Implemented** by #345."_, which is the rule's form: _"The sentence that it follows stays as written."_ They name no branch and no merge.
- **The pull request's description** says `Closes #341` and has no session link. The implementing commits have no `Claude-Session` trailer.

## Mutations

The runner is [`probes/mutate.ts.txt`](probes/mutate.ts.txt). Each mutation is a replacement that applies exactly once, followed by a run of the affected rows, and then the file is restored. The slot's tree was clean after every series.

**Every mutation below was repeated in the three engines.** Each one removes the mechanism of a required property, touches custom-element timing, focus or forms, where engines differ, or survived. Each fails the same rows in Chromium, Firefox and WebKit, or survives in all three. **None is read only from the implementer's record:** every mutation that the [core witnesses](../../core-placement-1/checks/core-witnesses.txt) and the [sortable witness](../../core-placement-1/checks/sortable-label-witness.txt) name is in the series.

- **Core** ([reading](checks/core-mutations.txt)), over the four core rows files:
  - `c1`, the observer's callback disowns nothing: 2 rows fail. `c2`, no pending records first: 2. `c3`, the instance's own records reach the observer: 4. These match the implementer's record.
  - `c4`, a value that is present before the claim is written over: 4. `c5`, `null` removes another writer's value: 1. `c6`, an own value isn't rewritten: 1. `c7`, `set()` removes own names that `values` doesn't list: 1.
  - **`c8`, `release()` doesn't disconnect: survives,** and it is equivalent. After `release()`, `#owned` is empty, and the observer's only effect is to delete from it. The difference is the instance's lifetime, which property 5 states and no row can observe.
  - `a1`, no `stopImmediatePropagation`: 1 row fails, which matches the implementer. `a2`, no `preventDefault`: 1. `a3`, no host-origin check: 3. `a4`, the target isn't clicked: 2.
  - `f1`, no `requestSubmit`: 1. `f2`, the host isn't the submitter: 1. `f3`, no `reset`: 1. `f4`, `type="button"` submits: 1. `f6`, the default type is `button`: 1.
  - **`f5`, no `defaultPrevented` guard in `useFormActivation`: survives,** and it isn't equivalent (`fp-3`). It also survives material-x's `button.browser.test.ts` and `SwitchCore.browser.test.ts` in the three engines, with core rebuilt with it ([reading](checks/f5-material-x.txt)).
  - `p1`, `parseMs`'s `ms` is case-sensitive: 2.
- **`sortable-item.ts`**, over `sortable-list.browser.test.ts` ([Chromium](checks/mx-mutations-chromium.txt), [Firefox](checks/mx-mutations-firefox.txt), [WebKit](checks/mx-mutations-webkit.txt)):
  - `s1`, `aria-label` isn't claimed while the handle has `aria-labelledby`, which is `2c6a65ad3`'s form: 1 row fails, the new one. This matches the implementer's witness.
  - `s2`, `aria-label` ignores `aria-labelledby`: 1.
  - `s3`, `touch-action` is removed whatever its value: 1. `s4`, it is written over the page's value: 2. `s5`, a disabled handle keeps it: 2.
  - `s6`, a new handle doesn't release the old one: 2. `s7`, a handle doesn't end the control's claims: 3.
  - `s8`, `release` doesn't release the control: 4. In Chromium it was rerun alone, because its first run gave no report. `s9`, `release` doesn't release the handle: 1.

## Probes

Each was copied into `packages/core/tests/`, run in the three engines, one at a time, and removed ([reading](checks/probes.txt)).

- [`probes/claimer-reaction.browser.test.ts.txt`](probes/claimer-reaction.browser.test.ts.txt), for `fp-2`: its two rows fail in each engine, and its control row passes.
- [`probes/activation-sequence.browser.test.ts.txt`](probes/activation-sequence.browser.test.ts.txt), for `fp-1` and `fp-3`: its three rows pass in each engine. With `f5` applied, its third row fails in each engine, and the first two pass.

## Findings

### `fp-2` — tier A: a write that the element makes in its own `attributeChangedCallback` stays the claimer's own, so a later `set()` writes over it and `release()` removes it

- **Finding:** `#write` (`AttributeClaimer.ts:99`) drops every record made during `run()` as the instance's own (line 102). A custom element's `attributeChangedCallback` runs synchronously inside the claimer's `setAttribute`, as a custom-element reaction, so an attribute that it writes there is dropped with the claimer's own record. If the claimer owns that attribute, it keeps owning it.
- **Current behaviour / contract:** an element writes `role="note"` when its `aria-disabled` becomes `true`. The claimer owns `role="button"`, then sets `aria-disabled`. The element's `role` reads `note`. A later `set({ role: 'button' })` writes `button` over it, and `release()` removes it, so `role` reads `null`. When the same `aria-disabled` write comes from outside `set()`, the claim ends and `note` stays. `RD-73` property 4: _"The claim ends when anyone else writes or removes the attribute. After another writer's value, `set()` leaves it, and `release()` doesn't remove it."_ The class's JSDoc says the same (line 6).
- **Why it is a problem:** a correctly integrated consumer observes its own element's value written over or removed. That consumer is one that passes a custom element whose semantics react to an attribute the claimer writes. The class is now public core API for any design system. In material-x, `sortable-item.ts` at `2c6a65ad3` dropped the same records in its `write` (lines 138 and 140), so `mx-sortable-item`'s behaviour doesn't change.
- **Evidence:** [probes](checks/probes.txt), section 1: _"expected [ 'note', 'button' ] to strictly equal [ 'note', 'note' ]"_ and _"expected null to be 'note'"_ in Chromium, Firefox and WebKit. The control row passes in each.
- **Required property:** `RD-73` property 4 holds for every writer other than the instance, including the element's own reaction to the instance's write. If the architect narrows property 4 instead, the property and the JSDoc state which writers end a claim.

### `fp-1` — tier B, routed to the architect: `useFormActivation`'s JSDoc says that its guard skips the host click that `useClickActivation` cancels, and that click never reaches it

- **Finding:** `useClickActivation` calls `stopImmediatePropagation()` in a capture listener on the host (`useClickActivation.ts:30`). A capture listener at the target runs before the target's non-capture listeners. So the cancelled host click never reaches `useFormActivation`'s listener, whichever controller is registered first. Only the target's click reaches it, and that click isn't prevented.
- **Current behaviour / contract:** the JSDoc (`useFormActivation.ts:14`) says: _"A click whose default was prevented does nothing: that includes the host click that `useClickActivation` cancels and replaces with its control's click."_ The comment at line 25 says the same: _"Skip the suppressed host-origin click"_. `RD-74` property 1 requires the sentence: _"its JSDoc names the click that `useClickActivation` cancels"_. Its _Why_ rests on it: _"`useFormActivation` skips a click whose default was prevented, which is the host click that `useClickActivation` cancels, so the two are one sequence and move together."_ The plan's description of `useFormActivation` says the same. The implementer wrote what the decision asked for.
- **Why it is a problem:** public core API describes a dependency between two controllers that doesn't exist. An integrator composing them would believe the guard protects the form from the host click. In fact `stopImmediatePropagation` does, and the guard matters only for a click that a consumer cancelled (`fp-3`). The decision's reason for moving `useFormActivation` with `useClickActivation` doesn't hold as written. The move itself stands on the owner's answer to Q2 (a), which doesn't depend on that reason.
- **Evidence:** [probes](checks/probes.txt), section 1: `activation-sequence`'s rows 1 and 2 pass in Chromium, Firefox and WebKit. They record exactly one click at `useFormActivation`'s listener, the target's, not prevented, and one submission, for both registration orders.
- **Required property:** `RD-74` and `useFormActivation`'s JSDoc state which clicks its guard skips as the three engines dispatch them.

### `fp-3` — tier C, routed to the architect: no row covers the one path where `useFormActivation`'s guard has an effect

- **Finding:** with the `defaultPrevented` guard removed (`f5`), every row in core and material-x passes in the three engines. The mutation isn't equivalent. A consumer's click listener, added before the host connects, runs before `useFormActivation`'s and cancels the click, and the form then submits.
- **Current behaviour / contract:** the code is right. Unmutated, that click submits nothing. The JSDoc documents it: _"A click whose default was prevented does nothing"_. The plan's _Rows, in core's browser project_ names one core row each for `submit`, `reset` and `button`, and material-x's existing form rows. None of them cancels a click, and no witness is named for the guard. In material-x, the `preventDefault` calls in `button.browser.test.ts` are on `submit`, and `SwitchCore`'s cancelled-click row is on a host without `useFormActivation`.
- **Why it is a problem:** a documented property of public core API has no row. A later edit could remove the guard, and no row would refuse it. The contract asks for no such row, so this is the plan's gap and not the implementer's.
- **Evidence:** [mutations](checks/core-mutations.txt) `f5` in the three engines. [material-x under `f5`](checks/f5-material-x.txt): 73 rows pass in Chromium and WebKit, and 72 pass plus the `RF-33` expected fail in Firefox, the same as unmutated. [Probes](checks/probes.txt), section 2: the third row passes unmutated and fails under `f5` in each engine, with _"expected 1 to be +0"_.
- **Required property:** a row fails when `useFormActivation` acts on a click whose default a consumer prevented.

## Next

- **`fp-2`:** to Mx Implementer, against `RD-73` property 4. If the property is to be narrowed instead, that is the architect's call first.
- **`fp-1` and `fp-3`:** to Mx Architect, for `RD-74` property 1, its _Why_, and the plan's rows for `useFormActivation`.
- **Acceptance** waits for `fp-2` to be ruled and, if it is fixed, a recheck of `AttributeClaimer` and its rows in the three engines.

**Scratch:** the probe copies are in this record. The runner's outputs are in this session's scratchpad, and their contents are in `checks/`. Nothing of this review is left in the slot outside `.plan/reviews/core-placement-1/`, and `packages/*/src` is unmodified. Core and material-x are built from `bc7336894`.
