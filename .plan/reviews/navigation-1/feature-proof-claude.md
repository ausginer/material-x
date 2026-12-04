# PR #515 — feature proof of `mx-navigation-bar` and `mx-navigation-item` (`repo:RD-99`, #488)

**Files read at:** `ef27944a6`, the head of PR #515 (`material-x/navigation-1`), from `origin`, checked out detached in worktree b. The branch last merged `main` at `5e8bba8ae` (merge `0ab32ae0d`), which is its base. The branch didn't change during the review.

**Subject:**

- [`repo:RD-99`](../../decisions/RD-99.md), the decision;
- [the plan](../../navigation-1/navigation-bar-plan.md), with its required properties P1 to P12, its visual rows V1 to V4, and its [rulings of 2026-12-04](../../navigation-1/navigation-bar-plan.md#rulings-on-the-implementers-stops-2026-12-04);
- [the implementer's report](../../navigation-1/navigation-bar-report.md) and its `checks/`;
- the change from `5e8bba8ae` to `ef27944a6`: 47 files.

The browsers are Playwright's Chromium, Firefox and WebKit, headless, on Linux.

**Verdict: findings.** The elements meet RD-99 in the three engines. The bar is a `navigation` landmark named by its `aria-label` in each engine's own accessibility tree, and each item's link has the name that property 3 gives it. `verify` fails on the head. Firefox fails 9 rows and WebKit fails 1, all of them rows this unit adds, and in each case the rendered behaviour is correct. Seven findings concern the rows and the record:

- reviewer-1 (B): P12's four motion rows fail in Firefox, in CI and locally, while the indicator does grow;
- reviewer-2 (B): P12's reduced-motion row fails in WebKit when the file's other motion rows run first;
- reviewer-3 (B): P12's reduced-motion row passes without the reduced-motion rule in Firefox, and in Chromium when it runs first;
- reviewer-4 (B): five P3 rows fail in Firefox on its layout precision;
- reviewer-5 (B): P5's state-layer colour rows read a 15ms transition one frame after it starts, and fail intermittently in Firefox and WebKit;
- reviewer-6 (C): the implementer's report doesn't name its head or `verify`'s state there;
- reviewer-7 (C): the documentation page's layout and badge snippets are collapsed onto single lines.

## `verify`

Run [47363562250](https://github.com/ausginer/material-x/actions/runs/47363562250) on `ef27944a6` (`pull_request`). `ef27944a6` changes only `RD-99.md`, but the run is a full one: every job ran. The run on `a2f5bcd62`, 47363505244, was cancelled.

- passed: `scope`, `static`, `system-deps` (3), `docs` and `measurements`;
- skipped: `records` and `deploy`;
- **`chromium` failed:** 4 failed, 8063 passed, 16 skipped. The 4 failures are V1 to V4: _No existing reference screenshot found._ The `baselines` run 47363523170 on `a2f5bcd62` passed and proposed them as PR #516 into this branch (`baselines/material-x/navigation-1` at `fb1ef5d8a`), which isn't merged. Every other row passed, the affected files included.
- **`firefox` failed:** 9 failed, 6457 passed, 1 expected fail, 298 skipped. The failures are reviewer-1's four rows in `navigation-item.browser.test.ts` and reviewer-4's five rows in `navigation-bar.spec.browser.test.ts`.
- **`webkit` failed:** 1 failed, 6445 passed, 7 expected fail, 312 skipped. The failure is reviewer-2's row.
- **The affected files in CI's `firefox` and `webkit` jobs:** in each engine, `navigation-bar.browser.test.ts`, `traits-baseline.browser.test.ts` and `preflight-restore.browser.test.ts` passed. `navigation-bar.spec.browser.test.ts` passed in WebKit and failed reviewer-4's 5 rows in Firefox. `navigation-item.browser.test.ts` failed reviewer-1's 4 rows in Firefox and reviewer-2's row in WebKit. `axe.browser.test.ts` runs in Chromium only.
- **`verify` failed** on the head, so nothing is accepted until a run on a later head passes.

**Which readings come from CI.** P8's name rows and P11's mechanism row run in CI's three engines. The name rows assert with `getByRole`, which computes roles and names in page script. So CI's `firefox` and `webkit` jobs don't read either engine's accessibility tree. This review's probe reads those trees locally (reading 4).

## Readings

1. **The affected files, unmutated, in Chromium** ([transcript](checks/unmutated.txt)):
   - `tests/navigation/` (3 files), `axe.browser.test.ts`, `traits-baseline.browser.test.ts` and `preflight-restore.browser.test.ts`: 6 files, 219 of 219 passed;
   - `support/visual-contracts.node.test.ts`, `package-entries.node.test.ts`, `manifest-exports.node.test.ts` and `preflight-restore.node.test.ts`: 4 files, 89 of 89 passed;
   - `navigation-bar.visual.browser.test.ts` runs in CI only.

   **The navigation files also ran three times each in Firefox and WebKit,** to give the mutations a base without a mutation. Each run in Firefox failed reviewer-1's 4 rows and reviewer-4's 5 rows. Runs 2 and 3 also failed 1 and 3 hovered state-layer rows (reviewer-5). Each run in WebKit failed reviewer-2's row, and run 1 also failed a focused state-layer row (reviewer-5). CI's failures are the same rows, without reviewer-5's.

2. **Mutations, repeated in the three engines.** The affected navigation files ran one engine at a time. [`mutate.py`](mutate.py) applied each mutation to `src/navigation` and `git checkout` restored it ([transcript](checks/mutations.txt)). The table lists the rows that fail under each mutation. Where a row in the list also fails without a mutation in that engine, the cell says so. Where every row that a mutation should fail already fails without it, the result is _undetermined_. Reviewer-5's intermittent state-layer rows are left out.

   | Mutation | Property | Chromium | Firefox | WebKit |
   | --- | --- | --- | --- | --- |
   | M1: the bar renders no package (`main.css.ts`) | P1–P5, P7 | 55 of 79 spec rows: P1's 2 heights and its colour, P2's 6 indicator and block rows, P3's 12 placement rows, P4's 10 token rows, P5's 10 colour rows and 6 vertical box rows, and P7's 8 rows | the same 55, 3 of which fail without M1 (reviewer-4) | the same 55 |
   | M2: the item's layout state always vertical | P3, P10 | 16: P10's 4 rows and P3's 12 placement rows | the same 16, 3 of which fail without M2 (reviewer-4) | the same 16 |
   | M3: the ripple in the anchor, not the indicator | P5 | all 20 state-layer rows | the same 20 | the same 20 |
   | M4: `aria-current` not written | P8 | 1: _aria-current="page"_ | the same 1 | the same 1 |
   | M5: the fill at `scale: 0`, both axes | P12 | 2: the midpoint and the tenth rows | undetermined (reviewer-1). With the fill's style read before the toggle: the same 2 | the same 2 |
   | M6: `transition: none` in the selected rule | P12 | 5: the midpoint, tenth, timing and two horizontal rows | 1, the timing row. The other 4 fail without M6. With the style read first: the same 5 | the same 5 |
   | M7: `standard.fast-spatial` in `styles/item/tokens.ts` | P12 | 1: the timing row | the same 1 | the same 1 |
   | M8: `useCore` without `role` in `NavigationCore` | P11 | 2: the mechanism row and Chromium's tree row | 1: the mechanism row. The tree row's condition skips it | the same as Firefox |
   | M9: the badge's offset on `left` | P7 | 4: the RTL rows | the same 4 | the same 4 |
   | M10: `white-space: nowrap` on the label | P6 | 1: P6's row | the same 1 | the same 1 |
   | M11 (this review's): the reduced-motion rule removed | P12 | in its file: 1, the reduced-motion row. Run first, alone: **none** | **none**, in its file or alone (reviewer-3). With the style read first: 1 | in its file: undetermined (reviewer-2). Alone: 1 |
   | M12 (this review's): the `:host(:active)` rules removed | P5 | 2: the pressed colour rows | the same 2 | the same 2 |
   | M13 (this review's): the focused state layer's rule removed | P5 | 4: the focused colour rows | the same 4 | the same 4 |

   **Read from the implementer's Chromium record:** `text-overflow: ellipsis` on the label (P6). The row reads the computed `text-overflow`, which the three engines serialize the same way. The record's other witnesses were all repeated, as M1 to M10. M1's 55 is the record's 47, which predates the badge, plus P7's 8 rows.

   **The P12 rows with the fill's style read first** ran from a copy of `navigation-item.browser.test.ts` that reads `getComputedStyle(indicator, '::before').scale` before each toggle. The copy is the probe described in the mutations transcript, and was removed after the runs. In Firefox it passes 20 of 20, and M5, M6, M7 and M11 fail the same rows as in Chromium. So P12 holds in Firefox. Reviewer-1 and reviewer-3 are defects of the rows, not of the item.

   **Mutation results that differ between engines:** M11 survives in Firefox (reviewer-3), and in Chromium when its row runs first. M8's tree row is skipped outside Chromium by its stated condition, and reading 4 covers it. Everywhere else, the engines fail the same rows.

3. **P12 in the three engines** ([p12-probe-1.ts](p12-probe-1.ts), [p12-probe-2.ts](p12-probe-2.ts), [readings](checks/p12-readings.txt)):
   - **The motion runs in each engine.** Once the fill has a computed style, setting `selected` starts one `CSSTransition` on `scale`, on the indicator's `::before`. The item's `shadowRoot.getAnimations()` reports it with duration 350 and easing `cubic-bezier(0.42, 1.67, 0.21, 0.9)`. The fill's scale was sampled while it grew:

     | Engine   | 30ms     | 60ms     | 120ms    | 400ms |
     | -------- | -------- | -------- | -------- | ----- |
     | Chromium | `0.19 1` | `0.56 1` | `1.07 1` | `1`   |
     | Firefox  | `0.19 1` | `0.57 1` | `1.07 1` | `1`   |
     | WebKit   | `0.35 1` | `0.69 1` | `1.08 1` | `1`   |

   - **Toggled right after `createBar()`, as the rows do,** Firefox starts no transition, and the fill is at `1` at once. With an extra frame first, or the fill's style read first, Firefox starts it. Chromium and WebKit start it in each case.
   - **Reduced motion:** with the rule, Chromium and Firefox start no transition, and the fill is at `1` at once. In WebKit, the rule doesn't apply after other transitions of the item's sheet have run in the document, even two frames after the emulation. With the rule removed, each engine starts the transition (`p12-probe-2.ts`, run with M11 applied).

4. **P11 and P8 in each engine's own accessibility tree** ([probe](p11-engine-trees.ts), [readings](checks/p11-engine-trees.txt)). The probe bundles the built `badge`, `icon` and `navigation` entries into a page that has one bar of four items, two of them with badges. It reads the trees as the badge review's B5 probe does: Chromium through CDP's `Accessibility.getFullAXTree`, WebKit through the inspector's `DOM.getAccessibilityPropertiesForNode`, and Firefox through Marionette's `GetAccessibilityPropertiesForElement`, with `WebDriver:FindElementFromShadowRoot` for each item's anchor.

   | Node | Required | Chromium | Firefox | WebKit |
   | --- | --- | --- | --- | --- |
   | the bar | `navigation`, `Main` | `navigation`, `Main` | `navigation`, `Main` | `navigation`, `Main` |
   | the bar, M8's build | — | `generic`, `Main` | `generic`, `Main` | `group`, `Main` |
   | item, no badge | link, `Home` | link, `Home` | link, `Home` | link, `Home` |
   | item, badge `3` | link, `Search 3` | link, `Search 3` | link, `Search 3` | link, `Search 3` |
   | item, badge `3` with `label="3 unread"` | link, `Inbox 3 unread` | link, `Inbox 3 unread` | link, `Inbox 3 unread` | link, `Inbox\n\n3 unread` |

   **In each engine, the bar is the landmark that P11 requires, and M8 removes it.** The host has no `role` attribute in either build. Each link's name is P8's. WebKit puts white space before the text that comes from the badge's `label`, as the badge review saw, and the words and their order are P8's.

5. **The proposed baselines,** on `baselines/material-x/navigation-1` at `fb1ef5d8a` (PR #516). This review only looked at the images. The visual rows are CI's.
   - The vertical image shows four items in a 400px bar. _Inbox_ is selected, with the indicator, a filled icon and a bold label. A small badge is on _Favorites_, and a large `3` on _Settings_.
   - The horizontal image shows the same four items centred in a 720px bar, with the indicator around _Inbox_'s icon and label.
   - The RTL image shows the items mirrored, with `999+` on _Settings_ drawn as `+999`, which is the bidirectional order of that text in an RTL context.
   - In the forced-colours image, selection shows through the filled icon and the weight, as V4 requires.
   - In the horizontal image, the large badge reaches the start of the label _Settings_. That follows from the badges page's 12dp inline offset and the 4px icon-to-label space, and is the owner's to compare.

## Findings

### reviewer-1 — Tier B: P12's four motion rows fail in Firefox

- **Finding:** _should grow the indicator on the inline axis only, from the icon's centre_ (`navigation-item.browser.test.ts:220`), _should have grown the indicator only partly on the inline axis at a tenth of its duration_ (`:248`) and both _should grow a horizontal indicator from the icon's centre_ rows (`:285`) fail in Firefox at the head, with no mutation.
- **Current behaviour:** each row sets `selected` immediately after `createBar()` resolves and then looks for the transition with `fillTransition()`. In Firefox, the fill's `::before` has no computed style yet at that point, so the change starts no transition, `fillTransition()` returns `undefined` and the row throws (`TypeError: can't access property "pause", transition is undefined`). Whether a transition starts depends on whether the engine computed the fill's style earlier. That differs between engines, and with what ran earlier in the document (reviewer-3).
- **Why it is a problem:** in Firefox the indicator grows as P12 requires (reading 3), and the rows fail anyway. `verify`'s `firefox` job fails on them. They give no evidence for M5 in Firefox, and none for M6 beyond the timing row.
- **Evidence:** CI run 47363562250, job `firefox`. Reproduced locally in 3 of 3 runs (`checks/unmutated.txt`). `p12-probe-2.ts`: `PROBE-ROW firefox {"found":false,"scaleAfter":"1"}`, then `PROBE-PREREAD` and `PROBE-FRAME` find it. The copy with the style read first passes 20 of 20 in Firefox, and fails M5 and M6 as Chromium does (reading 2).
- **Required property:** P12's motion rows start the transition from a computed before-change style, in each engine and in any order. In the three engines they pass at the head and fail under M5 and M6.

### reviewer-2 — Tier B: P12's reduced-motion row fails in WebKit after the file's other motion rows

- **Finding:** _should show the full indicator at once with reduced motion_ (`navigation-item.browser.test.ts:302`) fails in WebKit at the head: _expected [ CSSTransition{}, [ +0, 1 ] ] to deeply equal [ undefined, [ 1, 1 ] ]_.
- **Current behaviour:** after the file's earlier rows have run transitions from the item's sheet, WebKit doesn't apply the sheet's `@media (prefers-reduced-motion: reduce)` rule once the emulation makes the query match. `matchMedia` reports a match, the fill's `transition-property` is still `scale`, and the fill grows over 350ms (reading 3). Run first, alone, the row passes in WebKit. `select-motion.browser.test.ts` documents the same WebKit behaviour for the select's popover and keeps its reduced-motion rows in a file of their own: _"A fresh document reads the select's own rule."_
- **Why it is a problem:** the item has its reduced-motion rule, and a fresh WebKit document applies it. The row fails anyway, and `verify`'s `webkit` job fails on it. In its file, the row gives no evidence for M11 in WebKit.
- **Evidence:** CI run 47363562250, job `webkit`. Reproduced locally in 3 of 3 runs. Run alone (`-t 'full indicator at once'`), it passes (`checks/unmutated.txt`). `p12-probe-2.ts`, `PROBE-RM2 webkit` and `PROBE-RMB webkit`.
- **Required property:** the reduced-motion row passes in WebKit at the head, and fails there under M11.
- A WebKit user whose reduced-motion setting changes while the page is open keeps the indicator's motion until a fresh document. This is the engine's behaviour, which the select's note records, and isn't reported as a defect of the item.

### reviewer-3 — Tier B: the reduced-motion row passes without the reduced-motion rule in Firefox, and in Chromium when it runs first

- **Finding:** with the `@media (prefers-reduced-motion: reduce)` rule removed (M11), the reduced-motion row passes in Firefox, in its file and alone. It also passes in Chromium when it runs first in its document (`-t`), and fails in Chromium only in its file.
- **Current behaviour:** the row sets `selected` right after `createBar()`, as reviewer-1's rows do, and asserts that no transition exists and the fill is full. Where the change starts no transition, because the fill has no computed style yet, the row can't distinguish this from the reduced-motion rule (reading 3). In Chromium, why the change starts a transition in the file and none alone is inferred from Firefox's direct reading, not read separately.
- **Why it is a problem:** RD-99 property 6 requires that with reduced motion the indicator appears at once, and the plan's P12 holds this with the row. The row passes with the property's mechanism removed in one engine, and the rule that this review follows makes that a finding. Reviewer-1's rows already show that the case differs between engines.
- **Evidence:** M11 in `checks/mutations.txt`: in Firefox, `reduced-motion-rule-removed` and `-in-file` list no failure of the row. In Chromium, `reduced-motion-rule-removed` (alone) lists none, and `-in-file` lists the row. With the fill's style read first, M11 fails the row in Chromium, Firefox and WebKit (reading 2).
- **Required property:** in each engine and in any order, the reduced-motion row fails when the item's reduced-motion rule is missing, because the same change would otherwise start the transition.

### reviewer-4 — Tier B: five P3 rows fail in Firefox on its layout precision

- **Finding:** in Firefox, _should place the icon and the label in the indicator_ fails at 900px in LTR and at 600px and 900px in RTL (`navigation-bar.spec.browser.test.ts:295`). _should keep the items' widths and center them as the bar widens_ fails in LTR and RTL (`:372`).
- **Current behaviour:**
  - The placement row compares the spans with `toEqual`. Firefox gives `3.9999847…` for 4 and `16.000015…` for 16. The difference, 1.5e-5px, comes from Firefox's layout unit of 1/60px, read through a `DOMRect`.
  - The centring row allows the two end spaces to differ by 1/64px. Its comment calls that _"a layout unit"_. In Firefox they differ by 1/60px, which is one Firefox layout unit: 165.800 and 165.817 at 900px (reading 3, `PROBE-P3`). The report's tolerance deviation names 1/64px as _"one layout unit"_, which is Chromium's and WebKit's.
- **Why it is a problem:** the horizontal items are placed and centred as P3 requires, to within Firefox's layout precision. The rows fail anyway, and `verify`'s `firefox` job fails on them. These five rows also fail under M3, M9 and M10 in Firefox. They fail without a mutation, so those runs give no evidence about them there.
- **Evidence:** CI run 47363562250, job `firefox`. Reproduced locally in 3 of 3 runs (`checks/unmutated.txt`, which has the received values).
- **Required property:** P3's rows pass in each engine when the layout meets P3 to within that engine's layout unit, and fail under M1 and M2.

### reviewer-5 — Tier B: P5's state-layer colour rows fail intermittently in Firefox and WebKit

- **Finding:** _should draw the … hovered state layer …_ rows fail intermittently in Firefox, and _should draw the vertical focused state layer of an active item_ fails intermittently in WebKit (`navigation-bar.spec.browser.test.ts:533`). Each failure is an opacity one step below the token's: `0.07` for `0.08`, `0.09` for `0.1`.
- **Current behaviour:** the ripple's `::before` has `transition: opacity 15ms linear, background-color 15ms linear` (`core/animations/ripple/styles/main.styles.css`). `enterState()` waits one `nextFrame()` after the hover or the Tab, and `paintedColor()` then reads the computed opacity, which can be mid-transition.
- **Why it is a problem:** the rows hold P5's colours and opacities. A row that fails at random can fail `verify` on a correct head, and teaches people to rerun rather than read a failure. CI's run on this head didn't hit it.
- **Evidence:** in Firefox, a hovered row failed in 7 of the 8 runs of the spec file where no mutation touches the state layers: unmutated runs 2 and 3, and under M2, M9, M10, M12 and M13. In WebKit, the focused row failed in 4 of 7: unmutated run 1, and under M2, M9 and M12. In Chromium, none failed in the runs. See `checks/unmutated.txt` and `checks/mutations.txt`.
- **Required property:** P5's colour rows read the state layer once its transition has ended, and pass in each engine on every run at the head.
- Other components' spec rows read the ripple's state layer after hover in the same way. This review didn't check whether they are affected.

### reviewer-6 — Tier C: the implementer's report doesn't name its head or `verify`'s state

- **Finding:** [`navigation-bar-report.md`](../../navigation-1/navigation-bar-report.md) gives no head for its verification and doesn't say whether `verify` is pending or what it gave.
- **Current behaviour:** its _Verification_ section says _"In Chromium, on the final tree"_. _Next_ names the pull request and the feature proof.
- **Why it is a problem:** the plan's _Work_ item 4 asks for _"`verify`'s state on the head"_, and [test-architecture.md](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) says _"The report names the head, and says that `verify` is pending or gives its result."_ No consumer sees it.
- **Evidence:** `grep -n -i 'verify\|head' .plan/navigation-1/navigation-bar-report.md` finds nothing.
- **Also in the record:** the report says the branch merged `origin/main` _"at `ddf100709`"_. The merge, `0ab32ae0d`, has `5e8bba8ae` as its second parent, the commit after `ddf100709` on `main`.
- **Required property:** the report names the head that its verification ran on, and `verify`'s state there.

### reviewer-7 — Tier C: the documentation page's layout and badge snippets are collapsed onto single lines

- **Finding:** in `src/navigation/navigation-bar.mdx`, `layoutSnippet`'s `update()` function is one line (line 40). Line 42 holds the end of `layoutSnippet` and the whole of `badgeSnippet` and `variationSnippet`. The badge's HTML snippet, which `<Source>` shows on the page, is one line: `<mx-navigation-item href="/inbox"> <mx-icon slot="icon">inbox</mx-icon> Inbox <mx-badge …>3</mx-badge> </mx-navigation-item>`.
- **Current behaviour:** the other multi-line snippets in the file, and in other pages such as `top-app-bar.mdx`, keep one statement or element per line.
- **Why it is a problem:** the published page shows these two code samples in an unformatted shape. They aren't wrong, so nobody is misled. The `docs` job passes.
- **Evidence:** `navigation-bar.mdx` lines 37 to 42 at `ef27944a6`.
- **Required property:** the page's code samples keep their line structure.

## The reported deviations

- **P12's timing row reads the fill's computed `transition-duration` and `transition-timing-function`, not the `Animation`'s timing:** accepted. The ruling asks for the pair _"as the engine serializes them"_. In the three engines, the running `CSSTransition` reports the duration and easing that those properties give: 350 and `cubic-bezier(0.42, 1.67, 0.21, 0.9)` (reading 3). M7 fails the row in the three engines, on the easing, and M6 fails it too. The row reads an item that is already selected, so on its own it doesn't show that a transition starts. The motion rows show that.
- **P7's offsets are measured from the slotted `mx-icon`'s box:** accepted. The plan measures from _"the icon's top trailing corner"_, and the `mx-icon` is the icon. P2's rows assert that its box is `item.icon.size` square and centred in the indicator, so the box is the icon's grid area. M9 fails the 4 RTL rows in the three engines, and M1 fails all 8.
- **The tolerances:** P2's 1/32px holds in the three engines. P3's 1/64px and exact spans don't hold in Firefox: reviewer-4.
- **The other deviations** were accepted without a separate reading: the context in `navigation-context.ts`, `NavigationCore`'s constructor arguments, the renamed state-layer opacities, `'FILL' 1` as the item's fallback, the visual rows' own font, and the computed `scale: 0 1` for _"no painted indicator"_. The node contract's rows hold the renamed opacities.
- **No press-target row:** accepted. The report reads a vertical item in a 240px bar of five as 48px wide, and an item is the bar's height, 64px. The press-target suite lists controls drawn under 48px.

## Other observations

- **The visual rows have no reference yet.** PR #516 proposes the four baselines. `verify`'s `chromium` job passes only after that PR is merged into this branch.
- **The large badge in a horizontal item** reaches the label (reading 5). It follows the cited offsets. RD-99 property 8 and the plan don't say whether the badge may touch the label.
- **The RTL badge `999+` reads `+999`** (reading 5). The badge is `repo:RD-98`'s, and the order is the text's bidirectional one.

## Scope

**Covered:**

- the source, styles, tokens, templates, documentation page and stories of `src/navigation`, and the changes to `files.json`, `package.json`, `react.ts`, `preflight-restore.css`, the test support and the traits baseline;
- P1 to P12 against RD-99 and the plan with its rulings, with the affected files in Chromium, the mutations in the three engines, and readings in each engine's own tree;
- `verify` run 47363562250, and the proposed baselines' images;
- the two deviations that the coordinator named, and the report's others.

**Not covered:**

- the visual rows' pixels against Material's figures, which are the owner's to compare;
- other components' state-layer rows, for reviewer-5's pattern;
- `size.txt`'s figures, which weren't re-measured;
- N3's rail, which RD-99 property 2 prepares for but which doesn't exist yet.

**Probes and scratch:** `p12-probe-1.ts` and `p12-probe-2.ts` ran as `tests/navigation/zz-probe.browser.test.ts`. The P12 copy ran as `tests/navigation/zz-p12-preread.browser.test.ts`. Both files were removed after the runs. The worktree's build outputs, which git ignores, are the build of `ef27944a6`.
