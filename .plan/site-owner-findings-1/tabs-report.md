# Unit 3, tabs: #852

**Implemented on 2026-12-20 by the implementer, on `repo/site-tabs-1`,** from `main` at `c246f4efe`, on the coordinator's task: `#852 r0` with decisions at `c246f4efe`, which implements [`repo:RD-190`](../decisions/RD-190.md), all eight properties. The [plan](site-owner-findings-plan.md) sets the unit's place, after _Tables_.

## What changed

- **CSS hides the sections** that aren't shown, in `components.styles.css`, under `@media screen and (scripting: enabled)`. Print and a page without scripts match no rule that hides one (property 6). Each section is at least as high as the window less the top bar and 64px, the tabs' 48px and the gap, so a press on a shorter section never makes the page shorter than its scroll position (property 2). A section, and an element in it with an id, stops 80px under the top bar: the tabs, the gap and 16px.
- **One rule shows the section.** The build writes `<style>#playground{display:block}</style>` after the tabs. An inline script after it, `setUpSectionBar` in `src/components/section-bar.ts`, which the page inlines as the layout inlines the stored scheme's, rewrites that rule to show the section that the address names, or the one that holds the element it names, and the first section for any other address. It runs before the sections are parsed, so the rule applies to each section as it arrives, and no other section is drawn first (property 4). While the page is still parsing, the first section isn't the fallback, because the named element may not have arrived. It also moves `selected` and `aria-current` to the tab of the shown section (property 1).
- **A press** on a tab, without a modifier key, cancels the link's navigation, pushes the tab's address and shows its section, so the page doesn't scroll (properties 2 and 3). With Ctrl, Meta, Shift or Alt the browser follows the link, so a new tab or window opens at the section's address (property 3). The pushed entry's `scrollRestoration` is `manual`: Back and Forward to it leave the page where it is. With `auto`, Chromium scrolled to the section on Back to an entry for which it had saved no position.
- **`popstate` and `hashchange`** show the section of the new address (property 3). A fragment navigation from elsewhere, such as an edited address, creates an entry whose state is `null`, and the script then scrolls to the named element once its section is shown: Firefox and WebKit scroll to the fragment before `popstate`, while the element is hidden, and then don't scroll. Every entry that the page has shown carries a state, so Back and Forward keep the browser's scroll.
- **At the end of parsing,** `readystatechange`, the script shows the section again, now that a named element exists, and scrolls to that element if the page is at its top. While a module script is pending, Chromium and WebKit don't scroll to the fragment, and in a window lower than the tabs' place they would stay out of the window (property 4).
- **The entry** no longer sets up the section bar, so a held or failed entry changes nothing of it (property 7). `components-entry.ts` drops the import.
- **The snapshot** checks that no script changes a page's light DOM. The script rewrites the build's `<style>` with the same text when the address names no section, which is the snapshot's case, so the check holds. A `<style>` added to the head failed it on every component page.

## Rows

CC4 in `packages/site/tests/rows/components.node.test.ts` replaces the rows of the section in view with #852's. Except where a row says otherwise, they read Buttons at 1280 by 900, whose sections are 624px, 764px, 3,521px and 236px high:

- **Properties 1 to 3, a press:** from a page scrolled so that the tabs are about 200px down the window, a press on Tokens, Accessibility, Variants and Playground each displays that section alone, puts `aria-current` on its tab alone, leaves the tabs at the same place, and sets the address. Tokens to Accessibility is to the shorter section.
- **Property 3, Back and Forward:** after those presses, four steps Back and two Forward each read the same, the last Back at the address without a fragment.
- **Property 3, a new tab:** a press with `ControlOrMeta` leaves the page as it was and opens a page that shows Tokens at `#tokens`.
- **Property 5, the playground:** after _Tonal_ and _Disabled_, a press on Tokens and Back, the subject's `outerHTML`, the code and each control's `checked` are as before.
- **Property 4, loads:** `#tokens` and `#accessibility-title`, with the module scripts held, refused and served, in a window 600px high, below the tabs' place. Every frame from the first displays no section or the named one, the tab is current, the tabs are under the top bar, and the section's start or the element is after them and in the window.
- **Property 4, a page that arrives in parts:** the same two addresses, with the server pausing 200ms before each `<section` and the module scripts held. No frame displays another section.
- **Property 4, an address changed on the page:** from the page's end, `location.hash = '#accessibility-title'` displays Accessibility, with the tabs and the heading in the window.
- **Property 7:** a press on Tokens with the module scripts held, and with them refused, reads as a press with them served. The row presses the tab's link with `force`: until the tab upgrades its host has no box, and WebKit draws no frame while a module script is held, so Playwright never finds the link stable.
- **Property 6:** with scripts disabled, every section is displayed in order, each tab's link has its section's address, and a press on Tokens puts its start 80px under the top bar. In print, after a press on Tokens, every section is displayed.
- **Property 5, the instances:** the box of every element of the Variants instances, their roots' included, from the section's start, is the same after a press on Variants as on a load of `#variants`.
- **Property 8:** CC4's first row, kept, reads from the built HTML that each page's tabs link to its sections in order. The search rows, unchanged, read the index.

