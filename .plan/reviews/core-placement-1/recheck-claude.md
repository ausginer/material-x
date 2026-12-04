# Recheck of #345: the remediation of `fp-1` to `fp-3`

**Read at `fd3212b16`** on `repo/core-placement-1`, pull request [#345](https://github.com/ausginer/material-x/pull/345). The remediation is `5e45d67de` (source and rows) and `fd3212b16` (status). It is rechecked against the [feature proof](feature-proof-claude.md) at `6f35b2f1a` and the architect's [ruling](../../core-placement-1/core-placement-plan.md#ruling-on-the-feature-proof-2026-11-29) at `d18c65456`, with `RD-73` property 4 and `RD-74` property 1 as amended there. Reviewed by the `reviewer`, on the coordinator's request, in slot `h`. Slot `h`'s tree was clean before and after every run. The readings are [`checks/recheck.txt`](checks/recheck.txt).

**Verdict: the remediation implements the ruling, and the code holds `RD-73` property 4 in the three engines. One finding: the removal half of the mechanism has no row (`recheck-1`, tier B, for the architect).** `fp-2`'s three rows and `fp-3`'s row fail with their witnesses in Chromium, Firefox and WebKit, run one engine at a time. `fp-1`'s JSDoc and comment say what `RD-74` property 1 says. The status sentences follow `documentation.md` §6. The sizes reproduce.

`verify` run [46267449970](https://github.com/ausginer/material-x/actions/runs/46267449970) on `fd3212b16`, a full run, passed. In its `firefox` and `webkit` jobs, `AttributeClaimer.browser`, `useFormActivation.browser`, and material-x's `sortable-list` and `button` files pass.

## `fp-2`: the reaction rule

- **The code.** After each of its own `setAttribute` and `removeAttribute` calls, the instance takes the pending records and disowns all but the first (`#disownReactions`). `#write` still disowns the records pending before the run, and it no longer drops the records after it.
- **Why the first record is the write's own, in each engine.** DOM's _handle attribute changes_ queues the mutation record before it enqueues the custom element's `attributeChangedCallback`, and the reaction runs when `setAttribute` or `removeAttribute` returns. So the write's record is queued before any record of the element's reaction. The engines agree with that order: M3, which disowns the first record too, fails the four own-write rows in Chromium, Firefox and WebKit, and the unmutated rows pass in each. If an engine queued the reaction's record first, the own-write rows would fail unmutated.
- **The rows.** _"should keep the element's value on a later set"_, _"… on release"_ and _"… later in the same set"_ are the ruling's three rows. With `bc7336894`'s `AttributeClaimer.ts`, these three fail and the other 13 pass, in each engine. The 13 rows before them are unchanged. Unmutated, `AttributeClaimer` (16) and `useFormActivation` (4) pass in each engine.
- **Mutations repeated in the three engines:**
  - **M1,** without the call after `set()`'s write: 4 own-write rows fail in each engine. The records of the write stay pending and are then disowned as another writer's.
  - **M2,** without the call after `#remove`'s removal: **all 16 rows pass in each engine** (`recheck-1`).
  - **M3,** disowning the write's own record too: the same 4 rows fail in each engine.
- **Mutations read from the implementer's record:** none apart from the two witnesses, which were rerun above.

## `fp-1` and `fp-3`

- **`fp-1`.** The JSDoc says that the cancelled host click doesn't reach the listener, because `useClickActivation` stops it at the host, that the control's click does, and that a click already prevented when it reaches the host's listener, such as a consumer's cancel, does nothing. This is amended property 1's wording. The guard's comment says the same in two lines. No row was owed (the ruling).
- **`fp-3`.** _"should not submit the form for a click that a consumer cancelled first"_ adds the consumer's listener before the host connects, so it runs before `useFormActivation`'s listener. Without the `defaultPrevented` guard (`f5`) it fails in each engine, and the other three rows pass.

## Status, size and material-x

- **Status.** `RD-73`'s and `RD-74`'s amendment paragraphs end with _"**Unimplemented:** the plan's ruling … is ready for an implementer. **Implemented** by #345."_ `fd3212b16` adds them: a `[noci]` commit that changes only the two decisions, after #345 opened. The decisions' own status sentences are unchanged. The implementer's dated paragraph under the ruling matches the diff and the readings.
- **Size.** `just size-reading` with `d18c65456`'s two core sources, and then with `fd3212b16`'s: `list/sortable-list` 10042 → 10051 (+9), and `complete` 26931 → 26975 (+44). No other row changes, and neither row has a limit.
- **Chromium, unmutated:** core's suite, 427 rows in 31 files, and material-x's `sortable-list` and `button` files with the icon-button rows, 374 rows in 6 files. Firefox and WebKit for these are run 46267449970's, which passed.

## Findings

### `recheck-1` — no row fails when the instance doesn't take the records after its own removal

- **Tier:** B. The code is correct, but the suite, which the repository relies on, doesn't guard half of the mechanism behind `RD-73` property 4. A regression there would be a tier A defect of the kind `fp-2` was. **Routed to the architect,** because the ruling names the rows.
- **Current behavior.** `#remove` calls `#disownReactions()` after `removeAttribute`. Removing that call (M2) passes the 16 `AttributeClaimer` rows in Chromium, Firefox and WebKit. The ruling's three rows all react to a `setAttribute`.
- **Why it is a problem.** Property 4, as amended: _"A write or removal that the element makes in reaction to the instance's own is another writer's, as a custom element's `attributeChangedCallback` makes it inside the instance's `setAttribute` or `removeAttribute`. … The instance's own writes and removals don't end its claim."_ Under M2, both halves fail when a removal and a write are in the same `set()`:
  - **P1, with no reaction at all:** `set({ 'aria-disabled': null, role: 'button' })` leaves the removal's record pending. The `role` write then takes that record first and disowns its own record as a reaction, so `role` stops being the instance's own. A later `set({ role: 'link' })` leaves `button`.
  - **P2, a reaction to the removal:** an element that writes `role="note"` when its `aria-disabled` is removed. In `set({ 'aria-disabled': null, role: 'link' })`, the `role` write overwrites `note`.
- **Evidence.** [`probes/claimer-removal.browser.test.ts.txt`](probes/claimer-removal.browser.test.ts.txt): P1 and P2 pass at `fd3212b16`, and both fail under M2, in each engine ([readings](checks/recheck.txt), section 3).
- **Required property:** a row fails, in the three engines, when the instance doesn't take the records after its own removal.

## Limits

Noted, not findings:

- **Re-entrancy.** An `attributeChangedCallback` that calls the same instance's `set()` would have its nested `#write` disown the outer write's own record. Neither `RD-73` nor its users describe that case.
- **Slot `d` ran material-x's suites while these runs were made.** The rows read here assert DOM order, not timing, and each result was the same in the three engines.

## Next

**Architect:** rule on `recheck-1`. **Coordinator:** run 46267449970 passed on `fd3212b16`. This report's commit changes only records.
