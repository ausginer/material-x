# Tabs — implementation report

**Implemented on `material-x/tabs-1`, on the coordinator's task for #531, from the [plan](tabs-plan.md) and [`repo:RD-160`](../decisions/RD-160.md), on `9c565d5e0` with `origin/main` merged at `718b495f9`.** Written by the implementer on 2026-12-11. The owner answered 531-Q1 with (a): link tabs take one tab stop with the arrows, as `mx-tabs` does, so property 6 stands as written, and the rows of link tabs' keys are written.

## P-1

P-1 passed in Chromium, Firefox and WebKit, in its own commit. The probe is [`probes/tabs-platform.browser.test.ts.txt`](probes/tabs-platform.browser.test.ts.txt), and its readings are [`checks/tabs-platform.txt`](checks/tabs-platform.txt):

- axe reported no violation in any engine.
- `ariaControlsElements` and `internals.ariaLabelledByElements` reflect a reference across shadow roots in each engine.
- Four tab buttons in an 800px bar are 200px each, with short labels and with long ones.
- Chromium's tree has the tab list, the tabs named by their content and controlling their panels, and the panels named by their tabs.

## Outcome

- **The elements:** `packages/material-x/src/tabs/`:
  - `tabs.ts`, `link-tabs.ts`, `tab.ts`, `link-tab.ts`, `tab-panel.ts` and their templates;
  - `TabsCore.ts`, shared by the two containers, and `TabCore.ts`, shared by the two tabs;
  - `tabs-like.ts` (`TabsLike`: `variant` and `layout`) and `utils.ts` (the parts and the states);
  - `styles/bar/` (`primaryTokens`, `secondaryTokens` and `dividerTokens`, and the bar's sheet), `styles/tab/` (`tabTokens`, the motion and the literals, and the tab's sheet), and `styles/panel/`;
  - `tabs.mdx` and `tabs.stories.tsx`.
- **The entries:** `files.json`, `package.json`'s `files` and exports, from the build, `react.ts`, and `preflight-restore.css`.
- **The rows:** `packages/material-x/tests/tabs/`:
  - `tabs.browser.test.ts`: T2, T4, T5, T6 for both kinds, and T16, with the Chromium tree rows of T2, T10 and T16;
  - `link-tabs.browser.test.ts`: T3 and T16 for link tabs;
  - `tabs-reduced-motion.browser.test.ts`: T12, T13 and T14;
  - `tabs.spec.browser.test.ts`: T7 to T11 and T15; `link-tabs.spec.browser.test.ts`: the link tabs' drawing by variant, and T15;
  - `tabs.visual.browser.test.ts`: V1 to V8, with no baselines;
  - `tabs.fixtures.ts` and `tabs.spec.fixtures.ts`, the second with the literals and their provenance.
- **The suites that list elements:**
  - the bridge's registry: `tabs.primary`, `tabs.secondary` and `tabs.divider` in `tests/support/visual-contracts.node.ts`, with rows in its test;
  - `axe.browser.test.ts`: `mx-tabs` with each panel shown in turn and named by a heading, `mx-tab`, `mx-tab-panel`, `mx-link-tabs` and `mx-link-tab`;
  - `parent-child.browser.test.ts` and `parent-child-sequences.browser.test.ts`: T17;
  - `traits-baseline.browser.test.ts`, with `TabsLike` and its snapshot;
  - `core/hidden.browser.test.ts`, which creates a panel in an `mx-tabs` with its selected tab, as it opens the dialog;
  - `core/parts.node.test.ts`, whose count of templates with parts is 26: 21, the chips' 3 and the two tabs';
  - `private-properties`, `preflight-restore`, `package-entries` and `manifest-exports`, which read `files.json`.
  - `reduced-motion.browser.test.ts`: a tab that the page selects after another, whose indicator's `@indicator-motion` the sweep reads with and without the preference;
  - `link-form-parity.ts`, whose `readBothForms` takes a `wrap` that puts each form in its container: `link-tabs.spec.browser.test.ts` compares `mx-link-tab`'s drawing with `mx-tab`'s, selected or not, at rest, hovered and focused, in each variant and layout;
  - `press-target` and `custom-states-collected` list no navigation item either, and take no tabs row.

## Choices the plan left to the implementer