**Other rows that read a hidden section** now open its address: CC7 at `#variants`, CC8 and #851's at `#tokens`, CC14 presses Variants before an instance's tab, CC16 reads the playground and then `#variants`, and #850's in `spec-page.node.test.ts` opens Buttons at `#tokens`. CG1 compares a component page with scripts disabled with the upgraded one with every section displayed in both, because with scripts disabled the page shows every section and upgraded one, which `RD-190` property 6 decides. G2 in `output.node.test.ts` allows a component page's inline script.

## Discrimination

[Transcript](checks/tabs-mutations.txt), [mutations](probes/tabs-mutations.js.txt). Chromium unless the row says otherwise:

| Property | Mutation | Fails |
| --- | --- | --- |
| 1 | `aria-current` stays on a tab that isn't current | 12 rows: presses, Back, new tab, loads, the address change |
| 2 | No `min-block-size`: a repair that only hides the sections | the press row, at Tokens to Accessibility, and Back |
| 2, 7 | The press follows the link and scrolls | the press row, Back, and the presses with the script held and refused |
| 3 | No `popstate` or `hashchange` listener | Back, the playground's row, the address change |
| 3 | `scrollRestoration` stays `auto` | Back |
| 3 | A press with a modifier key is cancelled too | the new tab |
| 4 | `:target` alone, during the load | the loads, held, refused and served, and the parts, in Chromium and WebKit; in Firefox, which matches `:target` at once, the parts alone |
| 4 | The first section as the fallback while the page parses | the parts, for both addresses, in the three engines, and Chromium's held `#accessibility-title` load |
| 4 | No scroll at the end of parsing | the held loads at 600px |
| 4 | No scroll after an address change | the address change, in Firefox and WebKit. Chromium runs `popstate` before its scroll to the fragment, so the section is shown by then |
| 5 | A switch puts back the playground's instance as built | the playground's row |
| 5 | `.component-section:target { display: grid !important }` | the instances' row |
| 6 | The sections hidden in every medium | scripts disabled, print |
| 7 | The script waits for `mx-link-tabs` to be defined | the loads and the presses with the script held and refused, and the served loads |
| 8 | The HTML has no Tokens section | CC4's first row, and 10 rows that press or load Tokens |

**Two mutations read nothing, and why.** A switch that sets the playground's `outerHTML` to itself keeps the subject's attributes, the code and the controls, because `outerHTML` writes the current state: it isn't a fault. A Variants section laid out off-screen at 300px wide, or at 0 by 0px, before the press draws every instance as a load of `#variants` does, on each of the eight pages with Variants among the fifteen that it read ([reading](checks/tabs-hidden-variants.txt), [probe](probes/tabs-hidden-variants.ts.txt)): each instance lays out again when shown. The instances' row therefore reads a section whose style depends on how it was shown. _(Corrected 2026-12-20, after the feature proof's `reviewer-3`: the first reading added its style from an init script, which throws in Chromium and WebKit, so it read the unmutated page. The reading cited now puts the style in the first load's served HTML, reports that it applied, and was read in Chromium, Firefox and WebKit.)_

## Verification

- CC4's 19 rows in Chromium, Firefox and WebKit: 57 of 57, before the last edit of `section-bar.ts`, a rewrite of the rule's text and of the current tab's choice. After it, Firefox and WebKit 38 of 38.
- The site's whole suite in Chromium after the last edit: 19 files, 678 of 678 rows.
- `just fmt`, `just lint-fix`, `just fmt` and `just lint` on the changed `.ts` and `.css` files, and `just fmt` on `[name].astro`. ESLint ignores the `.css` file. `just lint` reported `prefer-nullish-coalescing` on the current tab's choice, `(… && location.hash) || first`, which has no autofix, and the choice is now an `if`. `just typecheck` in `packages/site`: 0 errors.

## Limits and notes

