# `mx-link-card` and `mx-button-card` (RD-120, #533) — recheck of the feature proof

**Files read at:** `3d6dfbe77`, the head of #547 (`material-x/interactive-card-1`), pulled in slot h on 2026-12-05. Mutations were written into slot h's sheet and test file and restored after each run, and the tree is clean. Browsers: Playwright's Chromium, Firefox and WebKit, one engine at a time.

**Subject:** the [feature proof](feature-proof-claude.md)'s reviewer-1 to reviewer-4, and the plan's items 5 to 8 and _The feature proof's findings_. They are judged against `RD-120` and `RD-81` as amended at `81448f296` on the owner's answer (a) to 533-Q1. The implementer's account is the report's _Items 5 to 8, for #547's feature proof_, with `checks/box-host-witnesses.txt`, `checks/axe-witness.txt` and `checks/size.txt`. Evidence: [`checks/recheck-3d6dfbe77.txt`](checks/recheck-3d6dfbe77.txt), with [the mutation script](probes/recheck-mutate.ts.txt).

**Verdict: the four findings and items 5 to 8 are repaired in the three engines. Nothing is accepted:** `verify` fails on the head for one reason, which this recheck reports:

- recheck-1, tier B: the branch's `traits-baseline` snapshot still names `NavigationLike`, which `main` has replaced since #525. The `pull_request` run tests the merge with `main`, so that one row fails in each engine.

## `verify`

Run [47548812097](https://github.com/ausginer/material-x/actions/runs/47548812097) on `3d6dfbe77` (`pull_request`) **failed**. `chromium`, `firefox` and `webkit` each fail one row: `tests/traits-baseline.browser.test.ts`, recheck-1. Every other row passes, including:

- in each engine: the two behavior files, `card.browser`, the contract file (114 rows) and `card.spec.browser` (51 rows);
- in `chromium`: `axe.browser.test.ts` (119 rows, with `main`'s rows), and the visual rows, `link-card` (7) and `card` (1), against #548's baselines. So item 8 draws the link card's images as before, and no new baselines are needed.

## The findings

### reviewer-1 (item 8) — repaired

- **The source.** The host is `display: flow-root`, as `mx-card`'s is. The `<a>` or `<button>` fills it (`inline-size` and `block-size: 100%`) and is a grid, whose one item is the slot, `display: flow-root`. The `stretch` rule and its comment are gone, and the JSDoc, the page and the stories put a page's layout on the element.
- **My probe from the feature proof, run again:** `mx-card`, `mx-link-card` and `mx-button-card` now have the same width in each engine:
  - in a block, 400 px;
  - in a flex row, about 70 px;
  - in a centred column, about 70 px;
  - in a grid, 200 px;
  - three in a row, about 70 px each;
  - a mixed row, with each card at its own content's width.

  At `99f3c4dd2` the button card differed in all three engines.

- **The rows.** The seven containers' size rows, the content row, the block-box rows and the `grid-column` rows pass in the three engines. The four rows that failed in Firefox are now the block container's size row and _"should be drawn over a direct child at the edge"_, and both pass.
- **The witnesses, in each of the three engines, with the same rows failing:**
  - M1, the host `display: contents`: 15 rows;
  - M2, the native `block-size` left `auto`: 2 rows, the stretched flex row and the taller neighbour;
  - M3, the slot `display: contents`: the content row;
  - M5, the native element `display: flow-root`: the content row;
  - M6, my own, the native element's `inline-size` left `auto`: 5 rows. It restores reviewer-1's defect, and the block, the grid and the taller neighbour's size rows, the full-bleed row and the button card's `grid-column` row catch it.
- **The deviation.** The content row reads two lines of content, because one line passes under M3. I read it as within item 8: the row still fails under the plan's witness, M3, and under M5.

### reviewer-2 (item 5) — repaired

- `tests/axe.browser.test.ts` has 8 rows for the two elements: three variants each, and one with inert content. In Chromium the file passes 117 rows, and the coverage row passes.
- Without `inert`, the button card's inert-content row fails, and the link card's still passes: axe's `nested-interactive` rule doesn't apply to a link. The plan asks for the rows and for the file to pass, not for that row to fail. The link card's `inert` stays asserted by IC-5's behavior rows. Axe runs in Chromium only, so this witness is Chromium's.

### reviewer-3 (item 6) — repaired

The six pointer-focus rows expect `focused: true` and name no engine. They pass unmutated in each engine. Under M4, `:focus` in place of `:focus-visible`, they fail in each engine, along with the outlined card's two pressed-colour rows. So the three engines agree, and the rows catch the mechanism in each.

### reviewer-4 (item 7) — repaired

Measured as the report's `checks/size.txt` describes, the numbers reproduce exactly:

| Row                |  Base |  Head |
| ------------------ | ----: | ----: |
| `card/card`        |  1303 |  1303 |
| `card/link-card`   |     – |  3397 |
| `card/button-card` |     – |  3308 |
| `complete`         | 40748 | 41001 |

`card/card` is unchanged (IC-6).

## New finding

### recheck-1 — tier B: the `traits-baseline` snapshot of the two new elements is out of date with `main`

- **Current behaviour.** `packages/material-x/tests/__snapshots__/traits-baseline.json` records `"NavigationLike": false` in the two new elements' entries. `main`, since `fbdfb737a` (#525, the navigation rail), replaces that trait with `NavigationBarLike` and `NavigationRailLike`, and its snapshot has no `NavigationLike`. The branch is 7 commits behind `origin/main`. On the branch alone the row passes. In the `pull_request` run, which tests the merge with `main`, the row fails in each engine at those two entries.
- **Why it is a problem.** `verify` fails on the head, and nothing is accepted until it passes. Items 5 to 8 don't cause it, and the snapshot as merged would be wrong for the two elements.
- **Evidence.** The snapshot diff in [`checks/recheck-3d6dfbe77.txt`](checks/recheck-3d6dfbe77.txt), from run 47548812097's three engine jobs.
- **Required property.** The branch includes `main`, and the snapshot records the runtime shape that the merged tree has, so the row passes in the three engines.
- **Routing.** The implementer's.

## Scope

- **Covered:** the four findings and items 5 to 8:
  - the source and the docs' change;
  - the contract file under six mutations in the three engines;
  - `tests/card` unmutated in the three engines, with my width probe;
  - the axe file and its witness in Chromium;
  - the sizes;
  - `verify` on the head.
- **Not covered:**
  - a Storybook run, though CI's `docs` job passed;
  - the accessibility tree in Firefox and WebKit;
  - Safari and touch;
  - everything outside the four findings, as the coordinator's scope says.
