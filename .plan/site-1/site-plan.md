# The landing site's first unit: Astro generates the pages, Pagefind searches them, and every page has the chrome

**Status: decided as [`repo:RD-138`](../decisions/RD-138.md), [`repo:RD-139`](../decisions/RD-139.md), [`repo:RD-140`](../decisions/RD-140.md) and [`repo:RD-141`](../decisions/RD-141.md), with no question open. Approved by the owner on 2026-12-06. Ready for an implementer once #546 merges.** Written by the architect on 2026-12-06, on the coordinator's task for #54, _plan the site generator unit_, on `repo/site-1` from `origin/main` at `e035ef8b7`. It settles the site's toolchain, which `repo:RD-134` and `repo:RD-135` left to this plan, divides v1 into units, and plans the first of them, S1. The implementer continues on this branch.

## The answer in short

- **The toolchain was run, not assumed** ([`site-probe.txt`](checks/site-probe.txt)):
  - Astro 7.4.13 installs with aube under the repository's settings, with no install script;
  - it builds on the catalog's Vite `8.4.0-beta.1`, and emits no Astro client runtime;
  - the repository's oxfmt formats `.astro` files through its `astro` option, and oxlint lints their scripts;
  - `astro check` type-checks them with the TypeScript 6.0.2 that is already in the tree;
  - Pagefind 1.6.0 indexes only what each page marks, and its browser API returns what the search view draws.
