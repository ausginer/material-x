# The site's unit S2: `/spec/`, a rendered page and a Markdown file for each page of the spec copy

**Status: decided as [`repo:RD-162`](../decisions/RD-162.md), with no question open. The owner answered S2-Q1 (a) and S2-Q2 (a) on 2026-12-11, and later that day changed S2-Q1 to (b), which amends `RD-162` property 6. The implementer stopped at step 2 on Astro's Markdown processor, and `RD-162` property 3 now names it, Sätteri ([report](site-spec-report.md)). Ready for the implementer's step 2.** Written by the architect on 2026-12-11, on the coordinator's task for #190, on `repo/site-spec-1` from `origin/main` at `dd0da909a`. S2 is `repo:RD-139` property 1's second unit. It settles what `repo:RD-51` left under _Not decided_: the pages' structure, the Markdown, `llms.txt` and `manifest.json`. The implementer continues on this branch.

## The answer in short

- **The copy is the section.** Each of `m3-spec/`'s 79 pages has a rendered page at `/spec/<address>/` and its file, byte for byte, at `/spec/<address>.md`. `/llms.txt` lists the files for tools, and `/spec/manifest.json` lists the pages with their checksums. A refresh of the copy changes the section with no code.
- **Astro's own Markdown processor, Sätteri, renders it, with three transforms of the site's as Sätteri plugins** (C3, C6): the copy's raw HTML shown as text, its `X.md` links pointed at the rendered pages, and its images given their size, lazy loading and no referrer. Its 1,176 links already match Astro's heading ids.
- **The page is the round-3 board `spec`,** with four differences that `RD-162` names: breadcrumbs at the article's head, full token names, a token's copy button drawn by the site, and no Material X status until S3.
- **S2 waits for no material-x unit.** W7, the link icon button, has merged, and the toolbar (J2) hasn't landed, so a site container holds the toolbar's buttons.
- **The owner decided** that the pages load Material's images from Google's storage, each at the copy's address (S2-Q1 (b)), with the images in the site as his fallback, a later decision, and that the site has no `llms-full.txt` (S2-Q2 (a)).

## Inputs

