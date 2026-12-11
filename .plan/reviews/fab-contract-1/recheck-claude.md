# #702's FAB visual contract: recheck of `reviewer-1` after the ruling

**Files read at `ad6d33ef5`**, the head of `material-x/fab-contract-1` and of #702, from `origin`, in slot d with a detached head. Since the [feature proof](feature-proof-claude.md) at `353c56780`, recorded in `f7d82b4fc`, there are two commits:

- `32bf273b3`, the architect's [ruling](feature-proof-ruling-claude.md) on `reviewer-1`;
- `ad6d33ef5`, the implementer's change: the extended width rows in `tests/fab/fab.spec.browser.test.ts` and `extendedSet` in its fixtures, the [report](../../fab-contract-1/fab-contract-report.md), [`probes/mutate.py`](../../fab-contract-1/probes/mutate.py) and [`checks/width-rows.txt`](../../fab-contract-1/checks/width-rows.txt).

Written by the reviewer on 2026-12-11, on the coordinator's task.

**Governing records:** the ruling's six properties of the row and the evidence it asks of the implementer, `repo:RF-83` at revision 0, and #706, which the ruling registers.

**Verdict: `reviewer-1` is resolved. #702 is not accepted at `ad6d33ef5`, because `verify` has not run on it.** #702 conflicts with `main` at `dd0da909a`, so GitHub starts no `pull_request` run. The review has no new finding.

## `reviewer-1`

**Resolved, on the ruling.** Each property, read in the spec at `ad6d33ef5`:

1. **Both spaces and the width are observed.** The row compares `icon.left − box.left`, `box.right − label.right` and `box.width`, each from `getBoundingClientRect()` of the `.host`, the slotted icon and the `.label`.
2. **The expectation is Material's.** The two spaces are compared with `leading-space` and `trailing-space`. The width is compared with _leading + `icon.size` + `icon-label-space` + the label's rendered width + trailing_.
3. **Each token has an independent source.** `md.comp.extended-fab.<size>.leading-space` and `.trailing-space` come from `commands.resolveMaterialTokens`, keyed by the fixture's `extendedSet`. `icon.size` and `icon-label-space` come from `resolveTokenContract` for `fab.extended.<size>`, the registered package.
4. **Small and medium are plain rows,** and pass in the three engines.
5. **Large is `it.fails` in every engine,** with no engine condition. Its title ends with `(#706)`, and the comment above the declaration names #706.
6. **The derivation's comment is removed.** The new comment and the report's _The extended width_ state Material's formula and why large is expected to fail.

The pull request's description keeps `Fixes #137` and adds `Refs #706`.

**The implementer's evidence**, [`checks/width-rows.txt`](../../fab-contract-1/checks/width-rows.txt), in the three engines: the large row declared plain fails on `[30, 30, …]` against 28. The review's padding mutation makes large pass, so Vitest reports it as failed. The inline padding fixed to a 56px width and the icon-to-label space fixed at 8px each fail the medium row. The record's header gives `32bf273b3` with the ruling's rows. The review's runs at `ad6d33ef5` agree with it.

## Runs

In slot d at `ad6d33ef5`, one engine at a time, with no other Vitest running ([script](probes/recheck-mutations.py), [readings](checks/recheck.txt)):

| Run | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| unmutated | 56 passed, 1 expected fail | the same | the same |
| **the large extended FAB's inline padding at Material's 28px** | large's row reported failed: _Expect test to fail_ | the same | the same |
| **the small extended FAB's trailing space at 20px** | small's row: `[16, 20, 137.39…]` against 16 | the same | the same |
| **the medium extended FAB's leading space at 22px** | medium's row: `[22, 26, 182.09…]` against 26 | the same | the same |

- **All three mutations are the review's.** The first is the feature proof's mutation, which the coordinator's task names. The other two change one space and keep the other, so they show that the row reads the leading and the trailing space separately (property 1). The medium row also fails when the leading space is wrong, because its width is 4px narrower.
- **Read from the implementer's record:** the large row declared plain, the inline padding fixed to a 56px width, and the icon-to-label space fixed at 8px, in the three engines. The feature proof's other mutations are unchanged by the delta.
- **Unmutated in Firefox and WebKit:** I ran these locally because CI has no run. They don't replace `verify`.

## `verify`

**No run on `ad6d33ef5`.** GitHub lists no check run for the commit, and #702's `mergeable` is `CONFLICTING`. `git merge-tree` of `origin/main` `dd0da909a` and `ad6d33ef5` conflicts in `packages/material-x/tests/support/visual-contracts.node.ts`: `main`'s #673 adds the snackbar's package to the registry's `Promise.all` imports, and #702 adds the FAB's three packages to the same lines. The last `verify` on the branch, 48590786477, passed on `353c56780`, which is before the change to the rows.

The branch has to merge `main`. The merge changes more than records, so its commit is the head that `verify` must pass on. The FAB spec's rows in Firefox and WebKit are read from that run.

## Remaining

- **Obligation, for the implementer:** merge `main` into `material-x/fab-contract-1`, resolving the registry's imports, and get a `verify` run on the new head.
- **Acceptance:** once `verify` passes on that head, with the FAB spec at 56 passed and 1 expected failure in the `chromium`, `firefox` and `webkit` jobs, `reviewer-1` stands resolved and #702 is accepted at that head. A merge that changes nothing in `tests/fab/` or in the FAB's registry entries needs no new feature proof.
