# PR #542 — feature proof of `mx-search-bar` and `mx-search-view` (`repo:RD-113`, #530), without S12

**Files read at:** `46120208f`, the head of PR #542 (`material-x/search-1`), from `origin`, checked out detached in slot h. The branch merged `origin/main` at `9a0357551`. The head didn't change during the review.

**Subject:**

- [`repo:RD-113`](../../decisions/RD-113.md), whose status reads _"**Implemented** by #542, except property 9's arrow keys between the results"_;
- [the plan](../../search-1/search-plan.md): its rows S1 to S11, its witnesses, its visual rows V1 to V6, its Work and its stopping boundary. S12 and property 9's arrow keys wait for #538 and are out of this proof;
- [the implementer's report](../../search-1/search-report.md), its witnesses, its size reading and its open points;
- the change from `origin/main` to `46120208f`: 48 files;
- the six baselines that PR #543 (`baselines/material-x/search-1`, `72e68fd7f`, recorded on GitHub's runner at `46120208f`) proposes into the branch, and the owner's observations on V4 and V6, relayed by the coordinator during the review.

The browsers are Playwright's Chromium, Firefox and WebKit, headless, on Linux.

**Verdict: findings.** In the three engines, the bar is a button named by its text, and the view is a modal dialog. The view focuses its field and closes on one Escape, on `close()` and, docked, on the scrim, returning focus. Its dialog and field are named by `placeholder` or a host `aria-label`, in each engine's own tree. Each required property has rows that fail without its mechanism in Chromium. **`verify` fails on the head** in each engine, beyond the six visual rows that have no baselines yet. Four findings concern the element, five concern the rows or the visual capture, and one each concerns the documentation and the architecture document:

- reviewer-1 (A): in a right-to-left page, Firefox places the docked view off the window;
- reviewer-2 (A): a host `aria-labelledby` doesn't name the dialog or the field, in any engine;
- reviewer-3 (A, for the architect): slotted list items paint their own surface over the results, and in forced colors over the results' outline. This is the owner's V6 observation, and it is the component;
- reviewer-4 (B): the `hidden` suite fails for `mx-search-view` in the three engines, and its _hidden_ rows hold for a closed view without showing anything;
- reviewer-5 (B): the four accessibility-tree rows have no engine condition, and fail in Firefox and WebKit;
- reviewer-6 (B): V4 captures the fixture's frame and not the window, so it clips the full-screen view. This is the owner's V4 observation, and it is the capture;
- reviewer-7 (B, plausible): V6 records the field's caret, which forced colors make visible against the fixture's rule;
- reviewer-8 (B): S5's _focusable lead_ row passes without `autofocus` in Firefox and WebKit;
- reviewer-9 (B): S9's _top of the anchor_ rows pass without `anchor(top)` in WebKit;
- reviewer-10 (B): the documentation declares `Meta+K` while its handler also opens the view on Ctrl+K;
- reviewer-11 (C, for the architect): `architecture.md`'s native container doesn't describe the view.

## `verify`

Run [47534274810](https://github.com/ausginer/material-x/actions/runs/47534274810) on `46120208f` (`pull_request`). The run on `79cf1a571` was cancelled.

- passed: `scope`, `static`, `system-deps` (3), `docs` and `measurements`. Skipped: `records` and `deploy`;
- **`chromium` failed:** 7 failed, 8355 passed, 16 skipped. Six are V1 to V6, which have no reference screenshot on the branch until #543 merges. The seventh is `tests/core/hidden.browser.test.ts` _hidden > mx-search-view > should have a box without it_ (reviewer-4). The affected files otherwise pass: `search-bar` and `search-view`, browser and spec, `axe`, `traits-baseline`, `press-target`, `preflight-restore`, and the four node files;
- **`firefox` failed:** 8 failed, 6722 passed, 1 expected fail, 301 skipped. The failures are the `hidden` row (reviewer-4), the four tree rows of `search-bar.browser.test.ts` and `search-view.browser.test.ts` (reviewer-5), and S9's three right-to-left rows _should cover the top of a 300px, 500px, 800px anchor, centred on it_ in `search-view.spec.browser.test.ts` (reviewer-1). `search-bar.spec.browser.test.ts`, `traits-baseline`, `press-target`, `core/press-target.spec` and `preflight-restore` passed. `axe` runs in Chromium only;
- **`webkit` failed:** 5 failed, 6705 passed, 7 expected fail, 315 skipped. The failures are the `hidden` row and the four tree rows. Both spec files, `traits-baseline`, `press-target`, `core/press-target.spec` and `preflight-restore` passed;
- **every failure in the affected files is reproduced locally, in its engine, that file only** ([unmutated](checks/unmutated.txt), and the unmutated block of [mutations](checks/mutations.txt) for the tree and right-to-left rows).

## Readings

1. **The affected files, unmutated, in Chromium** ([transcript](checks/unmutated.txt)): `tests/search/` (four row files, the visual file aside), `axe`, `traits-baseline`, `press-target`, `preflight-restore` (browser and node), `package-entries`, `manifest-exports` and `support/visual-contracts.node.test.ts`: 12 files, 693 passed and 2 skipped (`press-target`'s slider rows). `tests/core/hidden.browser.test.ts` also reads `files.json`, which the unit changes. Neither the report's list nor this review's first run named it. Alone, it fails one row in each engine (reviewer-4).

2. **Mutations, repeated in the three engines.** [`mutate.py`](mutate.py) applied each mutation to `packages/material-x/src`, ran the four search row files in one engine, and wrote the file back ([transcript](checks/mutations.txt)). Unmutated, the 211 rows pass in Chromium. Firefox fails 7 (reviewer-1's 3 and reviewer-5's 4) and WebKit 4 (reviewer-5's). The table counts the rows that each mutation adds to those.

   | Mutation | Property | Chromium | Firefox | WebKit |
   | --- | --- | --- | --- | --- |
   | W1: the field `type="search"` | S6, S7 | 9: the 8 Escape rows and the role row | 9 | **1: the role row.** One Escape closes the view in WebKit with `type="search"` too, as the plan's probe reads, so the property holds there |
   | W2: `autofocus` removed | S5 | 1: _focus the field with a focusable lead_ | **none** (reviewer-8) | **none** (reviewer-8) |
   | W3: `closedby` stays `closerequest` docked | S6 | 4: the scrim's 3 and the `closedby` row | 4 | 4 |
   | W4: the host's `close` not fired | S6 | 5 | 5 | 5 |
   | W5: the trail slot outside the button | S4, S2 | 6: the click on the trail, the slots' row, and S2's 4 trail rows | 6 | 6 |
   | W6: the docked width not clamped | S9 | 4: 300px and 800px, both directions | 4 | 4 |
   | W7: the full-screen bar's margins at 24px | S8 | 2 | 2 | 2 |
   | B1: no `aria-haspopup` | S4 | 2: the attribute row and the tree row | 1: the attribute row | 1 |
   | B2: the bar's `useARIA` removed | S4 | 4: 2 attribute rows and 2 tree rows | 2: the attribute rows | 2 |
   | B3: the bar's focus forwarding removed | S4 | 1 | 1 | 1 |
   | B4: the bar's ripple removed | S3 | 5: the 4 state-layer rows and the shadow row | 5 | 5 |
   | B5: no `max-inline-size: 720px` | S1 | 1 | 1 | 1 |
   | B6: no focus indicator | S3 | 1 | 1 | 1 |
   | B7: no ellipsis | S2 | 2 | 2 | 2 |
   | B8: the hovered rule while pressed | S3 | 1: the pressed layer | 1 | 1 |
   | V1: `show()` for `showModal()` | S5 | 7: `:modal`, the inert page, the scrim's focus, and S8's 4 cover and scroll rows | 8: the same and a margin row | 3: `:modal`, the inert page, the scrim's focus |
   | V2: no `justify-self: anchor-center` | S9 | 6 | 3: the left-to-right rows. The right-to-left 3 already fail | 6 |
   | V3: no `inset-block-start: anchor(top)` | S9 | 6 | 3, as V2 | **none** (reviewer-9) |
   | V4: no `role="searchbox"` | S7 | 2: the attribute row and the tree row | 1 | 1 |
   | V5: the dialog not named by `placeholder` | S7 | 2: the attribute row and the tree row | 1 | 1 |
   | V6: the dialog's `useARIA` removed | S7 | 1: the host's `aria-label` | 1 | 1 |
   | V7: the view's focus forwarding removed | S5 | 1: the host's `focus()` | 1 | 1 |
   | V8: the results `overflow: visible` | S8, S9 | 4 | 4 | 4 |
   | V9: no docked maximum height | S9 | 2 | 2 | 2 |
   | V10: no docked minimum height | S9 | 2 | 2 | 2 |
   | V11: no docked scrim | S9 | 2 | 2 | 2 |
   | V12: the header a `<form method="dialog">` | S7 | 1: Enter neither closes nor fires | 1 | 1 |
   | V13: `value` not read from the field | S6, S7 | 6 | 6 | 6 |
   | V14: `placeholder` not given to the field | S7, S10 | 3: the attribute row and 2 placeholder colour rows | 1: the attribute row | 1 |

   W1 to W7 are the plan's witnesses. B1 to B8 and V1 to V14 are this review's, one for each mechanism of a required property.

   **Read from the implementer's Chromium record:** none. Each of the record's seven witnesses was repeated, as W1 to W7, with the same failing rows in Chromium. W5's row is the one the implementer strengthened after it first passed: it now requires the button on the click's path, and fails in each engine.

   **Mutation results that differ between engines:**
   - W2 survives in Firefox and WebKit (reviewer-8), and V3 in WebKit (reviewer-9).
   - W1 fails only the role row in WebKit, because there one Escape closes the view with either field type. The plan's probe records that behaviour, and `RD-113` _Why_ gives it.
   - B1, B2, V4 and V5 fail no tree row in Firefox and WebKit, because those rows already fail there (reviewer-5). Their attribute rows fail in each engine.
   - V1 fails fewer full-screen geometry rows in WebKit, where a non-modal dialog with the view's sheet also covers the window. Its `:modal` and inert rows fail in each engine.
   - V14's placeholder colour rows read `::placeholder`'s computed style, which Firefox and WebKit give without a placeholder. The attribute row fails in each engine.

3. **Each engine's own accessibility tree** ([probe](engine-trees.ts), [readings](checks/engine-trees.txt)), the plan's _Engines_ reading. The probe adapts the navigation rail's tree probe: it bundles the built `icon`, `list`, `list-link-item`, `search-bar` and `search-view` entries into a page with a bar and an open view, and reads Chromium's tree through CDP, WebKit's through the inspector and Firefox's through Marionette.
   - **With `placeholder="Search the site"`,** the dialog is `dialog` and the field `searchbox`, both named _Search the site_, in each engine. **With the host's `aria-label="Site search"`,** both are named _Site search_ in each engine.
   - **With the host's `aria-labelledby`** naming a heading _Site search_ in the page, both stay _Search the site_ in each engine (reviewer-2).
   - **The bar, with the view closed,** is `button`, named _Search_ without the hidden `⌘K`, in each engine. While the view is open, Chromium and Firefox leave the inert bar out of the tree, and WebKit keeps it.

4. **The engines' behaviour beyond the rows** ([probe](search-probe.browser.test.ts), [readings](checks/search-probe.txt)), run alone in each engine.
   - **An `mx-search-bar` as the opener,** as the documentation has it, with a full-screen and a docked view. In each engine, Enter on the bar opens the view, and Escape closes it and returns focus to the bar's button, with `:focus-visible`. A click on the docked scrim closes it and returns focus too. The rows use a native button as the opener.
   - **The docked view on the bar's part,** through the documentation's two rules, in each engine. The header's top is the button's, and it is 360px wide. Its centre is 6px from the button's, because the probe's bar starts 24px from the window's edge, and `anchor-center` keeps the widened header inside the window. That is the property's behaviour at an edge, and the rows' anchors aren't near one.
   - **A docked view on a 300px anchor at x = 490:** the header is at x = 460, 360 wide, in each engine, left to right. **Right to left,** it is at 460 in Chromium and WebKit, and at **−460** in Firefox, with the same computed `justify-self: anchor-center`, `left: 0px` and `right: 0px` (reviewer-1).
   - **An open view with `hidden`** keeps its dialog `:modal` with no box, and its host `display: none`, in each engine. Removing `hidden` shows it again.

5. **The six proposed baselines** (#543, `72e68fd7f`), read as images.
   - **V1 and V2:** the board's top bar, 952px wide, with the 300px bar beside _Docs_ and two icon buttons. The bar is 56px tall and fully rounded, with its icon, _Search_ and `⌘K` placed as S2 says, mirrored right to left.
   - **V3:** the docked view on the bar, under the scrim. The header covers the bar, widened by 12px on each side, so it covers the start of _Docs_. The results are 2px below. The three results lie on a lighter surface than the results container's (reviewer-3).
   - **V4:** 364px wide for a 412px window. The bar's leading end and the results' first letters are cut on the left, and the bar runs off the right edge (reviewer-6).
   - **V5:** the bar in forced colors, with its 1px outline.
   - **V6:** the docked view in forced colors. The header's outline is whole. The results container's outline shows only between rows and at its top and its bottom corners, as short marks on its left and right edges (reviewer-3). The field shows a caret after _but_ (reviewer-7).

6. **What V4 and V6 capture** ([readings](checks/search-probe.txt), Chromium):
   - **V4.** The row screenshots the fixture's frame. At 412×915 the frame spans x = 24 to 388, while the full-screen dialog spans 0 to 412 and its header 12 to 400. The field spans 28 to 384, and is 356px wide. So the image is the frame's 364px, not the field's 356px, and it cuts 24px from each side of a view that S8's rows place correctly.
   - **V6.** Read from a screenshot in forced colors, the results container's left and right edges are black between two rows, and the list item's own colour, `rgb(249, 250, 239)`, beside each row. Each item's box is `position: relative`, and paints over the container's 1px outline, which is drawn inside its edge. The header's edge is black.
   - **The field's caret.** The fixture's `caret-color: transparent` computes to `rgba(0, 0, 0, 0)`, and to `rgb(0, 0, 0)` once forced colors are emulated.
   - **The results' surface,** docked: the results container is `rgb(232, 233, 222)`, and a slotted `mx-list-link-item` is `rgb(249, 250, 239)`.

7. **The points that the implementer named:**
   - _S4's click row now checks the button on the click's path:_ W5 fails it in each engine.
   - _Slotted list items paint their own surface:_ reviewer-3.
   - _The field shows focus only by its caret:_ no property of `RD-113` or row of the plan asks for another indicator. The page's figures draw the focused field with its caret only, and in forced colors the caret is drawn. No finding.
   - _`architecture.md`'s native containers:_ reviewer-11.

## Findings

### reviewer-1 (A): in a right-to-left page, Firefox places the docked view off the window

- **Current behaviour:** the docked dialog is `justify-self: anchor-center` under `inset: auto`. In a right-to-left page, Firefox puts a 300px anchor's header at x = −460, where Chromium and WebKit put it at 460, over the anchor at 490.
- **Why it is a problem:** `RD-113` property 6: _"Its header covers the anchor's top, centred on it."_ A site in a right-to-left language that docks the view, as the documentation's anchor rules do, shows Firefox users no view, while its scrim and the inert page stay. S9's three right-to-left rows fail in `verify`.
- **Evidence:** CI's `firefox` job: _expected [ 64, -280 ] to deeply equal [ 64, 640 ]_. The same 3 rows fail locally in Firefox, unmutated. The probe's reading, reading 4. Neither the plan's probe nor the implementer's `docked-centre` probe sets a direction, so both read left to right.
- **Required property:** in each engine and in either direction, the docked header covers the anchor's top, centred on it.
- **Routing:** the implementer. If no placement holds in Firefox without script or an engine condition, the plan's stopping boundary applies: _"the page-named anchor doesn't place the docked view through the parts in an engine"_.

### reviewer-2 (A): a host `aria-labelledby` doesn't name the dialog or the field

- **Current behaviour:** the view's two `useARIA` calls copy the host's `aria-labelledby` value, an id, to the dialog and the field in its shadow tree. An id there resolves only within the shadow tree, so the reference names nothing, and both keep the name from `placeholder`.
- **Why it is a problem:** `RD-113` property 4: _"A host `aria-label` or `aria-labelledby` stands over it."_ A page that labels its search with a visible heading gets the placeholder's name instead. The view's JSDoc says the same as the decision. S7's rows check only `aria-label`.
- **Evidence:** reading 3: in each engine's tree, with `aria-labelledby` naming a heading _Site search_, the dialog and the field are named _Search the site_. `mx-slider` resolves a host `aria-labelledby` through `ariaLabelledByElements`. The bar copies `aria-*` the same way (`RD-113` property 2), and this review didn't read the bar with `aria-labelledby`.
- **Required property:** a host `aria-labelledby` names the dialog and the field, in each engine, as `RD-113` property 4 says.

### reviewer-3 (A, for the architect): slotted list items paint their own surface over the results, and over the results' outline in forced colors

The owner's observation on V6, and the implementer's open point.

- **Current behaviour:** the results container takes the view's `container.color`, or `contained.background.color` full-screen. A slotted `mx-list-link-item` paints its own container colour over it: docked, `rgb(249, 250, 239)` on `rgb(232, 233, 222)`. In forced colors the container's 1px outline is drawn inside its edge, and each item's positioned box paints over it, so the outline shows only between rows. That is the marks in V6.
- **Why it is a problem:** the plan's reading of _Color_: _"in the full-screen layout the results lie on surface container low … In the docked layout the bar and the results are surface container high."_ V3 and V4 draw results on another surface than the one the rows assert. In forced colors the docked results have no continuous boundary against the page. V6 records the component as it renders, and the capture is faithful.
- **Evidence:** readings 5 and 6. V3, V4 and V6 in #543.
- **Routing:** `RD-113` property 5 says that the view gives the results no style. Whether the view, the list or the page owns the results' surface, and the outline in forced colors, is the architect's call.

### reviewer-4 (B): the `hidden` suite fails for `mx-search-view`, and its other rows hold for a closed view without showing anything

- **Current behaviour:** `tests/core/hidden.browser.test.ts` creates each `files.json` runtime element and expects a box without `hidden`. It opens a popover first, and nothing opens the view. A closed view has no box, so _should have a box without it_ fails. _Should be hidden with it_ passes, since the closed view has no box either way.
- **Why it is a problem:** `verify` fails on the head in the three engines. The suite is `repo:RF-121`'s evidence that `hidden` hides each element, and for the view it shows nothing. Opened, a view with `hidden` keeps its dialog modal with no box, so the page stays inert with nothing shown (reading 4).
- **Evidence:** CI's three engine jobs, and the file alone in each engine ([unmutated](checks/unmutated.txt)).
- **Required property:** the suite's rows pass for `mx-search-view` and show what `hidden` does to it.

### reviewer-5 (B): the four accessibility-tree rows have no engine condition, and fail in Firefox and WebKit

- **Current behaviour:** `search-bar.browser.test.ts`'s two _accessibility tree_ rows and `search-view.browser.test.ts`'s two call `commands.readAccessibilityTree`, which opens a CDP session that only Chromium has. No `runIf` limits them. In Firefox and WebKit each throws _CDP session is only available in Chromium_.
- **Why it is a problem:** `verify` fails on the head in Firefox and WebKit. The plan: _"Rows name no engine, except the accessibility tree rows, which read Chromium's tree … as `repo:RD-99`'s P11 does"_, whose rows run under `describe.runIf(server.browser === 'chromium')`.
- **Evidence:** CI's `firefox` and `webkit` jobs, and the unmutated runs in [mutations](checks/mutations.txt).
- **Required property:** the tree rows run in Chromium only, and the other engines' rows pass.

### reviewer-6 (B): V4 captures the fixture's frame, not the window, and clips the full-screen view

The owner's observation on V4.

- **Current behaviour:** each visual row screenshots `page.getByTestId('frame')`, the fixture's `<div>`. At 412×915 that frame spans x = 24 to 388. The full-screen dialog is in the top layer and spans the window, 0 to 412. So the 364px image cuts 24px from each side: the bar's leading margin and end, and the first letter of each result.
- **Why it is a problem:** V4 is _"a full-screen view in a 412×915 window"_. The owner reads the bar's 12px margins and the results' start in it, and the image shows neither. The view is correct: its header spans 12 to 400, which S8's margin rows assert. The owner's hypothesis that the image is the field's box doesn't hold: the field is 356px wide, from 28 to 384, and the image is the frame's 364px.
- **Evidence:** reading 6. V3 and V6 are cut to the frame the same way, at 1152px for 1200px, which leaves out none of their subject.
- **Required property:** V4's image is the full-screen view as the window shows it.

### reviewer-7 (B, plausible): V6 records the field's caret, which the fixture means to hide

- **Current behaviour:** the fixture hides the caret with `caret-color: transparent` on the field's part, _"no caret, which blinks"_. In forced colors the caret colour is forced, to `rgb(0, 0, 0)`, and V6 draws a caret after _but_.
- **Why it is a problem:** a screenshot that includes a blinking caret can match its baseline at one moment and not at the next, which is what the fixture's rule exists to prevent. **Plausible:** this review didn't run V6 repeatedly on GitHub's runner, and didn't establish that the caret blinks there.
- **Evidence:** reading 6, and V6 in #543.
- **Required property:** V6's capture holds nothing that changes over time.

### reviewer-8 (B): S5's _focusable lead_ row passes without `autofocus` in Firefox and WebKit

- **Current behaviour:** with `autofocus` removed (W2), Firefox and WebKit still focus the field at opening, with an `mx-icon-button` in `lead`. Chromium focuses the lead's button, and the row fails there only.
- **Why it is a problem:** the plan: S5 _"fails … without `autofocus`"_. In two engines the row doesn't witness the mechanism, and neither the row nor the plan says why. **The cause is plausible, not established:** the two engines appear to choose the dialog's first focusable descendant in its own tree, where the slotted lead isn't one.
- **Evidence:** W2 in [mutations](checks/mutations.txt).
- **Required property:** the row fails without the mechanism in each engine where the mechanism is needed, and the record says where it isn't.

### reviewer-9 (B): S9's _top of the anchor_ rows pass without `anchor(top)` in WebKit

- **Current behaviour:** with `inset-block-start: anchor(top)` removed (V3), WebKit still puts the header's top at the anchor's, with a computed `top` of `0px`. Chromium puts it at 0 and Firefox at 120, the dialog's static position, and both fail the rows.
- **Why it is a problem:** the rows don't witness the mechanism in WebKit. **The cause isn't established:** this review didn't find what places the header there in WebKit.
- **Evidence:** V3 in [mutations](checks/mutations.txt). The probe's mutated reading, in [search-probe](checks/search-probe.txt).
- **Required property:** the rows fail without `anchor(top)` in each engine, or the record says why WebKit needs no `anchor(top)`.

### reviewer-10 (B): the documentation declares `Meta+K` while its handler also opens the view on Ctrl+K

From the coordinator's reading of the documentation, which this review confirms.

- **Current behaviour:** `search.mdx`'s `usageSnippet` gives the bar `aria-keyshortcuts="Meta+K"`. Its `openSnippet` opens the view when `event.metaKey || event.ctrlKey`. The story declares `"Meta+K Control+K"`.
- **Why it is a problem:** `RD-113` property 2: _"A page gives its shortcut as `aria-keyshortcuts`"_. A page that copies the snippets announces one shortcut and handles two, so a user on a system without a Meta key isn't told of the one they have. The page and its own story disagree.
- **Evidence:** `src/search/search.mdx`, lines 23 and 38, and `search.stories.tsx`, lines 55 and 69.
- **Required property:** the documented `aria-keyshortcuts` names each shortcut that the documented handler takes.

### reviewer-11 (C, for the architect): `architecture.md`'s native container doesn't describe the view

The implementer's open point, which this review confirms.

- **Current behaviour:** `architecture.md`, _Components_, defines a native container as one whose element is _"a `<button>` or an `<a>`"_, which _"takes focus: the shadow root delegates focus, and `focus()` on the host reaches it"_, and lists them. `RD-113` property 3 makes `mx-search-view` a native container whose element is a `<dialog>`, and its `focus()` reaches the field. The list names neither search element.
- **Why it is a problem:** `architecture.md` is current-state documentation, and the category's statement that focus lands on `.host` is what the shared helpers rely on. No consumer sees it, and no helper keyed on `.host` applies to the view today.
- **Required property:** the categories describe the two elements as `RD-113` makes them.
- **Routing:** the implementer leaves it to a documentation pull request of its own. The architect decides its content.

## Scope and limits

- **Covered:** `RD-113` properties 1 to 8 and 10 against the source; S1 to S11 through their rows and 29 mutations in the three engines; the plan's seven witnesses; the dialog's, the field's and the bar's names in each engine's own tree; the opener, the docked placement through parts, and `hidden`, probed in the three engines; V1 to V6 as proposed in #543, read as images, and what V4 and V6 capture; the documentation page, read; the implementer's four open points.
- **Not covered:** S12 and property 9's arrow keys, which wait for #538; the visual rows' runs, which are CI's; the stories rendered in Storybook; the size reading, which the report gives and this review didn't repeat; the bar's `aria-labelledby` in the trees (reviewer-2).
- **Scratch:** the probe ran from `tests/search/` as `zz-search-probe.browser.test.ts` and was removed. Each mutation's file was written back from its saved text. `packages/core` was rebuilt in the slot, and `packages/material-x` built at its root for the tree probe. Both builds are ignored output, kept for the slot's next unit. Slot h's tree was clean before and after the runs, apart from this record.
