# The site's unit S2, `/spec/`: the implementer's report

Written by the implementer on 2026-12-11, on `repo/site-spec-1`, for #190 and `repo:RD-162`.

## Done

The plan's five steps, with rows SP1 to SP16 in `tests/rows/spec-files.node.test.ts`, `spec-rendering.node.test.ts` and `spec-page.node.test.ts`:

1. **The routes, the Markdown, the manifest and `llms.txt`** (SP1, SP2, SP14, SP15), in `a7c9b57cc`. `src/spec/copy.ts` reads the copy as committed. The copy's 83 entries give 79 pages: the 4 entries that the copy leaves out have no checksum and no file. `SITE_SPEC_COPY` names the copy's directory, so the rows can build a fixture copy of two pages.
2. **The rendering** (SP3 to SP6), in `db844bd14`, as Sätteri plugins in `src/spec/markdown.ts`, which `markdown.processor: satteri({ mdastPlugins, hastPlugins })` runs (the architect's ruling, `7949b4295`). The site declares `@astrojs/markdown-satteri` 0.4.10 and `satteri` 0.11.7, and the lockfile's set of packages doesn't change.
3. **The layout, the tree and the toolbar** (SP7 to SP12, SP16), and **search and `/spec/`** (SP13), in `03546490a`:
   - `src/pages/spec/[...address].astro` composes `Page.astro`, which gains a `lead` slot, a class for `<main>`, and `indexMain`, so that a page can index a part of its main.
   - The tree, `SpecTree.astro`, is a disclosure under 840px, and a column from 840px that `::details-content` opens without a script. The side column joins the article from 1600px.
   - Four modules on `@preact/signals-core`, loaded by `spec-entry.ts`: `view.ts` (_Rendered_ or _Markdown_, and _Copy as Markdown_), `token-copy.ts`, `tree-filter.ts` and `status.ts`.
   - `/spec/` replaces the stub: the purpose, the notice, the card for agents, and each group's pages.
4. **CI.** `.scripts/vitest-config.ts` already runs every file under `tests/rows/` in each engine's project, so the spec rows run in the three engines' jobs with no change.

The site's whole suite passes in Chromium at `e549e58ea`, 294 rows, and in Firefox and WebKit at `d0c8f5907`, 260 rows each.

## Readings that differ from the plan's

- **Smart punctuation is off.** Sätteri curls quotes by default, which changes the copy's text and its images' alt text, so the configuration sets `features: { smartPunctuation: false }`. An image's rendered alt is its plain text: the copy's escapes and its code spans' backticks go.
- **Astro's content layer keeps rendered entries** in `node_modules/.astro` across builds. After a plugin changes, a build renders the old HTML until that directory is removed. The rows' and the witnesses' builds removed it.
- **The copy's head ends at the first tab heading.** Astro adds heading ids after the site's hast plugins, as the ruling says, and the plugins' `after` hook sees a tab's heading already wrapped with its link. So the head ends at the first `h2` to `h6` or `.tab-heading`.
- **A group that the copy has no page of isn't in the tree.** The fixture copy has no page of two groups, and an empty group would be an element that a script hides.
- **The switch button's `checked` is written `checked=""`.** The snapshot fails a page whose script sets an attribute at load, and the element otherwise sets `checked` when it upgrades.
- **S1's G9** reads only "Storybook". The copy has "sponsored", and Pagefind's prefix matching finds "Changelog" and "ydinjs" in it. In WebKit, Pagefind searches "Storybook" as "story" and "book", which the copy has, so the row reads that no result marks the word itself.
- **S1's PL-7** serializes the site twice. With 85 pages, each of its two rows takes more than 30 s, so their timeout is 120 s.
- **SP13** reads navigation-rail's text in Pagefind's index, and checks that none of the toolbar's, the stamps', the side column's or the tree's phrases are in it. The plan's reading through searched words can't fail: every word of the toolbar, the stamps and the facts is also in the copy, Pagefind leaves out a `<nav>`, which the tree and the breadcrumbs are, and the card has `data-pagefind-ignore`.
- **SP16** reads the section's own elements: the toolbar's, the filter field and the card. The copy's images are hidden in both pages, because a lazy image loads only with scripts on, and an image without a size draws its alt text when it doesn't load. Two loads of `/spec/` with scripts on, both at 1280px, sometimes draw the top app bar's GitHub link button differently in Chromium: in 2 of 4 such probes. That button is S1's chrome, which G5 reads, and this unit doesn't read why.

## Witnesses

Each mutation was built with the content cache removed, and it failed its row in Chromium:

| Row | Mutation | Rows failed |
| --- | --- | --- |
| SP2 | the `.md` written from the entry's `body` | 1 |
| SP3 | the raw-HTML transform removed | 3 |
| SP4 | the link rewrite removed | 1 |
| SP5 | the tab links removed | 1 |
| SP5 | the head's disclosure open | 1 |
| SP6 | Astro's image rendering, without the site's visitor | 3 |
| SP6 | the light surface removed | 1 |
| SP7 | the button's handler removed | 1 |
| SP7 | an `mx-icon-button` per row | 3 |
| SP8 | the `.md` fetched on load | 1 |
| SP9 | `download` removed | 1 |
| SP10 | the current page's `aria-current` removed | 1 |
| SP10 | the filter matching from a title's start only | 1 |
| SP11 | the 1600px query moved to 16000px | 2 |
| SP12 | the store's stamp on every page | 1 |
| SP13 | `data-pagefind-body` on `<main>`, the wrapper of the columns | 1 |
| SP14 | relative addresses in `llms.txt` | 2 |
| SP15 | the checksum of the entry's `body` in place of the `.md`'s | 1 |
| SP16 | `.spec-toolbar > :not(:defined) { display: none }` | 4 |

- **SP15:** the copy's manifest gives the `sha256` of each page's `.md` itself, and its `contentFile` isn't in the repository. So the witness hashes the entry's body, which lacks the file's last newline.
- **SP16:** the toolbar's elements are held by their declarative shadow roots, not by a container of the site's. The witness hides them until they are defined.

## Measurement

|  | Before S2, `d82806953` | After |
| --- | --- | --- |
| The site's output | 29 files, 1,836,266 B | 293 files, 32,285,836 B |
| Pagefind's index | 20 files, 640,942 B | 119 files, 1,694,385 B |
| The build, cold and warm | 4.1 s and 3.5 s, serializing 6 pages in 1.9 s | 33.3 s and 33.2 s, serializing 85 pages in 30.5 s |

| Page                               | HTML      | gzip -9  |
| ---------------------------------- | --------- | -------- |
| `spec/styles/typography/`          | 492,946 B | 46,883 B |
| `spec/components/navigation-rail/` | 356,042 B | 34,598 B |

The spec entry, `_astro/spec-entry.*.js`, is 30,362 B, or 7,985 B with gzip -9. The spec pages share its chunk: each page's own script is a 33 B module that imports it.

## The remediation of the feature proof

The implementer's remediation of [the feature proof](../reviews/site-spec-1/feature-proof-claude.md) at `838fca185`, with the architect's amendment of `RD-162` and the plan at `d28364819` merged. [Runs](checks/remediation-runs.txt).

- **reviewer-1, the site's lint before Astro syncs.** `src/content.config.ts` imports `defineCollection` from `astro/content/config`, a public export of `astro`. That is the module whose type `astro:content`'s declaration re-exports, and whose function `astro:content`'s runtime, `astro/content/runtime`, wraps with a refusal of `type: 'live'`, which the collection doesn't have. Its type no longer depends on `.astro/`. With `packages/site/.astro` moved away, `just lint` failed at `838fca185` with CI's error at `11:51`, and now exits 0. So does `tsrs`. The tests' build writes `.astro` again, and reads the collection as before: the site's whole suite passes.
- **reviewer-4, SP1's files.** `specFiles` lists every entry under `/spec/` that isn't a directory, not only `.md`, `.json` and `index.html`. Today's build writes no other file there, so SP1's expected list is unchanged. Witness: a route `src/pages/spec/x.txt.ts`, which writes `/spec/x.txt`, fails both route cases of the new SP1, for the site and for the fixture copy. SP1 as at `838fca185`, run beside it, passes both.
- **reviewer-3, the addresses' schemes (`RD-162` property 3, amended).** `drawCopy` in `src/spec/markdown.ts` visits the article's `<a>` and `<img>`. It resolves each `href` and `src` with `URL.parse` against the page's own address, `spec/<address>/` under the site's base. A link whose scheme isn't `http:` or `https:` is replaced by its children, and such an image by its alt text. The rule is in the hast because a link reference's definition and an autolink also become an `<a>` there. `specHastPlugins` takes the site's root address, which `astro.config.ts` makes from the `site` and `base` that it gives Astro. The fixture copy page has the plan's links and images, and an `https:` link and image. SP3's new row is _should draw a link or an image only at an http or https address_. Witness: the transforms as at `838fca185` fail it in Chromium, Firefox and WebKit, and fail the existing row _should draw no element from it but its line break_, whose count of `javascript:` links now sees them.
- **reviewer-2, SP17.** A row in `spec-page.node.test.ts` opens `components/navigation-rail` at 599px. It takes each token table wider than `.spec-article`, and reads four things: the table's parent holds it alone and is narrower than it; the parent's `scrollLeft`, set to 40, is 40; the first cell moves 40px; and the document's `scrollWidth` equals its `clientWidth`. Witness: `.table-scroll` at `overflow-x: visible` fails it in Chromium, Firefox and WebKit.
- **Unmutated:** `spec-rendering`, `spec-page` and `spec-files` pass in three engines, 201 tests. The site's whole suite passes in Chromium, 11 files and 296 tests. `just lint` and `just typecheck` in `packages/site` pass, and so do `aube exec oxfmt --check` from the root and `git diff --check`.

## Not read

- Whether GitHub Pages serves `.md` files as `text/markdown`, which the report reads after S7.
- `verify` on the branch's head, which the pull request gives.

## Issues

- **#190's description** says that the section shows every component's tokens with their references and replacements. `RD-162` makes it a rendered page and a Markdown file for each page of the spec copy, with `llms.txt` and a manifest, so the description no longer holds.
- **The top app bar's GitHub link button** draws differently between two loads with scripts on in Chromium, as SP16's reading says. It may be a finding on S1's chrome.
