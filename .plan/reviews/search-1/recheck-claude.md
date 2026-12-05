# PR #542 — recheck of the feature proof's findings, item 17 and S12, and the baselines of #543

**Files read at:** `7df1199a9`, the head of PR #542 (`material-x/search-1`), pulled into slot d with a clean tree. Written by the reviewer on 2026-12-05.

**Subject:** reviewer-1 to reviewer-10 of [the feature proof](feature-proof-claude.md) and the plan's _Work_ items 7 to 16, at `43a82d34b`; item 17 at `3b86b1bfc`; S12 at `7df1199a9`, under `RD-113` property 9, `RD-116` and `RD-125` property 2; the merge of `main` at `9e1a6cdf4`. `RD-113` is read as amended twice, at `051d04e6a`. The records are [the plan](../../search-1/search-plan.md), with _The feature proof's findings_ and _The remediation's return_, and [the report](../../search-1/search-report.md), with _Remediation_, _Item 17_ and _S12: the arrow keys_.

**Verdict: reviewer-1 to reviewer-10 are resolved, item 17 and S12 hold, and the merge breaks no row. No new finding. #543's six images hold V1 to V6, and #543 can merge. I accept at `7df1199a9` for this recheck's scope. Nothing is accepted for merging until `verify` passes on the head that has #543's images.**

## `verify`

