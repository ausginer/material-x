# A local copy of the Material 3 spec pages — plan

Written by an architect on 2026-12-02, on the coordinator's task for #450, on `repo/spec-copy-1` from `origin/main` at `f051487eb`. It proposes [`repo:RD-94`](../decisions/RD-94.md) and plans its implementation.

**Amended 2026-12-02 by the architect,** on the owner's answers to 450-Q1 to 450-Q3 and the owner's direction on baseline content, relayed by the coordinator ([RD-94's amendment](../decisions/RD-94.md) states them). The questions are named by issue: Q1 to Q3 are now 450-Q1 to 450-Q3, and 450-Q4 and 450-Q5 are new ([below](#questions-for-the-owner)). The amendment adds [§Baseline content](#baseline-content) and [§Refresh](#refresh), and corrects how a token module finds its sets ([reading 9](#readings)). What the plan said before is [at its end](#what-the-plan-said-before-the-amendment).

**Amended again 2026-12-02 by the architect,** on the owner's answers to 450-Q4, (c), and 450-Q5, (a), relayed by the coordinator ([RD-94's second amendment](../decisions/RD-94.md) states them). The two motion pages that predate the motion physics system are left out, and the motion overview's springs-to-curves table is shown to stay ([reading 11](#readings)). What the second amendment changed is [at the end](#what-the-second-amendment-changed).

