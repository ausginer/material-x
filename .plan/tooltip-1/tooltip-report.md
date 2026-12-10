# `mx-tooltip` and `mx-rich-tooltip` — implementer's report

**Status: implemented, for the feature proof. The visual rows' baselines aren't recorded.** Written by the implementer on 2026-12-10, on the coordinator's task for #680, on `material-x/tooltip-1` from `555c4324a`, implementing [`repo:RD-155`](../decisions/RD-155.md) as amended four times and [the plan](tooltip-plan.md). `origin/main` is merged in at `5b4630c4d`, `mx-snackbar` (#673) included. The two stops, at `df7285b0d` on anchors without a box and at `8272a5a7b` on a touch's release, are ruled by the decision's second to fourth amendments.

## What is implemented

The plan's work items 1 to 5, at the source paths:

- **The elements** (`RD-155` properties 1 to 10): `src/tooltip/`, with the host of `display: inline-grid` named by `anchor-name: --mx-tooltip`, the popover's `position-anchor`, and `showPopover()` with no `source`. The shared module is `useTooltipBehavior.ts`.
- **The long press's release** (property 4, fourth amendment): when a touch has been held on the anchor for 500 ms, the host's `touchend` listener calls `preventDefault()` on that touch's `touchend`. A shorter touch's `touchend` is left as it is. The listener is on the host and isn't passive, as no `touchend` listener on an element is by default.
- **The native element** (property 15): `src/core/utils/nativeElements.ts`, a `WeakMap` that imports no element, set by the button family through `useButtonBehavior`, the FAB family through `useFABBehavior`, `mx-navigation-item` and `mx-search-bar`.
- **The entries:** `files.json`, `package.json`'s `files` and exports, `react.ts`, `preflight-restore.css`.
- **The rows:** T1 to T4, T6 and T7 in `tests/tooltip/tooltip.spec.browser.test.ts` and `rich-tooltip.spec.browser.test.ts`, with the two packages registered in `tests/support/visual-contracts.node.ts`; T5, T8 to T16 and T18 to T22 in `tooltip.browser.test.ts` and `rich-tooltip.browser.test.ts`; T17 in `tooltip-motion.browser.test.ts`; V1 to V8 in `tooltip.visual.browser.test.ts`. The suites that list elements list both: `axe` (each open), `hidden` (each open, beside T16's own row), `reduced-motion` (each opening), `traits-baseline` (`RichTooltipLike`, and the snapshot), and those that read `files.json`.
- **The documentation:** `src/tooltip/tooltip.mdx`, `rich-tooltip.mdx` and their stories, on the plan's list.

The rich sheet's padding with actions, `:host(:state(has-action))`, which the stop said no row read, is read by T2's configuration rows: 8px below the actions, 12px below the text without them.

## Verification, in Chromium 158

- `tests/tooltip/` in the browser project: 98 rows pass and 2 skip, the motion rows for an engine that doesn't transition `overlay`. With the suites that list elements, 663 pass and 2 skip on the merge.
- The spec project, `tests/tooltip/`: 62 pass. The node project, `tests/`: 586 pass, the two registered contracts included.
- `fmt`, `lint` and the package's `typecheck` pass on the changed files, and on the merge.
- The visual rows run only in CI. A scratch copy, run once and deleted, read in place of each screenshot that every tooltip of the row was open and inside the frame, that the `settings` glyph's font had loaded, and that V7's focus was on the first action.

**Witnesses** ([readings](checks/witnesses.txt), [runner](checks/witnesses/mutate.py)): each mutation that the plan lists fails the rows it names. Three of the rows didn't fail on their witness as first written, and were strengthened:

- T5's line of text: an `inline-block` host was the anchor's box in a line no taller than the anchor. The line is 48px now, where the host's strut makes it taller.
- T9's click row: without the `:focus-visible` test, the click's focus showed the tooltip and the same click's light dismiss closed it before the row read it. The row counts openings now.
- T8's gap row: the plan's mutation, only the anchor's pointer keeping the tooltip, needs `pointerover` from the tooltip ignored as well as `pointerout` to it, which the reading changes.

**A row that failed outside its witnesses.** T10's release row with real touch input, _should not click the anchor at the release of a long press_, failed in 2 of about 30 runs of the two browser files, each while other processes ran on the machine, with no detail kept. It passed in 6 runs alone and in 12 runs of the two files with nothing else running. One other run failed every focus row whose anchor is a package element, as if the registration were missing. It ran while `just size` rebuilt the package's modules, which is the probable cause, not established.

## Size

Brotli, by composition ([readings](checks/size.txt)), on `aa10ce931`'s source: `tooltip/tooltip` 2497 B and `tooltip/rich-tooltip` 3252 B, under the plan's 3 KB and 4 KB. `complete` reads 48010 B, against 46785 B without the two entries, so the tooltips add 1225 B. The registration adds 15 B to `button/button` (6006 → 6021), 13 B to `button/icon-button` (6273 → 6286), 12 B to `fab/fab`, 18 B to `navigation/navigation-item` and 10 B to `search/search-bar`, and 0 B to `complete`. The built `tooltip/tooltip.js` and its shared module import no element's module.

## Not done, and limits

- **The visual rows' baselines:** the pull request needs `record-baselines` for V1 to V8, eight new images, none changed.
- **Firefox and WebKit** aren't run here, by the rule for implementers; CI's run on the head reads them. The feature proof reads Firefox's and WebKit's trees for T15 and T19 with a probe, as the plan says.
- **`RD-155`'s status sentence** names the pull request in a commit after it opens.
- Not read, as the plan lists them: a real long press in Firefox and WebKit and on a phone, and the production build's sheets.

## Next

The feature proof of the unit, once `verify` passes on the head and the baselines are recorded.