Run [47549567858](https://github.com/ausginer/material-x/actions/runs/47549567858) on `7df1199a9`: failed, **only on the six rows of `tests/search/search.visual.browser.test.ts`** in `chromium`'s visual project, which have no reference images on the branch until #543 merges.

- `chromium`: 6 failed, 8609 passed, 16 skipped. Every other file passed: both search browser and spec files, `core/hidden`, `axe`, `traits-baseline`, `press-target`, `core/press-target.spec`, `preflight-restore` and the four node files.
- `firefox`: 6959 passed, 1 expected fail, 310 skipped. `webkit`: 6938 passed, 7 expected fail, 325 skipped. The same affected files pass, and the Chromium-only tree rows and `axe` are skipped.
- `scope`, `static`, `system-deps`, `docs` and `measurements` passed.

## Readings

1. **The affected files, unmutated, in Chromium:** the four search row files, `core/hidden`, `axe`, `traits-baseline`, `press-target`, `core/press-target.spec`, `preflight-restore` (browser and node), `package-entries`, `manifest-exports` and `support/visual-contracts.node.test.ts`: 14 files, 980 passed and 2 skipped.
2. **Mutations, in the three engines,** one engine at a time over the three search row files (`search-bar.browser`, `search-view.browser`, `search-view.spec`). [`recheck-mutations.sh`](recheck-mutations.sh), [transcript](checks/recheck-mutations.txt). Unmutated: Chromium 184 passed; Firefox 178 and WebKit 177, the rest skipped (the Chromium tree rows, and in WebKit the forced-colors edge row).

   | Mutation | Finding or row | Chromium | Firefox | WebKit |
   | --- | --- | --: | --: | --: |
   | item 7: the physical `left` removed | reviewer-1, S9 | 6 | 6 | 6 |
   | item 7: `justify-self: anchor-center` in its place | reviewer-1 | 0 | **3**, the right-to-left rows | 0 |
   | items 8 and 17: ids copied, no element references | reviewer-2, item 17 | 6: four element rows, the bar's tree row, item 17's tree row | 4: the element rows | 4 |
   | item 9: no forced-colors edge on the dialog's `::after` | reviewer-3 | 1 | 1 | skipped, no emulation |
   | item 14: `inset-block-start: anchor(top)` removed | reviewer-9 | 6 | 6 | **0**, as the report's probe says |
   | S12 W1: no ArrowDown listener on the field | S12 | 5 | 5 | 5 |
   | S12 W2: `nested: false` | S12 | 3 | 3 | 3 |
   | S12 W3: the ends wrap | S12 | 2 | 2 | 2 |
   | S12 W4: the end function doesn't focus the field | S12 | 1 | 1 | 1 |
   | S12 W5: the field's ArrowDown takes a disabled item | S12 | 1 | 1 | 1 |
   | S12 W6: no item accepted, so no roving focus | S12 | 3 | 3 | 3 |

   Where the engines differ, the plan or the report says why: Firefox alone misplaces an `anchor-center` box right to left, WebKit places a `position-anchor` box at the anchor's top without `anchor(top)`, Playwright's WebKit doesn't emulate forced colors, and the tree rows read Chromium's tree.

## The findings

- **reviewer-1, resolved.** The docked header covers the anchor's top, centred on it, in each engine and in either direction (reading 2, item 7).
- **reviewer-2, resolved.** `aria-references.ts` gives the bar's button, the field and the dialog the host's referenced elements, and the rows fail in each engine with the ids copied.
- **reviewer-3, resolved.** The forced-colors edge is drawn on the dialog's `::after` over the results, and its row fails without it in Chromium and Firefox. The documentation and the visual fixture set `--md-list-item-container-color: transparent` on the items.
- **reviewer-4, resolved.** `core/hidden` opens `mx-search-view` before its rows, and passes in the three engines in CI.
- **reviewer-5, resolved.** The tree rows are skipped in Firefox and WebKit in CI.
- **reviewer-6 and reviewer-7, resolved.** See _#543_ below.
- **reviewer-8, resolved.** The plan's S5 witness and the report's probe say why `autofocus` is needed in Chromium only.
- **reviewer-9, resolved.** WebKit fails no row without `anchor(top)`, and the report's probe gives the reason.
- **reviewer-10, resolved.** The `usageSnippet` and the story declare `aria-keyshortcuts="Meta+K Control+K"`, and `openSnippet` takes Meta+K and Ctrl+K.

## Item 17

The row names the open dialog and its searchbox by an `<h2>` slotted into the view, which the host's `aria-labelledby` references, in Chromium's tree. It fails with the ids copied (reading 2). `search.mdx`'s _Accessibility_ says that the view's `aria-labelledby` references an element in the view, that some browsers don't name the open view by an element of the inert page, and that `aria-label` names it by other text.

## S12

- The view runs `useRovingTabindex` on `.results` with `nested: true`, accepting `mx-list-button-item` and `mx-list-link-item` by name, on the vertical axis, with `stopAtEnds` and an end function that returns focus to the field from the first item. `mx-list` runs no roving focus of its own, so the items have one controller.
- The field's own ArrowDown listener focuses the first item that has no `disabled` and passes `checkVisibility()`, and ignores a modified key or a prevented one.
- Each of the six witnesses fails its rows in the three engines (reading 2).
- **S11's Tab row reads two Tabs, to the trail and then to the first item.** That agrees with `RD-113` property 9 and `RD-111` property 3: the results are one tab stop. The S12 row _"should keep one tab stop in the results"_ reads the rest.

## The merge at `9e1a6cdf4`

`traits-baseline` passes in the three engines in CI, as do `support/visual-contracts.node.test.ts` (34 rows) and the other node files. No row of `main`'s navigation rail or button group fails in the run.

## #543

`baselines/material-x/search-1` at `c3c501228`, recorded on GitHub's runner at `7df1199a9`, adds six images and changes none. Each was viewed.

- **V1, `search-bar`** (952×200): the bar in the top app bar, with the search icon, _Search_, the `⌘K` hint, _Docs_ and the two icon buttons.
- **V2, `search-bar-rtl`:** V1 mirrored. The page's `<kbd>⌘K</kbd>` reads `K⌘`, because the bidi algorithm puts the neutral `⌘` on the right in a right-to-left line. It is the fixture's content, not the component's drawing. See _Observations_.
- **V3, `search-view-docked`** (1152×800): the docked header over the bar, the results 2px below in the container colour with no item surface over them, the scrim over the page, and no caret.
- **V4, `search-view-full-screen`** (412×915): the window, as reviewer-6 required. The bar sits 12px from each side, the results start below the header, and the rest of the window is the background.
- **V5, `search-bar-forced-colors`:** the bar's outline is visible.
- **V6, `search-view-docked-forced-colors`:** the header's outline and the results' edge are whole, with no dots along the edge, so the owner's earlier concern is resolved. There is no caret, as reviewer-7 required.

**#543 can merge.** After it merges, `verify` has to pass on #542's new head.

## Observations, not findings

- **The shortcut hint in a right-to-left page.** The documentation's `usageSnippet` puts `<kbd slot="trail" aria-hidden="true">⌘K</kbd>` in the bar, and a right-to-left page shows it as `K⌘`, as V2 does. No property of `RD-113` names the hint's direction, and the recheck's scope doesn't include it. If it matters, it is a documentation point for the architect.

## Scope

**Covered:** the remediation's source and rows, item 17, S12, the documentation of items 15 and 17, the `hidden` suite's change, the merge's effect on the rows, CI's run on the head, and #543's six images.

**Not covered:** Safari, touch and pen; the report's probes, which weren't re-run, though their conclusions were checked by the mutations above; the size readings, which weren't re-measured.

**Left behind:** none.

## The merge of `main` at `3fb52d651`, and the baseline at `6e433b7cc`

**Files read at `6e433b7cc`**, the head of #542, from a detached checkout in slot f with a clean tree. `3fb52d651` merges `main` at `bc4511953` into `792165c7d`, the head that was armed, and `6e433b7cc` repairs `traits-baseline.json`. Subject: whether this recheck's acceptance carries. Written by the reviewer on 2026-12-05.

**Result: the merge adds only the branch's change to `main`, and the baseline repair adds only `main`'s missing keys. `verify` passed on `6e433b7cc`, so the acceptance at `7df1199a9` carries. I accept #542 at `6e433b7cc`.**

- **Why the queue failed.** Merge-group run 47566096954 failed one row in each engine, _"should keep the runtime shape of every element"_ in `traits-baseline`, and nothing else. `main`'s `mx-button-card` and `mx-link-card` (#547) had no `SearchViewLike` key.
- **The merge.** It has no conflict: `git show --remerge-diff` shows nothing. Against the merge base `fbdfb737a`, the branch at `792165c7d` changes 76 files, adding 6828 lines and removing none. Against `main` at `bc4511953`, `3fb52d651` changes the same 76 files by the same counts, and for each file the sorted added and removed lines of the two diffs are identical. Eight files changed on both sides, and git merged each without a conflict.
- **The baseline.** `6e433b7cc` adds `"SearchViewLike": false` to the two cards' entries, and changes nothing else. At the head, every entry has the same 25 keys in the same order, and the entries are in tag order. `main`'s 37 entries are `main`'s, in `main`'s order, except for that key, and only `mx-search-view` has it `true`. The two search entries are identical to the branch's at `792165c7d`, and against `main` the file removes no line.
- **`RD-123` (#557).** Property 11 names the elements of its kind that weren't on `main`, and the search elements aren't among them. Both search sheets already have a `@media (forced-colors: active)` block that draws a 1px `CanvasText` outline on the bar's `.host` and the view's `.header`. The docked view's `::backdrop` scrim, a `color-mix()` with no forced-colours rule, is the implementer's observation. No property of `RD-123` names a scrim, and this reading doesn't decide it.
- **Chromium,** with core rebuilt at the head ([`checks/merge-6e433b7cc.txt`](checks/merge-6e433b7cc.txt)): `traits-baseline`, the four search browser and spec files, `axe`, `press-target`, `preflight-restore` (browser and node), `package-entries` and `manifest-exports`. 11 files, 735 passed and 11 skipped. material-x's typecheck is clean.
- **`verify` run [47581903483](https://github.com/ausginer/material-x/actions/runs/47581903483) on `6e433b7cc`:** **success**, with `chromium`, `firefox`, `webkit`, `docs`, `static` and `measurements` passing. Firefox and WebKit, unmutated, are read from it.

No mutation was repeated. Neither commit changes the search elements' source or rows.

**Not covered:** `main`'s own change, which its pull requests merged after review. Safari.
