# #560's merges of `main`: recheck of the feature proof

**Files read at `bc39b4bc0`**, the head of `material-x/owner-review-2026-12-05` and of #560, in slot b with core rebuilt. The delta is `90f975e69..bc39b4bc0`, where the [feature proof](feature-proof-claude.md) accepted #560. It reads the merge `f04e4822f` of `main` at `bc4511953` (#557, #559, #564), `a6f009572`, the merge `c1ea4bdff` of `main` at `21067c2ec` (#542, #546), and the records `235f41559` and `bc39b4bc0`. Each mutation was written into slot b's sources and restored after its run, and the tree is clean. Browsers: Playwright's Chromium, Firefox and WebKit, one engine at a time. Written by the reviewer on 2026-12-06.

**Governing records:** the [plan](../../owner-review-2026-12-05/owner-review-plan.md)'s step 2 and its ruling on `reviewer-2`, `repo:RD-128` with its clarification of 2026-12-05, `repo:RD-129`, `repo:RD-131`, and the implementer's [report](../../owner-review-2026-12-05/owner-review-report.md), §"The merge of `main`, 2026-12-05" and §"The merge of `main`, 2026-12-06".

**Verdict: the merges apply `RD-128`, `RD-129` and `RD-131` to what `main` brought, and `verify` passed on the head. One new finding blocks acceptance until the architect rules on it:** `recheck-1`, tier B. No row fails when `mx-link-fab`, `mx-link-icon-button` or `mx-search-bar` draws its ripple on an element other than its template's `.ripple`. `recheck-2` is tier C and doesn't block. If the architect rules that this unit owes no row for `recheck-1`, nothing else that this recheck read prevents acceptance at `bc39b4bc0`.

## `verify`