- **While the entry is held, the tabs' look:** the script sets `selected` and `aria-current` on tabs that aren't upgraded, and the rows read the attributes. The tab's selected drawing waits for the upgrade. The feature proof's `reviewer-1` reads this as a defect, and its repair waits for the architect: see _Remediation_.
- **_Find in page_** finds only the shown section's text, as `RD-190` accepts.
- **The inline script costs each component page** its source, 2,074 bytes on Buttons before compression, as the layout's stored scheme does.
- **`RD-190`'s status** names this pull request, #884.

## Remediation of the feature proof

**Remediated on 2026-12-20 by the implementer, on `repo/site-tabs-1`,** from `1189e692f`, on the coordinator's task: [the feature proof](../reviews/site-owner-findings-1/tabs-feature-proof-claude.md) at `0fd5ca6d1`, not accepted, with `#852 r0` and decisions at `c246f4efe`. `reviewer-2` and `reviewer-3` are repaired. **`reviewer-1` is stopped for the architect,** because its repair needs a decision.

### `reviewer-1`: stopped for the architect

The snapshot draws a tab's selection before the upgrade from the host's `data-snapshot-state`, the marker that carries the custom states (`repo:RD-143` property 2). The inline script moves `selected` and `aria-current` and not the marker. To draw the selection that it shows, the script would have to write the `selected` state into the marker of a tab that hasn't upgraded. That is a script that writes an element's state before the element upgrades, which [`repo:RD-182`](../decisions/RD-182.md) property 2 forbids to every script but Home's recolour bar: _"Another exception is a new decision."_ `RD-190` names no such exception, and its _Why_ asks only for _"a few inline lines"_ for the section. So the repair is the architect's, and nothing is committed for it.

**The choices, for the architect:**

- **(a) A second exception to `RD-182` property 2:** the section bar's inline script also writes `selected` into the marker of each tab that hasn't upgraded and has the build's declarative root. The build's own load has no root, so the serialized page is unchanged. It copies one name of material-x's, `selected`, as `RD-182` copies `checked`. **Read, not committed** ([reading](checks/tabs-drawn-candidate.txt), with its lines): on Buttons, with the entry held, refused and served, a load of `#tokens` and a press on _Tokens_ draw no frame with another tab drawn than the section shown, in Chromium, Firefox and WebKit. Without the lines the feature proof read 47 to 53 such frames held or refused, and 2 to 5 on a served load. A first attempt that wrote the marker on the build's load failed the build on every component page.
- **(b) The drawing as a cost** that `RD-190` lists beside _Find in page_: the selection is drawn on Playground until the upgrade, for the page's life when the entry fails.
- **(c) A change to `mx-link-tab` or to the snapshot,** such as a selection drawn from the `selected` attribute before the upgrade. Both are outside this unit.

If (a) is chosen, the row that the recheck asks for reads the drawn tab in each frame of the held, refused and served loads and presses, and its mutation removes the marker's write.

### `reviewer-2`: the rows say which engines need what they guard

The Back row, the held loads and the address change in `components.node.test.ts` now say, in their comments, which engines need the mechanism that the row's mutation removes, as `section-bar.ts` and the feature proof give it: `scrollRestoration` only in Chromium (M6), the scroll at the end of parsing in Chromium and WebKit (M9), and the scroll after an address change in Firefox and WebKit, because Chromium shows the section at `popstate`, before its own scroll (M10). The rows' assertions don't change.

### `reviewer-3`: the off-screen reading applies its condition

[The probe](probes/tabs-hidden-variants.ts.txt) now puts its style in the served HTML of the first load alone, as the feature proof's corrected copy does, reports the section's display with it, and reports whether the comparison load carries it. [The reading](checks/tabs-hidden-variants.txt), of a build of `0fd5ca6d1`: in Chromium, Firefox and WebKit, the style applies (`display block`), the comparison load doesn't carry it, and on each of the 8 pages with Variants every element of the instances has the same box after the press as on a load of `#variants`. The paragraph _"Two mutations read nothing"_ cites it.

### Verification of the remediation

- The candidate of (a) and the off-screen reading, in the three engines, as above. The site was then built again from the head's source.
- The rows' change is in comments alone. `just fmt`, `just lint-fix`, `just fmt` and `just lint` on `components.node.test.ts`, and `just typecheck` in `packages/site`: no lint error, and 0 errors. `oxfmt` and `git diff --check` on the Markdown and the records. The rows weren't run again.
- No mutation was run: no mechanism changed.

## `RD-200`: stopped on its expression