- **The indicator's motion** is a CSS animation of `transform` in the tab's sheet. Its keyframes start at `translateX(var(--_from-x)) scaleX(var(--_from-scale))`, from the left edge. When the page selects another tab, the container reads the former indicator's box and passes it to the new tab's part. The tab then writes the two private properties on its own indicator and toggles one of two custom states, `indicator-motion` and `indicator-motion-again`, which run the same keyframes, so a motion that starts during another starts over. Each state leaves when its animation ends or is cancelled, so a container that is shown again doesn't replay the motion (reviewer-1, below). The parent writes no style on a child. The reduced-motion visitor's multiplier reaches the duration, which T12's row and witness 4 show.
- **The easing overshoots.** `expressive.fast-spatial` passes the end past the middle of the motion, so T12's row samples at an eighth of the duration, where the indicator lies between the two places.
- **The scroll into view** changes only the bar's `scrollLeft`. Chromium and WebKit round a scroll position to whole pixels, and Firefox keeps the fraction, so the shift is rounded away from the tab's edges: rounded as Chromium rounded it, it left the tab 0.08px out of view.
- **A panel's rendering** is the custom state `tab-selected` on the panel's internals, which the container gives the selected tab's panel. Without it, the panel's `:host` is `display: none`.
- **The primary tab's grid:** the icon is over the label's column only. Over the label's and the badge's columns, the badge's column, whose minimum is intrinsic, took the icon's 24px, and the indicator was 24px too wide under a tab with an icon.
- **The secondary indicator** is positioned against the tab's box. The grid's tracks are centred in the tab, so a grid area from the first line to the last didn't reach the tab's edges. The secondary set gives no indicator shape, so the sheet sets `border-radius: 0`, where the package had appended `md.sys.shape.corner.none`. That rendered four corner properties, which the sheet didn't read.
- **#217.** Each tab's sheet unsets the 48 private properties that it reads in an `@layer` on `:host`, and the bar's sheet the 3 that its `.bar` rules read, as the dialog's and the snackbar's sheets do. The container's `::slotted` rules declare its set's values on each tab, from an earlier tree than the tab's own `:host`, so they win over the layer.
- **T3's tree row** reads the landmark, its name and the links' names. CDP's tree reports no `aria-current`, so the current tab is read on the anchors' attributes.
- **Chromium keeps a relation only to a node in its tree,** and a panel that isn't rendered isn't one. So T2's tree row finds `controls` on the selected tab only, and the mechanism rows read each button's `ariaControlsElements`.

## For the architect

**Both trees name the hosts, from property 5.** `useARIA` leaves a host's `aria-label` on the host as well as on the native element, as on the other containers and native containers.

- **The `mx-tabs` host** is a `generic` node named by its `aria-label`, around the `tablist` that the same label names, in Chromium's tree. axe reports nothing for it.
- **A tab's host** is `display: contents`, an unnamed `generic` node between the tab list and the tab. The navigation item's host shows the same node in the navigation bar, so this is not new to tabs.
- **A tab that shows only an icon** has a host named by its `aria-label`. axe reports `aria-required-children` on the bar: it doesn't look through a named `generic` for the tab list's tabs. `axe.browser.test.ts` lists the violation under `repo:RD-160 property 5`, for the row _icon only, named by aria-label_. Chromium names the tab by the label.

The rows don't show that a screen reader announces either node, and I didn't change the ARIA mirroring, which property 5 settles. I propose a finding: keep the host's name out of the tree once it has reached the native element. That would apply to every container and native container.

## Witnesses, in Chromium

Each witness is a mutation of the working tree, restored after its run. Readings: [`checks/witnesses.txt`](checks/witnesses.txt).

| Witness | Rows that fail |
| --- | --- |
| `aria-controls` not set | T2's controls row and its tree row, and T5's pairing rows: 4 |
| the tab sets its own `selected` on a click | T4's click, Enter and Space rows: 3 |
| `onKeyFocus` selecting the focused tab | T6's ArrowRight row, for both kinds: 2 |
| the indicator moved with `element.animate()` | T12's reduced-motion row |
| the bar brought into view with `scrollIntoView()` | T13, LTR and RTL |
| the indicator as a background with no forced-colors rule | T14's indicator and divider row |
| the primary indicator as wide as the tab | T7's indicator rows, LTR and RTL: 8 |

## Size

[`checks/size.txt`](checks/size.txt), Brotli, by size-limit after `just size` built the working tree. `complete` without the five entries was read on the same tree:

| Row                                 | Bytes |
| ----------------------------------- | ----- |
| `tabs/tabs`                         | 4048  |
| `tabs/tab`                          | 4924  |
| `tabs/tab-panel`                    | 848   |
| `tabs/link-tabs`                    | 3627  |
| `tabs/link-tab`                     | 5005  |
| `complete`                          | 49470 |
| `complete` without the tabs entries | 47390 |

The five elements add 2080 B to `complete`. No limit applies before the first release (`repo:RD-24`).

## Verification, in Chromium

On the working tree, with the packages built:

