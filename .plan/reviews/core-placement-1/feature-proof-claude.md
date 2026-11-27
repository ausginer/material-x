# Feature proof of #345: `AttributeClaimer` (`RD-73`) and the moves to `@ydinjs/core` (`RD-74`)

**Unfinished: paused 2026-11-27 at the owner's direction,** relayed by the coordinator, at a clean point. It has no verdict yet, and it isn't pushed. The two findings under _Candidate findings_ aren't confirmed: their probes are written and haven't run. [_What remains_](#what-remains) lists what is left to do before the verdict.

- **Reviewed:** `repo/core-placement-1` at `bc7336894`, by Mx Implementer, closing #341. The implementation is `f207ab0a2`, and `bc7336894` changes only records.
- **Contract:** [the plan](../../core-placement-1/core-placement-plan.md)'s _Unit 1_, its stopping boundary and the implementer's dated note; [`RD-73`](../../decisions/RD-73.md); [`RD-74`](../../decisions/RD-74.md); `RD-75`, which merged as #342 (`29d323668`) during this review. `RD-62` decides the engines, and `RD-68` the status sentences.
- **Engines:** Chromium runs locally. Firefox and WebKit's unmutated pass is read from CI. The mutations of `RD-62` property 5 run locally in each engine.

## Verified so far

- **CI, `verify` run 46067148662 on `bc7336894`:** a full run (the `[noci]` head didn't reduce it), and it passed. In the `firefox` and `webkit` jobs, these files pass: core's `AttributeClaimer` (13), `useClickActivation` (4), `useFormActivation` (3) and `useCSSProps` (27, which is 14 rows plus `parseMs`'s 13). In material-x, `sortable-list` (225, of which 14 are skipped by the file's existing engine conditions), `button`, `SwitchCore`, `CheckableCore`, `ripple`, `checkbox` and `radio` also pass.
- **Locally in Chromium, unmutated:** core's suite passes (423 rows, after a rebuild of core). material-x's nine affected files pass (477 rows): `sortable-list`, `button`, `SwitchCore`, `split-button`, `ripple`, `CheckableCore`, `checkbox`, `radio` and `list-item`.
- **The built `custom-elements.json` and `react.d.ts` of material-x are byte-identical.** They were built at `f2969dd70`, which is the base with `origin/main` merged, and at `bc7336894`, and compared with `cmp`. Both packages were then rebuilt at `bc7336894`.
- **The moves keep their bodies:**
  - `useClickActivation`'s body is the same as in `2c6a65ad3`'s `events.ts`.
  - `useFormActivation`'s body is the same too, and its JSDoc gains one sentence (_Candidate findings_, `fp-1`).
  - `parseMs` is a function declaration with `CSSPropParser<number>`'s parameters, and its body is unchanged.
  - Its 13 rows are the same text as the deleted `fns.browser.test.ts`.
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
  - It is a class in its own module, with `#private` state.
  - It takes `new AttributeClaimer(element)`.
  - `set()` follows the rule for a string, for `null` and for an unlisted name.
  - Another writer's write or removal disowns the attribute, through the observer, or through `takeRecords()` when it happened in the same task.
  - A removal leaves the attribute absent, so a later `set()` writes it again: the row _"should write a value again after another writer removed it"_.
  - `release()` removes only the own values and disconnects the observer.
  - The JSDoc states the reverse of `setOwnARIA`.
  - The one gap found is `fp-2`.
- **`sortable-item.ts`, read against `RD-73` properties 8 to 10 and against the code at `2c6a65ad3`:**
  - There is one claimer for the control for the item's lifetime, and one for each handle. A new handle releases the old one first.
  - `touch-action` stays in the item, with the same rule.
  - A handle ends the control's claims through `set({ tabindex: null, 'aria-description': null })`, the only two names that the control ever claims, so this is equivalent to the old `release(control)`.
  - `aria-label` is `null` while the handle has `aria-labelledby`.
  - No other change of behaviour was found:
    - The observer now watches every attribute, but a record for a name that the claimer doesn't own deletes nothing.
    - Each claimer takes its own pending records, while `write` took the records of both elements at once. No write on one element changes the other.
    - `update` isn't called after `release`: `ListItemCore` clears it, and `state.disconnect()` drops pending records.
  - No existing row of `sortable-list.browser.test.ts` is edited. The diff only adds the two rows.
- **Status sentences (`RD-68`, `documentation.md` §6):** `RD-73` and `RD-74` each keep _"**Unimplemented.** … ready for an implementer."_ and add _"**Implemented** by #345."_, which is the rule's form: _"The sentence that it follows stays as written."_ They name no branch and no merge.
- **The PR description** says `Closes #341` and has no session link. The implementing commits have no `Claude-Session` trailer.
- **The branch merges cleanly with `origin/main` at `b8b21286f`** (`git merge-tree`).

## Mutations

The runner is [`probes/mutate.ts.txt`](probes/mutate.ts.txt). Each mutation is a replacement that applies exactly once, followed by a run of the affected rows, and then the file is restored. The slot's tree was clean after every series.

- **Core, in the three engines** ([reading](checks/core-mutations.txt)). The runs cover the four core rows files. Every mutation fails the same rows in Chromium, Firefox and WebKit:
  - `c1`, the observer's callback disowns nothing: 2 rows fail. `c2`, no pending records first: 2. `c3`, the instance's own records reach the observer: 4. These match the implementer's [record](../../core-placement-1/checks/core-witnesses.txt).
  - `c4`, a value that is present before the claim is written over: 4. `c5`, `null` removes another writer's value: 1. `c6`, an own value isn't rewritten: 1. `c7`, `set()` removes own names that `values` doesn't list: 1.
  - **`c8`, `release()` doesn't disconnect: survives,** in each engine. It is equivalent: after `release()`, `#owned` is empty, and the observer's only effect is to delete from it. The difference is the instance's lifetime, which property 5 states and no row can observe.
  - `a1`, no `stopImmediatePropagation`: 1 row fails, which matches the implementer. `a2`, no `preventDefault`: 1. `a3`, no host-origin check: 3. `a4`, the target isn't clicked: 2.
  - `f1`, no `requestSubmit`: 1. `f2`, the host isn't the submitter: 1. `f3`, no `reset`: 1. `f4`, `type="button"` submits: 1. `f6`, the default type is `button`: 1.
  - **`f5`, no `defaultPrevented` guard in `useFormActivation`: survives** in each engine (`fp-1`).
  - `p1`, `parseMs`'s `ms` is case-sensitive: 2.
- **`sortable-item.ts`, in Chromium only so far** ([reading](checks/mx-mutations-chromium.txt)). The runs cover `sortable-list.browser.test.ts`, and each mutation fails at least one row:
  - `s1`, `aria-label` isn't claimed while the handle has `aria-labelledby`, which is `2c6a65ad3`'s form: 1 row fails, the new one. This matches the implementer's [witness](../../core-placement-1/checks/sortable-label-witness.txt).
  - `s2`, `aria-label` ignores `aria-labelledby`: 1.
  - `s3`, `touch-action` is removed whatever its value: 1. `s4`, it is written over the page's value: 2. `s5`, a disabled handle keeps it: 2.
  - `s6`, a new handle doesn't release the old one: 2. `s7`, a handle doesn't end the control's claims: 3.
  - `s8`, `release` doesn't release the control: 4, when rerun alone, because its first run gave no report. `s9`, `release` doesn't release the handle: 1.
- **The implementer's Chromium record, read and not repeated:** the size readings ([`checks/size.txt`](../../core-placement-1/checks/size.txt)). Every mutation that the implementer names is repeated above.

## Candidate findings, not confirmed

Each one needs its probe's run before it is a finding. Their tiers are provisional.

- **`fp-1`, provisionally B.** `useFormActivation`'s JSDoc says that a click whose default was prevented _"includes the host click that `useClickActivation` cancels"_. `RD-74`'s _Why_ also rests on that click: _"the two are one sequence"_.
  - **The reading:** `useClickActivation` calls `stopImmediatePropagation()` in a capture listener on the host. A host-targeted click runs its capture listeners at the target first, so the host's non-capture listener, which is `useFormActivation`'s, would never receive that click.
  - **What survives:** the guard then only covers a click that a consumer cancelled before `useFormActivation`'s listener runs. No core row covers that (`f5` survives in each engine), and no material-x row was found: the `preventDefault` calls in `button.browser.test.ts` are on `submit`. Also, no material-x component uses both controllers: `button.ts` and `icon-button.ts` use only `useFormActivation`.
  - **The probe:** [`probes/activation-sequence.browser.test.ts.txt`](probes/activation-sequence.browser.test.ts.txt). It records the clicks that reach `useFormActivation`'s listener on a host with both controllers, in both registration orders, and isn't run yet. If it confirms the reading, the JSDoc misleads a consumer of public core API (B), and `RD-74`'s reason goes to the architect. The move itself stands on the owner's answer to Q2.
  - **On the coordinator's question whether `useFormActivation` needs a witness:** its three rows each fail when their mechanism is removed (`f1` to `f4`, `f6`), and the plan names no witness for them. The guard is the exception, as above.
- **`fp-2`, provisionally A, inherited.** `#write` drops every record made during `run()` as the instance's own.
  - **The reading:** a consumer's custom element whose `attributeChangedCallback` writes an attribute that the claimer owns does so synchronously inside `set()`, through the custom-element reaction. Its value is then counted as the instance's own, so a later `set()` writes over it and `release()` removes it. That contradicts `RD-73` property 4 and the class's JSDoc, _"It stays the instance's own until anyone else writes or removes that attribute"_.
  - **Where it comes from:** `sortable-item.ts`'s `write` did the same at `2c6a65ad3`, so material-x's behaviour doesn't change. The rule is now public core API, for any design system.
  - **The probe:** [`probes/claimer-reaction.browser.test.ts.txt`](probes/claimer-reaction.browser.test.ts.txt), with a control row where the same write comes from outside `set()`. It isn't run yet.

## What remains

1. **The `sortable-item.ts` mutations `s1` to `s9` in Firefox and WebKit:** `node mutate.ts firefox mx`, then `webkit`. The runner's command for `mx` must select `--project "browser*"`, because outside Chromium the project is `browser/<engine>`. The paused run used the old filter and produced nothing.
2. **The two probes,** each copied into `packages/core/tests/`, run in Chromium, Firefox and WebKit, and removed. Then confirm or drop `fp-1` and `fp-2`, and assign their tiers.
3. **`f5` against material-x's rows:** core rebuilt with the mutation, then `button.browser.test.ts`, `SwitchCore` and `CheckableCore` in the three engines, and core rebuilt clean.
4. **The size rows at `bc7336894`** (`aube exec just size` in material-x), compared with the implementer's _after_ column.
5. The verdict. Then format the record with oxfmt, commit and push `HEAD:repo/core-placement-1`.

**Scratch:** the probe copies are in this record. Nothing else of this review is in the slot, and `packages/*/src` is unmodified.