**On 2026-12-20, by the implementer, on `repo/site-tabs-1`** at `c71a6b8e8`, on the coordinator's task: `#852 r1`, decisions at `c71a6b8e8`, [`RD-200`](../decisions/RD-200.md) properties 1 and 2. **Stopped before committing source:** for an address that names an element the parser hasn't reached yet, property 1 and property 2 can't both hold as written. The work so far is in slot e's working tree and in [the diff](probes/tabs-rd200-wip.diff.txt). [Readings](checks/tabs-rd200-pending.txt).

### What the work does

- **The marker.** The section bar's script gets the snapshot's marker name from the page (`MARKER`). It moves `selected` in the marker of a tab that has the marker and hasn't upgraded, keeps the tab's other states, and writes only when the value changes. The build's own load has no marker yet, so the serialized page is unchanged.
- **A break between the tabs and the script.** The tabs have `opacity: 0` in their box until the parser has passed the script (`.section-bar:not(:has(+ style + script + *))`, under `(scripting: enabled)`), as `RD-182`'s display rule does for the recolour bar. `visibility` can't do it, because the snapshot's selected indicator sets `visibility: visible`.
- **An element inside a section.** While the page loads and the named element isn't parsed, the script leaves the tabs as they are, and a `MutationObserver` on the page's body runs the script again once the element arrives.
- **The rows** are #852 r1's: the tab drawn as selected (indicator visible, opacity counted) against the shown section and `aria-current` in each frame, on loads of `#tokens` and `#accessibility-title`, whole and in parts (a pause after the tabs and after the named element), and on a press on _Tokens_, with the script held, refused and served. Also the tabs at the bare address as the build wrote them.

### The contradiction

While the named element isn't parsed, no section is shown, and the script can't yet tell `#accessibility-title` from an id that is in no section, such as `#foo`.

- **Property 1** lets a frame with no section draw no tab as selected. The tab of the address is _Accessibility_ for `#accessibility-title`, and _Playground_ for `#foo`, but the script doesn't know which until the element arrives or parsing ends. So the only frame that is right for both draws no tab.
- **Property 2** lets the script write only the tabs' `selected`, `aria-current` and marker, and no style. It also says that _"for an address that names no section, it changes nothing in the tabs"_. `#foo` names no section.
- **To draw no tab,** the script has to deselect every tab, which changes the tabs for `#foo` until parsing ends, or hide the bar, which is a style. **To leave the tabs alone,** _Playground_ is drawn while the address is `#accessibility-title`. These frames come before the section arrives, so they aren't the case in `RD-200`'s _Read beside it_, which comes after.

**What was read** (Buttons, `#accessibility-title` in parts):

- **Tabs left as built:** frames with no section and _Playground_ drawn. In Chromium, 1 row fails (held). In Firefox, 3 rows fail (held, refused, served), with up to 13 such frames. In WebKit, 3 rows fail.
- **Every tab deselected while the element isn't parsed** (variant Va): the 35 rows pass in Chromium, Firefox and WebKit.

### The choices, for the architect

- **(a) Deselect every tab while the named element isn't parsed,** and select the first tab again at the end of parsing if the id is in no section. Property 2's _"changes nothing"_ then holds for the bare address, which is the page the build serializes, and for the end state at `#foo`, but not while `#foo`'s page is parsing. Va reads it.
- **(b) Leave the tabs alone,** and read property 1 as placing no constraint on a frame that draws no section. Then the opacity rule for the break between the tabs and the script isn't needed either.
- **(c) Hide the bar while the element isn't parsed,** which is a style that property 2 excludes.

### A note on the mechanism, the implementer's

In WebKit, a frame recorded in `requestAnimationFrame` shows _Accessibility_ with _Playground_ drawn, because the observer's callback hasn't run yet. Read in a microtask after the frame's callback, the frame is right. A page with no `requestAnimationFrame` callback might paint before the observer's callback runs, so the frame recorder can't settle which state is painted. After the ruling, the repair displays the section and selects its tab in the same write while the page loads: the script's rule then displays an element's section only when the script has found the element. No frame then depends on when the callback runs. Its rows and the mutation that removes the marker's write are read after the ruling.

## `RD-200` and `RD-201`: the repair

**Implemented on 2026-12-20 by the implementer, on `repo/site-tabs-1`,** from `b0d7b24db`, on the coordinator's task: `#852 r2` with decisions at `b0d7b24db`, which means [`RD-200`](../decisions/RD-200.md) property 1 and its property 2 as [`RD-201`](../decisions/RD-201.md) amends it, under the plan's _Unit 3's second ruling_. It finishes the work in _"`RD-200`: stopped on its expression"_ above, with the ruling's option (a). Both decisions' status sentences now name #884.