- `just typecheck`: clean. `just fmt`, `lint-fix`, `fmt` and `lint` on every changed file: no error. The only warnings are that oxlint ignores the CSS and HTML files.
- The full projects: `--project browser`, 3887 passed and 14 skipped; `--project spec`, 3520 passed, 1 expected failure and 1 skipped; `--project node`, 602 passed.
- The browser run started before two later edits: the tab's case in `reduced-motion.browser.test.ts`, and the `wrap` of `link-form-parity.ts` with the parity rows in `link-tabs.spec.browser.test.ts`. Run afterwards, the sweep passed 86 and the link tabs' spec file 22. The tab's sweep row fails with its keyframes' name changed.

## Not done

- **Visual baselines.** #714 proposes the nine images, recorded at `0f1f69614`, and the feature proof approved them as read. V5, V6 and V8 are recorded again after the 531-Q2 repair (below), and the other six don't change.
- **Firefox and WebKit** ran only P-1 at first. The section below records their run of the tabs suites.
- **The Storybook page** wasn't built. The page and the stories typecheck.

## Firefox and WebKit, and the merge of `origin/main`

On the coordinator's task of 2026-12-11, on `ee2260f30`. `verify`'s run 48787616200 failed T9's rows in `tabs.spec.browser.test.ts` in Firefox and WebKit, and passed them in Chromium: the pressed state, primary and secondary, active and inactive; the focused state with Tab, inactive; and in Firefox the hovered state, secondary, inactive.

- **The cause is in the rows.** They read the state layer one frame after the hover, the focus or the press. The ripple's `::before` changes its `opacity` and `background-color` through a 15ms transition, which can outlast that frame in Firefox and WebKit. Run locally on `ee2260f30` in Firefox, eight rows failed with the state layer's colour right and its opacity part of the way to the token's: 0.04 and 0.01 where the pressed opacity is 0.1.
- **The fix:** each T9 row calls `settleAnimations` on the tab before it reads, as the interactive card's state rows do. The implementation, the tokens and the duration don't change.
- **The merge:** `origin/main` at `f59553231` is merged. `core/parts.node.test.ts` conflicted, and its count is now 26 with the chips' 3 templates. The traits snapshot merged without a conflict, but each side's elements lacked the other side's traits. The regenerated snapshot adds only `"TabsLike": false` to the chips' elements, and `"ChipLike": false` and `"InputChipLike": false` to the five tab elements.
- **Verification:** the tabs suites, `tests/tabs/` without the visual file, pass in Chromium (138), Firefox (131 passed, 7 skipped) and WebKit (129 passed, 9 skipped). The suites that the merge touched pass in Chromium: `traits-baseline`, `core/parts`, `support/visual-contracts`, `axe`, `reduced-motion`, `parent-child` and `parent-child-sequences`. `just typecheck`, the format and lint loop on the changed files, and `oxfmt --check` at the root pass. V1 to V8 still wait for the baselines of #714.

## The feature proof's findings, and 531-Q2

On the coordinator's task of 2026-12-12, on `402194e62`, which adds the [feature proof](../reviews/tabs-1/feature-proof-claude.md) of `d5c109b93`, and with `b3927d1aa` merged, which records the owner's answer (a) to 531-Q2 in [`repo:RD-160`](../decisions/RD-160.md).

### reviewer-1: the indicator replayed its motion when its container was shown again

- **The fix:** `useTabBehavior` listens for `animationend` and `animationcancel` on the indicator, and removes the custom state named after the animation's keyframes. A container that is shown again then starts no motion, and draws the selected tab's indicator in place. A motion that starts during another still starts over, because the cancel of the former names the state that is already off.
- **The rows,** in `tabs-reduced-motion.browser.test.ts`: the container shown again after the motion, and secondary tabs in a primary tab's panel, after and during the motion, with the primary tab selected again. Each reads that the indicator has no animation and is at its place at rest.
- **The witnesses,** in each engine:

  | Mutation | Chromium | Firefox | WebKit |
  | --- | --- | --- | --- |
  | no listener, the source at `402194e62` | 3 | 2 | 3 |
  | no `animationend` listener | 2 (the two _after_ rows) | 2 | 2 |
  | no `animationcancel` listener | 1 (_during_) | 1 | 1 |

  Firefox doesn't restart an animation when the container's own `display` returns, so the first row can't fail there on the source at `402194e62`. It fails there without the `animationend` listener. A motion's `animationend` arrives in the frame after `settleAnimations` finishes it, so the _after_ rows wait one frame before they hide the container. When they didn't, the cancel listener alone covered them.

### reviewer-3: T11's scrollbar row couldn't fail

