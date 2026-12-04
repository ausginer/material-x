# PR #406, the commits since the feature proof: recheck

**Files were read at:** `9a89a07fe`, the head of `repo/by-hand-rows-2` and of PR #406, in slot h, equal to `origin`. **Diff reviewed:** `29084e064..9a89a07fe`. The [feature proof](feature-proof-claude.md) was committed at `29084e064`. Since then:

- `aac04b97f` and `41290c78f` applied the architect's ruling on the feature proof's `reviewer-1`: the select menu's disabled-opacity row became a literal `0.38`, cited to the baseline `md.comp.menu`.
- `1a4d7c7e1` and `02abf8958` applied the owner's withdrawal of OD-1. They remove the select menu's four reads, which are 8 rows for the two variants, until the menu draws the expressive menu (#414).
- `9a89a07fe` merges `main` at `76d414a5d`, which brings #407 and #412. Neither touches a spec file or a file that the witness probe mutates ([§1](checks/recheck-checks.txt)).

**Governing records:**

- [`repo:RD-86`](../../decisions/RD-86.md) property 5, as `1a4d7c7e1` corrects it.
- The [plan](../by-hand-rows-plan.md): its _Ruling on #406's `reviewer-1`_ and _OD-1 withdrawn_.
- The implementer's [report](../by-hand-rows-report.md).
- #414 at r1, read with `node .scripts/finding.ts 414 r1`.

**Lens:** a recheck of what the commits since the feature proof changed. The remediation's source change is a comment, and its test change removes 8 rows from `select/select.spec.browser.test.ts`. So the affected files are that file and the select's other four non-visual test files, which test `src/select/styles/utils.ts`.

- **Builds:** the package builds were rebuilt in slot h at `9a89a07fe`.
- **Runs:** one engine at a time, with nothing else running. They are saved in [`checks/recheck-checks.txt`](checks/recheck-checks.txt).
- **Probe:** [`probes/select-recheck.ts`](probes/select-recheck.ts). It changes one value at a time in the working tree, runs the five files in the engine that `MX_TEST_ENGINES` names, and restores the file. `git status` was clean after the runs.

**Verdict: the removal is complete, is consistent with RD-86 property 5 and the plan, and leaves every remaining row's witness in place. The feature proof's `reviewer-1` is resolved. As far as this lens goes, the PR is ready to merge.** `verify` run 46706145124 passed on `9a89a07fe`, and the PR is `CLEAN`. One Tier C finding is routed to the architect: the record says that #414's rows replace the four reads, but #414 r1 requires rows for three of them (`recheck-1`). It doesn't block the merge.

## Scope

- **Read:**
  - each commit in `29084e064..9a89a07fe` that changes `.plan/by-hand-rows-2/`, `RD-86`, `src/select/styles/utils.ts` or `select.spec.browser.test.ts`;
  - the select's menu CSS that draws the four values;
  - #414 r1 and its amendment.
- **Ran:**
  - **Unmutated, Chromium:** the five select files pass, 240 passed and 1 skipped. `select.spec` has 89 rows, the 97 from before less the 8 removed ([§4](checks/recheck-checks.txt)).
  - **The four removed values' mutations and the container height's mutation, in Chromium, Firefox and WebKit** ([§4](checks/recheck-checks.txt)). The four removed values now survive, so the [rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) puts them in the three engines. The container height is the remaining by-hand witness in the changed file, and it works through layout rounding.
  - **The plan's store probe** `probes/menu-sets.ts`, which #414 also cites. Its output is identical to `checks/menu-sets.txt` ([§5](checks/recheck-checks.txt)).
- **From CI:** `verify` [46706145124](https://github.com/ausginer/material-x/actions/runs/46706145124), a `pull_request` run on `9a89a07fe`, passed. The five select files are `✓` in its `chromium`, `firefox` and `webkit` jobs, and `select.spec` has 89 rows in each ([§3](checks/recheck-checks.txt)). The other seven spec files and the sources that their witnesses mutate are unchanged since the feature proof, and they pass in all three jobs with the feature proof's counts ([§7](checks/recheck-checks.txt)).
- **Not covered:**
  - **The visual project,** which is CI's. Its `select.visual` passed in the `chromium` job. No drawn value changes.
  - **The other 18 mutations,** because neither their files nor their rows changed. The feature proof's runs in the three engines stand.

## The removal

| Check | Reading |
| --- | --- |
| The four rows of each variant are gone | **Yes.** No test file names `menu.container.padding.block`, `menu.list-item.{padding.inline,gap,disabled.opacity}` or the four constants. One comment stands where the constants were, as the plan says ([§2](checks/recheck-checks.txt)) |
| No row reads the four values | **Yes, in the three engines.** Changing each value (block padding 8→4, inline padding 12→16, gap 12→16, opacity 0.38→0.5) fails no row in the five files. These values are what RD-86's bullet says: _"Until then no row reads them, and the witness below doesn't cover them"_ |
| The remaining rows keep their witnesses | **Yes.** The container height 56→48 fails the filled and the outlined select's _"should render the container height"_ with _"expected 52 to be 56"_ and _"expected 48 to be 56"_ in each engine, as in the feature proof. The other 18 mutations' files are unchanged |
| No helper or import is left unused | **Yes.** `openMenu`, `getOption`, `paintedColor`, `expectedColor` and `resolveMaterialTokens` are still called by other rows, and `static` passed in CI |
| The source comment | `createSpecialMenuTokens`'s comment cites no source as the requirement. It says that the four values are the baseline menu's until the menu draws the expressive menu (#414), as the plan says. No value changes |
| RD-86 property 5 | Its table still lists the menu's row as part of the original reading's 30. Its literal-rows bullet says that the 8 are removed, not changed, and names #414. Its status sentence, _"Property 5 is **implemented** by #406"_, holds for the 22 reads that remain |
| The report | It gives 22 reads changed and 8 removed. Its witness table keeps the four menu mutations marked _"before the removal"_, and it says so, which is one of the two forms that the plan allows |

## The earlier findings

- **`reviewer-1`** (Tier C, architect): **resolved.** The architect's ruling read the store's set descriptions. They show that `md.comp.menus` is the expressive menu's set, and the re-run matches. That ruling made the opacity a literal in `41290c78f`. The owner's withdrawal of OD-1 then removed both of the rows that the finding compared. The source comment no longer claims that no token gives the gap, and RD-86's bullet no longer names `md.comp.menus.standard` as the baseline menu's set. Its required property was that one reading of property 2 applies to the menu's rows. No menu row remains to apply it to. #414 holds the requirement that replaces it.
- **The stale exception sentence** that the feature proof listed under _Known and already routed_ was corrected in `ef7a35855` and again in `1a4d7c7e1`. The sentence now says nothing about the outline width or the menu that the tree contradicts.

## Findings

### `recheck-1` — The record says that #414's rows replace the four reads, and #414 r1 requires rows for three

**Tier C, routed to the architect.** It concerns what #414 requires, which is a contract call.

**Current behaviour:**

- **RD-86 property 5** says of the four reads: _"That is the finding #414, whose rows compare these parts with that menu's tokens."_
- **The plan's _OD-1 withdrawn_** says that _"#406 removes the four reads … and #414's rows replace them"_. It also says that _"Which expressive token, if any, gives the container's block padding is #414's to decide"_.
- **#414 r1's property 1** lists the parts whose rows it requires. The list includes the item's leading and trailing space, the space between its parts and a disabled item's opacities. It doesn't include the container's block padding. Its scope is each part that `md.comp.menus` or the colour style's set _"gives a current token for"_.
- **#414's _Not read_** leaves the block padding's token open: _"Which expressive token, if any, gives the container's block padding: `md.comp.menus` has `group.padding` and `gap`, both 2, and `menu-item.{top,bottom}-space`, both 8."_

**Why it matters:** #406 removes the block padding's row on the strength of #414 replacing it. As written, #414 can close with its property 1 met and no row for the block padding. The package still gives `menu.container.padding.block` by hand, at 8px, and the CSS draws it. That value would then have no requirement, and no row would read it. RD-86 property 2 governs the values that a package gives by hand, so that state is outside property 2. Nothing changes today: until #414, the four values are outside RD-86's witness by its own text.

**Evidence:** [§6](checks/recheck-checks.txt), with #414 r1's property 1 and _Not read_. RD-86 property 5's literal-rows bullet, and the plan's _OD-1 withdrawn_, at `9a89a07fe`.

**Required property:** for each of the four reads that #406 removes, the record that takes them over either requires a row or says why none is owed. That record is #414 or another.

## Next

- **The architect:** `recheck-1`. It doesn't block #406.
- **The merge:** nothing in this lens blocks it. `verify` passed on `9a89a07fe`, and this record's commit is `[noci]`.
