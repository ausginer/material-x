# #612, the site serializes each element's upgraded root into its pages: feature proof

**Files read at `a0cea2de3`**, the head of `material-x/prerender-links-1` and of #612, from `origin`, detached in slot f. The implementation is `dd2fb552b`, after the merge of `main` at `948d3d269`. `a0cea2de3` adds only status lines.

Written by the reviewer on 2026-12-07.

**Governing records:**

- #570, with decisions at `cfdd5065f`: [`repo:RD-143`](../../decisions/RD-143.md) as amended a third time, [`repo:RD-139`](../../decisions/RD-139.md) property 4 as restated, and `repo:RD-141`.
- The [plan](../../prerender-links-1/prerender-links-plan.md)'s _After P2_, with its rows PL-1 to PL-7, its witnesses and its stopping boundary, and the [ruling on P2](../../prerender-links-1/p2-ruling.md).
- The implementer's [report](../../prerender-links-1/prerender-links-report.md), _Production_, and its `checks/production-*.txt`.
- The architect's ruling of 2026-12-07 on the report's two readings, relayed by the coordinator, which changed no record.

**Verdict: not accepted at `a0cea2de3`.** There are four findings: `reviewer-1` (tier B), `reviewer-2` (tier A), and `reviewer-3` and `reviewer-4` (tier C).

