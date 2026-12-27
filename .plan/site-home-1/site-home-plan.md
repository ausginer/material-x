# The site's unit S4: Home and Get started, with every figure read at build time and a code card whose code is the library's

**Status: decided as [`repo:RD-173`](../decisions/RD-173.md), with no question open. Ready for an implementer once #735 and #732 have merged.** Written by the architect on 2026-12-13, on the coordinator's task for #737, on `repo/site-home-1` from `origin/main` at `b0e41a563`. S4 is `repo:RD-139` property 1's fourth unit. S3 was planned at the same time by another architect, and the parts that both units draw were agreed with that architect on the same day ([_S3 and S4_](#s3-and-s4)). The implementer continues on this branch.

## The answer in short

- **Home is the round-3 board, section by section:** the hero with the code card, the recolour bar, the shape row's room, _Why Material X._, coverage, the `/spec/` band, the roadmap teaser, the packages table and the closing band. **Get started** is its board: a banner, five steps with code cards, and _Next_.
- **No figure is written by hand.** The third-party runtime dependencies (0), the size of every element together (54.5 kB Brotli today), the size chart, the components' counts, the packages' statuses and material-x's version are read at build time from the repository's files and material-x's build (R3 to R5).
- **The code card is S4's site component:** `mx-tabs` of snippets, one copy button and a _Renders_ well from the same source as the snippet. Its imports, tags and custom properties are checked against material-x's build.
- **Pre-release copy fails the build once material-x is released,** so the release's pull request updates it.
- **S4 places Home's recolour bar,** because its pull request merges after #732 (`repo:RD-170` property 9). **The eight tiles on Home are S3's component,** and S4 puts them there, because #743 merged first. _(Dated 2026-12-16. Until then it read "whichever of S3 and S4 merges second puts them there".)_
- **The snapshot serializes `mx-tabs`,** and with scripts disabled its first panel is drawn in its box and the others aren't, in the three engines (R1).

## Inputs