### What changed

- **`section-bar.ts`.** The page passes the snapshot's marker name (`MARKER`) to the script. For each tab that has the marker and hasn't upgraded, the script moves `selected` in it along with `selected` and `aria-current`, keeps the tab's other states, and writes only when the value changes. **While the page parses and the address names an id that no parsed element has yet,** the script shows no section (its rule is empty) and takes the selection off every tab. A `MutationObserver` on the page's body runs it again once the element arrives, and the end of parsing runs it as before. So a section is shown and its tab selected in one run of the script, and no frame depends on when the observer's callback runs. At an address without a fragment nothing in the tabs changes. At an id in no section, the end of parsing shows _Playground_ and selects its tab, which leaves the tabs as built.
- **`components.styles.css`.** Under `(scripting: enabled)`, the tabs have `opacity: 0` in their box until the parser has passed the script: `.section-bar:not(:has(+ style + script + *))`.
- **`[name].astro`** gives the script `MARKER`.

### The rows (#852 r2)

In CC4, `openWithScripts` also records each frame's tabs: those with `aria-current`, and those drawn as selected, which are the ones whose indicator passes `checkVisibility` with opacity and visibility counted. It also records whether the page is still parsing.

- **The drawn tab, in each frame** (`RD-200` property 1). Loads of `#tokens` and `#accessibility-title`, whole and in parts, with the script held, refused and served. The parts are cut after the tabs and after the named element. Also a press on _Tokens_ with the script held, refused and served. A frame that shows a section draws only that section's tab, and the tab with `aria-current` is that tab. A frame with no section draws no tab, or the address's tab. The loads in parts also read that the section is shown while the page is still parsing once its element has arrived, as _What a visitor sees_ in `RD-201` describes.
- **The bare address** leaves every tab's attributes as the build wrote them, with the script held (`RD-201` property 1).
- **An id in no section** (`#no-such-id`), whole and in parts, with the script held and served. The load ends with _Playground_ shown, its tab current, and every tab's attributes as built. No frame draws another tab (`RD-201` property 1).
- **Which engines catch what.** A comment in the rows says it. An engine draws frames while the page parses as it chooses: Chromium draws a whole page before its sections arrive more often than Firefox and WebKit. So the whole loads catch a frame drawn too early in some engines alone, and the loads in parts catch it in each.

### Discrimination

[Readings](checks/tabs-rd200-mutations.txt), [runner and mutations](probes/tabs-rd200-mutations.js.txt). The unmutated rows: 39 of 39 in each engine.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| MA: no marker write | 14 drawn-tab rows: every load and press, held and refused, and the served loads | the same | the same |
| MB: every tab unselected at an id in no section once parsed | the 4 rows of an id in no section | the same | the same |
| MC: the tabs as built while the element isn't parsed (`RD-201`'s rejected reading) | 5: `#accessibility-title` whole held, refused and served, and in parts held and served | 2: `#accessibility-title` in parts, held and refused | the same as Firefox |
| MD: no `opacity` rule before the script | 9: the loads in parts and the presses | 11: whole and in parts | 6: the loads in parts |
| MF: no observer | 3: `#accessibility-title` in parts, held, refused and served | the same | the same |
| M8: the first section as the fallback while the page parses | 3: `#tokens` in parts | 4 | 3 |
| ME: the section shown while the element arrives, before the script selects its tab | none | none | none |

- **MC, MD and M8 differ by engine** because of when each engine draws while a page parses, as the rows' comment says. _(Corrected 2026-12-20, after the recheck's `recheck-2`: this said that the loads in parts catch MC and MD in each engine. In the recheck's run, MC failed in Chromium only on a whole load. The loads in parts now also pause after the script, and they catch MC in each engine: see the next section.)_
- **ME reads nothing.** In these rows no engine drew a frame between the section being shown and the observer's callback. The earlier reading (`checks/tabs-rd200-pending.txt`) saw one in WebKit, read in `requestAnimationFrame` before the frame's microtasks. Showing the section and selecting its tab in one run keeps such a frame from being drawn at all, so the rows don't depend on its timing.

### Verification

- CC4 in Chromium, Firefox and WebKit, 39 of 39 each, unmutated and on a fresh build of the work. After that run, the press rows changed only the tab that they let a frame with no section draw: _Playground_ instead of none.
- In Chromium, with the site's own config and global setup: `snapshot.node.test.ts` and `components.node.test.ts`, 197 of 197. With the fast config on a fresh `just build`, every other site file passed but the rows that read the global setup's fixture builds, which that config doesn't make.
- `just fmt`, `just lint-fix`, `just fmt` and `just lint` on `section-bar.ts`, `components.node.test.ts` and `components.styles.css` (ESLint ignores the `.css` file), and `just fmt` on `[name].astro`: no lint error. `just typecheck` in `packages/site`: 0 errors. `oxfmt` and `git diff --check` on the records.