Run [47678188703](https://github.com/ausginer/material-x/actions/runs/47678188703) on `bc39b4bc0` is a full run (the `scope` job: _"mode: full, because bc39b4bc0…'s message carries no [noci]"_). **Success**, with `static`, `docs`, `measurements`, `chromium`, `firefox` and `webkit` passing.

- `firefox`: 203 files passed and 1 skipped. `webkit`: 202 passed and 2 skipped. In each, the affected files pass: `search-bar` and `search-view` (behavior and spec), `link-fab` and `link-icon-button` (behavior and spec), `button.spec`, `button-disabled-press`, `aria-own-value`, `press-target`, `focus-forwarding`, the navigation bar's, item's and rail's files, `select.browser` and `traits-baseline`. `forced-colors.spec` passes 213 rows in Firefox, and WebKit skips the file, which has no emulation.
- `chromium`: 286 files passed. The visual rows of `search`, `button`, `split-button`, `forced-colors`, `navigation-bar` and `navigation-rail` pass against the runner's baselines, with none recorded again.

## Readings

Transcripts are in [`checks/`](checks/), and the scripts in [`probes/`](probes/).

1. **Chromium, unmutated** ([`checks/merges-suites.txt`](checks/merges-suites.txt)). `tests/fab`, `tests/button`, `tests/button-group`, `tests/search`, `tests/navigation`, `tests/forced-colors`, `tests/select` and `traits-baseline`: 45 files, 2187 passed and 1 skipped. `aria-own-value`, `axe`, `core/hidden`, `core/traits/focus-forwarding` and `press-target`: 5 files, 800 passed and 11 skipped.
2. **The mutations, in the three engines** ([`checks/merges-mutations.txt`](checks/merges-mutations.txt), [`probes/mutate-merges.sh`](probes/mutate-merges.sh)). Each runs the files that test its element.

   | Mutation | Property | Chromium | Firefox | WebKit |
   | --- | --- | --: | --: | --: |
   | M1: `mx-link-icon-button`'s root with `delegatesFocus: false` | `main`'s root, kept | 0 | 0 | 0 |
   | M2: `mx-link-icon-button` passes no `useDisableableLinkable` treatment | `RD-129` 2 | 27 | 27 | 27 |
   | M3: `mx-search-bar` passes no slot to `useHasSlottedPolyfill` | `RD-129` 5 | 12 | 12 | 12 |
   | M4: `mx-search-view` passes no slot to `useHasSlottedPolyfill` | `RD-129` 5 | 33 | 33 | 33 |
   | M5a: `mx-link-fab`'s ripple on a new, detached `<div>` | `RD-129` 3, 5 | 0 | 0 | 0 |
   | M5b: the same for `mx-link-icon-button` | `RD-129` 3, 5 | 0 | 0 | 0 |
   | M5c: the same for `mx-search-bar` | `RD-129` 3, 5 | 0 | 0 | 0 |
   - M2, M3 and M4 fail the same 72 rows in each engine. M2 fails `link-icon-button.browser`'s disabled rows, the link icon button's `button-disabled-press` rows and its `aria-disabled` rows in `aria-own-value`. M3 fails the bar's content placement rows and _"should fire one click on a click on the icon"_ and _"… on the trail"_. M4 fails the view's header placement rows and _"should move Tab from the field through the trail to the results"_.
   - M1 survives in each engine. At the head the root still delegates focus: `useButtonCore` defaults `delegatesFocus` to `true`, and `main` set it explicitly. `main`'s rows of #546 don't observe it either. I didn't establish whether a consumer can observe it, with `useFocusForwarding` on the anchor. It isn't a finding of this merge.
   - M5a to M5c survive in each engine: `recheck-1`. For comparison, in Chromium only: the same mutation of `mx-fab` (M5d) fails _"should show the press of mx-fab that connected in a hidden iframe"_, and of `mx-button` (M5e) 14 rows. Of `mx-link-button` (M5f), which #560 changed before its acceptance, it fails none.
   - All mutations are mine. The implementer's record lists none for the merges.

3. **`RD-128` property 3, the sheets.**
   - [`probes/host-groups.mjs.txt`](../../owner-review-2026-12-05/probes/host-groups.mjs.txt) and [`probes/media-groups.mjs.txt`](../../owner-review-2026-12-05/probes/media-groups.mjs.txt), and my [census](probes/census.mjs.txt), list nothing over every `*.styles.css` and `*.ctr.css` at the head.
   - My computed-style probe ([`probes/css-merges.sh`](probes/css-merges.sh), [`probes/css-merges-probe.browser.test.ts.txt`](probes/css-merges-probe.browser.test.ts.txt), [`checks/merges-css.txt`](checks/merges-css.txt)) dumps every element of the light and shadow trees, with `::before`, `::after` and a dialog's `::backdrop`. Its fixtures are 14 buttons and navigation fixtures, disabled, checked and selected, and four open search views, full-screen and docked, in both directions. It runs once with the head's sheets, and once with the four sheets as they were before nesting: `mx-button`'s two default sheets and the navigation item's at `f04e4822f`, and the search view's at `21067c2ec`. Without forced colors in the three engines, and with forced colors in Chromium and Firefox, no value differs. The one raw difference is `--_docked-inline-size`, an unregistered custom property whose value keeps the sheet's whitespace, which the reformatting changed. In both engines that emulate it, forced colors take effect in the dump. The probe reads no `:hover`, `:active` or `:focus-visible` state.
   - The nested `disabled.styles.css` keeps the host's own declaration, `--_forced-edge-color`, in the rule of its own selector, ahead of the nested rules. The search view keeps its two host rules where they were, and nests the groups in place.
4. **`f04e4822f`'s conflict** in the split button's sheet keeps `main`'s guards, `:where(:not(:state(disabled)))`, on #560's `.lead` and `.tail`. `main`'s `mx-icon-button:where(:not(:state(disabled))) mx-icon:active` becomes `.tail:where(:not(:state(disabled))) .arrow:active`. The open pill's rule `:host(:state(open)) .tail` still has the pressed square rule's specificity and comes after it, as the comment says.
5. **`RD-129` property 2.** `FABCore.ts` has `useFABCore`, which returns the root, and `useFABBehavior(host, target, ripple)`, each with its JSDoc. `mx-fab` and `mx-link-fab` find `.host` and `.ripple` in their roots. `mx-link-icon-button` calls `useButtonCore` and `useButtonBehavior` in the order that `mx-link-button` does, and lists `FocusForwarding` once, through `ButtonCoreTraits`.
6. **`RD-129` properties 3 and 5.** 17 templates hold `<div class="ripple">`, and each of the 17 callers of `useRipple`, directly or through a core's behavior, passes its own template's element. In `link-fab.tpl.html`, `link-icon-button.tpl.html` and `search-bar.tpl.html`, it is the last child of the native element, where `main`'s `useRipple(host, target, target)` appended it. In the merged files, every `querySelector` and `shadowRoot` read is in a constructor. `search-view.ts`'s `useRovingTabindex` is core's controller, outside property 5.
7. **`RD-128` properties 1 and 2.** `mx-search-bar` and `mx-search-view` use the root that `useCore` returns, and read no `shadowRoot`. `mx-search-view`'s `#dialog`, `#field` and `#resolveReferences` are read by its `value` accessor, `showModal()` and `close()`. The only other `shadowRoot` read of a component's own root is `mx-navigation-rail`'s, which `RD-128`'s clarification of 2026-12-05 now states (`reviewer-1`).
8. **`RD-131`.** `search/utils.ts` holds `withoutReferences` and `useARIAReferences`, and no reference to `aria-references` remains. `button/downloadable.ts` is the `Downloadable` trait's module.
9. **`reviewer-2`'s ruling.** `a6f009572` adds the plan's comment above each of the two select rows, and changes nothing else in them.

## Findings

### recheck-1 — B — No row fails when a merged element's ripple isn't its template's `.ripple`

- **Current behavior:** `mx-link-fab`, `mx-link-icon-button` and `mx-search-bar` each find `.ripple` in their roots and pass it to `useRipple`, directly or through `useFABBehavior` or `useButtonBehavior`. When each passes a new `<div>` instead, outside the tree, the press draws nothing, and every row of the files that test the element passes, in each engine. The hover rows still pass, because the hover layer is the template's `.ripple::before`, which a sheet draws.
- **Why it is a problem:** before the merge, `useRipple` created the element, so a component couldn't wire it wrongly. `RD-129` properties 3 and 5 make each component find the element and pass it, and the plan relies on the existing rows passing unchanged. For these three elements, those rows show where the element is, and not that the press draws on it. `mx-link-button` has the same gap since #560's Part A, which the feature proof didn't mutate. `mx-button`, `mx-fab`, `mx-checkbox`, `mx-radio` and `mx-list-button-item` have `ripple.browser.test.ts`'s rows. The property holds at the head by reading (reading 6).
- **Evidence:** reading 2, M5a to M5c in the three engines, and M5d to M5f in Chromium. [`checks/merges-mutations.txt`](checks/merges-mutations.txt).
- **Required property:** for each element with a ripple, a row fails in each engine when its press doesn't draw on its template's `.ripple`, or the plan states that reading is the evidence for this wiring. Which one, and whether this unit owes it, is the architect's call.

### recheck-2 — C — The merge commits carry bodies

- **Current behavior:** `c1ea4bdff`'s message has a nine-line body that summarizes the merge. It says that _"the link icon button takes the split button core"_, which can be read as `mx-split-button`'s core: the element takes `useButtonCore` and `useButtonBehavior`. `f04e4822f`'s message keeps git's `# Conflicts:` list, and its subject says _"into HEAD"_.
- **Why it is a problem:** `handoff.md` asks for a subject-only message unless a body is requested. A squash merge's message is made of the commit messages, so both bodies reach `main`'s message for #560 unless it is edited. The implementer reported the first one. Nothing that a consumer or an instrument reads changes.
- **Evidence:** `git log -1 --format=%B c1ea4bdff`, and the same for `f04e4822f`.
- **Required property:** `main`'s commit for #560 carries no body copied from the merge commits. History stays as it is, and the owner merges #560.

## Not read

- **Sizes:** read from the report, not measured again. Every entry that the merge changes shrinks, except `search/search-view`, which grows by 1 byte.
- **Static checks:** read from CI's `static` job on the head, not run locally.
- **Local visual rows:** visual is CI's, and the `verify` section reads it. Safari isn't covered.

## Scope

**Covered:** the delta `90f975e69..bc39b4bc0`: both merges and their conflicts, `a6f009572`, the records, the merged elements against `RD-128`, `RD-129` and `RD-131`, the affected files in Chromium here and in Firefox and WebKit from CI, seven mutations in the three engines, the nested sheets' computed styles, and `reviewer-2`'s comments.

**Not covered:** what `main` brought that the merges don't change, which its own reviews read. `mx-link-button`'s and the other elements' ripple wiring past the one comparison in reading 2.
