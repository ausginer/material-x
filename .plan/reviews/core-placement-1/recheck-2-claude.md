# Recheck 2 of #345: the rows for the claimer's own removal

**Read at `873242d7a`** on `repo/core-placement-1`, pull request [#345](https://github.com/ausginer/material-x/pull/345). It checks the two rows that the architect's [ruling on the recheck](../../core-placement-1/core-placement-plan.md#ruling-on-the-recheck-2026-11-29) (`cd53389e1`) asks for `recheck-1` of the [recheck](recheck-claude.md). Reviewed by the `reviewer`, on the coordinator's request, in slot `h`, whose tree was clean before and after. The readings are [`checks/recheck-2.txt`](checks/recheck-2.txt).

**Verdict: `recheck-1` is resolved, and there is no finding.** `873242d7a` changes only `tests/utils/AttributeClaimer.browser.test.ts`.

- **The rows are the ruling's.** _"should keep a write after its own removal as its own"_ is P1: on a plain element, after `set({ 'aria-disabled': 'true' })`, it calls `set({ 'aria-disabled': null, role: 'button' })` and then `set({ role: 'link' })`, and expects `link`. _"should keep the element's value later in the same set"_, under _"when the element writes a claimed attribute in reaction to a removal"_, is P2: on `RemovalReactingElement`, which writes `role="note"` when its `aria-disabled` is removed, after `set({ 'aria-disabled': 'true', role: 'button' })`, it calls `set({ 'aria-disabled': null, role: 'link' })` and expects `note`. They reuse `setup()` and `observed()`, and add one element class, as the ruling says. The 16 rows before them are unchanged.
- **Unmutated:** 18 rows pass in Chromium, Firefox and WebKit.
- **Witness, M2,** without the `#disownReactions()` call after `#remove`'s `removeAttribute`: both new rows fail and the other 16 pass, in each engine, run one at a time. This is the ruling's required property.
- **Re-entrancy:** the ruling says that nothing is owed, for a reason that rests on who can reach the instance. This review has no finding on it.
- **Status and size:** no source changes, so the decisions' status sentences and the sizes stand as the [recheck](recheck-claude.md) read them.
- **CI:** `verify` run [46269076793](https://github.com/ausginer/material-x/actions/runs/46269076793) on `873242d7a`, a full run, passed, and `AttributeClaimer.browser` passes in its `firefox` and `webkit` jobs.

## Next

**Coordinator:** run 46269076793 passed on `873242d7a`, and this note's commit changes only records. Nothing is left for the implementer or the architect.