## The recheck's `recheck-1` and `recheck-2`, and `main` merged

**Repaired on 2026-12-20 by the implementer, on `repo/site-tabs-1`,** from `1d4e21d36`, on the coordinator's task: [the recheck](../reviews/site-owner-findings-1/tabs-feature-proof-recheck-claude.md) at `23b89037d`, not accepted, with `#852 r2` and decisions at `b0d7b24db`. [Readings](checks/tabs-recheck-repair.txt).

### `recheck-1`: the tabs hidden while the HTML stalls in the first section

- **The cause, read further.** In Chromium, and in WebKit with the rows' pauses, a `:has()` relation to an element that the parser adds applies only at a later change of the tree that a script makes. A change that the parser makes doesn't apply it. So `:has(+ style + script + *)`, which waits on the first section, holds the tabs hidden until the end of parsing or another script's write. A rule keyed on the page's body, `.component-body:not(:has(> .component-section)) > .section-bar`, does the same in both engines (the probe in the readings, and the unmutated rows: 6 rows fail in Chromium and 6 in WebKit).
- **The repair.** The rule waits on the script itself: `.section-bar:not(:has(+ style + script))`. The script's own writes come right after the parser adds it, at every address, the bare one included, where it rewrites its rule's text. In Chromium and WebKit those writes apply the relation, so the tabs are drawn once the script has run. Firefox applies it when the parser adds the script.
- **The rows.** The loads of the bare address and of `#playground-title` join the drawn-tab rows, whole and in parts, with the script held, refused and served. They pause after the tabs, after the script and after the Playground heading. That is the recheck's stall inside the first section, and the rows fail on it with `recheck-1`'s rule (MG). A frame of the tabs counts only the sections that it draws: since `main`'s [`RD-183`](../decisions/RD-183.md), a page that waits for its fonts gives its parts `opacity: 0`, and Firefox drew such frames with no indicator drawn yet.

### `recheck-2`: MC caught in each engine

The loads in parts now pause after the section bar's script too. At that pause the tabs are drawn and the address's element isn't parsed, so MC's frames, which draw _Playground_ over no section, come in each engine.

### Discrimination

The unmutated rows: 51 of 51 in each engine.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| MC: the tabs as built while the element isn't parsed | 3: `#accessibility-title` in parts, held, refused and served | the same | 4: the same, and the whole load refused |
| MD: no `opacity` rule | 6: `#tokens` and `#accessibility-title` in parts | none | 6: the same as Chromium, with the whole `#tokens` served in place of one |
| MG: `recheck-1`'s rule, `:has(+ style + script + *)` | 7: the bare address and `#playground-title` in parts, and the bare address whole, refused | none | 6: the bare address and `#tokens` in parts |
| MP: the rule keyed on the first section | 5 | none | 6 |

- **Firefox** applies the relation as the parser goes, so MG and MP change nothing there. With MD, its frames at the pause after the tabs fell inside the font wait in this run, which draws neither section nor tabs. In an earlier run of the same rows, MD failed 6 rows in Firefox.

### What isn't closed: a stall inside the script's own text

The parser adds the script element at its start tag and runs it at its end tag. If the HTML stalls between the two, the rule already lets the tabs be drawn as built: in Firefox at once, and in Chromium and WebKit as soon as another script writes to the page, such as the end of the font wait. At an address other than the bare one, such a frame draws _Playground_ over no section. In an earlier run of these rows, WebKit read one such frame on the whole load of `#tokens` with the entry refused. The other 152 rows of that run passed, as did all 153 of the final run. So the witness can fail on it in CI.

**A choice for the architect.** No rule keyed on an element that the parser adds after the script is drawn in time in Chromium and WebKit, as above. One mechanism closes the gap without that: the build's inline `<style>` before the script also hides the tabs, and the script's first rewrite of that element's text leaves the hiding out, at every address. The static rule then covers only the frames before that `<style>` arrives. The script would write no new element, attribute or rule. But the text that it writes would end a rule of the bar, and `RD-200` property 2 says that the script writes no style. So this is left to the architect, together with the alternative of accepting the gap.

### `main` merged

`main` at `340be3173`. The conflicts:

