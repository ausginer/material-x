# S1, the site's generator unit: the report

**Implemented 2026-12-06 by the implementer, on `repo/site-1`,** from `444d98990`, on the coordinator's task for #54. It implements the [site plan](site-plan.md)'s _Unit S1_, with `repo:RD-138`, `RD-139` as amended on 2026-12-06, `RD-140`, and the parts of `RD-48`, `RD-109`, `RD-134` and `RD-135` that S1 builds. The witnesses and the measurements are in [`s1-witnesses.txt`](checks/s1-witnesses.txt).

## What S1 built

- **`packages/site`,** a private package with no `files`: Astro 7.4.13, Pagefind 1.6.0, `@astrojs/check` 0.9.12 and `@astrojs/compiler-rs` 0.5.3 at exact versions, `@preact/signals-core` 1.14.5, and `@ydinjs/material-x` and `@ydinjs/tproc` from the workspace. Its `Justfile` has the plan's nine recipes, and the root `fmt`, `fmt-check`, `lint`, `lint-fix` and `typecheck` recipes include it.
- **The configuration of `RD-138`:**
  - `astro.config.ts`: static output at `/material-x/`, `trailingSlash: 'always'`, directory format, no integration, no dev toolbar, and telemetry off in the recipes;
  - oxfmt's `astro` option in `.oxfmtrc.json`;
  - `**/*.astro` in each override that `.scripts/oxlint-migrate.ts` scopes to TypeScript, and in `.oxlintrc.json`'s own override;
  - `astro check` in the site's `typecheck`, after tsrs;
  - `dist` and `.astro` ignored by git, oxfmt, oxlint and ESLint.
- **The layout,** `src/layouts/Page.astro`, which every page uses:
  - the top app bar with the logo, the search bar or, in compact windows, a search icon button, _Storybook_ and _API_, the dark-mode switch, and the GitHub link with its star count;
  - the rail with Home, Components, Spec and Roadmap, and _Get started_ as its link FAB;
  - the navigation bar with the same items, and the footer with the notices and five `<a>` links.
- **The window size class,** by CSS alone (`src/styles/chrome.styles.css`). `src/chrome/rail-expansion.ts` sets the rail's `expanded` and the FAB's `extended` before either is defined, from `(width >= 840px)` and the page's section. Before the definitions load, the site's styles give the top bar, the rail, the bar and each element in them the boxes that they have after, as `RD-139` property 4's ruling of 2026-12-06 says ([_Remediation_](#remediation-of-the-feature-proof)).
- **The theme,** from `packages/site/material-theme.json`, the owner's export, moved here from the record. `src/pages/theme.css.ts` writes `theme.css` at build time: each colour role as `light-dark(<light>, <dark>)`, and `md.sys.typescale` for the seven styles that the site uses, from tproc's store. The root's `color-scheme` selects the scheme. `data-scheme` on the root overrides it, and the head's inline script, compiled from `src/theme/apply-stored-scheme.ts`, sets it before the body is parsed. `src/theme/scheme-switch.ts` drives the switch with signals.
- **Search,** `src/search/`. The first opening imports the results module, which imports `pagefind.js` from the output. The results are `mx-list-link-item`s with the section as the overline and the excerpt as the supporting text. The status counts the results, and Enter in the field follows the first. Only `<mark>` in the excerpt becomes an element. The rest is text, with Pagefind's five escapes decoded.
- **The pages:** a stub for each destination and for Get started, and `404.html`, which isn't indexed.
- **The rows,** `packages/site/tests`, run against the built site served at `/material-x/` (`tests/support/serve.ts`). They are node projects that drive Playwright, one per engine: `rows/site`, `rows/site/firefox` and `rows/site/webkit`. The global setup builds the site once per run, after material-x's build of the run. `packages/material-x/tests/support/build-package.node.ts` now exports that build as `buildOnce()`. G13 runs in the Chromium project only.
- **CI:** nothing in `verify.yml` changes. The `static` job reaches the site through the root recipes. The engine jobs reach the rows through `just test`, whose `--project '*/firefox'` and `'*/webkit'` filters select the site's projects of those engines.

## Readings that differ from the plan's