- **v1 is seven units** (`RD-139`): S1 makes the package, the chrome, the theme, search and stub pages; S2 to S6 add `/spec/`, Components and the component pages, Home and Get started, Roadmap, and the seed picker; S7 puts the site at the Pages root.
- **S1 needs one more material-x unit,** the icon button and the FAB as links (#546), because the rail's _Get started_ FAB is a link. It doesn't use tabs, which S3 and S4 need.
- **Nothing deploys before S7.** Storybook stays at the Pages root, and the site is built and tested in `verify` from S1.

## Inputs

- **The task,** from the coordinator: plan the site generator unit for #54, with Astro's version against the repository's Vite, formatting and linting `.astro` files, installing with aube, and Pagefind's version, attributes and API, which #564 left to this plan.
- **Records:** `repo:RD-108`, `RD-110`, `RD-134` and `RD-135`; `RD-47`, `RD-48`, `RD-51`, `RD-109` and `RD-14`; the [landing design plan](../landing-design-1/landing-design-plan.md); the [search plan](../search-1/search-plan.md) for what search owes the site.
- **The owner's briefs and boards,** in the main checkout's untracked `.coordinator/`: `landing-design-brief.md`, `landing-design-brief-round3.md` and `landing-design-brief-addendum.md`, read by an explorer and checked where this plan relies on them; `material-theme.json`, read for its seed and hash. None is copied.
- **Code at `e035ef8b7`:** the root `package.json`, `.npmrc`, `.oxfmtrc.json`, `.oxlintrc.migrated.json`, the root `Justfile`, `vitest.config.ts`, `.storybook/main.ts` and `preview-head.html`, `.github/workflows/verify.yml`, `.scripts/docs-smoke.ts`'s opening, and `packages/material-x`'s `package.json`, `navigation/`, `search/search-bar.ts` and `search/search-view.ts`.
- **The npm registry,** read on 2026-12-06 for Astro, Vite, rolldown, Pagefind, oxfmt, Prettier and the Astro tooling.

## What exists

**Merged:** `RD-110`'s W1 (the rail), W2 (roving focus, #538), W3 (the search bar and view), W5 (the shape library) and W6 (the link and button cards). `main` registers 38 elements.

**Open:** W4, tabs (#531), with no plan on any branch yet; W7, `mx-link-icon-button` and `mx-link-fab` (#546), with an open pull request.

**No site:** there is no `packages/site`. Storybook is the Pages root, built by `just docs-build` and checked by `just docs-smoke` in `verify`'s `docs` job.

## Readings

Every reading below is in [`site-probe.txt`](checks/site-probe.txt), run in a scratch directory with the repository's install settings.

### Astro against the repository's Vite

- The catalog pins `vite` `8.4.0-beta.1` and `rolldown` `1.3.2`, and the root `overrides` force both on every dependency.
- Astro 7.4.13, of 2026-11-18, declares `vite` `^8.3.8` and `rolldown` `~1.3.2`. Under semver the beta doesn't satisfy `^8.3.8`. The override substitutes it, and the tree has one copy of each.
- Astro 7.4.14, of 2026-12-01, needs `vite` `^8.4.0` and `rolldown` `~1.3.4`. It conflicts with the overrides, and the 7-day `minimumReleaseAge` excludes it until 2026-12-08.
- The probe's build of four pages, one dynamic route, a `.ts` endpoint for `llms.txt`, and a built material-x element completes. Its emitted scripts contain no `astro` string: no island, no router and no runtime. A layout script with `@preact/signals-core` and one custom element is 1,785 bytes gzipped.
- The built `mx-navigation-item`, imported from material-x's build, upgrades in the page and gives its link `aria-current="page"`.

### Installing with aube

The probe's `.npmrc` keeps the repository's `strictDepBuilds=true`, `useDefaultTrustedDependencies=false`, `minimumReleaseAge` and hoisted linker, with an empty `allowBuilds`. Both installs succeed. `sharp`, Astro's optional dependency, installs as prebuilt binaries, and Pagefind as its `@pagefind/linux-x64` binary.

### Formatting and linting `.astro`

- **oxfmt 0.78.0, the repository's, formats `.astro`** when its configuration sets `astro: true` and `@astrojs/compiler-rs` resolves from oxfmt's location. Astro brings that package, and the hoisted tree puts it beside oxfmt. It formats the frontmatter, the markup and the `<script>` contents, a second run reports nothing, and the formatted pages build.
- Without that package, oxfmt fails on each `.astro` file, and without the option it treats them as unsupported. oxfmt 0.81.0, the latest, behaves the same.
- **oxlint reads `.astro` frontmatter and `<script>` blocks,** and reports `no-debugger` and `no-var` in both. With the repository's configuration it reports nothing there, because every rule override is scoped to JS and TS globs.
- ESLint's configuration covers only TS files, and `eslint-plugin-astro` needs `typescript-eslint` as a peer. So `RD-138` property 5 keeps a page's logic in `.ts` files, which every linter reads.

### Type-checking `.astro`

`astro check`, from `@astrojs/check` 0.9.12, accepts TypeScript `^5 || ^6`. With the TypeScript 6.0.2 already in the tree, it reports a deliberate type error in a layout's frontmatter. tsrs, the repository's checker, doesn't read `.astro`.

### Pagefind

- **Version 1.6.0,** of 2026-11-01, the latest. Its `pagefind` binary runs through `aube exec -- pagefind`.
- **Attributes.** With `data-pagefind-body` on `<main>`, a word that is only in the page's `<header>` or `<footer>` finds nothing, and pages without the attribute aren't indexed. `data-pagefind-filter="section:spec"` gives `filters()` the counts by section, and `search(term, { filters })` narrows by it. `data-pagefind-meta="title"` comes back in `meta`.
- **The API,** called in Chromium from the built site served at `/material-x/`: after `options({ baseUrl: '/material-x/' })`, a result's `data()` has `url` under the base, `meta`, `filters`, `excerpt` with `<mark>` around each match, `plain_excerpt`, `anchors` and `sub_results`. `debouncedSearch` and `preload` exist.
- **What a query loads:** `pagefind.js` (13 KB gzipped), its worker, the entry, the language's metadata and WebAssembly (60 KB), the index chunk, the filter chunk, and one fragment per result whose `data()` is called. The probe's index is three pages, so the sizes for v1's pages are S1's to measure.
- **No flag skips the prebuilt interfaces.** The CLI writes `pagefind-ui`, `pagefind-modular-ui`, `pagefind-component-ui` and `pagefind-highlight` beside the API, and no page references them.

## The site's units

`RD-139` property 1 lists the units and what each uses. Each unit has its own plan, written when it is taken, and each plan reads its part of the design and of `RD-51`'s _Not decided_ list.

- **S1 needs** W1, W3 and W7. W7 is #546.
- **S2, `/spec/`,** needs W7's link icon button for the download, and takes the toolbar (J2) if it has landed. It decides the pages' structure, the Markdown variant, `llms.txt` and `manifest.json`, which `RD-51` left open.
- **S3 and S4** need tabs (W4) for the section bar and the code tabs, and W5 and W6 for the tiles. _(Dated 2026-12-12.)_ S4 puts the picker's recolour bar on Home if S6 has merged first (`RD-170` property 9).
- **S5, Roadmap,** needs nothing beyond S1. It decides how the queue reaches the build, which `RD-139` property 8 doesn't allow from the network unless S5's plan decides it.
- **S6, the picker,** needs W5 for the swatches. Its palette icon goes in S1's top bar, and its recolour bar goes on Home once S4 has merged. _(Dated 2026-12-12.)_ The [picker plan](../site-picker-1/site-picker-plan.md) plans it, as [`RD-170`](../decisions/RD-170.md), which has whichever of S4 and S6 merges second put the recolour bar on Home.
- **S7** comes last, amends `RD-14`, and adds `sitemap.xml` (`RD-139` property 10, amended 2026-12-06).

## Unit S1: the generator

### What S1 builds

1. **`packages/site`,** a private workspace package with no `files` and nothing to publish, with the versions of `RD-138` property 1, `@preact/signals-core` 1.14.5, and `@ydinjs/material-x` from the workspace.
2. **Its recipes:** `build`, `dev`, `preview`, `test`, `fmt`, `fmt-check`, `lint`, `lint-fix` and `typecheck`, as the other packages' Justfiles have them, and the site in the root recipes' lists (`RD-139` property 11).
3. **The configuration of `RD-138`:** Astro's static output at `/material-x/`; the `astro` option for `.astro` files in oxfmt's configuration; `**/*.astro` in the oxlint overrides' globs; `astro check` in `typecheck`; Astro's output and generated types ignored by git and by every formatter and linter.
4. **One layout,** which every page uses:
   - the top app bar with the logo, the search bar, _Storybook_ and _API_ as `mx-link-button`s, the dark-mode `mx-switch-icon-button`, and the GitHub link with its star count;
   - the rail with Home, Components, Spec and Roadmap, and _Get started_ as its link FAB;
   - the navigation bar with the same destinations;
   - the footer with the notices.

   The page's section selects its destination in both navigations. The breadcrumbs and the page tree belong to the units whose pages have them.

5. **The theme of `RD-139` property 6,** from the Material Theme Builder export that Q2 names, which S1 moves from [`checks/material-theme.json`](checks/material-theme.json) into `packages/site`, with `RD-48` property 5's type scale from tproc and the fonts of `RD-139` property 7.
6. **Search,** as `RD-139` property 9 says, over the pages that S1 generates.
7. **Pages:** a stub for each destination, with its title and a paragraph that says it is coming, so that the chrome's links and selection and the index have pages; and `404.html`. The later units replace the stubs.
8. **CI:** the site's static checks in `verify`'s `static` job through the root recipes, and its rows in the three engines' test jobs. `docs-build`, `docs-smoke` and `deploy` don't change.

### What S1 doesn't build

The content of any page, the breadcrumbs, the page tree, `/spec/`, the picker and its palette icon, the hosting change, and any material-x change. If a material-x element can't do what the chrome needs, the implementer stops and reports it, and doesn't work around it in the site.

**Links with scripts disabled, settled 2026-12-06.** The implementer stopped here: the navigation's items, the rail's FAB and the top bar's link buttons have their `<a>` in a shadow root that only their script attaches, so with scripts disabled they aren't links. The owner ruled, and `RD-139` property 4's amendment records it. The HTML holds each item's label text and `href`, the items become links when they upgrade, and the footer's links stay `<a>` elements. S1 changes no material-x element, and G1, G3 and G4 below say which clauses hold before the upgrade. S1 continues.

**The collapsed rail's labels, settled 2026-12-06.** The owner saw _Components_ break as _"Componen / ts"_ in the collapsed rail. The defect is `mx-navigation-item`'s, and [`RD-142`](../decisions/RD-142.md) settles it in a material-x unit of its own. S1 doesn't work around it: the site's box for an undefined collapsed item keeps following the item's, as G5 asks, and S1 doesn't wait for that unit. Whichever of the two merges second brings the site's box in line with the item's (`RD-142` property 3).

### Rows

A row runs against the built site served at `/material-x/` (`RD-139` property 11).

| Row | Property |
| --- | --- |
| G1 | **Text before script.** With scripts disabled, each page has its title; each item of the rail and the bar, the rail's FAB and each of the top bar's link buttons has its label text and its `href` in the HTML; and the footer has its notices, whose links are `<a>` elements with their `href`s. _(Amended 2026-12-06.)_ |
| G2 | **No client runtime.** The built pages carry no `astro-island`, no Astro router script and no script but the site's own entries. Pagefind's files aren't requested before search first opens |
| G3 | **Navigation by window class.** At 599px only the bar is displayed and in the accessibility tree. At 600px, 839px, 840px and 1280px only the rail is, collapsed and with its FAB not extended, on Home and on Components. Which navigation is displayed and in the accessibility tree is the same with scripts disabled, where its items are text and not links (G1). _(Amended 2026-12-06.)_ |
| G4 | **Selected destination.** On each stub page, the item of its section has `selected` in the HTML, in the rail and the bar. Once the chrome's elements are defined, that item is drawn selected and its link has `aria-current="page"`, which the element sets on its shadow `<a>`. On `404.html` no item is selected |
| G5 | **No shift on upgrade.** With scripts disabled, `<main>`, the top app bar, the rail, the bar and each element in them that is displayed once the chrome's elements are defined have the boxes that they have once defined, as `RD-139` property 4's ruling of 2026-12-06 says. Each edge is within 1px, after the fonts have loaded in both states. Measured at 599px, 700px and 1280px on `/components/`. _(Amended 2026-12-06, twice.)_ |
| G6 | **Scheme before paint.** With the system dark and no stored choice the page is dark, and with a stored light choice it is light, at the first frame that has the body's background |
| G7 | **The switch.** Pressing it stores the other scheme, and pressing it back to the system's scheme removes the stored choice. With `localStorage` throwing, it changes the scheme for the visit |
| G8 | **Open by shortcut.** ⌘K or Ctrl+K, by platform, opens the view with focus in its field. Escape closes it, and focus returns to the bar |
| G9 | **Results from content only.** A word in one stub's content finds that page, as a link to its URL under the base, with its title, section and excerpt, and the status gives the count. A word only in the chrome finds nothing |
| G10 | **Enter follows the first result** |
| G11 | **Docked and full-screen.** At 1280px the view is docked on the bar. At 599px it is full-screen |
| G12 | **Excerpt as text.** A stub whose content contains markup as text, such as `<mx-button>`, shows that text in its result, and the result has no element for it. _(Amended 2026-12-06.)_ |
| G13 | **The gates reach the site.** A misformatted `.astro` file fails `fmt-check`. A lint error in an `.astro` script fails `lint`. A type error in an `.astro` frontmatter fails `typecheck` |

**Witnesses,** each a mutation that removes a row's mechanism and fails it: an island (`client:load` on a component) for G2; the media query for G3, and the rail expanded at 840px and wider on Components, for G3 too (amended 2026-12-06); the reserved boxes for G5, and, for G5 too, the reserved box of one rail item, of one bar item, of the rail's FAB, of the logo and of one trailing control of the top bar, each removed alone (amended 2026-12-06); the inline script for G6; the removal on a match with the system for G7; the dynamic import moved to the module's top for G2's Pagefind clause; `data-pagefind-body` moved to `<body>` for G9; the excerpt's text decoded and drawn with `innerHTML` for G12 (amended 2026-12-06); and for G13, the `astro` option, the `.astro` glob and the `astro check` step.

**G5, amended 2026-12-06 by the architect,** on `site-1` finding 3: the row measured `<main>` alone, so it passed while the navigation's items, the rail's FAB, the logo and the top bar's controls moved or appeared on upgrade. `RD-139` property 4 binds each element of the chrome, as its ruling of the same day says, and the row and its witnesses now do too. Before the amendment the row read: _"**No shift on upgrade.** `<main>`'s box is the same with scripts disabled as it is once the chrome's elements are defined, at 599px and 1280px"_, and its witness was _"the reserved boxes for G5"_ alone.

**G12's witness, ruled 2026-12-06 by the architect,** on S1's [report](s1-report.md), reading 1, which the coordinator relayed. The plan's witness was `innerHTML` with `plain_excerpt`. It assumed that Pagefind leaves the page's text unescaped in `plain_excerpt`, and Pagefind escapes it there as it does in `excerpt`, so the mutation draws text and passes the row ([`s1-witnesses.txt`](checks/s1-witnesses.txt)). Pagefind's escaping is half of the mechanism, and the site's other half is that it decodes the escaped text only into text nodes. The witness removes that half: it decodes the excerpt and draws it with `innerHTML`, so the index's text is read as markup. That is the implementer's substitute, G12-decoded-innerHTML, and it fails the row. G12's example is the stub's `<mx-button>`, which the row reads, and not `<b>x</b>`. The property is the same.

**G3 and G5, amended 2026-12-06 by the architect,** on [`RD-141`](../decisions/RD-141.md), the owner's ruling that the rail is collapsed on every page, relayed by the coordinator. G3 read: _"At 600px and 839px only the collapsed rail is. At 840px, the rail is collapsed on Home and expanded on Components."_ G5 ended: _"Measured at 599px, 700px and 1280px on `/components/`, and at 1280px on Home, where the rail is collapsed."_ With no expanded rail, Home at 1280px measures what `/components/` at 1280px does. G3's new witness is the behaviour that `RD-141` removes, so that a page that expands the rail again fails it.

**Engines.** The rows involve media queries, focus, the top layer, anchor positioning and storage, which engines implement differently, so S1 asks for a feature proof.

### Order of work

1. W7 (#546) merges, and the branch merges `main`.
2. The package, its toolchain and its recipes, with G13.
3. The layout and the theme, with G1 and G3 to G7.
4. Search, with G2 and G8 to G12.
5. CI, and the report: the readings that differ from this plan's, Pagefind's sizes for S1's pages, and `verify` on the head.

### Stop for the architect if

- the workspace install needs an `allowBuilds` entry, or pulls a second Vite or rolldown;
- a material-x element of the chrome can't do what a row needs;
- a row can't be met without an Astro integration, a client island or a script on top of signals (`RD-134` property 2).

## Answered questions

**The owner answered (a) to each question on 2026-12-06,** relayed by the coordinator, and approved the plan. The questions stay below as they were asked.

- **Q1 (a)** is [`RD-140`](../decisions/RD-140.md), which supersedes `RD-110` property 1's start and `RD-139` property 1's _When each starts_. S1 waits only for #546.
- **Q2 (a):** the record keeps the owner's export as [`checks/material-theme.json`](checks/material-theme.json), and S1 moves that file into `packages/site`, so the repository has one copy. oxfmt formats it as it does every JSON file, so its bytes differ from the export's, and its SHA-256 is `47844b28a9edb11f13251a32cda714a8f49f929c13d560855a1ec5dd91e6d696`. Parsed, it is equal to the export whose SHA-256 is below, compared with Node's `util.isDeepStrictEqual` on 2026-12-06. It holds colours only: its one value that isn't a hex colour is its `description`, _"TYPE: CUSTOM / Material Theme Builder export 2026-12-03 07:14:47"_.
- **Q3 (a):** `RD-139` property 10 stands. The site goes live at S7.

**Q1. May S1 start before tabs merge?** `RD-110` property 1 starts the site after all seven material-x units. S1 uses no tabs, and tabs (#531) has no plan yet.

- **(a) Yes: each site unit waits only for the material-x units that its own pages use.** Recommended. S1 starts when #546 merges, and the chrome, the theme and search are reviewed while tabs is built. No page is reworked when a component lands, which was `RD-110`'s reason. Cost: an amendment of `RD-110` property 1.
- **(b) No: S1 waits for all seven, tabs included.** Cost: S1 waits for a large unit that hasn't started.

**Q2. Which theme file does the site commit?** `RD-48` property 1 puts the Material Theme Builder export in `packages/site`, and the only one is in `.coordinator/`, which isn't committed.

- **(a) `.coordinator/material-theme.json`:** exported 2026-12-03, seed `#63A002`, SHA-256 `40f74d0ba2e0c9baf1ac020e8b1a97ee81c0da64d52a2050f33e9b03113068f9`. Recommended. Cost: none.
- **(b) A new export from the owner.** Cost: S1's theme waits for it.

**Q3. When does the site go live?** `RD-139` property 10 keeps Storybook at the Pages root until S7.

- **(a) At S7, when v1's pages are complete.** Recommended. Cost: the owner sees the site on local and CI builds until then.
- **(b) At S1, with stub pages.** Cost: visitors get stub pages in place of Storybook's, and S1 also takes the hosting change and the `RD-14` amendment.

## Issues to open

The coordinator may open one issue per unit S2 to S7 under #54, or keep #54 as the one item until S1 merges. #190 is S2's and #174 is S6's. #54's description still holds.

## Not read

- The boards themselves, in `.coordinator/landing-screenshots/sketch-3/`. S1's chrome follows the [landing design plan](../landing-design-1/landing-design-plan.md#the-design-part-by-part)'s reading of them, and its implementer reads the boards.
- The size of v1's index, which needs v1's pages.
- `.scripts/docs-api.ts`, `release.yml` and `.scripts/release-check.ts`. A private package without `files` should be outside publishing, and S1's report confirms it.
- Whether Vitest's coverage include of `packages/*/src/**` and Storybook's story glob over `packages/*/src` pick anything up from the site. Storybook matches only `.mdx` and `.stories.tsx`, which the site doesn't have. S1's report confirms both.