- **Why no engine drew a scrollbar:** Playwright starts Chromium with hidden scrollbars, and Firefox and WebKit draw overlay scrollbars on Linux, which take no block size. WebKit draws a classic scrollbar, 12px tall here, once a sheet styles `::-webkit-scrollbar`, and applies a new style when it builds the box again. No engine applies `::-webkit-scrollbar` after `::part(bar)`, so a page can't style the bar's.
- **The row:** T11's row is two rows. One reads the scroll and the first tab's place. The other, _should draw no scrollbar on a scrollable bar_, adopts a sheet giving `.bar::-webkit-scrollbar` a height into the container's shadow root, hides and shows the container, and reads that the bar is the container's height with that `clientHeight`. Without `scrollbar-width: none`, it fails in WebKit, LTR and RTL: the bar is 60px tall with a `clientHeight` of 48. It passes in Chromium and Firefox, which keep their default.
- **The bar's `::-webkit-scrollbar { display: none }` rule is deleted.** In WebKit, `scrollbar-width: none` hides a styled scrollbar too (12px without it, 0 with it, in a probe). Chromium ignores `::-webkit-scrollbar` on an element whose `scrollbar-width` isn't `auto`. Firefox doesn't support it. So no engine of the current Baseline read the rule.

### reviewer-4: the scroll's rounding

`useTabsBehavior`'s comment and the choice above name the engines: Chromium and WebKit round a scroll position to whole pixels, and Firefox keeps the fraction. The rounding keeps the tab wholly in view in each, and only Chromium and WebKit need it, which is why M18 and M19 survive in Firefox.

### reviewer-2 and 531-Q2: the active indicator over the focus indicator

- **The repair:** the tab's `.indicator` is `position: relative; z-index: 1`, in the tab's sheet, so it is drawn above the native element's outline. The ring's thickness, colour, offset and shape, and its `:focus-visible` condition, don't change. The secondary indicator was already positioned, so it keeps `position: absolute` and takes the `z-index`.
- **One effect beyond the ring:** a primary indicator is now also above the ripple's state layer, as the secondary indicator already was. A hovered, focused or pressed selected primary tab draws its indicator in its own colour, where the state layer tinted it before. The outline is drawn above the ripple, so no order puts the indicator above the outline and below the ripple, and the other order, the ripple above the outline, would tint every focus ring.
- **The rows:** `readFocusedIndicator` in `tabs.fixtures.ts` takes the reading that the ruling names, through `capture()`. A primary tab, a secondary tab and a primary link tab, each selected and focused with Tab: _should draw … active indicator over its focus indicator_, in `tabs.spec.browser.test.ts`, and beside T14 in `tabs-reduced-motion.browser.test.ts`, under forced colours.
- **The witness, on the tab's sheet at `bca83afbc`:**

  | Row                              | Chromium | Firefox | WebKit  |
  | -------------------------------- | -------- | ------- | ------- |
  | primary tab, default mode        | fails    | fails   | fails   |
  | primary link tab, default mode   | fails    | fails   | fails   |
  | secondary tab, default mode      | passes   | passes  | passes  |
  | primary tab, forced colours      | fails    | passes  | skipped |
  | primary link tab, forced colours | fails    | passes  | skipped |
  | secondary tab, forced colours    | passes   | passes  | skipped |

  The failing rows fail on the first check, and their other checks pass. **Two cases contradict the ruling's witness clause,** which says that each row fails at `bca83afbc` in each engine where it runs:
  - **The secondary tab:** its indicator is absolutely positioned, and each engine already drew it above the outline, at `bca83afbc` too: the indicator's two rows are `rgb(76, 102, 43)` under the ring. The covered indicator was the primary tab's alone, which V5, V6 and V8 show.
  - **Firefox's forced colours:** Firefox draws the ring in `CanvasText`, the indicator's colour, so the overlap looks the same in either order. Chromium draws the ring in `rgba(5, 0, 73, 0.8)`.

  With the repair, all of these rows pass.

- **The images,** compared in local Chromium, whose fonts differ from GitHub's runner, so #714's images don't match a local run at all: images recorded on the sheet at `bca83afbc`, then compared with the repaired sheet. V5, V6's section bar and V8 differ, and V1, V2, V3, V4, V6's primary tabs and V7 match. So the other six of #714's images don't change.

### reviewer-5

The pull request's description names #714, and _Not done_ above names it. `verify` on `d5c109b93`, run [48900349124](https://github.com/ausginer/material-x/actions/runs/48900349124): `chromium` failed on the nine visual rows alone, which have no reference images until #714 merges, and `firefox` and `webkit` passed. `verify` on this section's head is pending when it is pushed. The coordinator reads it.

### Verification

- The tabs suites, `tests/tabs/` without the visual file: Chromium 149 passed; Firefox 142 passed and 7 skipped; WebKit 137 passed and 12 skipped. The skipped rows are the Chromium tree rows and, in WebKit, the forced-colours rows.
- `just typecheck`; the format and lint loop on the changed files, with no error; `oxfmt --check` at the root; `git diff --check`.
