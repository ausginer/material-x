# A local copy of the Material 3 spec pages — plan

Written by an architect on 2026-12-02, on the coordinator's task for #450, on `repo/spec-copy-1` from `origin/main` at `f051487eb`. It proposes [`repo:RD-94`](../decisions/RD-94.md) and plans its implementation. Three questions are for the owner ([below](#questions-for-the-owner)).

## The answer in short

- **The source is each page's own content file,** `/_dsm/content/m3/<release>/<file>.json`, which the page requests when it loads. It holds every tab of the page, with tables as HTML and alt text for every image. Playwright loads the page and takes that response. The rendered DOM, the initial HTML and the site's scripts aren't read.
- **Nothing raw is kept.** The pull converts each content file in memory into one Markdown file per page, through an allow list of fields, chunk types, elements and attributes that refuses anything else. A scan then refuses an email-like string or a tracking parameter. No content file of the 95 pages holds personal data at this release.
- **The build fills token values from tproc's committed store,** offline and in place: a token name in the text, and a table for each token module of the page. When the store changes, its pull request runs the build.
- **Each page carries its official addresses, the sentence that the official page wins, and a CC BY 4.0 attribution.** `m3-spec/NOTICE` quotes the site's licence sentence, read on 2026-12-02.
- **Images stay out of the tree.** A per-page tool downloads them into a git-ignored cache, and an agent opens them as images.
- **Agents use a skill, `use-m3-spec`.** A row's literal still cites the official page under `RD-86` (property 11).
- **Q1, for the owner:** commit `m3-spec/`, or generate it into a git-ignored directory. The recommendation is to commit it.
- **Size: large.** One unit after the owner's answers. It adds tooling under `.scripts/m3-spec/`, its tests, the skill and the first copy. It changes no package.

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

## Design

### The tools

All under `.scripts/m3-spec/`, run through `just` recipes from the repository root:

| Recipe | Reads | Writes | Network |
| --- | --- | --- | --- |
| `m3-spec-pull` | the site, in Chromium | `m3-spec/pages/**`, `index.md`, `manifest.json`, then runs the build | yes |
| `m3-spec-build` | `m3-spec/`, tproc's store | the generated parts of `m3-spec/pages/**`, `manifest.json` | no |
| `m3-spec-check` | the same | nothing; fails when the build would change a file | no |
| `m3-spec-images <address>` | that page's Markdown, then the image hosts | `/.m3-spec-cache/images/<address>/` | yes |

- **The pull** follows `RD-94` properties 1 to 5 and 7. Its converter is a pure function from one content file and the route table to one Markdown file, so its tests need no browser.
- **The build** is property 6. It parses only its own delimited parts, and leaves the page's text alone.
- **The check** runs in CI if Q1 is (a). It reads no network.

### A page

The form, with the switch as the example. The delimiters are the implementer's choice, within property 6.

```markdown
# Switch

Official pages (the official page wins wherever this copy differs): https://m3.material.io/components/switch/overview · https://m3.material.io/components/switch/specs · https://m3.material.io/components/switch/guidelines · https://m3.material.io/components/switch/accessibility

<attribution: Material Design 3 content by Google LLC, from the addresses above, under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Modified: converted to Markdown, without the site's chrome and images; token values from tproc's store at release R. Not affiliated with, sponsored by or endorsed by Google. Page release R', pulled on D.>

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

One unit on this branch, after the owner's answers. An implementer takes it.

1. **The converter and its tests.** `node` tests over fixtures that the tests write, never a saved page.
   - **P1 — allow list:** a content file with an unknown field, an unknown chunk type or an unknown element refuses, and the error names the page and the item.
   - **P2 — attributes and links:** ids, styles, classes and `dir` are dropped. A spanned table is written out in full. An internal link goes to the copy's file or the official address. `utm_*` and the tracking list are removed.
   - **P3 — scan:** an email-like string anywhere in the output refuses the page.
   - **P4 — determinism:** converting twice gives byte-identical output.
   - **P5 — attribution:** every page has property 5's head, with each tab's exact address.
2. **The pull.**
   - **P6:** a full pull at the current release gives 83 pages, or the scope that Q2 chooses, with one release in the manifest.
   - **P7:** the report lists any page that requested no content file, and the module gaps (three at the reading's release).
   - **P8 — no raw file and no personal data:** after the pull, `git status` shows only `m3-spec/` and the cache. A scan of `m3-spec/` and the cache's non-image files finds no email-like string and no `utm_`.
3. **The build.**
   - **P9:** the build after a pull changes nothing, and so does a second build.
   - **P10 — values follow the store:** with one store value changed in the working tree, the build changes exactly the generated parts that show it, and the check fails before the build and passes after it. The witness is reverted.
   - **P11:** a name the store lacks, and a deprecated one, are marked.
4. **The images.**
   - **P12:** `m3-spec-images components/switch` downloads the page's images to the names the Markdown states, and an agent opens the measurements image.
5. **The skill** `use-m3-spec`, with property 10's content. **P13:** a fresh session given only the skill finds the switch's target size and its official address, and cites them as property 11 says.
6. **`.gitignore`** gains `/.m3-spec-cache/` and, under Q1 (b), `/m3-spec/`. Under Q1 (a), oxfmt's `ignorePatterns` and `.gitattributes` gain `m3-spec/`, and CI runs `m3-spec-check`.

**Not in this unit:**

- The line in `AGENTS.md` that names the new skill beside the others. It is project documentation, so it is a unit of its own ([one pull request per unit](../../.agents/docs/agent-workflow.md#one-branch-and-one-pull-request-per-unit)).
- A scheduled refresh (Q3).
- Any row that cites the copy. Rows change in their own units, as `RD-86`'s did.
- The three components whose token tables the store doesn't convert. Whether the store should convert them is a question about `RD-28` property 7.

## Questions for the owner

### Q1 — Is the Markdown copy committed, or generated into a git-ignored directory?

- **(a) Committed, as `m3-spec/` (recommended).** CC BY 4.0 allows a modified copy with attribution, and each page carries one (property 5). `RD-50` already commits the store from the same site under the same sentence. The allow list and the scan keep personal data out by construction, and no content file holds any at this release.
  - Every slot, every cloud session and CI read the same copy without a browser or the network.
  - A refresh is a pull request whose diff shows what the spec changed, and the check keeps the values in step with the store.
  - A citation names a text that a reviewer can open.
  - The cost: roughly 1 to 3 MB of generated Markdown in the public repository, and a diff on each refresh.
- **(b) Generated into a git-ignored `m3-spec/`.** The repository then redistributes no page text.
  - Each worktree runs a pull of some minutes, with a browser and the network, before an agent can read a page. CI can't check the copy.
  - Two sessions may read copies of different days, and a spec change shows only in a local report.
- **(c) Committed manifest and index only, with the pages git-ignored.** The pages' list and their releases are public and reviewable. The text stays local, with (b)'s costs for reading it.

### Q2 — Which pages?

- **(a) `components/`, `styles/` and `foundations/`, 83 pages (recommended).** These are the spec.
- **(b) Also the five `develop/` pages,** which link the platform libraries.
- **(c) Also the seven posts,** which are announcements about the system rather than its spec.

### Q3 — Is a refresh scheduled?

- **(a) On demand only, for now (recommended).** The pull's report says what changed. A weekly check can be added later, beside the token store's.
- **(b) A weekly check** that compares the site's release and each page's `updatedTimestamp` with the manifest, and opens one issue, as `tokens.yml` does.