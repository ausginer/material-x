# The site's Roadmap page (#729, #735, `repo:RD-169`): recheck of the feature proof

**Files were read at:** `8cc3e02fd` (`repo/site-roadmap-1`, slot `f`, clean), PR #735. **Remediation reviewed:** `8248c014f..8cc3e02fd`, one commit: `roadmap.styles.css` and `roadmap.node.test.ts`, and its records.

**Governing records:** [`repo:RD-169`](../../decisions/RD-169.md); the [plan](../../site-roadmap-1/site-roadmap-plan.md), rows RM4 and RM10; the [feature proof](feature-proof-claude.md) at `4757ea74f`, its reviewer-1 and reviewer-2; the implementer's [_Remediation of the feature proof_](../../site-roadmap-1/site-roadmap-report.md#remediation-of-the-feature-proof), with [`checks/remediation-735.txt`](../../site-roadmap-1/checks/remediation-735.txt) and the probe's source, [`checks/rm10-border-probe.node.test.ts.txt`](../../site-roadmap-1/checks/rm10-border-probe.node.test.ts.txt).

**Lens:** feature proof, recheck, under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). The recheck repairs nothing and amends no record. The evidence is in [`checks/recheck-735.txt`](checks/recheck-735.txt).

**Verdict: accepted at `8cc3e02fd`.** Both findings are repaired. `verify` passes on the head (run [49053628589](https://github.com/ausginer/material-x/actions/runs/49053628589)). The recheck has no findings. One observation about forced colors goes to the owner, because no record requires it (§[Observation](#observation-forced-colors)).

## Scope

**Covered.**

- The remediation's two changes, against reviewer-1's and reviewer-2's required properties: `.card-links a` now draws its 1px outline as an inset `box-shadow` in a padding 1px larger, and RM4's mapping case calls `readStatuses` in place of `checkMapping`.
- **RM10's measurement is unchanged.** `git diff 4757ea74f 8cc3e02fd -- packages/` changes only `packages/site/src/styles/roadmap.styles.css` and `packages/site/tests/rows/roadmap.node.test.ts`, and the test's diff touches only RM4. `tests/support/snapshot.ts`, `compareWithUpgraded` and `src/snapshot/snapshot.ts` are as the feature proof read them. So the repair changes what the page draws and not how RM10 or SP16 measure an image, and nothing goes to the architect.
- **Unmutated, Chromium, slot `f`:** `roadmap.node.test.ts`, `Tests 34 passed (34)`, and RM10 alone in 10 more runs, 4 passed in each.
- **The implementer's probe, rerun:** 24 rounds at the head, and 24 with `4757ea74f`'s declarations of `.card-links a` injected into both pages.
- **The link's drawing,** new and old, on the upgraded page at 1280px, normal and with forced colors emulated, in Chromium.
- **Mutations in Chromium, Firefox and WebKit:** `checkcall` and RM10's witness (§[Mutations](#mutations)).
- **CI:** `verify` run 49053628589 on `8cc3e02fd` (§[CI](#ci)).

**Not covered.**

- The site's other 11 test files locally. The remediation's CSS is imported only by `src/pages/roadmap/index.astro`, and CI's `chromium` job passes all 375 files on the head.
- Visual rows, which are CI's. **Baselines: no proposal exists, and none is owed.** The pull request has no `record-baselines` label, the remediation changes no `packages/material-x` file and no visual test, and the site has no visual row. So the `baselines` pass wasn't launched.
- `fmt`, `lint` and `typecheck`, read from CI's `static` job on the head, which passed.
- Everything the feature proof accepted at `4757ea74f` and that the remediation doesn't change. It stands as the feature proof reports it.

## The findings

### reviewer-1, RM10 in Chromium: repaired

- **What the remediation does:** the #174 link's 1px rounded `border` is replaced by an inset 1px `box-shadow` of the same colour, and the padding grows from `4px 12px` to `5px 13px`. The link stays 56×30 at the same place, `192,454`.
- **RM10 gives the same result run after run:** it passed in 11 of 11 local Chromium runs, 44 tests, and in CI's `chromium` job. The feature proof saw it fail in 1 of 5 runs, and CI failed it at `4757ea74f`.
- **The probe agrees with the cause:** at the head, 0 of 24 pairs of the state page and the upgraded page differ on a card. With `4757ea74f`'s border injected into both pages, 24 of 24 differ. The implementer read 0 of 24 and 11 and 9 of 12.
- **RM10 guards as much as before.** The comparator, its exact per-channel comparison and the boxes it reads are unchanged. Only the subject's unstable antialiasing went away. Its witness, _Open the map_ left out of the build's serialization, still fails each of RM10's four tests in Chromium, Firefox and WebKit, with `"images": [ "mx-link-button #3 a #0" ]` in Chromium.
- **The drawing looks the same:** in screenshots of the link, the inset shadow draws the same rounded 1px outline as the border, and the text sits at the same place. The state layer's `::after` (`inset: 0`) now also covers the outline's pixel, because the padding box is now the border box.

### reviewer-2, RM4: repaired

- **What the remediation does:** RM4's mapping case calls `readStatuses([], roadmap, declared, { 'components/tabs': ['mx-not-an-element'] })` and expects the same message as before. `readStatuses` is what `readComponentStates` calls for the build.
- **The witness is caught in the three engines:** with `checkcall` (`checkMapping(mapping, declared);` removed from `readStatuses`, `checkMapping` unchanged), RM4's mapping case fails in Chromium, Firefox and WebKit, because nothing throws. This meets the required property: _"a row fails when the site's build no longer refuses a mapping that names an element the manifest doesn't declare, with the mutation `checkcall` as its witness"_.

## Mutations

One group, both mutations applied, the whole file in each engine, one engine at a time, the tree restored and checked clean after the runs ([`recheck-735.txt`](checks/recheck-735.txt)):

| Row | Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| RM4 | `checkcall` | fails the mapping case | fails the mapping case | fails the mapping case |
| RM10 | _Open the map_ left out of the build's serialization | fails all four | fails all four | fails all four |

Each engine reads `Tests 6 failed | 28 passed (34)`. The sixth failure is RM8's _"Open the map as a link, with scripts disabled"_, collateral to the RM10 witness, as in the feature proof's group r2 and the implementer's record. No mutation that a row catches in one engine passes in another.

**Read from the implementer's record:** the same two mutations in Chromium, and `checkcall` in Firefox and WebKit ([`remediation-735.txt`](../../site-roadmap-1/checks/remediation-735.txt)), which agree with the runs above. The feature proof's other mutations stand as it reports them: the remediation doesn't change their mechanisms.

## CI

`verify` run [49053628589](https://github.com/ausginer/material-x/actions/runs/49053628589), head `8cc3e02fd`, the reviewed head: **success.**

- `chromium`: `Test Files 375 passed (375)`, `tests/rows/roadmap.node.test.ts (34 tests)` passes.
- `firefox`: `Test Files 266 passed | 1 skipped (267)`, `tests/rows/roadmap.node.test.ts (34 tests)` passes.
- `webkit`: `Test Files 265 passed | 2 skipped (267)`, `tests/rows/roadmap.node.test.ts (34 tests)` passes.
- `static`, `docs` and `measurements`: success. `records` and `deploy`: skipped.

So the recheck has the affected file's unmutated pass in Firefox and WebKit.

## Observation: forced colors

This is not a finding: no record requires it. With forced colors emulated in Chromium, the browser drops the inset `box-shadow` (computed `none`), so the issue and spec links lose their outline. At `4757ea74f` the `border` kept its outline in the system colour. The links stay links, with their text in the forced link colour and their focus ring, and RM8 still holds them as `<a>` with `href`. `RD-169`, the plan and the site's records say nothing about forced colors, and `RD-169` property 6 leaves the drawing of the cards to the owner. So whether the site's links keep an edge in forced colors is the owner's call, or the architect's if it becomes a requirement. It doesn't change the verdict.

## Next

Nothing for the implementer. The coordinator can treat the feature proof as accepted at `8cc3e02fd`, with `verify` passing there. If the owner wants the links to keep an edge in forced colors, that goes to the architect.