1. **Pagefind escapes `plain_excerpt` as well as `excerpt`.** The page's `<mx-button>` comes back as `&lt;mx-button&gt;` in both, so the plan's G12 witness, `innerHTML` with `plain_excerpt`, passes the row. The witness that fails G12 reads the decoded excerpt as markup.
2. **Pagefind falls back to a prefix match.** _affiliated_, which is only in the footer, found two pages through their word _a_. G9's words that are only in the chrome are _sponsored_ and _Storybook_.
3. **Pagefind skips the footer** even inside `data-pagefind-body`: with the attribute on `<body>`, _sponsored_ still found nothing and _Storybook_, which is also in the top bar, found every page. G9 fails on _Storybook_.
4. **G2's island can't be built without an integration.** `client:load` needs a framework component. The witness is Astro's `<ClientRouter />`, which adds the router's script and fails G2.
5. **Astro's prerender environment bundles the workspace's packages,** so tproc's store looked for its files under `dist/.prerender`. `astro.config.ts` keeps `@ydinjs/tproc` external in that environment.
6. **Astro writes `selected={false}` on a custom element as `selected="false"`,** which selects the item. The layout writes `''` or nothing.
7. **ESLint can't parse `.astro`,** and `eslint.config.ts` takes oxlint's globs, which now name it. The ignore is in `eslint.config.ts`, because `just oxlint-migrate` turns `eslint.base.config.ts`'s ignores into oxlint's ignores, which would hide `.astro` from oxlint.
8. **Playwright's role queries don't read `ElementInternals`' roles,** so G3 checks _not in the accessibility tree_ as `display: none` on the navigation that isn't displayed.
9. **G13 runs the site's recipes,** `just fmt-check`, `just lint` and `just typecheck`, so removing the `astro check` step fails it.
10. **`@ydinjs/tproc` is in the site's manifest by hand.** `aube add -D @ydinjs/tproc@0.1.0` looks for it in the registry and fails. `aube install` recorded the edit. The install needed no `allowBuilds` entry, and the tree has one `vite` (8.4.0-beta.1) and one `rolldown` (1.3.2).

## Choices the owner may want to see

- **Under 840px the top bar hides _Storybook_, _API_ and GitHub,** which the footer also has, so the bar fits in one row from 600px. The phone board draws an overflow menu there, which S1 doesn't build.
- **The logo is the wordmark _ydinjs_,** _ydin_ in Roboto Flex at weight 1000. The repository has no logo file.
- **The rail's FAB keeps `mx-link-fab`'s default colour,** which isn't the board's lime.
- **The fonts:** Roboto Flex at weight 1000 for the page titles and the logo, Roboto at 400, 500 and 700, Roboto Mono at 400 for code, which the Components stub has, and Material Symbols Outlined limited by `icon_names` to the nine icons that the chrome uses.
- **The star count** is read once per build from GitHub's API, with a 5 s timeout. A build without it draws _GitHub_.

## Confirmed from the plan's _Not read_

- **Publishing:** `.scripts/release-check.ts` refuses a manifest with `private`, and `docs-api` builds only the projects that the root `Justfile` names.
- **Storybook** adds `packages/site/src` as a stories directory with no file that matches, as it already does for `packages/mutator/src`.
- **Coverage:** the rows import `src/site.ts` and `src/theme/apply-stored-scheme.ts`, so Chromium's coverage counts those two.

## Verification

- In Chromium, at the implementation: the 97 tests of the 13 rows pass, and so do the site's `fmt-check`, `lint` and `typecheck`.
- **Witnesses:** 12 of the 13 mutations fail their row. The plan's G12 mutation passes, as reading 1 says. The transcript is [`s1-witnesses.txt`](checks/s1-witnesses.txt).
- **Firefox and WebKit** run in CI only. Firefox wasn't run locally.
- **⌘K on Apple's platforms** wasn't exercised at the implementation. The remediation's G8 rows exercise it by setting `navigator.platform`.

## Remediation of the feature proof

**Remediated 2026-12-06 by the implementer, on `repo/site-1`,** from `650838eaa` and the architect's ruling at `58f0dd2e5`, on the coordinator's task: the [feature proof](../reviews/site-1/feature-proof-claude.md)'s findings 1 to 7. The witnesses and the engine runs are in [`s1-remediation-witnesses.txt`](checks/s1-remediation-witnesses.txt).