- `components-entry.ts`'s comment: `main` added the opening of the extended FABs, and this branch moved the section bar into the page. The comment names both.
- The plan's status: `main` rules on unit 4 and has unit 1 implemented, and this branch rules on unit 3 twice. The status names all of them, and its list of contracts names `RD-200` and `RD-201` beside `main`'s.

**`main`'s #853 rows** opened `/components/extended-fab/`, whose _Directions_ row is in Variants, now hidden. They open `#variants`, as this unit's other rows do. Their reading that nothing else moves now skips elements with no box, those of the hidden sections, whose page coordinates follow the scroll. They pass in Chromium, Firefox and WebKit. material-x was built again for the merge.

### Verification

- CC4 in the three engines, 51 of 51 each, with the mutations above.
- In Chromium, the site's whole suite with its own config and global setup, after the merge and before the #853 rows were adapted: 756 of 762, the 6 failures being #853's. Those rows then passed in the three engines with the fast config.
- `just fmt`, `just lint-fix`, `just fmt` and `just lint` on `section-bar.ts`, `components-entry.ts` and `components.node.test.ts`, and `just fmt` on `components.styles.css`: no lint error. `just typecheck` in `packages/site`: 0 errors.

## `RD-202`: the hold

**Implemented on 2026-12-20 by the implementer, on `repo/site-tabs-1`,** from `958f7664b`, on the coordinator's task, with `#852 r3` and decisions at `958f7664b`. [Readings](checks/tabs-rd202.txt), [runner and mutations](probes/tabs-rd202-mutations.js.txt).

### What changed

- **The hold.** `[name].astro` writes a `<style>` right before the tabs: `@media screen and (scripting:enabled){.section-bar{opacity:0}}`. The tabs keep their box. Without scripts, and in print, the query doesn't match, so nothing holds them. The parser applies the sheet before it adds a tab, so no frame draws a tab before it, wherever the HTML stalls.
- **The end of the hold.** After its first `show()`, the section bar's script disables that element's sheet through the CSSOM, `sheet.disabled = true`, as the font wait ends its own rules (`RD-183`). It changes no node and no attribute, so at the address without a fragment the page keeps the nodes that the build wrote, and the build's snapshot passes it. No later run touches that sheet. The section's rule, whose text the script rewrites, is another element.
- **`cf0c8e0a3`'s rule,** `.section-bar:not(:has(+ style + script))`, is removed from `components.styles.css`.
- The script still writes no style into a tab.

### The rows (#852 r3)

- **A stall inside the script's text.** Loads of the bare address and of `#tokens`, with a pause of 1 s at the middle of the section bar's script, held, refused and served. Each frame records where the parser is against the script: before it, inside its text, or past its end tag, where the script has run, which is when the first section exists. No frame before the script has run draws the tabs, the frames inside its text exist, and every frame draws as selected only the tab that `RD-200` property 1 names. The pause outlasts the font wait, whose end is the script write that made Chromium and WebKit draw the tabs with `cf0c8e0a3`'s rule.
- **Without scripts:** the bar and each tab's link are visible.
- **In print:** with print emulated from the start and the page's script held, some frame inside the script's text draws the tabs. After the script has run, the hold is already over, so only that stall can show a hold in print.
- **The light DOM at the bare address,** with the page's script held, once the fonts' wait has removed its attribute: `findChanges` from the snapshot, against the built page parsed with `Document.parseHTMLUnsafe`, whose declarative roots the running page holds as shadow roots. It finds no change.

### Discrimination

The unmutated rows: 60 of 60 in each engine.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| M1: `cf0c8e0a3`'s rule alone, the tabs drawn once the parser has added the script | the 6 stall rows | the same | the same |
| M2: the hold also without scripts and in print | 2: without scripts, and in print | the same | the same |
| M3: the hold ended by rewriting its text, in the built page | 1: the light DOM row | the same | the same |
| M3s: the same in the source | the build fails: the snapshot refuses the page |  |  |
| MD: no hold | 12: `#tokens` and `#accessibility-title` in parts, and the 6 stall rows | the same | the same |
| MA: no marker write | 17: 14 drawn-tab rows and the 3 stall rows of `#tokens` | the same | the same |
| MB: every tab unselected at an id in no section once parsed | the 4 rows of an id in no section | the same | the same |
| MC: the tabs as built while the element isn't parsed | 3: `#accessibility-title` in parts | the same | the same |
| MF: no observer | 6: `#playground-title` and `#accessibility-title` in parts | the same | the same |
| M8: the first section as the fallback while the page parses | 4 | 4 | 1 |
| ME: the section shown before its tab while the element arrives | none | none | 4: `#accessibility-title` |