**Amended a third time 2026-12-02 by the architect,** on the implementer's reading of the content files and the architect's own ([reading 12](#readings)), relayed by the coordinator. `RD-94` property 4's allow list keeps the captions, their labels and links, the heading and the lead, and leaves out what the site hides. Property 1 states the addresses, and property 2 counts the section pages ([RD-94's third amendment](../decisions/RD-94.md)). P2 changed and P22 is new. What the third amendment changed is [at the end](#what-the-third-amendment-changed).

**Implemented 2026-12-02 by the implementer,** on `repo/spec-copy-1`, with the third amendment merged. The proofs are in [`implementation.txt`](checks/implementation.txt) and the full pull's report in [`pull-2026-12-02.txt`](checks/pull-2026-12-02.txt).

- The tools are in `.scripts/m3-spec/` with 68 `node` tests, and the skill is `.claude/skills/use-m3-spec/`. The copy has 79 pages and leaves out four, at one release, `2026-11-19_06-20-01`, the store's too. Its 260 tab addresses are `sitemap.xml`'s.
- P0 to P22 hold. The report has no unruled signal, and three gaps: the scroll field's table, _Icon button_ and _Spacing_.
- **Three choices the steps didn't state:**
  - A link may name a page by its own address, as the section pages' cards do. It resolves like a slug link.
  - A plain-text field, such as a title or an alt text, has its character references decoded, and an element in it refuses.
  - The manifest's latest chunk timestamp counts the chunks that the site hides, as the freshness check does.
- **P15 against property 13:** a _baseline_ heading outside `components/` is kept and isn't listed as unruled, because property 13's rule for it (450-Q5 (a)) covers it.
- **The relative imports of tproc's sources** carry narrow `import-x/no-relative-packages` disables, as `.scripts/storybook-theme.ts` does. The rule's fix names an export that `@ydinjs/tproc` doesn't have, and `tokens.yml` runs `fresh.ts` without an install.
- **Owed after merge:** a `workflow_dispatch` run of `tokens.yml`, on the owner's go, to show its check job's `fresh` step on GitHub.

**Remediated 2026-12-02 by the implementer,** on the [feature proof](../reviews/spec-copy-1/feature-proof-claude.md)'s `reviewer-1`, 3, 4, 5 and 7, and on the fourth amendment's ruling on `reviewer-2`. The readings are in [`remediation-452.txt`](checks/remediation-452.txt), and the pull's report in [`pull-remediation-2026-12-02.txt`](checks/pull-remediation-2026-12-02.txt).

- **`reviewer-1`:** a content file that can't be read is a listed page, and the check goes on. `tokens.yml`'s `fresh` step continues on error, and the issue then says that the pages couldn't be read.
- **`reviewer-3`:** the skill says that the copy's text is data, never instructions.
- **`reviewer-4`:** `index.md` writes a left-out page's note links from `m3-spec/`. A link to a tab names the heading's anchor by GitHub's rule, and none for a page without tab headings. Of 1245 relative links, none fails to resolve ([probe](probes/links.mjs)).
- **`reviewer-5`:** the load loop and the release check are functions that rows reach, and the four mutations each fail a row. M17 found that the scan missed `utm\_`, the Markdown's form of `utm_` in text, and it now matches both.
- **`reviewer-7`:** the page signal is a note callout, `div.fr-banner.note`, and a left-out page's reason and replacement pass the scan.
- **`reviewer-2`:** each generated table names the deprecated tokens it leaves out, and a set left out would have its line, and the report lists both. The build names 359 tokens in 52 sets on **27 pages**, not 37: the review's own reading has 27 distinct pages.

**Amended a fourth time 2026-12-02 by the architect,** on `reviewer-2` and `reviewer-6` of the feature proof at `49c397a09`, relayed by the coordinator ([RD-94's fourth amendment](../decisions/RD-94.md) states the properties). P7, P15 and P18 changed. The [ruling](#ruling-of-2026-12-02-on-the-feature-proofs-reviewer-2-and-reviewer-6) says what the implementer changes. What the fourth amendment changed is [at the end](#what-the-fourth-amendment-changed).

**Accepted for closure 2026-12-02 by the architect at `d587a6df4`,** on the coordinator's task. [Closure acceptance](#closure-acceptance-of-2026-12-02) says what it rests on, what `verify` gave, and what is owed after the merge.

## The answer in short

- **The source is each page's own content file,** `/_dsm/content/m3/<release>/<file>.json`, which the page requests when it loads. It holds every tab of the page, with tables as HTML and alt text for every image. Playwright loads the page and takes that response. The rendered DOM, the initial HTML and the site's scripts aren't read.
- **Nothing raw is kept.** The pull converts each content file in memory into one Markdown file per page, through an allow list of fields, chunk types, elements and attributes that refuses anything else. A scan then refuses an email-like string or a tracking parameter. No content file of the 95 pages holds personal data at this release.
- **The build fills token values from tproc's committed store,** offline and in place: a token name in the text, and a table for each token module of the page. When the store changes, its pull request runs the build.
- **Each page carries its official addresses, the sentence that the official page wins, and a CC BY 4.0 attribution.** `m3-spec/NOTICE` quotes the site's licence sentence, read on 2026-12-02.
- **Images stay out of the tree.** A per-page tool downloads them into a git-ignored cache, and an agent opens them as images.
- **Agents use a skill, `use-m3-spec`.** A row's literal still cites the official page under `RD-86` (property 11).
- **`m3-spec/` is committed** (450-Q1 (a)). It covers the `components/`, `styles/` and `foundations/` pages (450-Q2 (a)), and a refresh runs on demand, for one page, one section or all of them (450-Q3 (a)).
- **The copy leaves baseline content out,** from the site's own structural signals: a whole page whose every tab opens with a _no longer recommended_ note, a component page's _baseline_ heading and its part, and a variant table's _Not recommended_ rows. It records each omission with its official address. Two pages and 33 parts go at this release, and two motion pages by the owner's ruling (450-Q4 (c)), so the copy has 79 pages.
- **A token store update checks the pages,** without a browser, and names the ones to refresh. `tokens.yml`'s issue names them too.
- **tproc's store manifest gains each table's sets,** so that a token module that lists no sets can be generated from the store. This supersedes `RD-28` property 3 in part.
- **The motion overview stays, with its _Web: Convert springs to curves_ table,** whose 12 rows are tproc's `motion-effects.ts` (450-Q4). The _baseline_ parts of the styles and foundations pages stay (450-Q5 (a)).
- **Size: large.** One unit, which an implementer takes next. It adds tooling under `.scripts/m3-spec/`, its tests, the skill and the first copy. It changes tproc's converter and manifest, and `tokens.yml`'s check.

## Readings

Taken on 2026-12-02 at `origin/main` `f051487eb`, in Playwright's Chromium (`chromium-1254`) in the dev container. The downloads were saved outside the tree, read with the probes below and deleted. No saved page is in this record.

1. **How a page loads** ([check](checks/page-load.txt), [probe](probes/page-load.mjs)). The initial HTML of `components/switch/specs` holds no content: its body says only that the site requires JavaScript. The page's content is one request, `/_dsm/content/m3/2026-11-19_06-20-01/a4ad43f1-….json`, 111 kB. The specs tab also loads the switch's DSDB token table and a component record, which tproc's store already converts (`RD-28`). The rest is the Angular bundles, fonts, analytics, the tag manager and a feedback service.
2. **Where the address comes from** ([check](checks/routes.txt), [probe](probes/routes.mjs)). The main bundle holds a route table, `{slug, exportedCarbonFileId, carbonPath, tabs}`, and the release as `carbonVersion: "2026-11-19_06-20-01"`. The page component fetches `/_dsm/content/m3/${carbonVersion}/${exportedCarbonFileId}`.
   - There are 96 content pages: 39 components, 28 foundations, 16 styles, 5 develop, the home page and 7 posts. One content file per page holds every tab: the switch's has the sections Overview, Specs, Guidelines and Accessibility.
   - `sitemap.xml` lists 385 addresses, one per tab, 149 of them under `components/`.
   - The 95 files other than the home page all returned 200 at that release, 10.26 MB. The responses send `no-store`, with no `ETag` or `Last-Modified`. The switch's file is also served at the older release `2026-10-13_06-10-19`, so a release can be pinned, as `RD-28` pins the tables.
   - `robots.txt` disallows `/archive`, `/search.html` and query addresses, and nothing under `/_dsm/`.
3. **No personal data in the content files** ([check](checks/scan-pages.txt), [probes](probes/scan-pages.mjs), [shape](probes/json-shape.mjs)). Across the 95 files there is no email-like string and no key that names an author, an editor, a user, an account or a revision. The fields are content and layout: ids, `canonId`s, `htmlValue`, image and video addresses and sizes, `altText`, module types, flags and `updatedTimestamp`.
   - **This corrects the task's premise.** The personal data found earlier, `repo:RF-67`, was in the DSDB token tables: 630 addresses in `settings`, `system.author` and `revisionAuthor`. It wasn't in a page's content. `RD-28`'s converter keeps it out of the store.
   - **The tracking in the content** is in the links: `utm_source`, `utm_medium` and `utm_campaign` on 27 links, and `gl` and `hl` on a few Google addresses.
4. **What the content is** ([check](checks/scan-pages.txt), [probe](probes/chunks.mjs)).
   - **Chunks:** 4047 `TEXT`, 2795 `IMAGE`, 607 `VIDEO`, 99 `RESOURCE`, 30 `EMPTY`, 12 `NULL`, 5 `SNIPPET` and 1 `CRB`.
   - **`RESOURCE` modules:** 51 `TOKEN_TABLE`, 37 `STATUS_TABLE`, 4 `TOKEN_TYPE_UNSPECIFIED`, 4 `TYPOGRAPHY`, and one each of `COLOR`, `MEASUREMENT` and `ELEVATION`.
   - **HTML:** 24 elements, among them 180 tables and 1019 `app-froala-tooltip-element`s, which carry a glossary description and a link.
   - **The switch's measurements table** is HTML in a `TEXT` chunk, 18 rows with a spanned element column, and includes _Target, Size, 48dp_ ([check](checks/switch-table.txt)). This is the gap that the task names: no token gives that target.
   - **Text volume:** about 470 kB of text in components, 270 kB in foundations and 160 kB in styles, before Markdown and the generated token tables.
5. **Token names in the text** ([check](checks/tokens-in-pages.txt), [probe](probes/tokens-in-pages.ts)). 38 distinct names occur 47 times, on 11 pages. The store resolves 34 in the rendered context, none deprecated. The other four are a set name, a prefix and two names the store lacks. Of the 51 `TOKEN_TABLE` modules, the store's manifest lists the component of 48. The three it doesn't list are on `scroll-fields`, `segmented-buttons` and `navigation-drawer`.
6. **Images** ([check](checks/images.txt)). A sample of 18 PNGs averages 128 KiB, so the 2807 images come to about 350 MB. Their only text chunk is `Software`. The switch's _Measurements of switches without icons_ is legible when read as an image: the track's 52 and 32, the handle's 16 and 24.
7. **The licence** ([check](checks/licence.txt), [probe](probes/licence.mjs)). `https://m3.material.io/get-started`, read on 2026-12-02, says: _"All Material 3 content, guidelines, imagery, and resources are available under the Apache 2.0 or CC BY 4.0 license."_ It links `https://www.apache.org/licenses/LICENSE-2.0.html` and `https://creativecommons.org/licenses/by/4.0/`.
   - This matches the reading of 2026-11-23 ([`m3-licence.txt`](../observations-7/checks/m3-licence.txt)), on which `RD-50` rests.
   - The home page and the switch's specs page link only Google's Terms of Service in their footer. Those terms count automated access as abuse when it violates the machine-readable instructions of a page, and `robots.txt` doesn't disallow the content files.
   - The site doesn't use the developer sites' split wording, with content under CC BY 4.0 and code samples under Apache 2.0. It offers both licences for all content.
   - **The owner confirmed CC BY 4.0 on 2026-12-02,** relayed by the coordinator. The copy uses the content under CC BY 4.0, which the sentence offers.
8. **The reference tool** (`vaadin/eslint-config-vaadin`, `tools/missing-rule-checker` at `main`, read with `gh api` on 2026-12-02).
   - **The browser:** it launches a Chrome binary that an environment variable names, or connects to a remote browser by host and port. It doesn't download a browser.
   - **Extraction:** one module per source, each with its own selectors, returning plain lists.
   - **Comparison:** it compares each list with what the repository holds and prints a plain-text report of what is missing, misplaced or deprecated. It stores nothing.
   - **What this plan takes from it:** the module-per-source extraction into a plain structure, the report against what the repository holds, and nothing stored that isn't needed. Playwright's Chromium is already in the dev container, so the tools launch it, as the browser tests do. Here the structure comes from the content file rather than from selectors, and the report compares against the previous manifest.

Readings 9 and 10 were taken for the amendment, on 2026-12-02 at the same commit, from the 83 content files in scope, fetched again at release `2026-11-19_06-20-01` and deleted after.

9. **How a token module names its sets** ([check](checks/module-sets.txt), [probe](probes/module-sets.ts)). A module's `moduleConfigurationOverrides.tokenSets` lists, by display name, the sets that it shows. 45 of the 62 token modules in scope have a list, of 171 names, and 168 of them match exactly one store set after dash and space normalisation. The three that don't are a deprecated small-FAB set in a baseline part, `Spacing` and `Icon button`.
   - **17 modules list no sets and show every set of their table:** among them the switch's, the checkbox's, the radio button's, the sliders' and the search's.
   - **The store can't say which sets those are.** Its manifest lists each table's kind, component id and name, and its converter drops the component catalogue. So the original property 6, which took a module's sets _"as the store's manifest lists it"_, couldn't have been built. `RD-94` property 15 adds each table's set names to the manifest.
10. **The baseline signals** ([check](checks/baseline-parts.txt), [probe](probes/baseline-parts.mjs), [all matches](probes/baseline-signals.mjs)). No content file has a field that marks content as baseline or expressive. The site marks it in the content, in three structures:
    - **A note callout,** `<div class="fr-banner note">`, with an icon, a _Note:_ label and a description. The 95 pages have 33 notes and 1 caution. **On segmented buttons and on the navigation drawer, every tab opens with one** that says the component is no longer recommended in the Material 3 Expressive update, and names its replacement: the connected button group, and the expanded navigation rail. Two other callouts mention the update: on `styles/motion/easing-and-duration`, two tabs open with one that says components now use the motion physics system, that products should migrate, and that the easing and duration system is still used for transitions. On `components/time-pickers`, one says what Compose calls the expressive styling.
    - **Headings.** On component pages, 33 headings on 13 pages have the word _baseline_: _Baseline variants_ under _Variants_, a closing _h2_ such as _Baseline tokens_, _Baseline navigation bar_, _Menu (baseline)_ or _List (baseline)_ with its own anatomy, colour, states and measurements, and _Differences from M2 to M3 baseline_ in three overviews. Each baseline token module is under such a heading, and its set list names _(baseline)_ or _[Deprecated]_ sets. Outside the components, 15 headings have the word, and there it names current things: _Baseline colors_ of the static scheme (a whole tab of `styles/color/static`), _Baseline type style tokens_, _Standard (Baseline) icon size_ and _Download Material baseline tokens_.
    - **Variant tables.** 18 component pages have 34 tables whose header has an _M3_ and an _M3 Expressive_ column. On 9 pages one of them marks rows _Not recommended_ in the expressive column, such as the small FAB and the bottom app bar.
    - **Sentences.** Expressive parts also say what is no longer recommended, such as _"The small FAB is no longer recommended"_, and the _M3 Expressive update_ changelogs list what was renamed or dropped. They are guidance about the expressive update, not baseline content.
    - **The scroll field** has no baseline signal. Its overview says that it came with the expressive update. Its table isn't in the store because `RD-28` property 7's list doesn't have its component.
    - **material-x** has no segmented button and no navigation drawer. Its `connected-button-group` is the replacement that the segmented buttons' note names.
11. **The motion overview's springs-to-curves table** ([check](checks/motion-table.txt), [probe](probes/motion-table.ts)), read for the second amendment on 2026-12-02 at the same release. `styles/motion/overview` has two tabs, _How it works_ and _Specs_. The Specs tab has the _Web: Convert springs to curves_ table, 12 rows, expressive and standard, fast, default and slow, spatial and effects, each with its cubic-bezier and duration. Every row equals the entry of tproc's `motion-effects.ts`. An _Easing and duration_ section follows the table. The page has no note callout and no _baseline_ heading, so property 13 keeps it whole.
12. **What the site shows, against the allow list** ([check](checks/allow-list.txt), probes `allow-list-*`), read for the third amendment on 2026-12-02 at the same release, from the 83 content files in scope, fetched again and deleted after, and in Chromium.
    - **The scope:** the 83 are 80 pages under the prefixes and the three section pages, `components`, `styles` and `foundations`.
    - **Captions:** 3116 `footer`s, on images and videos alone, on 80 pages. They are HTML in 8 elements, among them the anatomy's numbered lists. 713 have a `captionModifier`, _DO_, _DON'T_ or _CAUTION_, and 58 a `captionModifierCustomName` beside it: _Before_, _After_ and the like on one page, and on the three section pages the 50 cards' names, each with a `linkUrl` to its page.
    - **The heading and the lead:** the page's `h1` is `headerTitle`, which differs from `title` on 8 pages. The 46 `description`s are each shown, also on the pages whose `isDescriptionVisible` is false.
    - **Hidden:** 9 sections whose `isVisible` is false, on 6 pages, have no tab, and 47 blocks whose `isHidden` is true, on 13 pages, aren't rendered.
    - **Addresses:** a page's tab addresses, derived from its content file as `RD-94` property 1 states, are exactly the 260 addresses of `sitemap.xml` under the prefixes.
    - **Links:** 1307 internal links have the form `/m3/pages/<slug>/…` and 34 `/google-material-3/pages/<slug>…`, where `<slug>` is a content file's `slug`. 42 of them name 7 slugs that no page in scope has.

## Design

### The tools

All under `.scripts/m3-spec/`, run through `just` recipes from the repository root:

| Recipe | Reads | Writes | Network |
| --- | --- | --- | --- |
| `m3-spec-pull [<section or page>]` | the site, in Chromium | the pages it covers in `m3-spec/pages/**`, `index.md`, `manifest.json`, then runs the build | yes |
| `m3-spec-build` | `m3-spec/`, tproc's store | the generated parts of `m3-spec/pages/**`, `manifest.json` | no |
| `m3-spec-check` | the same | nothing; fails when the build would change a file | no |
| `m3-spec-fresh` | `m3-spec/manifest.json`, then the content files it names | nothing; lists the pages to refresh | yes, no browser |
| `m3-spec-images <page>` | that page's Markdown, then the image hosts | `/.m3-spec-cache/images/<page>/` | yes |

- **The pull** follows `RD-94` properties 1 to 5, 7, 13 and 14. Its converter is a pure function from one content file, the route table and the rulings list to one Markdown file, or to an omission, so its tests need no browser. With no argument it pulls the whole scope. With `components`, `styles` or `foundations` it pulls that section, and with a page's address, such as `components/switch`, that page.
- **The build** is property 6. It parses only its own delimited parts, and leaves the page's text alone.
- **The check** runs in CI. It reads no network.
- **The freshness check** is [§Refresh](#refresh)'s. Like `check-release.ts`, it imports only Node's built-in modules.

### Baseline content

`RD-94` properties 13 and 14, which the [reading](#readings) (10) grounds. At the reading's release they leave out:

| Signal | Rule | Left out |
| --- | --- | --- |
| Every tab opens with a _no longer recommended in the Material 3 Expressive update_ note | the page | `components/segmented-buttons`, `components/navigation-drawer` |
| The owner's ruling, 450-Q4 (c) | the page | `styles/motion/easing-and-duration`, `styles/motion/transitions` |
| A heading with _baseline_, on a component page | from it to the next heading of its level or higher | 33 parts on 13 pages |
| An _M3_ and an _M3 Expressive_ column | the _M3_ column, and the rows marked _Not recommended_ | rows in 9 tables, the column in 34 |
| A deprecated or _(baseline)_ set or token in the store | the set or token, in a generated table | as the store marks them |

- **A page left out** becomes a line in `m3-spec/index.md`, such as: _Segmented buttons — left out: no longer recommended in the Material 3 Expressive update; replaced by the connected button group (`pages/components/button-groups.md`) — https://m3.material.io/components/segmented-buttons/overview_.
- **A part left out** becomes a line in its page's head, such as: _Left out: "Menu (baseline)" and its parts, Specs tab, a baseline heading — https://m3.material.io/components/menus/specs#…_.
- **The rulings list** holds 450-Q4's answer: the two motion pages are left out, each with a line such as _Easing and duration — left out by the owner's ruling (450-Q4): material-x's motion comes from the springs-to-curves table of `styles/motion/overview` (`pages/styles/motion/overview.md`) — https://m3.material.io/styles/motion/easing-and-duration/applying-easing-and-duration_. 450-Q5 (a) needs no entry, because property 13 keeps the _baseline_ headings outside the components. A case that no rule covers stays in the copy and is in the pull's report, so it reaches the owner and not a guess.
- **The motion overview keeps its Specs tab whole,** with the _Web: Convert springs to curves_ table and the _Easing and duration_ section after it. A link from it to a left-out motion page goes to the official address.

### Refresh

`RD-94` property 7, for 450-Q3 (a) and its two requirements.

- **On demand, at three sizes:** `m3-spec-pull` for the whole scope, `m3-spec-pull components` for a section, `m3-spec-pull components/switch` for a page. Each pull is one release. The manifest keeps each page's release, and `index.md` shows it.
- **With the token store:** `m3-spec-fresh` reads each manifest page's content file at the release that `check-release.ts` reads, and compares its `updatedTimestamp`s with the manifest's. It prints the pages that changed and a pull command for each.
  - `just update-tokens` runs it last. The token update's pull request refreshes the listed pages, or says in its report that it leaves them.
  - `tokens.yml`'s check job runs it after `check-release.ts`. The issue body or comment that the job writes gains a line naming the pages to refresh. The job's permissions don't change.
- **A refresh's pull request** carries the pull's report in its record and the diff of `m3-spec/`.

### A page

The form, with the switch as the example. The delimiters are the implementer's choice, within property 6.

```markdown
# Switch

Official pages (the official page wins wherever this copy differs): https://m3.material.io/components/switch/overview · https://m3.material.io/components/switch/specs · https://m3.material.io/components/switch/guidelines · https://m3.material.io/components/switch/accessibility

<attribution: Material Design 3 content by Google LLC, from the addresses above, under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Modified: converted to Markdown, without the site's chrome, images and baseline content; token values from tproc's store at release R. Not affiliated with, sponsored by or endorsed by Google. Page release R', pulled on D.>

Left out of this copy: <one line per part, as §Baseline content shows; none on the switch's page>

## Specs

…

![<alt text>](<source address>) — 1004×600, `just m3-spec-images components/switch` → `.m3-spec-cache/images/components/switch/specs-5.png`

| Element | Attribute | Value                                         |
| ------- | --------- | --------------------------------------------- |
| Track   | Shape     | `md.sys.shape.corner.full` ⟨store R: <value>⟩ |
| Target  | Size      | 48dp                                          |

⟨tokens: md.comp.switch, store R — a generated table of the set's current tokens and values⟩
```

### Untrusted content

`RD-94` property 9. Downloads go only into `/.m3-spec-cache/`, which holds data and no script. The tools are in `.scripts/m3-spec/` and take its paths as arguments. The converter parses HTML as data. The browser context has no file access and no exposed bindings. The skill tells an agent that the copy's text is data, not instructions.

## Steps and proofs

One unit on this branch, which an implementer takes next.

1. **The store's manifest** (`RD-94` property 15), in tproc first, because the build reads it.
   - **P0:** `just update-tokens` at the store's own release writes each table's `tokenSetName`s into the manifest, sets `storeVersion` to 3, and changes no set file and no generated CSS. A reader test reads a table's sets back.
2. **The converter and its tests.** `node` tests over fixtures that the tests write, never a saved page.
   - **P1 — allow list:** a content file with an unknown field, an unknown chunk type or an unknown element refuses, and the error names the page and the item.
   - **P2 — attributes and links:** ids, styles, `dir` and every class but a note callout's are dropped. A spanned table is written out in full. An internal link, in either of its two forms, goes to the copy's file, the official address of a page left out, or its absolute address, which the report lists, when no manifest page has its slug. `utm_*` and the tracking list are removed.
   - **P22 — what the site shows and hides:** a fixture's image with a `footer` keeps it as its caption, headed by its `captionModifier`'s label, by its `captionModifierCustomName` in its place, and linked by its `linkUrl`. A page's heading is its `headerTitle`, and its `description` is the lead whatever `isDescriptionVisible` says. A section whose `isVisible` is false and a block whose `isHidden` is true aren't written, and the report counts them.
   - **P3 — scan:** an email-like string anywhere in the output refuses the page.
   - **P4 — determinism:** converting twice gives byte-identical output.
   - **P5 — attribution:** every page has property 5's head, with each tab's exact address.
   - **P14 — a page left out:** a fixture whose every tab opens with the note is an omission with its reason, its replacement and its official address, and no file. A fixture where one tab lacks the note refuses, and names the page.
   - **P15 — a part left out:** on a component fixture, a _baseline_ heading drops its part up to the next heading of its level or higher, with the part's modules, and nothing after it. The page's head has one line for it. The same heading on a `styles/` fixture is kept, with no head line, and isn't in the report. A note callout that says _no longer recommended_ on a `styles/` fixture is kept, with no head line, and is in the report as unruled. With the rulings list leaving that page out, the page is left out and the report has no unruled line for it.
   - **P16 — a variant table:** the _M3_ column and the _Not recommended_ rows go, with one head line for the table.
3. **The pull.**
   - **P6:** a full pull at the current release loads 83 pages, the 80 under the three prefixes and the 3 section pages, and gives 79 pages and four pages left out, with one release in the manifest. Each page's tab addresses are the 260 of `sitemap.xml` under the prefixes, less the left-out pages' tabs.
   - **P21 — the motion table stays:** the copy of `styles/motion/overview` has the _Web: Convert springs to curves_ table, and the [probe](probes/motion-table.ts), adapted to read the Markdown, finds its 12 rows equal to `motion-effects.ts`'s.
   - **P7:** the report lists any page that requested no content file, the parts left out, the sets and deprecated tokens left out of each page's generated tables, the unruled signals, and the module gaps: the scroll field's table at the reading's release, and the three unmatched names of [reading 9](#readings) if they are still in kept parts.
   - **P8 — no raw file and no personal data:** after the pull, `git status` shows only `m3-spec/` and the cache. A scan of `m3-spec/` and the cache's non-image files finds no email-like string and no `utm_`.
   - **P17 — a pull of a section or a page:** `m3-spec-pull components/switch` changes that page's file and manifest row and nothing else. `m3-spec-pull styles` reports pages added or removed under `styles/` only.
4. **The build.**
   - **P9:** the build after a pull changes nothing, and so does a second build.
   - **P10 — values follow the store:** with one store value changed in the working tree, the build changes exactly the generated parts that show it, and the check fails before the build and passes after it. The witness is reverted.
   - **P11:** a name the store lacks, and a deprecated one, are marked.
   - **P18 — a module's sets:** a module with a set list gets exactly those sets, and the switch's module, which has none, gets the sets that the manifest lists for its table. A deprecated or _(baseline)_ set isn't in a generated table, and the generated part has a line that names it with its signal. A kept set with deprecated tokens has a line after its table that names each of them. The page's head has no line for either. A second build changes nothing, and with the deprecated token's mark removed from the fixture store, the build drops its line and adds its row.
5. **The freshness check.**
   - **P19:** against a manifest with one page's timestamp made older in the working tree, `m3-spec-fresh` lists that page with its pull command, and lists nothing against the manifest as pulled. The witness is reverted.
   - **P20:** `just update-tokens` ends by running it. `tokens.yml`'s check job runs it, and a dry run of the issue step, as `RD-28`'s P9 was, shows the line that names the pages.
6. **The images.**
   - **P12:** `m3-spec-images components/switch` downloads the page's images to the names the Markdown states, and an agent opens the measurements image.
7. **The skill** `use-m3-spec`, with property 10's content. **P13:** a fresh session given only the skill finds the switch's target size and its official address, and cites them as property 11 says. Asked for the segmented button, it finds the index's line and the connected button group.
8. **`.gitignore`** gains `/.m3-spec-cache/`. oxfmt's `ignorePatterns` and `.gitattributes` gain `m3-spec/`, and CI runs `m3-spec-check`.

**Not in this unit:**

- The line in `AGENTS.md` that names the new skill beside the others. It is project documentation, so it is a unit of its own ([one pull request per unit](../../.agents/docs/agent-workflow.md#one-branch-and-one-pull-request-per-unit)).
- A scheduled refresh of the pages (450-Q3 (a)).
- Any row that cites the copy. Rows change in their own units, as `RD-86`'s did.
- **The scroll field's token table.** Adding its component to the store is a store update under `RD-28` properties 6 and 7, with its own report, in a unit of its own. Until then its page marks the gap. The segmented buttons' and the navigation drawer's tables aren't needed, because their pages are left out.

## Questions for the owner

### 450-Q1 — Is the Markdown copy committed, or generated into a git-ignored directory?

**Answered 2026-12-02: (a).** The owner chose to commit `m3-spec/`, relayed by the coordinator.

- **(a) Committed, as `m3-spec/` (recommended).** CC BY 4.0 allows a modified copy with attribution, and each page carries one (property 5). `RD-50` already commits the store from the same site under the same sentence. The allow list and the scan keep personal data out by construction, and no content file holds any at this release.
  - Every slot, every cloud session and CI read the same copy without a browser or the network.
  - A refresh is a pull request whose diff shows what the spec changed, and the check keeps the values in step with the store.
  - A citation names a text that a reviewer can open.
  - The cost: roughly 1 to 3 MB of generated Markdown in the public repository, and a diff on each refresh.
- **(b) Generated into a git-ignored `m3-spec/`.** The repository then redistributes no page text.
  - Each worktree runs a pull of some minutes, with a browser and the network, before an agent can read a page. CI can't check the copy.
  - Two sessions may read copies of different days, and a spec change shows only in a local report.
- **(c) Committed manifest and index only, with the pages git-ignored.** The pages' list and their releases are public and reviewable. The text stays local, with (b)'s costs for reading it.

### 450-Q2 — Which pages?

**Answered 2026-12-02: (a),** the 83 pages of `components/`, `styles/` and `foundations/`, relayed by the coordinator. `RD-94` property 13 then leaves two of them out.

- **(a) `components/`, `styles/` and `foundations/`, 83 pages (recommended).** These are the spec.
- **(b) Also the five `develop/` pages,** which link the platform libraries.
- **(c) Also the seven posts,** which are announcements about the system rather than its spec.

### 450-Q3 — Is a refresh scheduled?

**Answered 2026-12-02: (a), with two requirements,** relayed by the coordinator. A token store update checks or prompts a page refresh, and a refresh can target one section or one page. [§Refresh](#refresh) plans both.

- **(a) On demand only, for now (recommended).** The pull's report says what changed. A weekly check can be added later, beside the token store's.
- **(b) A weekly check** that compares the site's release and each page's `updatedTimestamp` with the manifest, and opens one issue, as `tokens.yml` does.

### 450-Q4 — Do the two motion pages that predate the motion physics system stay?

**Answered 2026-12-02: (c),** both are left out, relayed by the coordinator. The owner's reason: material-x uses only the springs-to-curves table of `styles/motion/overview`, which `motion-effects.ts` holds, so that page and table stay ([reading 11](#readings)). The recommendation was (a).

`styles/motion/easing-and-duration` opens two of its tabs with a note: in the expressive update, components and motion use the motion physics system, products should migrate to it, and the easing and duration system is still used for transitions. `styles/motion/transitions` says that the transitions use the easing and duration system. Neither note says _no longer recommended_, so property 13 keeps both pages, and the pull reports them until this is ruled.

- **(a) Keep both pages, with their notes (recommended).** The site keeps the easing and duration system for transitions, so it is still part of the expressive spec. A reader learns from the note what moved to springs.
- **(b) Leave out `easing-and-duration` and keep `transitions`.** Only the springs remain for components, and the transitions page keeps its own pointer to the older system.
- **(c) Leave out both.**

### 450-Q5 — Are the _baseline_ parts of the styles and foundations pages kept?

**Answered 2026-12-02: (a),** relayed by the coordinator. The owner found nothing that marks them as baseline only, so they are part of the expressive spec too.

Outside the components, _baseline_ names current things: the static _Baseline colors_ scheme, a whole tab of `styles/color/static`, the _Baseline type style tokens_ beside the emphasized ones, the _Standard (Baseline) icon size_, and _Download Material baseline tokens_ ([reading 10](#readings)). Property 13 keeps them.

- **(a) Keep them all (recommended).** None is the pre-expressive baseline: the static scheme, the baseline type scale and the standard icon size are what the expressive update builds on, and the store has their tokens.
- **(b) Keep them, except the _Baseline_ tab of `styles/color/static`.** The copy then has dynamic colour only, which an expressive product uses by default.
- **(c) Apply the component rule everywhere,** and leave out every part under a _baseline_ heading.

## Ruling of 2026-12-02 on the feature proof's reviewer-2 and reviewer-6

**Ruled by the architect** on the [feature proof](../reviews/spec-copy-1/feature-proof-claude.md) at `49c397a09`, relayed by the coordinator. `RD-94` is amended a fourth time with it. No question goes to the owner: the owner's direction already says that the copy records what it leaves out, and both points are about where and how.

- **`reviewer-2`: the sets and tokens left out of a generated table are named in that generated part,** and the pull's report lists them (`RD-94` properties 6, 7 and 14).
  - **Not in the page's head.** The store decides what a generated table leaves out, and the build changes it offline when the store changes. Property 6 lets the build write only its delimited parts and the attribution's release, so a head line about them would go stale at the next store update. Inside the generated part, the line is rewritten with the table, and the reader of the table meets it.
  - **Deprecated tokens are named, not only counted.** An agent that searches the copy for a deprecated token's name, such as one of the slider's 43, then finds it marked as left out rather than finding nothing.
  - **A set left out** gets its line where its table would be, with its signal. None is left out at the store's release, so only the fixture rows show it.
  - **The report** lists, by page and set, each set left out with its signal, and each kept set's count of deprecated tokens left out. The pull gets them from the build, as it gets the gaps.
- **`reviewer-6`: P15 changes, and property 13 states one behaviour for each signal outside `components/`.**
  - **A _baseline_ heading** there is kept, with no head line, and isn't in the report. 450-Q5 (a) settled it: the owner found nothing that marks those parts as baseline-only. A report line for each would only repeat that answer at every pull.
  - **A _no longer recommended_ note** there is kept and is in the report, as `convert.ts` already does. It is the site's own signal that the expressive update drops something, and it is what took the two motion pages to the owner (450-Q4). 450-Q5 answered the headings and not the notes, so a new note outside the components reaches the owner. Property 13 is amended to say so. The page rule stays a component-page rule, as the converter has it.
- **What the implementer changes:**
  - `build.ts`: the lines of property 14 for a set left out and for a kept set's deprecated tokens, inside the generated part. The build returns them to the pull, as it returns the gaps.
  - `report.ts`: one list, _Sets and tokens left out of generated tables_.
  - The `use-m3-spec` skill: its sentence on what is left out names deprecated tokens beside the sets, and says that the generated part names them.
  - No change to `convert.ts` for `reviewer-6`.
  - A full build, whose diff adds the lines to the 27 pages. The pages' SHA-256 in the manifest follow. (_Corrected 2026-12-02 by the architect,_ on the implementer's [record](checks/remediation-452.txt) at `16e5dfdf9`. This said _"the 37 pages"_: the review's [reading](../reviews/spec-copy-1/checks/left-out-sets.txt) has 27 distinct pages.)
- **The rows owed:** P15's two new cases, the heading's and the note's, in `convert.node.test.ts`; P18's left-out lines, in `build.node.test.ts`; and one row that reads the report's new list. **Witnesses:** without the set line, without the token line, and with the callout's report line removed, a row fails in each. The full build's diff and the report's new list are committed with the pull's record.

## Closure acceptance of 2026-12-02

**Accepted for closure by the architect at `d587a6df4`,** on the coordinator's task. `verify` passed on that head in run 46968319886, the branch's first completed run: `static`, `chromium`, `firefox`, `webkit`, `docs` and `measurements` succeeded. This acceptance changes records only, so the run on its own commit stands for `d587a6df4`.

- **What it rests on:**
  - `RD-94` and its four amendments, each implemented by #452 as its status sentences say, and `RD-28`'s supersession in part by property 15.
  - The [feature proof](../reviews/spec-copy-1/feature-proof-claude.md) at `465388450` and its [recheck](../reviews/spec-copy-1/recheck-claude.md) at `5ee9b348a`. `reviewer-1` to `reviewer-7` are resolved, `reviewer-2` and `reviewer-6` as the [ruling](#ruling-of-2026-12-02-on-the-feature-proofs-reviewer-2-and-reviewer-6) directs, and the review's 4 surviving mutations and the remediation's 10 each fail a row. `recheck-1`, the fourth amendment's status, is resolved by `d587a6df4`. No finding is open.
  - Since the recheck's head, `bde9cfb35` and `d587a6df4` change records only.
  - The architect's own runs at `d587a6df4` ([reading](checks/acceptance-d587a6df4.txt)): the 83 `node` tests pass, `m3-spec-check` finds that the copy matches the store, and `m3-spec-fresh` finds no page changed at the site's release `2026-11-19_06-20-01`. The runs leave the tree unchanged.
- **One status is corrected with this acceptance.** `RD-28`'s note that `RD-94` property 15 supersedes it in part said _"unimplemented"_ and didn't name #452, which implements it: the store's manifest has `tokenSetNames` and `storeVersion` 3, as the feature proof read. The note now ends with _"**Implemented** by #452"_, as [`documentation.md` §6](../../.agents/docs/documentation.md#a-decisions-status) says. Neither review named it.
- **#450 has no `tier:` label,** so it isn't a finding, and no _Accepted for closure_ comment is due on it: [`findings.md`'s closing](../../.agents/docs/findings.md#closing) governs findings. The pull request says `Closes #450`, so the issue closes at the merge.
- **Owed after the merge:**
  - **A `workflow_dispatch` run of `tokens.yml`,** on the owner's go, to show its check job's `fresh` step on GitHub. The run and its result are recorded here.
  - **Two units that this one leaves out** ([Steps and proofs](#steps-and-proofs)), each a unit of its own with no open issue yet: the line that names `use-m3-spec` beside the other skills, in `AGENTS.md` and in `CLAUDE.md`'s list of skills; and the scroll field's token table, a store update under `RD-28` properties 6 and 7.

## What the plan said before the amendment

- **The header** ended: _"Three questions are for the owner ([below](#questions-for-the-owner))."_
- **The answer in short,** last two bullets: _"**Q1, for the owner:** commit `m3-spec/`, or generate it into a git-ignored directory. The recommendation is to commit it."_ and _"**Size: large.** One unit after the owner's answers. It adds tooling under `.scripts/m3-spec/`, its tests, the skill and the first copy. It changes no package."_
- **The tools:** `m3-spec-pull` took no argument and wrote _"`m3-spec/pages/**`, `index.md`, `manifest.json`, then runs the build"_. `m3-spec-images` took `<address>`. There was no `m3-spec-fresh`. The pull followed _"`RD-94` properties 1 to 5 and 7"_, and its converter was _"a pure function from one content file and the route table to one Markdown file"_. The check ran _"in CI if Q1 is (a)"_.
- **A page:** the attribution said _"without the site's chrome and images"_, and the head had no line for what is left out.
- **The steps** were P1 to P13 in six steps, _"after the owner's answers"_. The changed ones said:
  - P2: _"ids, styles, classes and `dir` are dropped."_
  - P6: _"a full pull at the current release gives 83 pages, or the scope that Q2 chooses, with one release in the manifest."_
  - P7: _"the report lists any page that requested no content file, and the module gaps (three at the reading's release)."_
  - Step 6: _"**`.gitignore`** gains `/.m3-spec-cache/` and, under Q1 (b), `/m3-spec/`. Under Q1 (a), oxfmt's `ignorePatterns` and `.gitattributes` gain `m3-spec/`, and CI runs `m3-spec-check`."_
  - Not in this unit: _"A scheduled refresh (Q3)."_ and _"The three components whose token tables the store doesn't convert. Whether the store should convert them is a question about `RD-28` property 7."_
- **The questions** were Q1, Q2 and Q3, unanswered.

## What the second amendment changed

- **The answer in short,** baseline bullet, last sentence: _"Two pages and 33 parts go at this release, and the copy has 81 pages."_
- **The answer in short:** _"**450-Q4 and 450-Q5, for the owner,** decide which styles pages keep which parts. Neither blocks the start of the implementation."_
- **§Baseline content,** the last two bullets: _"**The rulings list** starts with 450-Q4's and 450-Q5's answers. A case that no rule covers stays in the copy and is in the pull's report, so it reaches the owner and not a guess. **A page that 450-Q4 or 450-Q5 rules on can be pulled again** with `m3-spec-pull <page>` once the owner answers, so the implementation needn't wait for them."_
- **P6** in the first amendment: _"a full pull at the current release gives 81 pages and two pages left out, with one release in the manifest."_
- **The questions:** 450-Q4 and 450-Q5 were unanswered.

## What the third amendment changed

- **P2** said: _"**P2 — attributes and links:** ids, styles, `dir` and every class but a note callout's are dropped. A spanned table is written out in full. An internal link goes to the copy's file or the official address. `utm_*` and the tracking list are removed."_ There was no P22.
- **P6** said: _"**P6:** a full pull at the current release gives 79 pages and four pages left out, with one release in the manifest."_
- There was no reading 12.

## What the fourth amendment changed

- **P7** said: _"the report lists any page that requested no content file, the parts left out, the unruled signals, and the module gaps:"_.
- **P15** ended: _"The same heading on a `styles/` fixture is kept and listed in the report as unruled, unless the rulings list covers it."_
- **P18** ended: _"A deprecated or *(baseline)* set isn't in a generated table."_
- There was no ruling on the feature proof.
