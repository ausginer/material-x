# #704, `mx-tooltip` and `mx-rich-tooltip`: recheck, with V8 of #705

**Files read at `ba54b168d`**, the head of `material-x/tooltip-1` and of #704, from `origin`, in slot d with a detached head. Written by the reviewer on 2026-12-12, on the coordinator's task. It rechecks the [feature proof](feature-proof-claude.md) at `bae61fa10`, recorded at `dc5b9db62`.

**Governing records:** [`repo:RD-155`](../../decisions/RD-155.md) with its six amendments; [`repo:RD-161`](../../decisions/RD-161.md) property 4; the [plan](../../tooltip-1/tooltip-plan.md) as amended a sixth time; the report's section _The feature proof's remedies_ and [`checks/feature-proof-remedies.txt`](../../tooltip-1/checks/feature-proof-remedies.txt).

**Verdict: both findings are fixed at `ba54b168d`, and nothing since the feature proof regresses.** One new finding, tier C. `verify` fails only V1 to V8, which wait for #705.

- **`reviewer-1`, fixed.** V8's frame is 640px wide, and the plain anchor is at its inline end. #705's new V8 shows the plain tooltip above its `mx-icon-button` and the rich tooltip at its anchor's corner, each with its edge, and neither covers the other.
- **`reviewer-2`, fixed.** T10's release row waits for the popover's `toggle` to closed. With the three real-touch rows, it passed 60 runs of 60, 30 alone and 30 under load. It fails with no `close` and with two.
- **`RD-155`'s sixth amendment:** T14's hover row is in place. The return of focus applied only on Escape and `close()` fails that row, and no other, in Chromium, Firefox and WebKit.
- **`RD-161` property 4:** the popovers have no class `host`, and keep the part `impl` and the role `tooltip`. The tooltips and their sheets select `[popover]`. Every mutation of the feature proof fails its rows again in the three engines through the new selectors.
- **The two merges of `origin/main`,** `f068fb841` and `ba54b168d`, are unions of their parents (_Merges_ below).
- **`recheck-1`, tier C:** in `tooltip.fixtures.ts`, the new `whenToggledClosed` is inserted between `countCloses` and its doc comment. The comment _"Counts the host's `close` events."_ now stands above the other function's doc comment, and `countCloses` has none.
- **#705: approved** ([below](#705)).

## Scope

