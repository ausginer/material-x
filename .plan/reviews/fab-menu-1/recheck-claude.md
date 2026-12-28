# Recheck: the seventh step of `mx-fab-menu` (#883, #1157)

By the reviewer, on the coordinator's task, 2026-12-28.

**Verdict: I accept `585bae549`. There is no finding.** The finding of the [fourth proof](feature-proof-4-claude.md), `reviewer-1`, is repaired: each part of the rule on the keys now has a row that fails without it, in the three engines. `verify` passes on this head, with the nine visual rows. **The pull request can't merge yet:** `main` got the carousel (#1181) during this recheck and conflicts with the branch ([_The next merge_](#the-next-merge)).

- **Read at** `668c132f0`, against `d7a6fd9f5`, the head of the fourth proof. `585bae549` adds only the nine images of #1194 to it.
- **Contract:** the plan's [seventh step](../../fab-menu-1/fab-menu-plan.md#the-seventh-step) and its FM-T24, and `repo:RD-196` property 7.2.
- **Not in question:** the known limit that property 7.2 names, #1224.

## What the step promises

| Item | Result |
| --- | --- |
| No file of `src/fab-menu/` changes | **Confirmed.** `src/fab/` and `src/menu/` don't change either. In `src/core/`, only `useDialogLayer.ts` does, from `main` |
| The two conflicts in `tests/support/` | **Right.** Both sides' entries stay, and the names and the imports have the same order. The file's 91 rows pass |
| The snapshot of the runtime shapes | **Right.** Three lines, each `false`. Its row passes in the three engines |
| 31 components with a page, and the date pickers as the fixture's planned component | **Right.** Both files pass in the three engines |
| The sentence in `CONTRIBUTING.md` | **Right to remove.** #1204 is on `main`, and no property in `src/` is registered as a length |
| The seven rows of FM-T24 | **Right.** They are the rows that the plan asks for, and each of the four witnesses fails exactly the rows that the author names |

I looked for other places that the merge could have broken without a conflict: each list outside the two components' own directories that names the side sheet or the FAB menu. There is none. The package's README lists `mx-side-sheet` and not `mx-fab-menu`, and the plan leaves that to the documentation unit after the merge.

## The mutations

**Ten, each repeated in the three engines** ([record](checks/recheck-mutations.txt), [script](probes/recheck-mutations.mjs.txt)). Each fails at least one row, and the same rows in each engine.

- **The author's four:** the time never ends, it ends in the first task, `keyup` isn't canceled, `keydown` isn't canceled.
- **Six of mine:** `keypress` isn't canceled, no key is canceled, `Escape` is canceled too, only Enter and Space are canceled, the time ends only while the FAB menu is open, and the time ends 1 s late.

**Read from the implementer's record alone:** none.

## The images

**The nine images on the branch are the files that the fourth proof approved,** byte for byte those of `4ec41fc11`. So I didn't inspect them again. `verify` draws the nine rows on this head and they match.

## Runs

**The affected files, unmutated,** run locally at `668c132f0`, one engine at a time, while other sessions used the machine. They are `tests/fab-menu`, `tests/fab`, `tests/side-sheet`, `tests/support`, forced colors, the sweeps that name the FAB menu, and the rows of `tests/core` on focus, `hidden` and the dialog layer: 41 files, without the visual ones.

| Engine   | Pass | Skipped | Fail |
| -------- | ---: | ------: | ---: |
| Chromium | 3000 |       0 |    0 |
| Firefox  | 2771 |     229 |    0 |
| WebKit   | 2568 |     432 |    0 |

**The site's two changed files,** `components` and `roadmap`, at `585bae549`: in Firefox 274 pass and 2 are skipped, and in WebKit 268 pass and 8 are skipped. Chromium is read from `verify`.

**`verify`** [52332237534](https://github.com/ausginer/material-x/actions/runs/52332237534) passes on `585bae549`. It ran Chromium only.

## The next merge

**`main` at `6e7add69e` conflicts with this head.** I read the result of `git merge-tree` and ran nothing on it. The merge gives a new head, which this recheck doesn't cover.

- **Three files conflict:** `forwarded-children.browser.test.ts`, `tests/support/visual-contracts.node.ts`, and the site's `roadmap.node.test.ts`.
- **Three more merge without a conflict and are then wrong,** as in this step:
  - The site's `components.node.test.ts` says 31 on both sides. With the carousel's page and the FAB menu's it is 32.
  - The snapshot of the runtime shapes has no `FABMenuLike` for four elements and no `CarouselLike` for two.
  - The site's `roadmap.json` has the date pickers twice, as the planned component and as the one in progress.
- **One question is for the architect.** The row in `roadmap.node.test.ts` shows three components that have no element: one planned, one in progress and one not started. After the merge only two have none, the date pickers and the time pickers. The implementer's report expected this for the date pickers' unit, and it comes now.

**The description of #1157** still says that the nine visual rows fail until #1194 is merged. It is merged.

## Scope

**Not covered:** the source that #1164 and #1204 brought, which has its own reviews; the press-target sweep and the other files directly in `tests/` that don't name the FAB menu, in Firefox and WebKit; the size in bytes; Safari itself and a screen reader. Firefox and WebKit are Playwright's.
