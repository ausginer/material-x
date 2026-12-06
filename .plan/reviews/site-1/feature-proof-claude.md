# The landing site's generator unit S1 (#569): feature proof

**Files were read at:** `fa3f780e0` (`repo/site-1`, slot `f`, detached, clean). The implementation is `01e2963e8`. `fa3f780e0` and `61aaeed77` after it change records only. **Records read at `61aaeed77`,** which holds the architect's G12 ruling.

**Governing records:** the [site plan](../../site-1/site-plan.md)'s _Unit S1_ (rows G1 to G13, its witnesses, and G12 as amended at `61aaeed77`); [`repo:RD-138`](../../decisions/RD-138.md); [`repo:RD-139`](../../decisions/RD-139.md), with property 4 as amended at `444d98990`; [`repo:RD-140`](../../decisions/RD-140.md). The implementer's [report](../../site-1/s1-report.md) and [witnesses](../../site-1/checks/s1-witnesses.txt).

**Lens:** feature proof. I compare the implementation and its rows against the plan, the decisions, and the engines rule ([test-architecture.md](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review)). Nothing is repaired, and no record is amended. The evidence is in [`checks/`](checks/).

**Verdict: not accepted.** `verify` fails on the head. CI's WebKit job fails 8 of the site's search rows (`site-1` finding 1). Its Firefox job reaches its 33-minute timeout and is cancelled, because the scripts-off tests of the chrome rows hang (`site-1` finding 2). Besides those, `RD-139` property 4's boxes don't hold for the chrome's elements, only for `<main>` (`site-1` finding 3), and G6 doesn't fail when the stored scheme is applied after the body is parsed (`site-1` finding 4). Three smaller findings follow. The toolchain, the root tooling, the lockfile, G2, G3, G7, G9's content-only property, G11, G12 and G13 hold as the plan says.

## Scope

**Covered.**