- **The task,** from the coordinator: plan S4 (#737) in slot b, on `repo/site-home-1` from `origin/main`, with no pull request.
- **Records:** `repo:RD-139` and the [site plan](../site-1/site-plan.md#the-sites-units); `repo:RD-108` to `RD-110` and the [landing design plan](../landing-design-1/landing-design-plan.md); `repo:RD-143`; `repo:RD-160` (tabs, #713); `repo:RD-162` (S2); `repo:RD-169` (S5) on `repo/site-roadmap-1` at `ec1c91868`, #735, with its [plan](https://github.com/ausginer/material-x/blob/ec1c91868/.plan/site-roadmap-1/site-roadmap-plan.md); `repo:RD-170` (S6) on `repo/site-picker-1` at `aaecb81b7`, #732, with its [plan](https://github.com/ausginer/material-x/blob/aaecb81b7/.plan/site-picker-1/site-picker-plan.md) and its row PK12; `.agents/docs/releasing.md`.
- **The design,** in the main checkout's git-ignored `.coordinator/`, read and not copied: the boards `landing-screenshots/sketch-3/home-desktop.png`, `get-started.png` and `phone-whole-flow.png`, the first read in parts at full size; `landing-design-brief.md`, `landing-design-brief-round3.md` and `landing-design-brief-addendum.md`.
- **S3's architect,** Mx Architect, on 2026-12-13: the agreement under [_S3 and S4_](#s3-and-s4), and `repo:RD-172`'s routes per component, on `repo/site-components-1`, not yet pushed when this plan was written.
- **Code at `b0e41a563`:** `packages/site`'s layout, pages, `site.ts`, `github.ts`, `spec/view.ts` and the snapshot integration; on #735, `src/components/elements.ts`, `status.ts` and `roadmap/CoverageMap.astro`; on #732, `src/picker/ThemeControls.astro` and `palette.ts`; material-x's `tabs/`, `card/interactive-card.mdx`, `shape/shape.mdx`, `.size-limit.ts`, `package.json` and `react.d.ts`; the `package.json` and `CHANGELOG.md` files of `core`, `box-quad` and `drag`; the root `package.json`; `m3-spec/pages/components.md`.

## What exists

- **S1, S2 and tabs have merged.** `/` and `/get-started/` are stubs. S2's `/spec/` has the site's code block, for its Markdown view, and a status element that its copy buttons announce through.
- **S5 (#735) and S6 (#732) are implemented and open.** #735 has the components' status, the mapping of elements to components and the coverage map, and the entries and reading of the roadmap. #732 has the picker's controls as a component, which Home's bar reuses, and the row PK12 that the unit placing the bar owes.
- **Nothing reads material-x's size or its dependencies,** and nothing reads a package's status.

## Readings

- **R1. The snapshot serializes `mx-tabs`** ([`probe-s4.txt`](checks/probe-s4.txt)). A page of the site with an `mx-tabs` of three tabs and three code panels, an `mx-icon-button`, an `mx-button` and an `mx-link-card` holding an inert `mx-button` built with the snapshot. With scripts disabled, in Chromium, Firefox and WebKit, only the selected tab's panel is displayed, and it has the box that it has once defined, as do the `mx-tabs` and the card. A panel's visibility is a custom state, which the snapshot keeps as a marker (`repo:RD-143` property 2).
- **R2. What a serialized element weighs** (the same probe): the `mx-tabs` 28,257 bytes of HTML, the `mx-icon-button` 20,528, the `mx-button` 15,330, the card with its inert button 36,526. The probe page is 289,893 bytes, 20,252 gzipped; the Get started stub is 189,129, 13,515 gzipped. Home will hold about forty serialized elements, and the report measures it.
- **R3. The size rows.** `aube exec just size --json` in `packages/material-x` builds the package in about 7 s and gives 56 rows in about 3 s more: one per runtime entry and `complete`, 54,482 bytes on 2026-12-13. The eight rows of the board's chart are between 1,572 (`card/card`) and 11,345 (`text-field/text-field`) bytes. Run with no build, size-limit fails on a missing entry.
- **R4. The runtime dependencies.** material-x's `package.json` depends on `@ydinjs/core` and `type-fest`. Its built JavaScript imports only `@ydinjs/core/…`, and core's built JavaScript imports only its own relative files, so the count outside `@ydinjs` is 0. `type-fest` holds types only.
- **R5. The packages' files.** `@ydinjs/drag` is `private: true`. Only `packages/box-quad` has a `CHANGELOG.md`, with a section `## 1.0.0` for its version, and the tag `@ydinjs/box-quad@1.0.0` exists. `core` and `material-x` are 0.1.0 with no changelog. Several of `verify`'s jobs check out one commit, without tags.
- **R6. What Get started's code needs.** material-x's `exports` have `./react.js` and `./shape/*.css`, and the root's `build` script is `nx run-many -t build --all`, so `aube run build` builds every package, as the board says. material-x depends on core at the same unpublished version, so a project that installs material-x from the repository needs core from it too. aube has `pack`.

## S3 and S4

Agreed with S3's architect on 2026-12-13:

- **The code card is S4's.** S3's playground shows one HTML snippet with no tabs and uses S2's code block, so neither unit waits for the other.
- **The component tile is S3's** (`repo:RD-172`): one site component, with each available component's preview. Its routes are per component, `/components/<name>/`, which `RD-172` gives in place of `repo:RD-139` property 2's `/components/<element>/`, and it links as `RD-172` says. **Whichever of S3 and S4 merges second puts the eight tiles on Home** (`RD-173` property 6). S4 chooses the eight, and lists them in one place, which S3 reads if it merges second. _(Dated 2026-12-16: #743 merged on that day, before #794, so S4 is the second. [The eight tiles](#the-eight-tiles-after-743s-merge) says what that asks.)_
- **The coverage map and the status are S5's,** and Home reuses the map as `/roadmap/` draws it.

## What S4 builds

1. **The code card** of `RD-173` property 4, as one site component.
2. **Home** of `RD-173` properties 1 to 3 and 5 to 9, in place of the stub: its content, its figures, its checks that fail the build, and the bar's controls with the loading of the picker on the first pick of a seed or a variant (`repo:RD-187`). The eight tiles too. _(Amended 2026-12-16: it read "on their first change" and "The tiles only if S3 has merged".)_
3. **Get started** of `RD-173` property 10, in place of the stub.
4. **The build's readings:** the size rows from material-x's build, the third-party imports of the built JavaScript, the packages' statuses, the spec excerpt, and a way for the rows to build with fixtures in place of the packages' files, as `SITE_SPEC_COPY` names a fixture copy.
5. **Rows and witnesses** as below, in the site's suite, and the checks by hand in the report.

## What S4 doesn't build

The component tile and the previews (S3), the coverage map and the status (S5), the picker and its popover (S6), the hero's shape row and page-level motion (`repo:RD-108` property 5), any change to the chrome, and any material-x change. If a material-x element can't do what a row needs, the implementer stops and reports it.

## The text

The implementer writes the boards' text, with `RD-173`'s differences, and the owner changes it at his review (`RD-173` _Not decided_). The parts that the boards don't give:

- each figure's label says what it counts: _third-party runtime dependencies_, and _kB, every element, Brotli_;
- the hero's paragraph keeps the board's _"Works in any framework"_ and says _no third-party runtime dependencies_;
- Get started's banner is as `RD-173` property 10 says;
- each package's line is the board's.

## Rows

A row runs against the built site served at `/material-x/` (`RD-139` property 11). A row that names a fixture builds the site with it through property 4 of _What S4 builds_, or through S5's roadmap fixture and S2's `SITE_SPEC_COPY`.

| Row | Property |
| --- | --- |
| HM1 | **Home's sections.** At 1280px and at 599px, Home has `RD-173` property 1's sections in its order, with the shape row's room empty and outside the accessibility tree. At 1280px the `<h1>` takes two lines and the code card is beside the hero's text. At 599px the code card is before the recolour bar. Under 600px, while the page's HTML arrives in parts, the heading, the hero, the code card and the bar keep the places that they have in the first frame that draws each of them. _(Amended 2026-12-16.)_ |
| HM2 | **The dependencies and the size.** The dependencies numeral is the count of packages outside `@ydinjs` that the row finds imported by material-x's and core's built JavaScript. The size numeral is the `complete` row of size-limit run on material-x's build with its own `.size-limit.ts`, in kB with one decimal. The chart has the eight rows of `RD-173` property 2 in order, each with its element and its size as text, and the bars' heights are in the ratio of the sizes. Each figure appears once on the page |
| HM3 | **The counts.** The coverage section's counts of available and in-progress components are `/roadmap/`'s, and the section has `/roadmap/`'s map |
| HM4 | **Pre-release copy.** With a fixture in which material-x's `CHANGELOG.md` has a section for its version, the build fails and names Home's note, the closing band's heading, Get started's banner and step 1's default. With the real files, Home has the note |
| HM5 | **The packages.** The table has the four packages in order. With the real files, material-x and core are _pre-release_, box-quad is _on npm_ with `1.0.0`, and drag is _private_, and each _Source_ links its directory. A fixture gives each of the three statuses to a package whose real status is another |
| HM6 | **The roadmap teaser.** With S5's fixture, each column has its first three entries in `roadmap.json`'s order and no fourth, each with a link `#N` to its issue, and a column with no entry says so. _Full roadmap_ leads to `/roadmap/` |
| HM7 | **The spec excerpt.** The card's text is the opening lines of the Markdown token section of `components/navigation-rail`'s `.md`, whole lines, with the page's address and release. With a fixture copy that lacks the page, the build fails and names it |
| HM8 | **The tiles.** Home has eight tiles, the copy's eight of `RD-173` property 6 in order, between the map and _Open the map_. Each has the link, the name, the status, the tag and the preview that the component's tile on `/components/` has. At 320px, 599px, 840px and 1280px, every row of tiles is full, with four in a row at 1280px, each tile is at least 200px wide, and each preview is drawn whole, as S3's CP6 reads it. With a fixture in which one of the eight isn't available, the build fails and names it. _(Amended 2026-12-16.)_ |
| HM9 | **The recolour bar.** `RD-170`'s PK12 holds. Loaded and not changed, Home requests neither the picker's script nor the schemes, with no stored theme and with one. _(The stored theme added 2026-12-16.)_ A press on the bar's _Dark_ switch gives the page the dark scheme and requests neither. The first pick in the bar, of a seed in one case and of a variant in the other, loads both and recolours the page. _(Amended 2026-12-16: it read "The first change of a seed in the bar loads both and recolours the page".)_ |
| HM10 | **Nothing overflows.** At 320px, 599px, 840px and 1280px, no element of Home or Get started is wider than the window, and each band's content is inside the band |
| HM11 | **Contrast.** In the light and the dark scheme, each band's text, and the _Why_ band's figures, have a contrast ratio of at least 4.5:1 with the band, and the _Why_ band's background differs from the page's |
| CC1 | **Tabs.** In each code card with tabs, the first tab is selected in the HTML, and with scripts disabled only its panel is displayed. Activating another tab, by a click or by the keyboard, selects it, deselects the other and shows its panel only |
| CC2 | **Copy.** The copy button copies the shown snippet's text exactly, after a tab change too, and the status says that it copied. The button is named _Copy code_ |
| CC3 | **What renders.** Each _Renders_ well's markup is the markup of its card's HTML snippet |
| CC4 | **The code is the library's.** In every code card of Home and Get started, each `@ydinjs/material-x/…` specifier resolves through material-x's `exports` to a built file, each `mx-` tag is in its custom elements manifest, and each `--md-` custom property is read by its built CSS |
| CC5 | **Long lines.** At 320px no code card is wider than the window, and its longest line wraps inside it |
| GS1 | **Get started.** The page has its banner, the five steps in order, and _Next_'s four cards as links. Step 1's _From the repository_ tab is selected in the HTML, and step 5 has _React_, _Vue_ and _Angular_. No item of the rail or the bar is selected |
| SR1 | **Links before the script.** With scripts disabled, the hero's buttons, the releases link, the teaser's issue links, _Open the map_, the bands' buttons and _Next_'s cards are links with their `href`s (`RD-143` property 1) |
| SR2 | **No jump, no flash, no runtime.** On Home and Get started, `RD-139` property 4 holds for each material-x element of the content, the code cards' tabs included, at 599px and 1280px, as S2's SP16 measures them. The pages carry no script but the site's entries (S1's G2) |
| SR3 | **Search.** A word that is only in Get started's _pnpm_ tab finds `/get-started/` with the section _Get started_. A word that is only in Home's _Why_ band finds `/` with the section _Home_ |

**Checked by hand, in the report:**

- the commands of step 1's _From the repository_ tab, run as written in an empty scratch directory, and step 2's imports resolving in a scratch project with the result, with the transcript in the record. A command that installs into the project with npm, pnpm or yarn is shown and not run, as `AGENTS.md` asks the repository's agents to install with aube: the check installs the same tarballs there with `aube add`, and the report says so;
- each framework snippet of step 5 against that framework's documentation for custom elements, with the pages cited;
- the drawing of both pages at 599px and 1280px, light and dark, as screenshots in the record, for the owner.

**Witnesses,** each a mutation that removes a row's mechanism and fails its row:

- the code card's first tab not selected in the HTML (CC1), and the tab's selection left to the click without deselecting the other (CC1);
- the copy button copying the first panel's text whatever is shown (CC2);
- the well's markup written apart from the snippet, with one attribute changed (CC3);
- a snippet's import changed to `@ydinjs/material-x/button/buttons.js`, and, separately, a token renamed to `--md-sys-color-primaryy` (CC4);
- `white-space: pre` on the code (CC5);
- the size numeral read from `button/button` in place of `complete` (HM2), and a third-party import added to a fixture of material-x's build (HM2);
- the release check removed (HM4);
- the changelog rule reading only the file's presence, with a fixture whose changelog lacks the current version's section (HM5);
- the teaser's cut at three removed (HM6);
- the excerpt written in the page (HM7);
- the check of the eight tiles' availability removed (HM8), and, each on its own, two of the eight in the other order, and the tiles in as many columns as the width holds, as `/components/` has them (HM8). _(The last two added 2026-12-16.)_
- the picker's module imported at the top of Home's entry (HM9);
- each change in the bar loading the picker, the _Dark_ switch's included (HM9, and PK12), and the picker loaded by a seed alone (HM9's case with a variant). _(Added 2026-12-16.)_
- the bar's inline script checking the stored seed in the way that Home's entry takes for a visitor's press (HM9, with a stored theme). _(Added 2026-12-16.)_
- the _Why_ band's surface set to the page's in the dark scheme (HM11);
- a teaser's issue link drawn by a script (SR1);
- Get started's code card left out of the snapshot (SR2);
- `data-pagefind-body` on Home's hero only (SR3);
- the shape row's room placed above the hero by its `order`, with no row kept for it (HM1). _(Added 2026-12-16.)_

**HM1, amended 2026-12-16 by the architect,** on S4's repair of the hero's move under 600px ([report](site-home-report.md#the-heros-jump-under-600px)). Its last sentence is new, and replaces nothing.

**HM1, amended 2026-12-23 by the architect:** from the merge of `repo:RD-237`'s unit, the shape row's room isn't empty. The [shape row's plan](../site-shape-row-1/site-shape-row-plan.md#rows) has the clause that replaces it.

**Engines.** HM10, CC1, CC2, CC5, SR1 and SR2 read layout, media queries, focus, the clipboard and the declarative roots, which engines implement differently, so S4 asks for a feature proof, and its rows run in the three engines' jobs.

## Rulings on the report's open points, 2026-12-16

By the architect, on `repo/site-home-1` at `7bde2988a`, on the coordinator's task. The [report](site-home-report.md#pk12-against-its-amended-text) left three points open.

1. **The frames in which the bar's elements upgrade, with a stored theme: a row is owed before the feature proof.** `repo:RD-182` property 1 binds the frames before the upgrade and after it. No row reads the first ones after it.
   - **The page is right today.** With a stored Violet Vibrant in the dark scheme, 10 loads in each engine drew no other selection and ran no transition in the bar, before the definitions or after ([readings](checks/bar-upgrade.txt)).
   - **The rows don't hold it.** In a copy of the build, the module that binds the controls showed Green and _Tonal spot_ for two frames and then the stored selection. A visitor sees that as a flash and a turn of the swatches. PK12's comparison of images passed on 3 of 10 pairs in each engine, because it reads one moment after the upgrade.
   - **What the row reads:** with a stored theme that isn't the starting selection, and the dark scheme, each frame that draws a control of the bar has the stored selection and no animation in the bar, from the first such frame until 500 ms after the chrome's elements are defined. The row holds the page's modules until a frame has drawn the controls, and waits for that frame and not for a time. It fails when it has no frame from before the definitions or none from after. One width is enough.
   - **Its witness** is the fault above, and the picker's plan lists it. [PK12](../site-picker-1/site-picker-plan.md#rows) is amended.
2. **The bar's measure at 700px, and its swatches, label and text: no row is owed, and PK12's sentence is corrected.** It asked for G5's measure, which is the chrome's.
   - **Nothing moves.** At 599px, 700px and 1280px, each edge of the bar and of the 26 elements in it is the same before the upgrade and after, and so is the bar's image, in 10 pairs an engine at each width ([readings](checks/bar-upgrade.txt)).
   - **700px reads nothing more.** G5 measures 700px because the rail replaces the navigation bar at 600px. The bar has the same height at 700px as at 599px, 168px. SR2, the plan's row for a page's content, has 599px and 1280px.
   - **The swatches, the label and the text can't move alone.** They are plain HTML, and no style of the site depends on an element's definition. Only a material-x element beside them can move them, and SR2 reads the box of each of those. The comparison of images reads all of them at 1280px.
3. **The hero's move when Roboto Flex replaces the fallback font: #794 doesn't wait for it, and it is a finding of the whole site, #804.**
   - **It breaks no property of S4.** `repo:RD-139` property 4 is about the upgrade of the elements, and HM1 about the arrival of the HTML. The fonts come by `RD-139` property 7 and S1's `display=swap`, on every page.
   - **It is larger than the report read.** On Home it happens at each phone width read from 402px to 440px, by 40px to 84px, and at 480px and 600px in at least two of the engines. It isn't Home's alone: 5 of the 6 pages read move by more than 8px at some width, and `/spec/`, which is on `main`, by 97px in WebKit, 98px in Chromium and 62px in Firefox from 840px ([readings](checks/font-replacement.txt)). Any text that wraps otherwise in the fallback font does it, not only a heading.
   - **A repair in Home's heading alone** would leave the other pages, so it isn't asked of S4. HM1 stays without the fonts: a row that reads them from Google depends on Google's answer, which #767 is there to end.

**Corrected 2026-12-16 by the architect, on `repo/site-fonts-1`: the two readings above are of a fresh build at `4f53bc042`.** They were first taken on a build that a witness of HM1 had left in the worktree, with HM1's fault in it, and their headers named `7bde2988a`. Read again, every number of the fonts' moves is the same, the bar's boxes and images still don't differ, and no frame of the unchanged build draws another selection. Only PK12's passes on the faulty copy differ, which were 1, 4 and 5 of 10. No ruling changes.

## Rulings on the feature proof's findings, 2026-12-16

By the architect, on `repo/site-home-1` at `d80a93e96`, on the coordinator's task. The [feature proof](../reviews/site-home-1/feature-proof-claude.md) read `a12a53dbc` and didn't accept it. The readings here are in [`early-press.txt`](checks/early-press.txt).

1. **`reviewer-2`, a seed pressed before the bar's elements upgrade: it is a pick, and #794 waits for it.** [`repo:RD-184`](../decisions/RD-184.md) decides it and says why. The bar keeps the seed marked, and the scripts recolour the page when they arrive.
2. **`reviewer-1` is the implementer's, as the review routes it, and it is wider than the review read.**
   - **Firefox and WebKit have the fault too, before the upgrade.** The review's cases had a stored theme. When the visitor has chosen the starting selection elsewhere, nothing is stored, the bar's early script writes nothing, and the radio that the browser restored stays marked on a page with the default colours. That is so in Firefox after a step back and after a reload, and in WebKit after a step back, until the elements upgrade. In Chromium the wrong seed comes after the upgrade, as the review says, and in this case too.
   - **The ruling on `reviewer-2` binds the repair.** A restored seed mustn't be taken for a pick: with the press honoured and nothing else changed, Firefox and WebKit stored Blue again after the visitor had reset it. And a repair that writes the stored selection again once the page has loaded drops the visitor's own pick. So the restored state has to be kept out, and not written over later (`RD-184` property 3).
   - **The popover isn't affected.** After a step back to Home it marks the right seed in the three engines.
3. **`reviewer-3` is the implementer's, as the review routes it.** CC5's text stands: the longest line of a card is the longest of all its tabs, so the row selects each tab.
4. **`reviewer-4` is registered as #807,** and #794 doesn't wait for it. The fault is on `main`, with the stored light or dark scheme as well as the colours ([reading](checks/back-forward-cache.txt)).

**The rows that #794 owes,** beside CC5's repair. [PK12](../site-picker-1/site-picker-plan.md#rows) states them, and they run in each engine's job:

- **The press before the upgrade.** Violet _Vibrant_ is stored. The modules are held until a frame has drawn Blue marked after a press on it. Each frame from the press on marks Blue alone, until 500 ms after the page has its new colours. Then the text is _#2F6BFF · Vibrant_, the page's colours and the entry are Blue _Vibrant_'s, and the popover marks Blue.
- **The state that the browser restores.** Blue is picked on Home. Then Coral is picked on another page in one case, and the starting selection in the other. Each case is read after a step back to Home, and after a reload of Home when another tab has made the pick. The modules are held until a frame has drawn the controls. Each frame that draws a control marks the seed of the page's theme alone, from before the definitions until 500 ms after the page's `load` event and the definitions. The entry is what the other page left. Then one press on Blue picks it.

**Their witnesses:**

- the module that binds the bar's controls doesn't read the pressed seed, which is `a12a53dbc`'s code: the first row fails;
- the pressed seed becomes the selection, but the picker isn't loaded for it: the first row fails on the page's colours;
- the restored state is let through: the second row fails in each engine, in the cases that point 2 names.

**A prototype held all of it.** In a copy of the build, about four statements in Home's entry and one attribute on the bar's radios gave the right state in 12 cases of 12 in each of Chromium, Firefox and WebKit. It is evidence that the rows can be met, and not the required form.

## Rulings on the recheck's findings, 2026-12-16

By the architect, on `repo/site-home-1` at `0f5de8c25`, on the coordinator's task. The [recheck](../reviews/site-home-1/recheck-claude.md) read `3aed48553`. The readings here are in [`other-tab.txt`](checks/other-tab.txt), of a fresh build.

1. **`reviewer-5`, a theme that another tab stores while Home loads: the bar shows the page's theme, and #794 waits for it.** [`repo:RD-186`](../decisions/RD-186.md) decides it and says why. The page and its bar keep the theme that the head's script applied, and the other tab's theme is there after a press or a reload.
2. **The fault is wider than the recheck read.** The bar's inline script reads the stored theme too. When the other tab picks after the head's script and before the bar arrives, the bar marks the wrong seed from its first frame, in the three engines. A repair of the modules alone leaves that: the bar then changes from the wrong seed to the right one when its elements upgrade.
3. **The light or dark choice is right today.** The recheck didn't read it. When another tab stores it while Home loads, before the bar or after it, the bar's switch and the page keep the scheme that the page has, and one press changes both, in the three engines. The head's script leaves the choice on the root, and every reader takes it from there. The row below holds it.
4. **`reviewer-6` is the implementer's, as the review routes it, and the ruling changes what its second half reads.**
   - **R6** is HM9's, which is amended: Home is loaded with a stored theme too.
   - **R7** has two forms now. A checked seed that differs from the _page's_ is a visitor's press, so that form is right and owes no row. A checked seed that differs from the _stored_ one isn't: in the copy of the build, with nothing pressed, it undid the other tab's pick in each case and engine, with the bar and the colours right in each frame. Only the stored entry and the requests show it, so PK12's new row reads both.

**The rows that #794 owes.** [PK12](../site-picker-1/site-picker-plan.md#rows) and HM9 state them, and they run in each engine's job:

- **Another tab, while Home loads (PK12).** The system is light. Two cases: Violet _Vibrant_ is stored and the other tab picks Coral _Expressive_, and nothing is stored and the other tab picks Coral. In both, the other tab also chooses dark. Home's HTML is held before the bar until the head's script has run and the other tab has stored both. That one moment covers the modules too, which run later. The row reads:
  - each frame that draws a control, from the first until 500 ms after the definitions: the page's seed, variant, text and light scheme. It needs a frame from before the definitions and one from after;
  - the page's colours, which are still Violet _Vibrant_'s or the default's;
  - the stored theme and choice, which are the other tab's, and no request for the picker's script or the schemes;
  - then one press on Coral: the page's colours and the entry are Coral's with the page's variant.
- **A stored theme and no change (HM9).** Home is loaded with a stored theme that isn't the starting selection, and requests neither the picker's script nor the schemes.

**Their witnesses:**

- the bar's inline script reads the stored theme: the first row fails on the frames before the definitions;
- the modules read the stored theme: it fails on the frames after them. _(Corrected 2026-12-16: that is so with Violet *Vibrant* stored. With nothing stored, it fails on the stored theme, as [the ruling below](#ruling-on-the-bars-dark-switch-2026-12-16) says)_;
- a checked seed is a pick when it differs from the stored one: it fails on the entry and the requests;
- the bar's inline script reads the stored light or dark choice: it fails on the scheme;
- R6, or its equivalent in the repaired code: HM9's case fails on the requests.

The first and the third were read in the copy of the build, in the three engines. The second was read together with the first, as `0f5de8c25`'s code. The fourth wasn't read. The recheck read R6.

**The code that tells a press from the stored seed may change.** Once the bar's script and the modules have the page's selection, comparing the checked seed with it is enough. Whether the `checked` attribute stays is the implementer's choice.

**A prototype held the theme's cases.** In a copy of the build, the head's script also wrote the entry's seed and variant to the root's data attributes, and the bar's script and the modules read them there. It is evidence that the rows can be met, and not the required form. The head's script is on every page, so its rows PK7 and PK8 hold unchanged.

## Ruling on the bar's Dark switch, 2026-12-16

By the architect, on `repo/site-home-1` at `5f8ac3820`, on the coordinator's task. The implementer's [report](site-home-report.md#the-rechecks-findings) left the point open. The readings here are in [`dark-switch.txt`](checks/dark-switch.txt), of copies of that head's build.

1. **The first press on the bar's _Dark_ switch changes the scheme alone, and #794 waits for it.** [`repo:RD-187`](../decisions/RD-187.md) decides it and says why. The page and the bar keep the page's theme, and the press loads neither the picker's script nor the schemes.
2. **The fault is wider than the report read.** It doesn't need the other tab's pick to fall while Home loads. When the other tab picks at any time after Home has loaded, the first press on _Dark_ gives the page that theme too, in the three engines. Without any other tab, the press loads the picker for nothing.
3. **The witness that fails in another way is accepted, and no row is owed for it.** With the modules reading the stored theme and nothing stored, the page's Green is marked and the modules have Coral, so Home's entry takes Green for a press and removes the other tab's theme. The row reads the stored theme, so it fails for a fault of the property that it holds. The case with Violet _Vibrant_ stored fails on the frames, as the ruling said. The sentence above is corrected.
4. **R6's other form is accepted.** The ruling asked for R6 _"or its equivalent in the repaired code"_.

**The rows that #794 owes.** [PK12](../site-picker-1/site-picker-plan.md#rows) and HM9 state them, and they run in each engine's job:

- **PK12's row on another tab, in both its cases,** has one step more, before the press on Coral: one press on the bar's _Dark_ switch. Until 500 ms after it, the bar shows the page's seed, variant and text. Then the page's colours are the dark ones of the page's theme, the switch and the stored choice are dark, the stored theme is the other tab's, and there is no request for the picker's script or the schemes. The press on Coral then gives Coral's dark colours with the page's variant. The page is light until the step, although the other tab has stored dark, so the press is a change.
- **HM9's row without a stored theme** has the press on _Dark_ first, with no request, and then two cases: the first pick is a seed, and the first pick is a variant.

**A second moment for the other tab's pick, after the load, owes no case.** Nothing that Home runs between its load and the press reads the stored theme, so both moments give the press the same state.

**Their witnesses:**

- each change in the bar loads the picker, which is `5f8ac3820`'s code: PK12's step fails in both cases, and HM9 fails on the requests;
- only a seed's change loads it: HM9's case with a variant fails.

The first was read in the copy of the build, in the three engines. The second wasn't read.

## The eight tiles, after #743's merge

By the architect, on 2026-12-16, on the coordinator's task. #743 merged as `9b0fdc373` before #794, so S4 places the eight tiles on Home, with HM8 (`RD-173` property 6). #743 changes none of `RD-173`'s properties. This section was written from `main`'s code, without a merge, so a reading that differs goes in the report.

**What the merge asks:**

- **The tiles are S3's component,** `ComponentTile.astro`, with the tiles that `readComponentPages()` gives. Home writes no markup of a tile, and the eight stay in `home-components.ts`.
- **Every row of tiles is full,** as the board draws them in two rows of four. `/components/` fills the width with as many columns as it holds, which is five at 1280px and leaves a second row of three. Home has four columns where four tiles of 200px fit, otherwise two, otherwise one.
- **Home's entry defines the elements that the eight previews draw,** and not `components-entry.ts`, which defines every component's and sets up the playground. The previews are live and `inert` (`RD-172` property 5), and the snapshot fails the build on an element that isn't defined.
- **The build runs the size check once.** S4's `home/sizes.ts` and S3's `components/sizes.ts` each run material-x's size-limit and each format a size. One module runs it, and Home's figures and the component pages' sizes come from that run.
- **One definition of the glyph and of the map.** #743 moved the glyph's styles to `glyph.styles.css`, and S4 moved the map to `CoverageGlyphs.astro` and `coverage.styles.css`. `/roadmap/`, `/components/` and Home draw the same glyph.
- **The icon font's request names both units' icons,** and `RD-139`'s conflict keeps both units' dated paragraphs.

**What the fixture builds need:**

- **The fixture copies of the spec have none of the eight components,** so HM8's check would refuse them. S3's builds take their content entries and icons from a fixture (`SITE_COMPONENT_CONTENT` and `SITE_COMPONENT_ICONS`). The recommended form is the same for the list of the eight: a variable names the module that holds it, the fixture copies' builds name an empty list, and HM8's failing build names a list with a component that isn't available, with the real copy. Another form is as good if each failing build fails for its own reason.
- **`spec-copy-bare` has to reach HM7's check.** #743's checks of the entries and the icons would refuse that copy first, so its build names the fixture's entries and icons too.
- **S4's fixture copy holds a `navigation-rail` page,** which its _Components_ page doesn't list. So it is no component there, and needs no entry.

**S4's other rows read the tiles as part of Home.** HM10 reads the widths, SR1 has the tiles' links with scripts disabled, and SR2 has each material-x element of the tiles. The loading indicator's animation is infinite, so SR2 compares it by its box, as S3's `compareWithUpgraded` does (`repo:RD-175`). A locator of S4's rows that names an element by its tag, such as `mx-switch`, can now match a preview.

**Next:** one implementer task on this branch, in this order: the merge of `origin/main`, `RD-187` with its rows and witnesses, and the tiles with HM8 and its witnesses. It ends with the report, the measurement of Home, the status sentences of `RD-187` and of `RD-173`, and #794's description, which still leaves the tiles to S3. Then a recheck reads the repairs since `3aed48553` and the tiles. HM8 reads layout, so the recheck repeats its witnesses in the three engines, with those of PK12 and HM9.

## Rulings on the second recheck, 2026-12-17

By the architect, on `repo/site-home-1` at `597c793ca`, on the coordinator's task. The [recheck](../reviews/site-home-1/recheck-2-claude.md) read `95aaec64e` and accepted the pages. The readings here are in [`webkit-waits.txt`](checks/webkit-waits.txt).

1. **`reviewer-7`, HM9's wait for a network state that WebKit may never reach: it is registered as #831, tier B, and #794 doesn't wait for it.**
   - **The page is right,** and the fault is the row's. No property of S4 is open.
   - **The wait isn't S4's alone.** Three rows of PK2 have it on `main`, one since #732 and two since #743, and one repair covers the six rows.
   - **CI hasn't failed for it.** In the `webkit` jobs of the last three days, the rows with this wait passed 175 times of 175, in at most 2.1 s. Only 12 of the 175 were on Home, and 3 of those with the tiles, so this doesn't show that HM9 can't fail there.
   - **Waiting would cost more than it saves.** The repair changes the rows' file, so #794 would owe a full `verify`, HM9's witnesses and a recheck once more, while the units that start from it wait.
   - **Until #831 is repaired,** a failure of one of the six rows in WebKit by its 30 s limit, at the wait for `networkidle`, is #831's, and the job may run again. A failure at an assertion isn't, and neither is a timeout at another step.
2. **The page that didn't answer a press in 6 early runs: no finding, no issue, and #794 doesn't wait for it.**
   - **Nothing shows whose fault it is.** It came in 6 of the recheck's first 31 runs on Home, and in none of its more than 70 later ones, nor in 40 more that the architect made of the same steps on a loaded machine. A finding needs a property that something breaks and a witness that can fail, and here nothing makes it happen.
   - **Two readings point away from the page, and neither proves it.** The feature proof saw WebKit stall in a navigation between two pages without the bar. And the recheck's lines of its two stalled runs list no page process, where a run that is answered lists two. So the page's process may have been gone, and not busy. The probe counts every failed press as a stall, so it doesn't tell a crash from a hang. It isn't known whether the probe already read the processes in those two runs.
   - **A fault of the page isn't excluded,** and this ruling doesn't say that it is.
   - **`verify` keeps looking.** PK12's two rows on another tab press _Dark_ on Home after that tab has stored a theme and closed, in WebKit, in each full run.
   - **What reopens it:** a row of the site, or a later probe, in which a page of the site stops answering in WebKit. The architect then registers it, with this ruling as its first evidence. The report of it says whether Playwright's `crash` event came, whether the page's process is there and uses the processor, and the steps and the machine's load. The tier is A if the page is the cause, and B if the instrument is.

**No row and no code is owed by #794.** HM9's text in _Rows_ stands.

## Ruling on the recolour bar at 320px, 2026-12-17

By the architect, on `repo/site-home-1` at `c2910eb4a`, on the coordinator's task. `verify`'s run 50048668529 failed on one row, HM10 at 320px on Home, in the three engines. The readings here are in [`bar-320.txt`](checks/bar-320.txt).

1. **The fault is the page's, and HM10 stands as it is.** `RD-173` property 1 asks that no content of a band overflows the band from 320px.
   - **What happens.** The three variants' buttons take 281px on one line. At 320px the bar has room for 248px. _Expressive_ ends 13px past the bar's edge, and still inside the window. It passes the bar's edge up to 332px, and runs into the bar's padding up to 352px.
   - **Why now.** Until #818 the label _Tonal spot_ broke onto two lines there, so the row passed. Since #818 a label stays on one line (#294), as Material asks, and the page has to make the room.
2. **Below 360px, the variants' buttons have 8px of space on each side of their label, in place of 16px.** They are then 233px together at 320px, and all three are whole inside the bar's padding, in the three engines, with Google's fonts and with the fallback fonts.
   - **The rule is for the controls' component,** in `picker/controls.styles.css`, so the bar and the popover draw the same controls (`RD-170` property 8). It sets `--md-button-leading-space` and `--md-button-trailing-space`, which are material-x's public properties.
   - **Nothing else of the buttons changes:** their height, the text's size, the gaps between them and one line for each label. The narrowest button is 62px wide.
   - **From 360px nothing changes,** so the pages stay as the recheck accepted them at `95aaec64e`. At 360px the bar has room for 288px.
3. **Why this repair.** Material's Button groups page asks for one line, and says to consider smaller, narrower buttons in a compact window so that all of them fit. The visitor sees the three choices without a scroll, and no row changes.
   - **Rejected: a row that scrolls in its own area,** as `RD-172` property 14 has for the filter and the playground's controls. Those rows can't all fit: the filter's is 557px wide. This one has three fixed labels that fit, and a scroll would hide part of _Expressive_, and need an exception in HM10 and rows for the scroll.
   - **Rejected: `white-space: normal` on the part,** which #294 property 3 allows. It brings back the label on two lines, which fill the 40px button from edge to edge.
   - **Rejected: the size `xsmall`.** The buttons take 257px, which is still more than 248px, and are lower than the bar's other controls.
4. **No other page and no other width has this fault since #818.** The architect read every button of the 111 pages at 16 widths from 320px to 1280px in Chromium, and of 8 pages in Firefox and WebKit, with #818's two declarations and without them.
   - Two other buttons get wider, and both stay inside their containers: _GitHub_ in the top app bar from 840px, by 12px, and a component page's link to the original at 320px, by 1px.
   - In the popover at 320px the group runs 9px into the padding and stays 15px inside the popover. The same rule ends that.

**What the implementer changes:** the rule of point 2, with a comment that says why the spaces are narrower there. No script, no markup and no row.

**The row that witnesses it** is HM10 on Home at 320px, unedited, in each engine's job. Its witness is the rule removed: the row then fails in the three engines, as `c2910eb4a` does. With a trial of the rule, HM10 passed in the three engines, and all 242 rows of Home, the picker, the code card and the components passed in Chromium. No row is owed for a label on one line: material-x's rows of #294 hold it, and only `white-space: normal` on the part would undo it.

**Next:** one implementer task on this branch, with the report's line on it and `verify` on the new head. Then a recheck limited to this rule, because the commit comes after the accepted head: it reads HM10 and its witness, and the drawing of the bar and the popover at 320px and at 360px.

**Not this unit's, and not #818's.** In Chromium, 66 of the 80 pages under `/spec/` are wider than a 360px window, and 18 are wider than one of 840px, so the whole page scrolls sideways: on the Buttons page by 184px and by 72px. A long token name or a long link in the text doesn't break. It is proposed to the coordinator as a finding of its own.

## Measurement

The report gives, gzipped and not: Home's and Get started's HTML, before and after S4, and the client script that each page loads before any interaction. Nothing budgets them (`documentation.md` §7, _report a figure before budgeting it_). With the tiles, it gives Home's figures once more. _(Added 2026-12-16.)_

## Documentation

None for users: Home and Get started are the site's own pages. Their modules carry the comments that [CONTRIBUTING.md](../../CONTRIBUTING.md#comments-and-jsdoc) asks for, and cite `RD-173` where a reader needs the reason.

## Order of work

1. #735 and #732 merge, and the branch merges `origin/main`.
2. The code card, with CC1 to CC5.
3. The build's readings and Home without the tiles, with HM1 to HM7 and HM9 to HM11.
4. Get started, with GS1, and the checks by hand.
5. The tiles with HM8. _(Amended 2026-12-16: it read "only if S3 has merged".)_
6. SR1 to SR3, CI, and the report: the readings that differ from this plan's, the measurement, the transcripts and screenshots, and `verify` on the head.

## Stop for the architect if

- size-limit can't measure material-x's build from the site's build without an entry in the lockfile that isn't there, an `allowBuilds` entry, or a second Vite or rolldown;
- the repository's commands can't leave material-x installed in a project, as R6 assumes;
- a material-x element of the pages can't do what a row needs, or the snapshot can't serialize a page that holds it;
- #735 or #732 merges with a change to what `RD-169` property 5 or 6, or `RD-170` property 8 or 9, says;
- a row can't be met without an Astro integration beyond the snapshot, a client island or a script on top of signals (`repo:RD-134` property 2);
- with the tiles, Home's HTML after the snapshot is more than 150 kB after gzip, which is S3's limit for its pages. _(Added 2026-12-16.)_

## The owner's questions

None that S4 waits for. _(Dated 2026-12-16: #804, on the fonts, asks him one for the whole site, and he answered `repo:RD-182`'s question on the recolour bar's early script. `repo:RD-184`, on a press before the bar's elements upgrade, asks him nothing, and neither do `repo:RD-186`, on a theme that another tab stores, and `repo:RD-187`, on the bar's *Dark* switch.)_ The page's wording is his at the review (`RD-173` _Not decided_), and each choice that the boards leave open is decided in `RD-173` with its reason.

## Issues

- **#737's description** still holds, and its size stays **large**.
- **#737 waits for #735 and #732,** which the coordinator may record as GitHub's _blocked by_ relation.
- **S3's issue** gains the eight tiles on Home if S3 merges second (`RD-173` property 6). _(Dated 2026-12-16: it merged first, so the tiles stay with #737.)_

## Not read

- The dark passes of the boards, the States board and the motion board. Home's colours come from the tokens, and HM11 reads the contrast.
- Each framework's documentation, which the implementer cites in the report.
- Pagefind's sizes for the two pages, which the report gives with the measurement.