- **`verify` run [47825244001](https://github.com/ausginer/material-x/actions/runs/47825244001) failed.** `chromium` passed, with every site row and the snapshot's build rows. `static`, `firefox` and `webkit` failed, for `reviewer-4` and `reviewer-1` ([CI](checks/ci.txt)).
  - The site's rows didn't run in Firefox or WebKit. So the review has no CI pass of the affected files in those engines.
  - The local runs below are this review's only reading in those engines.
- **What holds.**
  - The serialization's mechanism meets `RD-143` property 2 as written: every root, the given texts at the end in adoption order, the markers, `@property`, the rest state, the unchanged page, all the pages or none, and no network.
  - Every mutation that removes a mechanism fails its rows in Chromium, Firefox and WebKit.
  - The two readings that the report flags are as the architect ruled ([Readings](#the-reports-two-readings)).
- **No baselines proposal is owed.** The unit changes no visual row, and `chromium` passed its visual project.

## Findings

### `reviewer-1`

**Tier B. The site's build now needs Playwright's Chromium headless shell, which CI's `firefox` and `webkit` jobs don't install. So every row file of the site fails in those two jobs, the four that pass on `main` included.**

- **Current behavior.**
  - `snapshot.ts`'s `serializePages` calls `chromium.launch()` with no `channel`, and Playwright resolves that to `chromium_headless_shell-1254`. The site's rows launch `chromium.launch({ channel: 'chromium' })`, the full build (`tests/support/site.ts`).
  - The rows' global setup runs `astro build` with the snapshot. In the `firefox` and `webkit` jobs, which install only their own engine through `.github/actions/browser`, the build fails: _"browserType.launch: Executable doesn't exist at …/chromium_headless_shell-1254/…"_. The setup provides that failure, so every file of `rows/site/firefox` and `rows/site/webkit` fails: `chrome`, `output`, `scheme`, `search`, `snapshot` and `snapshot-fixture`.
  - On `main`, the first four pass in both jobs.
- **Evidence:** [checks/ci.txt](checks/ci.txt), from jobs 146650192339 and 146650192334.
- **Why it is a problem.**
  - `RD-143` property 3 and the plan's rows hold _"in each engine at `RD-20`'s floor"_. CI reads none of PL-1 to PL-4 in Firefox or WebKit, and the gate fails.
  - The plan's stopping boundary names _"a row of the site … that passes on `main` fails"_. The report says that no such row fails, from Chromium alone.
- **Required property.** `verify`'s `firefox` and `webkit` jobs build the site with its snapshot, and run the site's rows in their engine, as `chromium` does.

### `reviewer-2`

**Tier A. In Firefox, a serialized `mx-navigation-item`'s `focus()` focuses nothing once the element has upgraded.**

- **Current behavior.**
  - Unmutated, PL-4's row _"should keep the focus on a serialized mx-navigation-item's anchor across its upgrade"_ fails in Firefox: _"expected { isKept: true, isDelegated: false }"_. It failed in 3 of 3 local runs. It passes in Chromium and WebKit.
  - The focus that the row restores is kept, but a later `host.focus()` reaches nothing.
  - A [probe](probes/settle-and-delegation.node.test.ts.txt) on the site's home page reads the first rail item ([output](checks/probes.txt)). In Firefox, its root reports `delegatesFocus` true, held and upgraded, yet `host.focus()` leaves nothing focused in the root. That holds both after definitions that were held and on the page loaded with scripts on. In Chromium and WebKit, `host.focus()` focuses the anchor in both.
  - **With D1, the root serialized without `shadowrootdelegatesfocus`, the row passes in Firefox** ([transcript](checks/mutations.txt)). So in Firefox, the attribute that `RD-143` property 2 requires is the condition under which the upgraded item can't take the focus.
  - The navigation item has no `FocusForwarding` trait (the architect's ruling, point 3), so the root's delegation is its only path. The link button, the FAB and the card forward the focus themselves, and their rows pass in Firefox.
- **Why it is a problem.**
  - `RD-143` property 2 asks the root to declare `shadowrootdelegatesfocus` because the element asks for `delegatesFocus`. Property 4 asks that the upgrade leave the element as the script builds it.
  - In Firefox, every navigation item of the site's rail and bar is a host that `focus()` doesn't reach. A page's script that focuses one gets no focus, where it gets the anchor in Chromium and WebKit.
  - The site's Tab order is unaffected: PL-1's Tab rows pass in Firefox.
- **Not read:**
  - the same element on a page without the snapshot, in Firefox. That probe timed out before it read anything;
  - which part of Firefox's declarative root causes it.
- **Required property.** In each engine, after a serialized navigation item upgrades, `focus()` on the host focuses its anchor, as on a page that wasn't serialized.

### `reviewer-3`

**Tier C. PL-3's and PL-4's rows read the page before it has settled, so they fail at random for a reason that isn't the upgrade.**

- **Current behavior.**
  - **Chromium.** PL-4's two fixture rows, _"should keep the layout of /contexts/ with the … defined first"_, failed in 2 of 6 runs of the file. The anchors and icons of `mx-link-icon-button` or `mx-link-fab` had moved, and differed alike after the microtasks and at the frame.
    - A probe of 15 rounds in one browser found differences in its first three reads only, and they persisted 1 s later ([probe](probes/pl4-repeat.node.test.ts.txt)).
    - The same probe, with the boxes read twice before the definitions 1.5 s apart, found no difference in 16 reads ([probe](probes/pl4-wait.node.test.ts.txt)).
  - **Firefox.** PL-3's _"should draw /contexts/, off, as upgraded"_ failed in 3 of 3 runs, and _"…, held, …"_ in 2 of 3. Link buttons' anchor boxes differed, a different set in each run.
    - The probe read the scripts-off page as the row reads it, and again 1.5 s later. In 3 of 6 rounds, the page differed from itself by the same anchors: `mx-link-button #9`'s anchor narrowed from 197.7 to 190.9 px, for example.
    - 1.5 s later it equalled the upgraded page.
  - The scripts-off page has no upgrade at all. So what the rows read there is the page settling, not a box that the upgrade changes.
  - `openState` waits for `document.fonts.ready` alone before a page that isn't upgraded is read. What settles after that wasn't identified.
- **Evidence:** [checks/probes.txt](checks/probes.txt), and the mutation run's unmutated Firefox state in [checks/mutations.txt](checks/mutations.txt).
- **Why it is a problem.**
  - A row of `RD-143` property 3 or 4 that fails on correct code can't separate a jump from a slow page. In Firefox, it also hides what a mutation does: under D1 the PL-3 row failed and the focus row passed.
  - The rows are the witnesses of the unit's central properties, and CI would run them in each engine once `reviewer-1` is repaired.
  - The tier is C, because the probes find the settled pages equal. If what settles is a drawing that a reader sees before the upgrade, it becomes a question of `RD-139` property 4.
- **Required property.** PL-3's and PL-4's rows pass on every run in each engine on correct code, and read a page that has settled before they compare it.

### `reviewer-4`

**Tier C. The site's lint fails on the fixture's pages.**

- **Current behavior.** `just lint` in `packages/site` reports `import(newline-after-import)` at line 14 of six `tests/fixture/fail/pages/*.astro`: `css-text`, `delete-rule`, `grouping-rule`, `insert-rule`, `set-property` and `writes`. `verify`'s `static` job fails on the same six.
- **The report** says that _"the site's lint configuration ignores"_ `.astro` files. It doesn't.
- **Required property.** The site's `just lint` passes.

## The repair against `RD-143` and the plan

- **Property 2, the serialization** (`src/snapshot/snapshot.ts`, `page.ts`, `integration.ts`), as read:
  - **The recorder.**
    - `record` runs as an init script before the page's own. It keeps each sheet's text from `replaceSync` and `replace`, each element's `ElementInternals`, and each `CSS.registerProperty` call.
    - Every open root is serialized: no list of elements, nested roots through `getHTML({ shadowRoots })`.
  - **The styles and the markers.**
    - Each root's given texts are appended as `<style>`s after its own nodes, in adoption order.
    - `:state(x)` reads `[data-snapshot-state~="x"]`. Each host's states are the marker, nested ones inside their root's serialization.
    - Registered properties become `@property` rules in a `<style>` before `</head>`.
  - **The checks that fail a page.**
    - Each sheet's rules are compared with a fresh parse of its given text in the same page. A sheet with rules and no given text fails.
    - A marker already on a host fails.
    - `checkRest` waits for the definitions, the fonts and the animations within 10 s, and reports focus and scroll. `findChanges` compares the light DOM with the written HTML.
  - **The writes.**
    - `splice` inserts text alone, so the page without the snapshot's additions is Astro's.
    - `snapshot` writes only when every page has passed.
    - The route aborts every other origin, and `--host-resolver-rules` resolves no other host.
  - **`shadowrootdelegatesfocus`** comes from the root's `delegatesFocus`.
- **Property 4 and core.**
  - `useShadowDOM` records the focused element's place in a declarative root before `attachShadow`. It focuses the element at that place in the new tree in a microtask, after the constructor's hooks.
  - A focus in a slotted light-DOM element isn't in the root's `activeElement`, so nothing is restored for it, and nothing needs to be.
  - The cost is `useShadowDOM`'s +111 B brotli and the six elements' +116 to +133 B, all of it this handling (the report's size table, not re-measured).
- **Property 5.** Nothing of the snapshot is in material-x, and PL-5's two Node rows pass.
- **Property 6.**
  - `chrome.styles.css` has no `:not(:defined)` rule. Its `::part(impl)` rules are the two search rules from #569.
  - `rail-early.ts` and the `MX_SNAPSHOT_RAIL` flag are gone.
  - `mx-list` leaves the page's HTML for the results module, so that no page holds an element that it never defines.

## The report's two readings

**Both are as the architect ruled.** I read them before the ruling arrived.

- **`::part(impl)`.** `RD-143` property 6 removes _"the `::part(impl)` rules by which P1 placed a navigation item's anchor in an undefined rail or bar"_. `mx-search-bar::part(impl)` and `mx-search-view::part(impl)` set `anchor-name` and `position-anchor`. They came with #569 at `e6274724c`, place no navigation item, and apply alike before and after the upgrade, because the serialized root holds `part="impl"`. Where the plan's PL-6 wording is wider, the decision governs. Not a finding.
- **`layout` on `mx-search-view`.**
  - `search-entry.ts` imports `@ydinjs/material-x/search/search-view.js` before its body. So the module that defines the view has run, and the view has upgraded, before `updateLayout()` removes `layout` under 600px.
  - The write is after the upgrade, which makes it `RD-143` property 3's case, and the closed view draws nothing.
  - So the site complies with property 6. The report's ground, _"before the elements upgrade"_, is wrong, as the architect's ruling says.
  - The `focus()` path that the report calls _"something else"_ is material-x's `FocusForwarding` (ruling, point 3). Both are record corrections, not findings.

## Readings

- **Chromium, unmutated, local:**
  - the site's rows, 8 files: 225 passed and 1 failed, the PL-4 fixture row of `reviewer-3`;
  - core's `useShadowDOM.browser.test.ts`: 7 passed.
- **Firefox and WebKit, local**, the two snapshot row files, 95 rows:
  - WebKit passes them all;
  - Firefox fails `reviewer-2`'s row and `reviewer-3`'s PL-3 rows ([checks/mutations.txt](checks/mutations.txt), [checks/probes.txt](checks/probes.txt)).

## Mutations

[Script](probes/mutate.py), [transcript](checks/mutations.txt). Each state runs the two per-engine snapshot row files, rebuilt by their global setup, in each engine. The numbers are the failed rows of 95, and of core's 7 for F3.

| State | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| unmutated | 0 | 3: `reviewer-2`, `reviewer-3` | 0 |
| R0: no declarative root written | 85 | 85 | 85 |
| M1: no marker on the light-DOM hosts (the implementer's) | 30 | 31 | 30 |
| M2: `:state()` left as written in the serialized styles | 30 | 31 | 30 |
| D1: no `shadowrootdelegatesfocus` | 1: PL-4's navigation item | 1: a PL-3 `/contexts/` row; PL-4's navigation item passes | 1: PL-4's navigation item |
| F3: `useShadowDOM`'s focus restore removed | 3, and core 2 | 3, and core 2 | 3, and core 2 |

- **Repeated in the three engines:**
  - R0 removes PL-1 to PL-3's root.
  - M1 and M2 remove the drawing of states before the upgrade.
  - D1 and F3 are focus mechanisms.
  - Each fails rows in each engine. The Firefox counts carry `reviewer-2`'s and `reviewer-3`'s noise.
- **Read from the implementer's Chromium record, not repeated:** the styles placed first, the rule comparison removed, each page written as it passes, and the refusal removed. Their rows read the build, once, in the Chromium project, by the plan.
- **A mutation that one engine catches and another doesn't:** D1's PL-4 focus row. It is caught in Chromium and WebKit and inverted in Firefox. That is `reviewer-2`.

## Scope

- **Covered:**
  - The delta `948d3d269..a0cea2de3` outside `.plan`: the snapshot, the integration, the site's CSS, layout and search scripts, core's `useShadowDOM` and its tests, the fixture and the rows.
  - `RD-143` properties 1 to 6, `RD-139` property 4, the plan's PL-1 to PL-7, the stopping boundary, and the two readings.
  - Five mutations in three engines, and the probes above.
  - `verify` on the head.
- **Not covered:**
  - The size bench and the bytes and time of PL-5, taken from the report.
  - Safari, which Playwright doesn't drive.
  - The cause of `reviewer-3`'s settling, and of `reviewer-2` inside Firefox.

## Routing

- **The implementer:** `reviewer-1`, `reviewer-3` and `reviewer-4`, and the report's two corrections.
- **The architect:** `reviewer-2`. The fix may touch `RD-143` property 2's `shadowrootdelegatesfocus` for an element that doesn't forward its focus. Whether the remedy is in the serialization, in the navigation item, or a decision is theirs to call.
- **The coordinator:** #612 isn't accepted. A recheck follows the remediation and a `verify` that reaches the site's rows in Firefox and WebKit.