- **Finding 1, the platform.** `search-entry.ts` reads the platform from `navigator.platform`, not the user agent. Playwright's WebKit reports a Macintosh user agent on Linux, and its `navigator.platform` is `Linux x86_64`, as Chromium's and Firefox's are. The search rows set `navigator.platform` on each page, `Linux x86_64` unless a test names another, so the row and the site agree on the platform whatever the engine and the host report.
- **Finding 2, fonts with scripts disabled.** `waitForFonts()` polls `document.fonts.status` from Node until it reads `loaded`. Firefox never settles `document.fonts.ready` in a page whose scripts are disabled, and its status reaches `loaded`. The chrome file's 73 tests pass in Firefox.
- **Finding 3, each element's box** (`RD-139` property 4, ruled 2026-12-06). `chrome.styles.css` gives each undefined element the box that its shadow tree gives it, by material-x's metrics, and changes no material-x element:
  - the logo is `inline-block` with no tracking in both states, so its box is its 28px line inside the bar's headline as well;
  - the top bar's trailing controls hold their boxes hidden: the icon buttons 40×40, the link buttons 40px high with their padding, gap and label type, the outlined one with its 1px border, and the search bar 56px high with its icon, label and `<kbd>`;
  - the rail has its 44px top padding, and the FAB its 40px margin below. Collapsed, the FAB is 56×56 with its label under its icon at the items' type, and each item 96px wide and at least 64px high, with its label wrapping as material-x's does. Expanded, the FAB is extended and each item is 220×56 with its label beside its icon;
  - the bar's items share its width and are 64px high.

  G5 measures every edge of `<main>`, the containers and each element in them, within 1px, at 599px, 700px and 1280px on `/components/` and at 1280px on Home. It passes in the three engines, and each of the plan's six witnesses fails it in Chromium.

- **Finding 4, G6 before the body.** A third G6 test records the root's stored scheme when the parser has inserted the body, from a `MutationObserver` that an init script installs. Its callback runs before the scripts that wait for the end of parsing. With the head's script as `type="module"`, the test fails in the three engines.
- **Findings 5 and 6, ⌘K.** On Apple's platforms the site declares `Meta+K` on the compact search button too. G8 has three new tests: ⌘K opens the view and Ctrl+K doesn't, on `MacIntel`, and both entry points declare the platform's shortcut, on `Linux x86_64` and on `MacIntel`. Reading the user agent fails G8 in Chromium and WebKit, and leaving out the button's declaration fails it in Chromium.
- **Finding 7, code.** The page loads Roboto Mono at 400, and `code` is set in it. The stub's `<code>` computes `"Roboto Mono", monospace`, and the face loads. No row reads the code's font, because the plan has none for `RD-139` property 7.

**Verification.** In Chromium, the site's 100 tests pass, and so do the site's `lint` and `typecheck` on the changed files. In Firefox, the chrome file's 73 tests pass. In WebKit, the chrome file's 73 tests and the search file's 13 pass. Both engines pass the scheme file's 7. The rest of Firefox and WebKit is CI's.

## The rail collapsed on every page

**Implemented 2026-12-06 by the implementer, on `repo/site-rail-collapsed-1`,** from `e6274724c`, on the coordinator's task for #578: [`repo:RD-141`](../decisions/RD-141.md), with the [site plan](site-plan.md)'s G3 and G5 as amended on 2026-12-06. The witnesses are in [`rd141-witnesses.txt`](checks/rd141-witnesses.txt).

- **Removed:** `src/chrome/rail-expansion.ts` and its import, `COLLAPSED_RAIL_SECTIONS`, the rail's `data-expandable`, and the expanded rail's styles before the upgrade. No script writes the rail's state, and `<mx-navigation-rail>` has no attribute that a page sets.
- **The FAB's state is in the HTML:** `extended="closed"`, which the removed script wrote under 840px. `mx-link-fab` with no `extended` draws its label beside its icon, 110px wide in the collapsed rail, and fails G3 and G5. G3's _"its FAB not extended"_ is read as the FAB drawn closed, 56px wide: its `extended` attribute is `closed`, and not absent.
- **G3** runs at 599px, 600px, 839px, 840px and 1280px, on Home and on Components, with scripts on and off. Where the rail is displayed, it is 96px wide and its FAB 56px wide. **G5** no longer measures Home at 1280px.

**Verification.** In Chromium, the site's 103 tests pass, and so do the site's `lint` and `typecheck`. Four mutations fail their rows: the rail expanded at 840px and wider on Components fails G3, which is the plan's new witness; `extended="closed"` removed fails G3 and G5; and the rail's reserved width and the FAB's reserved box, each removed, fail G5. Firefox and WebKit are CI's.