- **Read:** the change from `bae61fa10` to `dd0fdd543`, the remedies (`src/tooltip/` templates, `tooltip.ts`, `rich-tooltip.ts`, the three sheets, `useTooltipBehavior.ts`'s comment, `rich-tooltip.browser.test.ts`, `tooltip.fixtures.ts`, `tooltip.visual.browser.test.ts`), `RD-155`'s sixth amendment, `RD-161`, the plan's sixth amendment and the report's new section. Also both merges with `git show --cc`, and #705 at `c7a0e7e4d`.
- **Ran,** in slot d at `ba54b168d`, one engine at a time with nothing else running, except for the load that the T10 script makes on purpose ([readings](checks/recheck.txt)):
  - **unmutated, in Chromium,** 22 files: the five tooltip files other than the visual one, `axe`, `core/hidden`, `reduced-motion`, `traits-baseline`, `private-properties`, `support/visual-contracts.node`, `package-entries`, `manifest-exports`, both `preflight-restore` files, and the browser files of the elements that register their native element or whose core the merge touched (`button`, `press`, `link-icon-button`, `split-button`, `fab-disabled-press`, `navigation-item`, `search-bar`). 1199 passed and 2 skipped;
  - **the feature proof's sixteen mutations, and three for the remedies, in the three engines,** with the tooltip files unmutated in each ([script](probes/recheck-mutations.py));
  - **T10's three real-touch rows** in Chromium, with the feature proof's [script](probes/t10-repeat.sh): 30 runs alone and 30 with 11 busy Node loops on the 12 cores.
- **From CI:** `verify` run [48901145797](https://github.com/ausginer/material-x/actions/runs/48901145797) on `ba54b168d`, the head.
- **Not read again:** Firefox's and WebKit's own accessibility trees (the feature proof's reason stands), a real long press on a phone, and the sizes, which the report gives from its own reading (`tooltip/tooltip` 2502 B and `tooltip/rich-tooltip` 3256 B at `21a741b67`, under the plan's limits).

## `verify`

**Failed on `ba54b168d`, on V1 to V8 alone:** run [48901145797](https://github.com/ausginer/material-x/actions/runs/48901145797). `scope`, `static`, `system-deps` (3), `docs`, `measurements`, `firefox` and `webkit` passed. `records` and `deploy` were skipped.

- **`chromium`:** 355 files passed and 1 failed: `tests/tooltip/tooltip.visual.browser.test.ts`, whose eight rows have no baseline until #705 merges. 12495 tests passed, 8 failed and 30 skipped.
- **`firefox`:** 250 files passed and 1 skipped. 9775 tests passed, with 12 expected failures (the tooltips' 11 of the fifth amendment among them) and 429 skipped. **`webkit`:** 249 files passed and 2 skipped. 9532 passed, with 3 expected failures and 681 skipped.
- In both, the five tooltip files, `core/hidden`, `reduced-motion`, `traits-baseline`, `private-properties`, `preflight-restore`, `button`, `navigation-item` and `search-bar` are among the files passed. `rich-tooltip.browser` skips 8, the Chromium-only rows: T10's CDP rows, the tree rows, and the Chromium exit row. So the affected files pass unmutated in Firefox and WebKit.

The gate stands until #705 has merged and `verify` passes on the head that the merge gives.

## The earlier findings

### `reviewer-1`: V8's frame

- **The row:** `createFrame({ width: 640, height: 320, place: 'corner' })`, and `plain.style.marginInlineStart = 'auto'` with `align-self: center`, so the plain anchor is at the frame's inline end. The rich tooltip is at most 320px wide.
- **The image** (#705, `tooltip-forced-colors-chromium-linux.png`, 640 × 320), viewed by the reviewer: _Share_ at the top start, the rich tooltip below it from its end corner, with a 1px edge, the subhead, three lines of text and two actions. _Settings_ with a 1px edge sits above the outlined `mx-icon-button` at the right, at about x 564 to 628. No part of either tooltip covers the other or the other's anchor. The `baselines` pass approved it against the row and the page's text.
- **The required property holds.** V8 shows V1 and V4 in forced colors, each whole.

### `reviewer-2`: T10's release row

- **The row** registers `whenToggledClosed(host)` before the last millisecond of the hide delay, and waits on it only when `host.open` is false. The helper's listener is added after the tooltip's own `toggle` listener, which fires `close`, so the count is read after `close`. A tooltip that stays open fails `states` without waiting.
- **Repetition:** the three real-touch rows passed all 30 runs alone and all 30 with 11 busy loops, which is the load under which the feature proof saw the row fail twice ([readings](checks/recheck.txt)).
- **Discrimination:** with `close` not fired, and with `close` fired twice, the row fails in Chromium. Its CDP input makes it Chromium-only. The other `close` rows (T8, T11, T12, T13) fail in the three engines.
- **The required property holds.** The row reads `close` after the task that fires it.

## The sixth amendment and `RD-161`

- **T14's hover row** (`rich-tooltip.browser.test.ts`, _"should focus the anchor when a plain tooltip that opens on hover closes it with focus on an action"_): Tab onto the first action, a real hover on a plain tooltip's anchor, then the hover delay. The rich tooltip is closed, the plain one open, and focus is on the rich tooltip's anchor. `focus-return-requested-only` applies the return only after `close()` or an Escape `keydown` at the host. It fails this row alone in each engine. `no-focus-return` fails it with the Escape and `close()` rows. `useTooltipBehavior.ts`'s comment names every close, as property 8 now does.
- **`RD-161` property 4:** both templates are `<div part="impl" popover="hint" role="tooltip">`, and `tooltip.ts` and `rich-tooltip.ts` find it by `[popover]`. The shared, plain and rich sheets select `[popover]`, `[popover]:popover-open` and `:host(:state(has-action)) [popover]`, which have the class's specificity. No tooltip source reads `.host`. `boxOf` in the fixtures reads `.host` only for an anchor whose host is `display: contents`, a native container.

## Mutations

Repeated in Chromium, Firefox and WebKit ([script](probes/recheck-mutations.py), [readings](checks/recheck.txt)). The failed rows:

| Mutation | Rows | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| unmutated | the five tooltip files | 163 passed, 2 skipped | 143 passed, 11 expected failures, 11 skipped | 152 passed, 13 skipped |
| the host `display: contents` | T5, Tab past a package anchor | 10 | 11 | 9 |
| the host `display: inline-flex` | T5 | 4 | 4 | 4 |
| the popover's `position-anchor` removed | T6, T7 | 22 | 13 | 22 |
| the plain sheet's fallback removed | T6's top edge | 2 | 1 | 2 |
| the rich sheet's fallbacks removed | T7's fallbacks | 6 | 3 | 6 |
| only the anchor's pointer keeping the tooltip | T8's gap | 1 | 1 | 1 |
| the `:focus-visible` test removed | T9's click | 2 | 2 | 2 |
| the `:focus-visible` test on the anchor | T9, T22 | 16 | 16 | 16 |
| the long press's `touchend` left uncancelled | T10 | 2 | 1 | 1 |
| `popover="auto"` for a transient tooltip | T11's menu | 1 | 1 | 1 |
| `source` set to the host | T14 | 1 | 5 | **0** |
| the tooltip's return of focus removed | T14's Escape, `close()` and hover | 3 | 3 | 3 |
| the return of focus on every close | T14's click | 1 | 1 | 1 |
| **the return only on Escape and `close()`** | T14's hover | 1 | 1 | 1 |
| **no `close` from `toggle`** | T8, T10's release, T11, T12, T13 | 5 | 4 | 4 |
| **two `close` from `toggle`** | the same | 5 | 4 | 4 |
| the scale's transition removed | T17 | 9 | 6 | 6 |
| the button family's registration removed | T22 | 12 | 12 | 12 |

The counts are the feature proof's, plus T14's new hover row where its mechanism is mutated. The difference between engines is the feature proof's, with its reasons. `source` set to the host fails nothing in WebKit, because `RD-155`'s third amendment read WebKit's order of focus as the same with and without it. The rows that Chromium alone fails are its CDP and tree rows. The three new mutations are in bold.

## Merges

`git show --cc` on both merges ([readings](checks/recheck.txt)):

- **`f068fb841`** (`dd0fdd543` with `95685845e`): `visual-contracts.node.ts`'s conflict keeps the tooltips' two registrations and the FABs' three. `ButtonCore.ts` has `main`'s press and the tooltips' `nativeElements.set(host, target)`, and `reduced-motion.browser.test.ts` has `main`'s rows and the tooltips'. No line of the tooltip side is removed.
- **`ba54b168d`** (`f068fb841` with `f59553231`): every file that `--cc` lists removes no line of either parent, except `traits-baseline.json`. Element by element against both parents, the snapshot holds the 50 elements of both sides. No `instanceOf` value is changed or dropped, every added key is `false`, every other field is equal, and the order is by tag. `visual-contracts.node.ts` and `traits-baseline.browser.test.ts` keep the tooltips' entries beside the chips'.

## #705

**#705's images are approved.** Its head `c7a0e7e4d` was recorded at `f068fb841`, on run 48787737292.

- **V1 to V7 are unchanged:** each file's blob is the one approved at `a5485eea7`.
- **V8 is the only changed image.** The `baselines` pass approved it against its row and `m3-spec/pages/components/tooltips.md`'s text, without the page's figures, and the reviewer viewed it (`reviewer-1` above).
- **The images draw the head.** All eight are pixel-identical to the reference screenshots that `verify`'s `chromium` job captured on `ba54b168d`.

**Observation for the owner, outside this recheck.** The pass read all eight images and held V7 (`tooltip-rich-action-focused`), which the feature proof approved and which hasn't changed. The reviewer read its pixels. The first action's focus ring (`#586249`) reaches x 88 to 90 at row 196, where the container's edge is at x 93. So the ring crosses the rich tooltip's start edge by about 5px, beside its bottom start corner. That follows from `RD-155` property 9, which starts the first action's label at the supporting text's start edge, and from the button family's ring, which is drawn outside the button. It isn't a defect of the image against the row, so it isn't a finding. The owner judges it when he reviews V7.

## Findings

### `recheck-1` (tier C): `countCloses` lost its doc comment

- **Finding:** in `tests/tooltip/tooltip.fixtures.ts`, `/** Counts the host's \`close\` events. */`is followed by`whenToggledClosed`'s doc comment and function, and `countCloses` follows them with no comment.
- **Why it is a problem:** a reader and the editor attach the first comment to nothing, and `countCloses`'s purpose is no longer stated where it is defined. Nothing that runs is affected.
- **Required property:** each function's doc comment is directly above it.

## Next

- `recheck-1` goes to the implementer.
- Acceptance: #705 merges into `material-x/tooltip-1`, and `verify` passes on the head that the merge gives.

## Acceptance at `b0585ffbc`

**Read 2026-12-12 at `b0585ffbc`,** the head of `material-x/tooltip-1` and of #704, on the coordinator's task. **`b0585ffbc` is accepted.**

- **`b443cc102`** is the owner's merge of #705, a single-parent commit on `ee416c4a9`. It adds eight files and changes nothing else. Each is `tooltip.visual.browser.test.ts`'s image, with the blob that #705 proposed at `c7a0e7e4d` and that this recheck approved.
- **`recheck-1`, fixed at `b0585ffbc`.** In `tests/tooltip/tooltip.fixtures.ts`, `/** Counts the host's \`close\` events. */`moved from above`whenToggledClosed`'s doc comment to directly above `countCloses`. Nothing else changed: `git diff b443cc102 b0585ffbc` is that one line, removed and added. Each fixture's doc comment is now directly above its function.
- **`verify` passes on `b0585ffbc`:** run [48907802778](https://github.com/ausginer/material-x/actions/runs/48907802778), `pull_request`. `scope`, `static`, `system-deps` (3), `chromium`, `firefox`, `webkit`, `docs` and `measurements` passed, and so did the `verify` check. `records` and `deploy` were skipped. In `chromium`, 356 files passed and none failed: 12503 tests passed and 30 skipped. `tests/tooltip/tooltip.visual.browser.test.ts` passed its eight rows, V1 to V8, against the merged baselines.
- **Nothing else changed** since `ee416c4a9`, the commit that this recheck's record made, apart from the eight images and the comment.
