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

## verify on `de806afaa`, run 48604416134

Repaired on the branch, readings in [`checks/firefox-rtl-placement.txt`](checks/firefox-rtl-placement.txt):

- **`import-x/order`** in the four files that import `nativeElements.ts`: the autofix's order.
- **T17's opening row in Firefox:** the plain tooltip at the window's top edge flips below its anchor, and Firefox's computed style of an element placed by a fallback option leaves out its running transitions, though its box is scaled. The row places both tooltips 200px from the top. Without `@starting-style`, it still fails in Chromium.
- **T17's opening row in WebKit:** WebKit serializes `transform-origin` to six significant digits, so the row compares the origin as numbers.

The motion file passes in Chromium, Firefox and WebKit.

**Stopped for the architect: the right-to-left rows of T6 and T7 in Firefox.** Firefox resolves `position-area` by the direction of the popover's parent, the tooltip's host, while the containing block is the window. In a right-to-left part of a left-to-right page, every value places the popover mirrored, `top` at x −828 where the anchor's centre is 860, and the rich tooltip's corners off the anchor. With `<html dir=rtl>` it is placed right. The anchor's and the popover's own direction change nothing. It is Mozilla's open bug 2019601. A repair inside the tooltip changes `RD-155`: `anchor()` insets in place of `position-area` replace what property 3's page moves through `::part(impl)`, and a left-to-right host with its direction given back to the anchor and the popover changes the host's computed direction for the page. Otherwise the case is a known limit of property 12, and the eleven right-to-left rows in Firefox take an engine condition.

## `RD-155`'s fifth amendment, on 2026-12-11

The architect ruled Firefox's placement a limit of property 12. The rows and the documentation follow it, and the source doesn't change.

- **T6 and T7's right-to-left rows** are expected failures in Firefox alone, through `isMisplacedByFirefox` in `tests/tooltip/tooltip.fixtures.ts`, whose comment names Mozilla's bug 2019601. There are eleven: T6's four centred rows, its top-edge, start-edge and `::part(impl)` rows, and T7's four corner rows. Firefox fails each of them as shipped, so a Firefox release that places them right fails them.
- **Two plain rows under a right-to-left root,** run in every engine: T6's centred row with an `mx-icon-button`, and T7's row with the anchor in the window.
- **The pages:** `tooltip.mdx` and `rich-tooltip.mdx` have a Firefox bullet under _Placement_.
- **Rows:** `tests/tooltip/`, five files, in Chromium 162 passed and 2 skipped. In Firefox, 142 passed, 11 expected failures and 11 skipped. In WebKit, 151 passed and 13 skipped. Nothing that Chromium draws changes, so #705's baselines, recorded at `de806afaa`, stand.

## The feature proof's remedies, `RD-155`'s sixth amendment and `RD-161` property 4, on 2026-12-11

At `21a741b67`, for [the feature proof](../reviews/tooltip-1/feature-proof-claude.md) at `dc5b9db62`, with readings in [`checks/feature-proof-remedies.txt`](checks/feature-proof-remedies.txt).

- **`reviewer-1`, V8's frame.** The frame is 640px wide. The plain tooltip's anchor is at its inline end (`margin-inline-start: auto`), clear of the rich tooltip, which is at most 320px wide. In Chromium the rich tooltip's box is x 93 to 413 and y 68 to 224, the plain anchor's x 576 to 616 and y 140 to 180, and the plain tooltip's x 564 to 628 and y 112 to 136, inside the frame. V8 needs a new recording. V1 to V7 don't change.
- **`reviewer-2`, T10's release row.** The row waits for the popover's `toggle` to closed through `whenToggledClosed`, a listener added after the tooltip's own, which fires `close` from it, in place of one frame. It waits only when the tooltip did close, so a tooltip that stays open fails the row's `states` without hanging. The reviewer's script, 30 runs alone and 30 with 11 busy loops, passed the three real-touch rows 60 times of 60.
- **`RD-155`'s sixth amendment.** T14's hover row: Tab onto the rich tooltip's first action, a real hover on a plain tooltip's anchor, and after the hover delay the rich tooltip is closed, the plain one open, and focus on the rich tooltip's anchor. H1, the return of focus applied only on Escape and `close()`, fails that row in Chromium, Firefox and WebKit, and no other T14 row. The comment in `useTooltipBehavior.ts` names every close. `RD-155`'s sixth status sentence names #704.
- **`RD-161` property 4.** The popovers lose the class `host` and keep the part `impl`. The tooltips find their popover by `[popover]`, and the three sheets select it by `[popover]`, of the class's specificity. Recorded locally at `21a741b67`, V1 to V7 pass pixel for pixel against `src/tooltip` at `4a1befec4`. Size: `tooltip/tooltip` 2513 → 2502 B, `tooltip/rich-tooltip` 3253 → 3256 B, `complete` 48587 → 48581 B. `boxOf`'s fallback in the fixtures reads `.host` of an anchor of `display: contents`, a native container, which keeps the class. Only its comment changes.
- **Rows** at `21a741b67`: `tests/tooltip/`, hidden, reduced motion, axe, traits baseline and preflight restore, 10 files. Chromium 675 passed and 2 skipped. Firefox 517 passed, 11 expected failures and 149 skipped. WebKit 526 passed and 151 skipped. `core/parts.node.test.ts` 66 passed.

## Size

Brotli, by composition ([readings](checks/size.txt)), on `aa10ce931`'s source: `tooltip/tooltip` 2497 B and `tooltip/rich-tooltip` 3252 B, under the plan's 3 KB and 4 KB. `complete` reads 48010 B, against 46785 B without the two entries, so the tooltips add 1225 B. The registration adds 15 B to `button/button` (6006 → 6021), 13 B to `button/icon-button` (6273 → 6286), 12 B to `fab/fab`, 18 B to `navigation/navigation-item` and 10 B to `search/search-bar`, and 0 B to `complete`. The built `tooltip/tooltip.js` and its shared module import no element's module.

## Not done, and limits

- **The visual rows' baselines:** the pull request needs `record-baselines` for V1 to V8, eight new images, none changed.
- **Firefox and WebKit** ran here only for `tests/tooltip/`, after the fifth amendment; CI's run on the head reads the rest. The feature proof reads Firefox's and WebKit's trees for T15 and T19 with a probe, as the plan says.
- **`RD-155`'s status sentence** names the pull request in a commit after it opens.
- Not read, as the plan lists them: a real long press in Firefox and WebKit and on a phone, and the production build's sheets.

## Next

The feature proof of the unit, once `verify` passes on the head and the baselines are recorded.