- **The task,** from the coordinator: plan S2 for #190, in parallel with tabs (#531), and stop at the report with the owner's questions.
- **Records:** `repo:RD-51`, `RD-108`, `RD-110`, `RD-134`, `RD-135`, `RD-138`, `RD-139`, `RD-140`, `RD-143`, `RD-50`, `RD-94`; the [site plan](../site-1/site-plan.md#the-sites-units) and the [landing design plan](../landing-design-1/landing-design-plan.md)'s rows for `/spec/`.
- **The owner's boards and briefs,** in the main checkout's untracked `.coordinator/`: the board `landing-screenshots/sketch-3/spec.png`, read whole, and the round-3 brief's _Spec page_ items and the addendum's _"The spec itself, as Markdown, for people and agents (`/spec/`, `llms.txt`)"_. None is copied. `spec-dark-pass.png` wasn't read: it draws the same parts.
- **Code at `dd0da909a`:** `packages/site` (its `package.json`, `astro.config.ts`, `Page.astro`, the stub at `src/pages/spec/index.astro` and its build), `m3-spec/` (its `NOTICE`, `index.md`, `manifest.json` and pages), and the element names in `packages/material-x/src`.
- **Issues:** #190 and #54, read on 2026-12-11.

## What exists

- **Merged:** S1 (#569) with the chrome, the theme, search and a stub at `/spec/`; `RD-143`'s serialization of every material-x element (#612); W7, `mx-link-icon-button` with `download` (#546).
- **Not landed:** the toolbar (J2), and tabs (#531), which S2 doesn't use.
- **The copy:** 79 pages under `m3-spec/pages/`, its index and its manifest, from #452.

## Readings

All are in [`s2-probe.txt`](checks/s2-probe.txt). The probe is [`probes/astro-probe/`](probes/astro-probe/), an Astro project that reads the copy from where it is, and [`probes/linkcheck.py`](probes/linkcheck.py), which checks the copy's links against its output. `RD-162` restates them as C1 to C6.

- **The copy** (C1): 79 pages, 1,176 links between them, 2,327 images at Google's storage, 4,228 token rows, and no raw HTML but `<br>` and the copy's comments.
- **Astro** (C2, C3): the `glob` loader reads `m3-spec/pages` from outside the package, and `.md` endpoints build under `trailingSlash: 'always'`. An entry's `body` drops the file's last newline, so a byte-identical file is read from disk. GFM tables render, and headings get GitHub's slugs, which every link's fragment matches. Links stay `X.md`, images are `<img>` at Google's address, and raw HTML becomes markup.
- **Images** (C5, the transcript's section 6): each is a line of its own at `firebasestorage.googleapis.com`, 2,323 PNGs and 4 GIFs. The copy gives the size of 2,080 and not of 247, such as `components/navigation-rail`'s _Specs_ images. Its 452 videos are text with a link.
- **Sätteri** (C6, [`satteri-probe.txt`](checks/satteri-probe.txt), from [`probes/satteri-probe.ts`](probes/satteri-probe.ts), after the implementer's [report](site-spec-report.md)): Astro 7.4.13 renders Markdown with Sätteri, and remark plugins need `@astrojs/markdown-remark`, which it no longer installs. `satteri({ mdastPlugins, hastPlugins })` from `@astrojs/markdown-satteri` takes the transforms, as the probe shows on `components/navigation-rail` and the raw-HTML fixture. Astro adds heading ids after the site's hast plugins.
- **Weight** (C4): a stub page is 181,694 bytes, 13,049 gzipped, and a serialized `mx-icon-button` is 19,465 bytes of it. The probe's article for `styles/typography`, with no chrome, is 117,313 bytes.

## What S2 builds

1. **The routes of `RD-162` property 1,** generated from the copy: an Astro content collection over `m3-spec/pages`, a dynamic page and a `.md` endpoint over it, `llms.txt` and `manifest.json` as endpoints. Where the copy is read from is one setting of the site, so that the rows can build a fixture copy.
2. **The rendering of property 3,** as Sätteri's mdast and hast plugins in `.ts` modules (`RD-138` property 5), which `markdown.processor: satteri({ mdastPlugins, hastPlugins })` in the site's Astro configuration runs. The site declares `@astrojs/markdown-satteri` and `satteri` in its `devDependencies` at the versions that `astro` resolves, 0.4.10 and 0.11.7 when read, and the lockfile gains no package. The tab's link goes beside its heading and not inside it, so that the heading keeps its slug. The rendering does: raw HTML as text except `<br>`, comments dropped, `X.md` links rewritten to rendered pages, images as property 6 says, a tab's official link beside its section's heading, the copy's head as the article's opening, and each token row's copy button.
3. **The spec layout,** which composes `Page.astro` and adds the columns of properties 4 and 7: breadcrumbs, toolbar, stamps, tree, side column. `Page.astro` gains what the layout needs from it, such as named slots outside the indexed `<main>` body. S1's other pages don't change.
4. **The page's scripts,** each a `.ts` module with `@preact/signals-core` where values depend on each other (`RD-134` property 2): the _Rendered_ or _Markdown_ choice, _Copy as Markdown_, the tokens' copy buttons, and the tree's filter.
5. **`/spec/`,** which replaces the stub, as property 4's last item says.
6. **`llms.txt` and `manifest.json`,** as properties 9 and 10 say.
7. **The rows below,** in the site's suites and in the three engines' jobs, as S1's run (`RD-139` property 11).

## What S2 doesn't build

The toolbar element, any material-x change, the store's growth (`RD-51` Q3), Material X's status for a component (S3), `sitemap.xml` (S7), and anything that changes `m3-spec/` or its tool. If a material-x element can't do what a row needs, the implementer stops and reports it, and doesn't work around it in the site.

## Rows

A row runs against the built site served at `/material-x/` (`RD-139` property 11), unless it names a fixture copy, which the site builds as it builds the copy. "Each page" means each page of the copy's manifest. Rows that read the real copy name `components/navigation-rail`, the board's page, where they need one page.

| Row | Property |
| --- | --- |
| SP1 | **Routes.** For each page, `/spec/<address>/` and `/spec/<address>.md` exist, and the build has no other route under `/spec/` than `/spec/` and `/spec/manifest.json`. `/llms.txt` exists. With a fixture copy of two pages, the build has those two pages' routes and no others |
| SP2 | **The Markdown is the copy's file.** Each `.md` has the bytes of `m3-spec/pages/<address>.md`. Each rendered page's head has `<link rel="alternate" type="text/markdown">` with that file's address |
| SP3 | **The copy's text is data.** A fixture page whose text has `<script>`, `<img src=x onerror=…>`, `<a href="javascript:…">` and `<style>` shows each as text, and the page has no such element from it. Its `<br>` is a line break, and its `m3-spec:tokens` comment isn't in the HTML _(Amended 2026-12-12.)_ Its Markdown links `javascript:alert(1)`, `JAVASCRIPT:alert(1)`, `java&#9;script:alert(1)`, `vbscript:x` and `data:text/html;base64,PGI+eDwvYj4=`, and its Markdown images `javascript:alert(2)` and `data:image/svg+xml;base64,PHN2Zy8+`, each show their text or alt text, and no element of the article has an `href` or a `src` whose value, resolved with `new URL` against the page's address, has a scheme other than `http:` or `https:`. The fixture page's `https:` link and image are still an `<a>` and an `<img>` |
| SP4 | **Links.** Each link of each rendered page that leads to another page of the copy leads to a rendered page that exists, and to an element with its fragment's id there. Each relative link of each `.md` resolves to a `.md` that exists. Each official link is the copy's address |
| SP5 | **Attribution.** Each rendered page shows the copy's head: the statement that the official page wins, the official pages as links, the attribution with the licence's link, and the left-out parts in a closed disclosure. Each tab's section heading has a link to that tab's official address. The page's `<h1>` is the copy's title, and the article has no second one |
| SP6 | **Images** (S2-Q1 (b)). On each rendered page, each image of the copy is an `<img>` in its place, as many as the copy's page has, with `src` at the copy's address, `alt` its alt text, `loading="lazy"` and `referrerpolicy="no-referrer"`, and with `width` and `height` at the copy's size where the copy gives one and neither where it doesn't. On `components/navigation-rail` at 599px, no image is wider than the article and each keeps its ratio. In the dark theme, an image's surface is the light theme's. The copy's note after an image, its size and the repository's image tool, isn't on a rendered page, and each video stays a line of text with its link |
| SP7 | **A token's copy button.** On `components/navigation-rail`, pressing the button of `md.comp.nav-rail.collapsed.container.color` puts that full name on the clipboard, and the status says it was copied. Each button is a `<button>` named for its token, reachable by Tab, with a focus ring. The page has no material-x element per token row: the count of material-x elements on `styles/typography` doesn't depend on its rows |
| SP8 | **Rendered or Markdown.** On load, _Rendered_ is chosen and the article is shown, and the page hasn't requested its `.md`. Choosing _Markdown_ shows text equal to the `.md` file, and the article isn't displayed or in the accessibility tree. Choosing _Rendered_ brings it back. _Copy as Markdown_ puts the file's text on the clipboard, on its first use and after _Markdown_ was chosen |
| SP9 | **Download and Original.** The download is a link before its element upgrades, as `RD-143` property 1 says, with `href` at the page's `.md` and `download` at `<slug>.md`, and following it saves the file's bytes. _Original_ leads to the official address of the page's first tab |
| SP10 | **The tree.** On each rendered page, the tree lists every page of the copy under its group, in the index's order, with each group's count, and the current page's link has `aria-current="page"` in an open group. With scripts disabled, every page in it is an `<a>` with its `href`. Typing `rail` in the filter leaves _Navigation rail_ and the other titles that contain it, with the counts updated, and a filter that matches nothing says so in a status |
| SP11 | **Columns.** On `components/navigation-rail`: at 599px and 700px, one column, with the tree in a closed disclosure above the article and the side column after it; at 840px and 1280px, the tree beside the article and the side column after it; at 1600px, both beside it. The same holds with scripts disabled |
| SP12 | **Stamps and facts.** `components/navigation-rail` shows _Navigation_, its release and the store's release, and its facts give its release, the store's release, 4 tabs and its count of token tables. A page without token tables, such as `foundations/glossary`, shows no store release in its stamps. The board's _Material X_ fact isn't shown |
| SP13 | **Search.** A word that is only in `components/navigation-rail`'s article finds that page, with the section _Spec_. A word that is only in the tree, the toolbar, the stamps or the side column finds no spec page |
| SP14 | **`llms.txt`.** It has one `#` title, a `>` summary that names Google's content and CC BY 4.0, and a `##` section for each group, which lists each page of the group by its title and the absolute address of its `.md`, as many as the manifest has. Each address resolves in the build |
| SP15 | **`manifest.json`.** It parses, lists each page once in the index's order with the fields of `RD-162` property 10, and each `sha256` is the SHA-256 of the served `.md`. Each address in it resolves in the build |
| SP16 | **No jump, no flash, no runtime.** On `components/navigation-rail` and `/spec/`, `RD-139` property 4 holds for the toolbar's elements, the filter field and the card, as S1's G5 and `RD-143`'s rows measure the chrome, at 599px and 1280px. The pages carry no Astro runtime and no script but the site's entries (S1's G2) |
| SP17 | **A token table's own scroll container** (`RD-162` property 3, amended 2026-12-12 on #717's feature proof). On `components/navigation-rail` at 599px, at least one token table is wider than the article. For each such table, the element that holds it alone is narrower than the table, and setting that element's `scrollLeft` to 40 gives it a `scrollLeft` of 40 and moves the table's first cell 40px toward the inline start. The document's `scrollWidth` is its `clientWidth` |

**Witnesses,** each a mutation that removes a row's mechanism and fails its row: the `.md` written from the entry's `body` (SP2); the raw-HTML transform removed (SP3); the link rewrite removed (SP4); the tab links removed, and the head's disclosure open (SP5); Astro's default image rendering, and the light surface removed (SP6); the button's handler removed, and an `mx-icon-button` per row (SP7); the `.md` fetched on load (SP8); `download` removed (SP9); the current page's `aria-current` removed, and the filter matching from a title's start only (SP10); the 1600px query removed (SP11); the store's stamp on every page (SP12); `data-pagefind-body` on the layout's wrapper of the columns (SP13); relative addresses in `llms.txt` (SP14); the checksum of the copy's content file in place of the `.md`'s (SP15); the toolbar's site container without its held boxes (SP16); the scheme rule removed, which the head at `838fca185` is, for SP3's addresses; the table's container at `overflow-x: visible` (SP17), which #717's feature proof ran as `table-scroll`.

**Engines.** The rows involve the clipboard after a fetch, `<details>`, media queries, scroll containers and focus, which engines implement differently, so S2 asks for a feature proof, and its rows run in the three engines' jobs. SP7 and SP8 read the clipboard through each engine's own permission for tests.

## Measurement

The report gives, and sets no ceiling (`documentation.md` §7): the HTML of `styles/typography`'s and `components/navigation-rail`'s pages, raw and gzipped; the site's output and its Pagefind index, in files and bytes; and the site's build time before S2 and after it, since `RD-143`'s serialization loads every page in Chromium.

## Documentation

- **JSDoc** on each new module, as `CONTRIBUTING.md` _Comments and JSDoc_ says.
- **The `use-m3-spec` skill** stays as it is: it reads the copy in the tree, and the site serves the same files.
- No `CONTRIBUTING.md` and no `.agents/docs/` change.

## Order of work

1. The routes, the Markdown and the manifest, with SP1, SP2, SP14 and SP15.
2. The rendering, with SP3 to SP6.
3. The layout, the tree and the toolbar, with SP7 to SP12 and SP16.
4. Search, with SP13, and `/spec/`.
5. CI, and the report: the readings that differ from this plan's, the measurement, and `verify` on the head.

## Stop for the architect if

- a transform can't be written as a Sätteri plugin, so that it needs a package that the lockfile doesn't hold, or Astro's Markdown can't take the plugins through `markdown.processor`;
- copying after the `.md` loads fails in an engine at `repo:RD-20`'s floor;
- a link of the real copy doesn't resolve with Astro's slugs (SP4);
- a material-x element of the toolbar or the filter can't do what its row needs, such as a single choice in `mx-connected-button-group`;
- the build needs the network, or the copy's files need a change.

## The owner's questions

**The owner answered (a) to each question on 2026-12-11,** relayed by the coordinator: S2-Q1 (a), alt text, size and a link in each image's place, and S2-Q2 (a), no `llms-full.txt`. **Later that day he changed S2-Q1 to (b),** the images from Google's address, with (c), the images in the site, as his fallback. `RD-162` property 6 records (b) and rejects (a), its _Not decided_ holds (c) for a later decision, and property 9 records S2-Q2. The questions stay below as they were asked.

### S2-Q1 — Do the spec pages show Material's images?

The copy names 2,327 images, each at an address of Google's storage, and keeps none in the repository (`repo:RD-94`). A rendered page has to put something in each image's place.

- **(a) Alt text and a link.** Recommended. Each image's place shows its description and size, with a link to the image at Google's address, and no page loads an image. Cost: a reader sees no diagram on the page and follows a link to see one.
- **(b) The images from Google's address.** Each is an `<img>`, loaded lazily, with its size from the copy, so nothing moves as it loads. Cost: each visit requests images from a third party, a page shows a broken image when Google moves one, and the images are drawn for a light page, also in the dark theme.
- **(c) The images in the site.** The site's build downloads them into its output. Cost: the build reads the network, which `repo:RD-139` property 8 doesn't allow, or the repository keeps the images, which `repo:RD-94` doesn't. The output grows by the images' weight, which isn't measured.

### S2-Q2 — Does the site also serve the whole spec as one file?

The [llms.txt proposal](https://llmstxt.org/) lists each page's Markdown, which S2 does. Many sites also serve `llms-full.txt`, every page in one file.

- **(a) No: one file per page.** Recommended. A tool reads the pages that it needs through `llms.txt`. The 79 files are about 2.3 MB together, which no agent's context holds at once.
- **(b) Yes: `/llms-full.txt` as well,** with every page's file in the index's order. Cost: one more endpoint and row, for a file that a tool would read only in part.

## Issues

- **#190's description** says that the section shows every component's tokens with their references and replacements. `RD-162` makes it a rendered page and a Markdown file for each page of the spec copy, with `llms.txt` and a manifest, so the description no longer holds. The closing message names it for the coordinator.
- **`repo:RD-51` Q3, all of Material in the store,** isn't S2's (`RD-162`, _Rejected_). It stays a tproc work item, which the coordinator may open.

## Not read

- The dark pass of the board, which draws the same parts.
- Whether GitHub Pages serves `.md` files as `text/markdown`. The site sets no type, and the report reads the served type after S7.
- Pagefind's index and the build time with 79 more pages, which the report measures.
