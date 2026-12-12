# The site's `/spec/` (#190, #717, `repo:RD-162`): feature proof

**Files were read at:** `16be56447` (`repo/site-spec-1`, slot `e`, detached, clean), PR #717. **Diff reviewed:** `origin/main...16be56447`, 52 files. `70ef1ccaa`, pushed during the review, changes only the report's formatting (`site-spec-report.md`, 4 lines), so this review holds for it too.

**Governing records:** [`repo:RD-162`](../../decisions/RD-162.md) with its three amendments of 2026-12-11; the [plan](../../site-spec-1/site-spec-plan.md), rows SP1 to SP16 and their witnesses; the implementer's [report](../../site-spec-1/site-spec-report.md); #190; `repo:RD-139` property 11 and S1's G9 ([site plan](../../site-1/site-plan.md)).

**Lens:** feature proof under the [engines rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review). The unit changes `Page.astro`, which every page and every site row uses, so the affected files are all 11 of the site's test files. The review repairs nothing and amends no record. The evidence is in [`checks/`](checks/).

**Verdict: not accepted.** `verify` can't pass on this head: the site's lint fails on a tree that Astro hasn't synced, which is CI's `static` job (§[reviewer-1](#the-sites-lint-fails-on-a-fresh-checkout-reviewer-1)). Apart from that, the implementation meets `RD-162` properties 1 to 10. Each of the 11 mutations repeated in three engines fails its row in Chromium, Firefox and WebKit, or is shown equivalent. One property has no row (§[reviewer-2](#no-row-reads-the-token-tables-own-scroll-container-reviewer-2)), and one contract question goes to the architect (§[reviewer-3](#a-url-with-a-script-scheme-in-markdown-syntax-the-architects-question-reviewer-3)). The implementer's proposed finding on S1's GitHub button isn't supported: it is an artifact of the screenshot instrument, not of S1's chrome (§[The GitHub button](#the-github-button-the-implementers-proposed-finding)).

## Scope

**Covered.**

- Each source and test change in the diff, against `RD-162` properties 1 to 10 and rows SP1 to SP16: `astro.config.ts`, `content.config.ts`, `Page.astro`, `llms.txt.ts`, the three `/spec/` routes and `manifest.json.ts`, `src/spec/*`, `spec.styles.css`, the fixture copy, the three new row files, and the changes to `output`, `search`, `snapshot`, `build-site` and `snapshot.ts`.
- **Unmutated, Chromium, slot `e`:** the site's whole suite, `Test Files 11 passed (11)`, `Tests 294 passed (294)`, the implementer's count. In `packages/site`, `just lint`, `just typecheck` and `just fmt-check` exit 0 after the build, which is not CI's state (reviewer-1).
- **CI:** `verify` run 48801388222 on `16be56447`, and run 48899766511 on `70ef1ccaa` (§[CI](#ci)).
- **Mutations:** 11 in Chromium, Firefox and WebKit, and one in Chromium (§[Mutations](#mutations)).
- **The reviewer's probes:** the GitHub button between two loads ([`github-button-probe.ts`](checks/github-button-probe.ts)); the tree at 1280px and the token tables at 599px in the three engines ([`tree-and-tables-probe.ts`](checks/tree-and-tables-probe.ts)); Astro's content cache under the rows ([`content-cache-probe.sh`](checks/content-cache-probe.sh)); and Sätteri on Markdown-syntax URLs (reviewer-3).
- **The lockfile,** which the coordinator asked about (§[The lockfile](#the-lockfile)).

**Not covered.**

- Visual rows, which are CI's. **Baselines: no proposal exists, and none is owed.** The pull request has no `record-baselines` label, changes no `packages/material-x` file, and the site has no visual row, so the `baselines` pass wasn't launched.
- Whether GitHub Pages serves `.md` as `text/markdown`, which the plan leaves for after S7.
- Whether the images load from Google's storage: every row and probe refuses other origins, as the rows do.
- The implementer's witnesses whose rows read only the build with parse5 (§[Mutations](#mutations)): they are read from the report's table, which has no transcript or runner in the record.

## Findings

### The site's lint fails on a fresh checkout (reviewer-1)

- **Tier:** B. The branch's required gate fails, and nothing is accepted until `verify` passes on its head.
- **Current behaviour:** `src/content.config.ts:11` calls `defineCollection` from `astro:content`. That virtual module's types are what `astro sync` or `astro build` writes to `packages/site/.astro/`, which is git-ignored (`.gitignore:16`). Without that directory, ESLint reads the call as untyped.
- **Evidence:** run 48899766511 on `70ef1ccaa`, job `static`, step `aube exec just lint`: `src/content.config.ts:11:51: Unsafe call of a(n) 'error' type typed value`, then `recipe 'lint' failed`. Run 48801388222 on `16be56447` stopped at `fmt-check` and never reached lint. Reproduced in slot `e`: with `packages/site/.astro` moved away, `eslint … src/content.config.ts` gives `11:51 error Unsafe call of a type that could not be resolved @typescript-eslint/no-unsafe-call`, exit 1. With the directory restored, it exits 0. The records-only commit that fixes the report's formatting doesn't fix this.
- **Required property:** the site's `just lint` passes on a fresh checkout, as CI's `static` job runs it, and `verify` passes on the head.

### No row reads the token tables' own scroll container (reviewer-2)

- **Tier:** B. `RD-162` property 3 requires the container (_"in a container that scrolls on its own when the table is wider than the article"_), and no row can fail when it stops scrolling.
- **Current behaviour:** the implementation holds the property. In each of the three engines, on `components/navigation-rail` at 599px, 6 of its 8 tables are wider than their `.table-scroll` container, each container has `overflow-x: auto`, and the page doesn't overflow ([`tree-and-tables-probe.txt`](checks/tree-and-tables-probe.txt)). The plan's rows list no row for it, and no row file names `table-scroll` or reads an overflow.
- **Evidence:** the mutation `table-scroll`, the container's `overflow-x: auto` changed to `visible`, survives every row of `spec-rendering.node.test.ts` and `spec-page.node.test.ts` in Chromium: `Tests 53 passed (53)` ([`feature-proof-mutations-2.txt`](checks/feature-proof-mutations-2.txt)).
- **Required property:** a row that fails when a token table wider than the article doesn't scroll in a container of its own, with that mutation as its witness. The plan's row table is the architect's, so the coordinator routes it.

### A URL with a script scheme in Markdown syntax, the architect's question (reviewer-3)

- **Not a defect of this implementation.** `RD-162` property 3 states the copy's text as data as _"The page draws no element from the copy's raw HTML except `<br>`"_, and SP3 tests raw HTML only. The implementation meets that.
- **What the reviewer observed:** Sätteri keeps a URL's scheme as the Markdown writes it. Through `createSatteriMarkdownProcessor({})` from the site's `@astrojs/markdown-satteri` 0.4.10, `[a](javascript:alert(1))` renders as `<a href="javascript:alert(1)">`, `![i](javascript:alert(2))` as `<img src="javascript:alert(2)">`, `JAVASCRIPT:` likewise, and a `data:text/html` URL becomes an `href`. The site's plugins rewrite only `X.md` links (`PAGE_LINK` excludes `:`). The copy's tool passes every address outside `m3.material.io` through as `new URL(href, SITE).href` (`.scripts/m3-spec/links.ts:114-116`), so a `javascript:` address on Google's page would reach the copy and then the site, on the origin `ausginer.github.io`. `RD-94` property 9 calls the downloaded content untrusted.
- **Today:** the copy's 373 Markdown links with a scheme are 359 `https:` and 14 `http:`, so no page draws such a link.
- **Question for the architect:** whether property 3's _"the copy's text is data"_ covers the schemes of the copy's link and image URLs. If it does, the property and SP3 name them.

### SP1 reads only three kinds of file under `/spec/` (reviewer-4)

- **Tier:** B, low priority. SP1 says _"the build has no other route under `/spec/` than `/spec/` and `/spec/manifest.json"_. `specFiles` (`spec-files.node.test.ts:41-50`) keeps only `.md`, `.json`and`index.html`entries, so a route such as`/spec/x.txt`or`/spec/x.xml` passes the row.
- **Required property:** SP1 fails for any file under `/spec/` that no page of the copy gives.

## The GitHub button: the implementer's proposed finding

**The claim:** in Chromium at 1280px, two scripts-on loads of `/spec/` sometimes draw S1's GitHub link button differently, 2 of 4 probes, so SP16 reads only the section's elements.

**Reproduced, and it isn't S1's chrome.** [`github-button-probe-chromium.txt`](checks/github-button-probe-chromium.txt), two upgraded and settled loads per round, compared as `compareWithUpgraded` compares them:

| Page at 1280×900 | Rounds where the button's pixels differ |
| --- | --- |
| `/spec/` | 4 of 6; 3 of 6 and 3 of 8 in two earlier runs |
| `/spec/styles/typography/` | 3 of 6 |
| `/spec/components/navigation-rail/` | 1 of 6 |
| `/`, `/get-started/`; `/components/` in an earlier run | 0 of 6 each |

The earlier runs' outputs are this session's and aren't kept, apart from the 8-round pixel read.

- **No box differs** in any round. The pixels that differ are 72, on the antialiased edge of the button's outline, each by 1 to 4 levels of 255 ([`github-button-pixels.txt`](checks/github-button-pixels.txt)). Both loads have the same height, no scrollbar, no `:hover` and the same label.
- **It depends on the screenshot, not the page:** S1's pages are 900px tall at a 900px viewport, and the spec pages are taller (`/spec/` 1761px). With a viewport of 1280×1800, which holds all of `/spec/`, 0 of 8 rounds differ ([`github-button-probe-chromium-1800.txt`](checks/github-button-probe-chromium-1800.txt)). So it comes from Chromium's full-page capture of a page taller than the viewport, and `compareImages`' exact comparison detects it.
- **Reading:** no reader sees a different drawing. This doesn't support a finding on S1's chrome. SP16's reading of the section's own elements is the plan's scope for SP16 (_"for the toolbar's elements, the filter field and the card"_), so it needs no finding either. What remains is a limit of the instrument: on a page taller than the viewport, an exact pixel comparison in Chromium can differ by antialiasing. No row reads chrome pixels on such a page now, and SP16's pass in CI shows that it didn't hit the section's elements there. The coordinator may pass this to whoever next widens a pixel row to a long page.

## Mutations

Each mutation is applied to `packages/site/src`, built once, run with `MX_TEST_ENGINES=chromium,firefox,webkit --no-file-parallelism` so that one file and one engine run at a time, and restored ([runner](checks/feature-proof-mutations.sh), [first batch](checks/feature-proof-mutations.txt), [second batch](checks/feature-proof-mutations-2.txt)). The first batch ran an earlier version of the runner with the same mutations.

| Mutation | Why in three engines | Chromium, Firefox, WebKit |
| --- | --- | --- |
| SP6: the images' white surface removed | the property's mechanism; computed style in the dark scheme | each fails _"on a light surface in the dark theme"_ |
| SP7: the token buttons' listener returns at once | the mechanism; the clipboard and its permissions | each fails _"copy the token's full name and say so"_ |
| SP8: `load()` called on load | the mechanism; fetch and timing | each fails _"the Markdown not requested"_ |
| SP10: the filter matches from a title's start | the mechanism; input events | each fails _"the titles that contain the filter's text"_ |
| SP11: the 1600px query at 16000px | the mechanism; media queries | each fails 1600px, scripts on and off |
| SP13, as the implementer's witness: `data-pagefind-body` on `<main>` and not on the article's wrapper | the mechanism; the search runs in the engine, and WebKit splits words (the report) | each fails _"index none of the tree's … text"_ |
| SP13, both `<main>` and the wrapper marked | the reviewer's doubt | **survives in each**: the indexed text still holds none of the phrases, so Pagefind indexes the inner element alone and the property holds. Equivalent |
| SP16: `.spec-toolbar > :not(:defined) { display: none }` (the implementer's witness) | custom element timing, layout | each fails navigation-rail at 599px and 1280px, `off` and `held` |
| The tree's `::details-content` rule renamed away | the reviewer's: the column depends on a selector that engines added in different releases | each fails both SP10 filter rows at 1280px |
| S1's G9 witness: `data-pagefind-body` on `<body>`, not on `<main>` | G9 is rewritten, and WebKit's search differs | each fails _"no result that marks Storybook"_ |
| `table-scroll` (reviewer-2) | Chromium only: it shows that no row reads the container | survives, 53 rows pass |

**From the implementer's Chromium record,** whose rows read only the build with parse5 and run the same code in each engine's project: SP2, SP3, SP4, SP5 (both), SP6 (Astro's image rendering), SP7 (an `mx-icon-button` per row), SP9, SP10 (`aria-current`), SP12, SP14 and SP15. The report's table gives each a failed row. Its witnesses have no transcript or runner in the record.

**No mutation is caught in one engine and missed in another.**

## Other readings

- **The tree at 840px and wider** is a closed `<details>` whose content CSS shows. In each engine at 1280px, its 39 links are in the accessibility tree, and Tab from the filter reaches the group's summary and then its links ([`tree-and-tables-probe.txt`](checks/tree-and-tables-probe.txt)).
- **Astro's content cache** (the report's second reading) doesn't let a row read a stale render. A plugin change after a run that leaves `node_modules/.astro` still fails SP3, which reads the fixture copy, and SP6's attributes row, which reads the real copy, as it does with the cache removed ([`content-cache-probe.txt`](checks/content-cache-probe.txt), [`content-cache-probe-sp6.txt`](checks/content-cache-probe-sp6.txt)). The global setup alternates the real copy's build and the fixture's, which renders the entries again each run. `repo:RD-139` property 11 holds. Two plain `just build` runs in a row can still keep the old render, as the report says.
- **S1's G9** now reads one word, and no longer requires _"No results"_. Its witness still fails it in the three engines (above).
- **The report's other readings** (smart punctuation off, the head ending at the first tab heading, empty groups left out, `checked=""`, PL-7's timeout) agree with the code, and none contradicts a property.

## The lockfile

The claim is that the set of packages doesn't change. **It holds for the set of `name@version` pairs, and the placement changes.** Read from `package-lock.json` at the merge base and at `16be56447` ([script](checks/lockfile-probe.ts), [output](checks/lockfile-probe.txt)):

- 1,420 distinct `name@version` pairs on each side, none only on one side.
- 6 paths only at the base and 5 only at the head: `@emnapi/core` 1.11.1, `@emnapi/runtime` 1.11.1, `@emnapi/wasi-threads` 1.2.2 and `@napi-rs/wasm-runtime` 1.2.7, which were nested under `@bruits/satteri-wasm32-wasi`, and the hoisted `@emnapi/core` and `@emnapi/runtime` 1.11.3. At the head, the 1.11.3 and 1.2.4 copies are nested under `@astrojs/astro2tsx` and `@img/sharp-wasm32`.
- 3 entries keep their path and change: `packages/site/node_modules/@emnapi/wasi-threads` 1.2.3 → 1.2.2 (now `optional`, `peer`), `@napi-rs/wasm-runtime` 1.2.4 → 1.2.7 (now `optional`), and `magic-string` 1.4.5 is now `dev`.
- `astro` 7.4.13 depends on `@astrojs/markdown-satteri` `^0.4.10`, resolved at 0.4.10, which depends on `satteri` `^0.11.6`, resolved at 0.11.7. These are the versions that the site declares, as `RD-162` property 3 asks. `aube install` in slot `e` left the lockfile unchanged, and CI's `aube ci` passed.

So nothing new is downloaded. Which copy of `@emnapi/*` and `@napi-rs/wasm-runtime` sits where, and their `optional` and `dev` flags, change with the two declarations.

## CI

- **Run 48801388222, on `16be56447`,** event `pull_request`: **failure**. `static` fails at `fmt-check` on `.plan/site-spec-1/site-spec-report.md`. `chromium` (job 150040571342), `firefox` (150040571281) and `webkit` (150040571301) succeed. In `firefox` and `webkit`, each site row file passes: `spec-page` (38 tests), `spec-rendering` (15), `spec-files` (12), `snapshot` (63), `snapshot-fixture` (34), `chrome` (76), `search` (12), `scheme` (7) and `output` (2). This is the unmutated pass in Firefox and WebKit that the review reads.
- **Run 48899766511, on `70ef1ccaa`:** **failure**. `static` fails at `lint` (reviewer-1). `chromium`, `firefox` and `webkit` succeed.

## Next

- **The implementer:** reviewer-1, so that `verify` passes on the head. Reviewer-4, if the coordinator routes it with the unit.
- **The architect, through the coordinator:** a row for reviewer-2 in the plan, and the question in reviewer-3.
- **A recheck** reads `verify` on the new head, and repeats the mutations of what the remediation changes.
