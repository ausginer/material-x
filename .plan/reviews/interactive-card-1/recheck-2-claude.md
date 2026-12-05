# `mx-link-card` and `mx-button-card` (RD-120, #533): the second recheck, of recheck-1

**Files read at:** `9951a1f49`, the head of #547 (`material-x/interactive-card-1`), pulled in slot h on 2026-12-05. I put the witness's snapshot in slot h's tree and restored it after the run, and the tree is clean. Browser: Playwright's Chromium. Firefox and WebKit come from CI.

**Subject:** recheck-1 in [the first recheck](recheck-claude.md), at `10b6d96ad`, and the implementer's account of `9951a1f49`: `origin/main` at `fbdfb737a` merged as `38a164162`, then the snapshot regenerated. Evidence: [`checks/recheck-9951a1f49.txt`](checks/recheck-9951a1f49.txt).

**Verdict: recheck-1 is repaired, and I accept #547 at `9951a1f49`.** This recheck has no new finding. With it, the feature proof's reviewer-1 to reviewer-4, items 5 to 8 and recheck-1 are all repaired.

## `verify`

Run [47551142114](https://github.com/ausginer/material-x/actions/runs/47551142114) on `9951a1f49` (`pull_request`) **passed**. It tested `0cce828a1`, the merge of `9951a1f49` with `fbdfb737a`. In each engine, the affected files pass:

- **`chromium`:**
  - `traits-baseline` (1 row);
  - `axe.browser` (119 rows);
  - the three behavior files;
  - the contract file (114 rows) and `card.spec.browser` (51 rows);
  - the visual rows, `link-card` (7) and `card` (1).
- **`firefox` and `webkit`:** `traits-baseline`, the three behavior files and the two spec files.

The rows skipped in Firefox and WebKit are those that run 47548812097 skipped on `3d6dfbe77`, file by file, and no others.

## recheck-1 — repaired

- **The merge.** `38a164162`'s parents are `10b6d96ad` and `fbdfb737a`. From `3d6dfbe77` to `9951a1f49`, nothing changes in `src/card` or `tests/card`. The merge brings `main`'s changes into `traits-baseline.browser.test.ts`, which imports `NavigationBarLike` and `NavigationRailLike`, and into `axe.browser.test.ts`, which gets `mx-navigation-rail`'s two rows. The card's eight axe rows are unchanged.
- **The snapshot.** `9951a1f49` changes only the two card entries: in each, `"NavigationLike": false` becomes `"NavigationBarLike": false` and `"NavigationRailLike": false`. Compared with `origin/main`, the branch's snapshot removes nothing and adds only the `mx-button-card` and `mx-link-card` entries. So it records the merged tree's runtime shape, as recheck-1's required property asks.
- **Chromium, unmutated:** `traits-baseline`, `tests/card` and `axe.browser` pass, 7 files and 337 rows.
- **The witness.** With the snapshot as merged at `38a164162`, before the regeneration, the row fails in Chromium. The diff it prints is exactly the four lines in the two card entries.
- **Engines.** The row compares a JavaScript object with a JSON file, and no mechanism in it differs between engines. So the witness runs in Chromium only. The unmutated pass in Firefox and WebKit is CI's, above.

## Mutations

- **Repeated in the three engines:** none. The remediation changes one test snapshot and no source, so there is no new mechanism for a mutation to remove. The six mutations of the first recheck stand, because the card's source and tests are unchanged.
- **Read from the implementer's record:** none. The implementer reports only an unmutated Chromium pass of `traits-baseline` and `tests/card`, which I reproduce above.

## For arming

- **`main` has moved since `verify`'s run.** `origin/main` is now at `78e7529b7` (#544, the shape library). It changes no card, traits or axe file, and `9951a1f49` merges with it without conflict. I didn't run the merged tree. `main`'s ruleset doesn't require a branch to be up to date (`strict_required_status_checks_policy: false`).
- **No new baselines are needed:** the visual rows pass against #548's baselines, as in the first recheck.

## Scope

- **Covered:**
  - recheck-1: the merge, the snapshot and its witness;
  - the affected files, unmutated in Chromium;
  - `verify` on the head, with Firefox's and WebKit's pass of the affected files.
- **Not covered:**
  - everything that the first recheck covered and that `9951a1f49` doesn't change;
  - `main`'s own changes that the merge brings in;
  - a local run against `78e7529b7`;
  - Storybook;
  - Safari and touch.