- Every file that `01e2963e8` changes, against the plan's _What S1 builds_ items 1 to 8, `RD-138` properties 1 to 9 and `RD-139` properties 2 to 9 and 11.
- **The root tooling outside `packages/site`:**
  - `.gitignore` and `.oxfmtrc.json` (`dist`, `.astro`, the gates row's scratch directory, and `astro: true`);
  - `.oxlintrc.json`, `.oxlintrc.migrated.json` and `.scripts/oxlint-migrate.ts`. `just oxlint-migrate` regenerates `.oxlintrc.migrated.json` byte for byte, so the committed file is the script's output;
  - `eslint.config.ts`'s ignore of `**/*.astro`;
  - the root `Justfile`'s five recipes with `site`, and `vitest.config.ts` and `.scripts/vitest-config.ts`'s site projects, named `rows/site`, `rows/site/firefox` and `rows/site/webkit`, which CI's `--project '*/firefox'` and `'*/webkit'` filters select;
  - `packages/material-x/tests/support/build-package.node.ts`'s `buildOnce()`, which keeps `setup()`'s behaviour. CI's `chromium` job, which runs material-x's every project with it, passes.
- **`package-lock.json`.** Compared with `444d98990`'s, it removes no package and changes no version. It adds 277 entries and changes only `dev`, `optional` and `peer` flags. The tree has one `vite` (8.4.0-beta.1), one `rolldown` (1.3.2) and one `astro` (7.4.13), and `allowBuilds` is unchanged.
- **Runs, one engine at a time, in slot `f`:**
  - the site's 97 tests unmutated in Chromium: `Test Files 5 passed (5)`, `Tests 97 passed (97)`;
  - 13 mutations in the three engines ([`mutations.txt`](checks/mutations.txt), [below](#mutations));
  - a probe of the chrome's boxes, the Apple shortcut and the code font in Chromium and WebKit ([`chrome-probe.txt`](checks/chrome-probe.txt));
  - CI's two engine failures reproduced in their engine, that file only ([`engine-repro.txt`](checks/engine-repro.txt)).
- **CI:** `verify` run 47685806674 on `61aaeed77`, which runs the full suite. The runs on `01e2963e8` (47685614560) and `fa3f780e0` (47685648788) were cancelled by the next push.

**Not covered.**

- **Visual.** It is CI's. S1 has no visual row.
- **The owner's choices** that the report lists: the top bar under 840px, the wordmark, the FAB's colour, the fonts' weights and the star count. They are his, not findings.
- **macOS and real Safari.** The Apple path was probed with an Apple user agent in Chromium and WebKit on Linux. No row exercises it ([finding 5](#site-1-finding-5)).
- **The boards** in `.coordinator/`. I read the chrome against the plan and the decisions, not against the drawings.
- **Firefox in my probe.** Its run timed out at its scripts-off pages, for finding 2's reason, so the probe's boxes are Chromium's and WebKit's.

## CI on the head

Run 47685806674 on `61aaeed77`: `static`, `docs`, `measurements` and `chromium` pass.

- **`webkit` fails.** `Test Files 1 failed | 202 passed`, `Tests 8 failed | 7667 passed`. The one file is `packages/site/tests/rows/search.node.test.ts`, with G8's three tests, G9's three, G10 and G12 ([finding 1](#site-1-finding-1)). Every other file of WebKit's passes, the site's `chrome`, `scheme` and `output` rows included.
- **`firefox` is cancelled at its `timeout-minutes: 33`,** from 18:32:31 to 19:05:47. The site's `search` (11 tests, G11 included), `scheme` (6) and `output` (2) rows pass in it. `chrome.node.test.ts` never reports: the log's last result is at 18:50:38, and nothing follows until the cancellation at 19:05:44 ([finding 2](#site-1-finding-2)).

## Findings

### `site-1` finding 1

**Tier A. In WebKit the site takes the Apple path on Linux, so Ctrl+K doesn't open search, and 8 of the site's rows fail in CI's `webkit` job.**

- **Current behaviour.** `src/search/search-entry.ts` decides the platform with `/Mac|iPhone|iPad/u.test(navigator.userAgent)`. Playwright's WebKit reports `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.2 Safari/605.1.15` on CI's Linux runners, as it does here. So the bar declares `Meta+K`, the `<kbd>` reads `⌘K`, and only ⌘K opens the view.
- **Evidence.**
  - CI's `webkit` job: _expected 'Meta+K' to be 'Control+K'_; G8's opening test, _expected false to be true_; G8's focus test, _expected 'body' to be 'mx-search-bar'_. G9's three tests, G10 and G12 open the view with Ctrl+K through the file's `search()`, and fail on an empty status: _expected '' to be '1 result'_ and _expected '' to be 'No results'_.
  - The same 8 tests fail locally in WebKit, unmutated ([`engine-repro.txt`](checks/engine-repro.txt)). The probe reads WebKit's default user agent ([`chrome-probe.txt`](checks/chrome-probe.txt), part 2).
- **Why it is a problem.** `verify` doesn't pass on the head, and acceptance waits for it (`repo:RD-15`). G8, G9, G10 and G12 have no passing result in WebKit, and three of G8 to G12's WebKit mutations can't discriminate (below).
- **Required property.** The rows pass in the three engines in CI. `RD-139` property 9 holds: ⌘K on macOS, Ctrl+K elsewhere, and the bar's `aria-keyshortcuts` names the shortcut that opens the view on the platform that the visitor is on. The row and the site agree on which platform an engine under test is.

### `site-1` finding 2

**Tier B. In Firefox, every scripts-off test of `chrome.node.test.ts` times out, because `document.fonts.ready` never settles in a page whose scripts are disabled. CI's `firefox` job reaches its timeout on that file and is cancelled.**

- **Current behaviour.** `tests/support/site.ts`'s `waitForFonts()` awaits `document.fonts.ready` through `page.evaluate`. In Playwright's Firefox with `javaScriptEnabled: false`, `evaluate(() => 1 + 1)` returns 2 and a locator reads the page, but the `fonts.ready` promise doesn't settle in 10 s ([`firefox-scripts-off-probe.ts`](checks/firefox-scripts-off-probe.ts), [`engine-repro.txt`](checks/engine-repro.txt)).
- **Evidence.** In the Firefox mutation runs, each scripts-off test timed out at 30 s, at widths the mutation doesn't touch too: G3-media's 8 scripts-off tests, G5-boxes' 4 tests, and G4-selected's 6 HTML tests ([`mutations.txt`](checks/mutations.txt)). Every G1 test and G5 test opens a scripts-off page, as do G3's and G4's halves. Chromium and WebKit settle the promise, and their scripts-off tests pass.
- **CI.** In run 47685806674, the job's other site rows pass, and `chrome.node.test.ts` produces no result in the 15 minutes before the job's 33-minute timeout cancels it ([CI on the head](#ci-on-the-head)).
- **Why it is a problem.** `verify` fails on the head. G1, G5, and the scripts-off clauses of G3 and G4 have no result in Firefox. The chrome rows' scripts-on tests have none in CI either, because the file never completes.
- **Required property.** The rows that read a scripts-off page complete, and pass or fail on their property, in the three engines.

### `site-1` finding 3

**Tier A. Before the upgrade, the chrome's elements don't have the boxes that they have after. Only `<main>`, the top bar, the rail and the bar keep theirs. G5 measures `<main>` alone.**

- **Contract.** `RD-139` property 4: _"before their definitions load, the site's styles give each element of the chrome the box that it has after."_ The plan's G5 checks `<main>`'s box at 599px and 1280px.
- **Current behaviour,** from [`chrome-probe.txt`](checks/chrome-probe.txt), in Chromium and WebKit alike. Each upgraded host is `display: contents`, and its drawn box is its shadow root's first element:
  - **The top bar's trail:** `mx-top-app-bar:not(:defined) > [slot='trail'] { display: none }` hides the search bar, _Storybook_, _API_, the switch and GitHub before the upgrade. At 1280px they appear at 801 to 1276px wide after.
  - **The rail at 1280px on `/components/`:** the FAB is 75×48 at (73, 64) before and 146×56 at (20, 108) after; the first item 40×48 at (90, 124) before and 220×56 at (0, 204) after.
  - **The bar at 599px:** the first item is 40×48 at (47, 744) before and 150×64 at (0, 736) after.
  - **The logo,** a plain `<a>`, moves from 70×28 at (16, 18) to 67×25 at (16, 19) in Chromium.
- **Why it is a problem.** Each item of the navigation moves and resizes, and the top bar's controls appear, when the definitions load, on every page. `<main>` doesn't move, so G5 passes.
- **Required property,** for the architect to settle: whether property 4's _each element of the chrome_ binds the rail's and the bar's items, the FAB, the logo and the top bar's controls, as it reads, or only the containers, as G5 measures. If property 4 stands, the elements keep their boxes, and a row says so.

### `site-1` finding 4

**Tier B. G6 passes when the stored choice is applied after the body is parsed.**

- **Contract.** `RD-139` property 6 and `RD-48` property 3: an inline script in the head applies a stored choice before the first paint. G6: _"with a stored light choice it is light, at the first frame that has the body's background."_
- **Evidence.** Mutation G6-deferred gives the head's inline script `type="module"`, which runs it after the document is parsed. G6's two tests pass in Chromium, Firefox and WebKit ([`mutations.txt`](checks/mutations.txt)). The plan's witness, which removes the script, fails G6 only because no code applies the choice at all.
- **Why it is a problem.** A page that applies the choice after parsing can paint a frame in the system's scheme first, once a page is long or arrives in parts. G6 can't tell such a page from S1's. The property it names is _before paint_, and its observation doesn't hold that to account.
- **Required property.** G6 fails when the stored choice is applied after the body begins to parse.

### `site-1` finding 5

**Tier B. No row exercises the Apple shortcut, though a browser context can show it.**

- **Current behaviour.** The report says that ⌘K isn't exercised _"because CI's runners are Linux"_. The site decides the platform from `navigator.userAgent`, which a Playwright context sets. With an Apple user agent, the probe opens the view on Meta+K and not on Control+K, and reads `Meta+K` on the bar in Chromium and WebKit ([`chrome-probe.txt`](checks/chrome-probe.txt), part 2).
- **Why it is a problem.** G8 says _"⌘K or Ctrl+K, by platform"_, and half of it has no row. Finding 1 shows that the platform branch is where the defect is.
- **Required property.** G8's rows cover both platforms' shortcut and declaration.

### `site-1` finding 6

**Tier A, minor. On Apple's platforms, the compact search button declares `Control+K`, which doesn't open the view there.**

- **Evidence.** `Page.astro` gives `mx-icon-button.search` `aria-keyshortcuts="Control+K"`, and `search-entry.ts` replaces only the bar's. With an Apple user agent at 599px, the button declares `Control+K`, and Control+K doesn't open the view ([`chrome-probe.txt`](checks/chrome-probe.txt), part 2).
- **Required property.** `RD-139` property 9: every element that declares the shortcut names the one that opens the view on the visitor's platform.

### `site-1` finding 7

**Tier A, minor. The stub's code isn't in Roboto Mono, and the report says that S1 has no code.**

- **Contract.** `RD-139` property 7: _"The site's other text is set in Roboto and its code in Roboto Mono."_
- **Evidence.** `src/pages/components/index.astro` has `<code>&lt;mx-button&gt;</code>`. No site style sets `code`'s font, and the page loads no Roboto Mono, so its computed `font-family` is `monospace` ([`chrome-probe.txt`](checks/chrome-probe.txt), part 2). The report's _Choices_ says _"Roboto Mono isn't loaded, because S1 has no code."_
- **Required property.** Code that S1's pages show is in Roboto Mono, or the report states the exception, which is the architect's or the owner's to accept.

## Observations that aren't findings

- **`#search-anchor`** in `chrome.styles.css`'s medium-window rule matches no element. It is dead, and the cleanup lens's.
- **G4's defined clause reads the rail only.** The bar's items carry the same `selected` attribute, which the HTML clause checks in both, and the bar is drawn only under 600px.
- **G9's _sponsored_ test can't fail for the reason it names,** because Pagefind skips the footer even inside `data-pagefind-body` (the report's reading 3). _Storybook_ is the word that discriminates, and G9-body fails on it.
- **The global setup builds the site in CI's `measurements` job,** which has no site row. It passes.

## Mutations

Each mutation applied to the sources, the row's file run with `-t` on its row, one engine at a time, and the sources restored ([`mutate.mjs`](checks/mutate.mjs), [`run-mutations.sh`](checks/run-mutations.sh), [`mutations.txt`](checks/mutations.txt)).

**Repeated in the three engines:** each required property's mechanism, and each mechanism that engines implement differently (media queries, focus, the top layer and anchoring, storage, first paint).

| Mutation | Row | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| G3-media: `width < 600px` → `width < 1px` | G3 | fails 4 | fails, scripts-on 2 † | fails 4 |
| G5-boxes: the undefined rail's 96px and 220px | G5 | fails 2 | not discriminating † | fails 2 |
| G4-selected: no `selected` in the HTML | G4 | fails 8 | fails, scripts-on 4 † | fails 8 |
| G6-inline: the head's script removed | G6 | fails 1 | fails 1 | fails 1 |
| **G6-deferred: the head's script as `type="module"`** | G6 | **passes** | **passes** | **passes** |
| G7-removal: the match with the system stored | G7 | fails 1 | fails 1 | fails 1 |
| G2-pagefind: results imported at load | G2 | fails 1 | fails 1 | fails 1 |
| G8-focus: no focus on close | G8 | fails 1 | fails 1 | not discriminating ‡ |
| G8-shortcut: no keydown listener | G8 | fails 2 | fails 2 | not discriminating ‡ |
| G9-body: `data-pagefind-body` on `<body>` | G9 | fails 1 | fails 1 | not discriminating ‡ |
| G10-enter: Enter doesn't navigate | G10 | fails 1 | fails 1 | not discriminating ‡ |
| G11-anchor: no `position-anchor` | G11 | fails 1 | fails 1 | fails 1 |
| G12-decoded: decoded excerpt by `innerHTML` | G12 | fails 1 | fails 1 | not discriminating ‡ |

† Finding 2: the file's scripts-off tests time out unmutated in Firefox. G3 and G4 fail through their scripts-on tests, which pass unmutated. G5's every test opens a scripts-off page. ‡ Finding 1: the row fails unmutated in WebKit.

**Read from the implementer's Chromium record:** G2-router, G13-astro-option, G13-astro-glob and G13-astro-check fail their rows. Engines don't apply to them: `output.node.test.ts` reads the built files and opens no browser, and `gates.node.test.ts` runs only in the Chromium project. G12-plain-innerHTML, the plan's earlier G12 witness, passes. The architect's ruling at `61aaeed77` replaces it with G12-decoded, which fails G12 in Chromium and Firefox.

**A mutation that a row catches in one engine and not another:** none, apart from the two that findings 1 and 2 explain.

## Routing

- **Implementer:** findings 1, 2, 4, 5, 6 and 7. `verify` passes on the head before anything is accepted.
- **Architect:** finding 3, which turns on what `RD-139` property 4 binds. Finding 7 too, if the implementer proposes an exception to property 7.
- **No finding outlives the branch yet.** Each is for S1's branch to repair or the architect to settle.
