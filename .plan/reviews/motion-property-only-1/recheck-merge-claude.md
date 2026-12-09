# #657's recheck of the main merge at 153cb8f98

The reviewer rechecks the merge **`153cb8f98`** on `vite-custom-element-assets/motion-property-only-1`. It merges `main` at `db64448d8`, which is #656 (`Refs #650`), into the head that the [recheck](recheck-claude.md) accepted, `162b72ab1`, with records at `c72f2d289`. It reads against #651 r4 and #650 r3, with decisions at `db64448d8` (`repo:RD-148`, `repo:RD-149`). Evidence: [`checks/recheck-153cb8f98.txt`](checks/recheck-153cb8f98.txt).

**Verdict: accepted at `153cb8f98`.** The merge keeps #651 r4's property 2 rows and #650 r3, and `verify` 48293924139 passed on it.

## The merge is git's own, with one conflict resolved as both sides have it

- `git merge-tree c72f2d289 db64448d8` conflicts in one file, `packages/material-x/tests/reduced-motion.browser.test.ts`. The tree of `153cb8f98` differs from git's own merge in that file only, and only in the conflict's region. No other file differs.
- In the conflicted file:
  - the changes from `db64448d8` to `153cb8f98` are the lines that #657 changed, from `833250ec8` to `c72f2d289`;
  - the changes from `c72f2d289` to `153cb8f98` are the lines that #656 changed, from `833250ec8` to `db64448d8`.

  Each of these comparisons matches line for line, so the resolution adds nothing and drops nothing from either side.

## Both contracts hold in the file

- **#650 r3:**
  - `repo:RD-149`'s row is a top-level `describe`, outside `describe.skipIf(server.provider !== 'playwright')`, and it appears once;
  - the top-level `afterEach` calls `setReducedMotion(false)` only when `server.provider === 'playwright'`.

  Both are as `db64448d8` has them.

- **#651 r4 property 2:** the 15 card-host rows are in `#651 property 2: the hosts of the cards`, inside the Playwright-only `describe`. They call `setReducedMotion`, so `RD-12` property 5 limits them to Playwright, as #650 r3 requires of a row that emulates the preference.
- **Chromium, unmutated:** the whole file passes, with 80 of 80 rows. The `RD-149` row reports as `repo:RD-149 property 1: an ancestor’s multiplier > …` and isn't under `#183 reduced motion`. All 15 card-host rows pass.
- **The card-host mutation in the three engines,** with `:host { transition: --_level 1s; }` added to the elevation sheet and [`probes/card-hosts-counts.sh`](probes/card-hosts-counts.sh). That probe is `card-hosts.sh` with a count in place of its `head -60`, which no longer reaches the summary at this head:
  - unmutated: 15 of 15 pass in each engine;
  - mutated, Chromium and Firefox: 15 of 15 fail;
  - mutated, WebKit: in four runs, no card-host row passed. Three runs failed 15 of 15. One run failed 14, and the 15th, `mx-card elevated`, skipped itself with the file's #655 annotation. That runtime skip, `skipOnStaleMediaResult`, is identical at `833250ec8`, `c72f2d289`, `db64448d8` and `153cb8f98`. The merge didn't add it, and the file's comment says why it exists.

  This repeats the mutation that the feature proof repeated in the three engines, because the merge moved the rows' surrounding `describe`. The implementer's reading with `833250ec8`'s visitor in Chromium agrees with these results.

No source file and no node row changed in the merge's resolution, so the visitor mutations of the feature proof and the recheck stand as they are.

- **Baselines:** there is no proposal. The merge changes no visual row's drawing, so the `baselines` pass doesn't apply.

## verify

`verify` 48293924139 on `153cb8f98` passed, and every job succeeded: `chromium` 148268569543, `firefox` 148268569596 and `webkit` 148268569732.

- `tests/reduced-motion.browser.test.ts` passes 80 rows in `chromium` and 80 in `firefox`. In `webkit` it passes 79 and skips 1. Under Playwright, the file's one skip in WebKit is the #655 `context.skip`, and the job's reporter doesn't name the row.
- In `chromium`, `motion.node.test.ts` passes 32 rows and `reduced-motion.node.test.ts` passes 4.
- Totals: `chromium` passed 327 of 327 files. `firefox` passed 228 of 229 files, with 1 skipped, and `webkit` passed 227, with 2 skipped.

## Open

There are no findings. The feature proof's other open items stand unchanged:

- the owner's approval of the size rows that grew;
- the question routed to the architect about the error's names in a production build.
