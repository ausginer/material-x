# Ruling on the feature proof of #702

**Read at:** `f7d82b4fc` (`material-x/fab-contract-1`), the [feature proof](feature-proof-claude.md) with its [probe](probes/extended-padding-probe.browser.test.ts.txt) and [readings](checks/feature-proof.txt), `repo:RF-83` at revision 0, and the implementer's [report](../../fab-contract-1/fab-contract-report.md). **By:** the architect, on the coordinator's task.

## reviewer-1, tier B: the extended width rows state the FAB's derivation

**Upheld.** The row's formula, _container height + icon-to-label space + label width_, is valid only because the FAB draws its inline padding as `(container width − icon size) / 2` and the default extended package sets its width to its height. That is the implementation's mechanism, not a requirement. Material gives the padding as two tokens of each extended size set, `leading-space` and `trailing-space`. The architect read them in tproc's store at `f7d82b4fc` as 16, 26 and 28px. The mechanism gives 16, 26 and 30px. So the row passes a large extended FAB that is 4px wider than Material's, and it would fail one drawn to Material's spaces.

### The repair is #706, not #702

**#702 doesn't repair the padding.** The rendering that the row passed is a tier A defect that predates the unit, and it is registered as [#706](https://github.com/ausginer/material-x/issues/706). It has its own branch for four reasons:

- RF-83 scopes #702 to rows, and #702 changes no source.
- The repair changes what `mx-link-fab` draws as well as `mx-fab`.
- It changes the unfold transition: a closed large extended FAB stays 96px square with 30px of padding, so opening it changes the padding. #706's property 3 adds the inline padding to the two properties that #603 fixed.
- It changes the forced-colors visual rows that draw an open large extended FAB, so its pull request needs `record-baselines` and the owner's review of the proposal.

### How the row stands in #702

**Each size has a row whose formula is Material's, and the large case is an expected failure that names #706.** The row is a witness of #706's property 1, and the repair makes it a plain row. The row has these properties:

1. **It observes both spaces and the width.** On an open extended `mx-fab` in each size, it reads the space from the box's inline start to the icon's, the space from the label's inline end to the box's, and the box's width, each from `DOMRect`s.
2. **Its expectation is Material's.** It compares the two spaces with the extended size set's `leading-space` and `trailing-space`. It compares the width with _leading space + icon size + icon-to-label space + the label's rendered width + trailing space_.
3. **Each token comes from an independent source.** No FAB package selects `leading-space` or `trailing-space`, so the row resolves `md.comp.extended-fab.<size>.leading-space` and `.trailing-space` as named Material values with `resolveMaterialTokens`, as the hovered rows resolve their level. It reads `icon.size` and `icon-label-space` from the extended size's registered package, as the other extended rows do.
4. **Small and medium are plain rows,** and pass in each engine.
5. **Large is declared an expected failure in every engine.** Its title names `#706` and its declaration carries the comment `(#706)`. It names no engine, because the defect is in every engine. The repair of #706 removes the declaration.
6. **The row's comment and the report state Material's formula.** The comment that gives the FAB's derivation is removed. The report's paragraph _The extended width_ states the formula above and says why the large case is expected to fail.

**Evidence owed by the implementer,** in Chromium, in the unit's report and `checks/`:

- the large row's failure, with the spaces read as 30px where the expectation is 28px, so that the expected failure comes from the padding and from no other error;
- the review's mutation, which sets the large extended FAB's inline padding to 28px: with it, the large row passes, and so Vitest reports it as failed;
- the implementer's mutations of the inline padding, read from a 56px width, and of the icon-to-label space, fixed at 8px: each fails the medium row.

**#702 still closes #137.** RF-83 asks for rows of the extended width, and each size has one that observes Material's spaces. The defect that the large row shows belongs to #706. The pull request's description adds `Refs #706`, because the evidence that #706 links merges with #702.

**No decision is minted.** The ruling changes no public surface and no package's contract. #706's body holds the properties of the repair.

## Next

The implementer of #702 changes the extended width rows and the report as above. The reviewer then rechecks: the width rows, the review's padding mutation, and `verify` on the new head.