- **M3 is read on the built page,** because its source form fails the build: the snapshot's own `findChanges` refuses the page. The row reads the same check with the page's script held.
- **M8 and ME differ by engine,** as the rows' comment says of when an engine draws while a page parses.

### Verification

- CC4 in Chromium, Firefox and WebKit, 60 of 60 each, unmutated, on a build of the work, with the mutations above.
- In Chromium, with the fast config on a fresh `just build`: `components.node.test.ts` and `snapshot.node.test.ts`, 260 of 261. The failure is CC11's row that reads the global setup's fixture build, which that config doesn't make.
- `just fmt`, `just lint-fix`, `just fmt` and `just lint` on `section-bar.ts` and `components.node.test.ts`, and `just fmt` on `components.styles.css` and `[name].astro`: no lint error. `just typecheck` in `packages/site`: 0 errors.

### Not read

Home's recolour bar, which `RD-202` names and doesn't ask for.

## The second recheck's `recheck-3` and `recheck-4`, and `main` merged again

**Repaired on 2026-12-21 by the implementer, on `repo/site-tabs-1`,** from `ef2dda63d`, on the coordinator's task: [the second recheck](../reviews/site-owner-findings-1/tabs-feature-proof-recheck-2-claude.md) at `da408b93a`, with `#852 r4` and decisions at `ef2dda63d`, and the plan's [_Unit 3's fourth ruling_](site-owner-findings-plan.md#unit-3s-fourth-ruling). [Readings](checks/tabs-rd202-served-row.txt). The source of the tabs doesn't change: only the rows do.

- **`main` at `2174350cd` is merged** in `1fab311df`. The plan was the only conflict, and it keeps both sides: the status names units 3 and 5, and _Unit 5's ruling_ and _Unit 5's feature proof_ follow unit 3's rulings. The ruling's step 1 preferred to wait for #896. The coordinator's task drops that, because a later ruling on #895 finds that #894's logo, which is on `main`, already removes the fault that made HM1's and PK12's rows fail in WebKit.
- **The rows in parts** serve the page with `isWithoutExpect`, and their comments say why: `serveInParts`, `serveInScript`, and _should draw no other section while the page of … arrives in parts_. The rows of whole loads keep the link.
- **`recheck-3`:** two new rows read the last frame that the page recorded after each step. One takes four steps Back and two Forward between the tabs' addresses, and the other changes the address on the page to `#accessibility-title`, both with the page's script served. The tabs are drawn, and the only tab drawn as selected is the tab of the section shown and the one with `aria-current`.
- **`recheck-4`:** the comment above the drawn-tab rows names the three pauses of the loads in parts, and says that ME is caught in WebKit alone, with the reason as an inference from the readings. It no longer says that Chromium draws a whole page before its sections arrive more often than the other engines.

### Discrimination

The unmutated rows: 62 of 62 in each engine. MA, ME and M8 ran in the three engines, because the link changes the frames that their counts depend on. The others ran in Chromium, which shows each of them.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| MI: Back, Forward and an address change enable the hold again | the 2 new rows | not run | not run |
| MA: no marker write | 17: 14 drawn-tab rows and the 3 stall rows of `#tokens` | the same | the same |
| ME: the section shown before its tab while the element arrives | none | none | 5: `#playground-title` in parts, held; `#accessibility-title` in parts, held, refused and served, and whole, refused |
| M8: the first section as the fallback while the page parses | 5 | 3 | 2 |
| M1: `cf0c8e0a3`'s rule alone | the 6 stall rows | not run | not run |
| M2: the hold also without scripts and in print | 2: without scripts, and in print | not run | not run |
| MC: the tabs as built while the element isn't parsed | 3: `#accessibility-title` in parts | not run | not run |
| MF: no observer | 6: `#playground-title` and `#accessibility-title` in parts | not run | not run |

- **M8 fails no whole load** in any engine. The rows that catch it serve the page in parts.
- **M8 and ME still differ by engine,** as the rows' comment says of when an engine draws while a page parses.

### Verification

- CC4 in Chromium, Firefox and WebKit, 62 of 62 each, unmutated, with the mutations above. After those runs only the drawn-tab rows' comment changed.
- In Chromium, the site's whole suite with its own config and global setup, on the finished rows: 22 files, 789 of 789 rows. material-x was built again for the merge.
- `just fmt`, `just lint-fix`, `just fmt` and `just lint` on `components.node.test.ts`: no lint error. `just typecheck` in `packages/site`: 0 errors.
- `verify` on the head is reported in the closing message, not here.
