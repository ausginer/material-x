# The API reference's list of packages as a page of the site

**Status: decided as [`repo:RD-242`](../decisions/RD-242.md), with no question open.** Written by the architect on 2026-12-24, on the coordinator's task for #1080, on `repo/site-api-list-1` from `origin/main` at `d1589f5ee`. The implementer continues on this branch, and the plan and its implementation share one pull request.

**Amended 2026-12-25 by the architect,** on the [feature proof](../reviews/site-api-list-1/feature-proof-claude.md) of #1089. For `reviewer-1`, _Approach_ says what Storybook's _Reference/API_ page tells a reader of each source. For `reviewer-2`, _Rows_ says that no row reads the heading's smaller size, and why.

## What a visitor sees change

- **_API_ in the top bar or the footer** opens a page with the site's bar, rail, colours and fonts, in place of an unstyled list. It has three cards: material-x, core and box-quad.
- **material-x's card** opens the Components page. Today its link opens a page that says the section is reserved.
- **A package's Typedoc pages** look as they do today, with one more link, _All packages_, in the header. On a phone it is in Typedoc's menu.
- **The site's search** finds the page.

## Readings

- **`/api/` and `/api/material-x/`** are written by `.scripts/docs/docs-api.ts`, which `docs-build` and `docs-dev` run. Typedoc writes `/api/core/` and `/api/box-quad/`.
- **What links them:** the site's top bar and footer and Get started's _API_ card link `/api/`. Storybook's _Reference/API_ page (`packages/material-x/src/reference/api.mdx`) links the three sections. box-quad's README links `/api/box-quad/`.
- **From Typedoc back to the site:** no link, read on the live pages of core and box-quad.
- **Typedoc's `navigationLinks` option** puts a link on every page, nested ones included. The header shows it at 1280px and 800px. At 600px and 375px the header hides it, and the page's menu shows it ([readings](checks/typedoc-links.txt), [probe](probes/typedoc-links.mts.txt), in Chromium).

## Approach

- **The page** is `src/pages/api/index.astro`, with a new section `api`, labelled _API_ in search results. The site's build writes `dist/api/index.html`, and Typedoc then adds its directories beside it, so `docs-build` keeps its order.
- **The cards are those of Get started's _Next_:** `mx-link-card`, an icon, the name and a line of text. The site already has the pattern for a few links to its parts, and Material suggests cards in place of a list in larger windows ([lists](../../m3-spec/pages/components/lists.md)). The two pages share the styles, and don't copy them.
- **The names and the lines** come from `readPackages()`. material-x's line adds that each component has its own page.
- **The first sentence** is _"The TypeScript reference of the ydinjs packages, generated from their source."_ A second one says that Material X's elements are documented on their component pages.
- **The icons are ones that the icon font holds,** such as `widgets`, `extension` and `data_object`, so the unit doesn't write the font.
- **`navigationLinks`** goes into the `typedoc.json` of core, box-quad and drag, whose section then has it from its first day. The address is `/material-x/api/`, because Typedoc writes the option's text unchanged on pages at every depth, so a relative address can't work.
- **`docs-api.ts` is deleted,** with its two calls in the `Justfile` and the comments that name it. `docs-dev` then has no list at `/api/`, and its Storybook links each section directly.
- **`api.mdx`** links the component pages for material-x, and no longer says that a section is reserved or that Storybook is the canonical reference. It says of each source only what that source has: the component pages have a playground, tokens, accessibility notes and, on some, variants, and Storybook's pages have the tables of each element's attributes, slots, CSS parts, CSS custom properties and events. The second sentence of `/api/` stays general, because each component page links Storybook.

## Rows

| Row | Property of `RD-242` | Read by |
| --- | --- | --- |
| AL1 | 1 and 2: with scripts disabled, the page has its heading, the chrome's links and three links with their names and addresses. No navigation item is selected. At 320px, 840px and 1280px nothing scrolls sideways | The site's rows. The page joins `SECTION_PAGES`, which gives it the chrome's rows |
| AL2 | 1: a search for _box-quad_ finds the page, with the label _API_ | The site's rows |
| AL3 | 3 to 5: `docs-smoke` loads both sections, which it finds from the list | `docs-smoke` |

**Witnesses,** each a mutation that fails its row:

- **AL1:** one card removed; a card's address changed.
- **AL2:** the page without its section.
- **AL3:** the script's present pattern for the sections kept; box-quad taken out of `docs-build`'s project list; `navigationLinks` taken out of one `typedoc.json`.

**No row reads the heading's smaller size under 600px.** At the display size in a 320px window, _reference_ passes the heading's box by 11px in Chromium and Firefox, and fits it in WebKit ([proof](../reviews/site-api-list-1/feature-proof-claude.md)). The page's margin there is 24px, so the word stays in the window, nothing is cut and nothing scrolls. The rule keeps the margin even, which is a matter of looks. A row for it would measure a word in one font, would find nothing in WebKit, and would guard no property of `RD-242`. AL1's rows at 320px read only that nothing scrolls sideways, with the rule or without it.

**A feature proof is asked for,** because the unit changes what the gate checks.

## Costs

- One more page in the site's build and in `docs-smoke`, and one stub less.
- No new dependency, font file or script for the other pages. The page loads `mx-link-card`, which Get started already does.
- `/api/material-x/` answers with the site's _Page not found_.

## Where it meets the other site units

| Unit | Where they meet | Order |
| --- | --- | --- |
| #1066, descriptions and link previews | Its rows ask every page for a description | **#1066 first.** This branch merges `main` after it, and the page's description is its first sentence (`RD-240` property 2). The work can start before |
| #1082, spelling | Home's line for drag is that unit's. This page's own text is American from the start | Either |
| #1073, the headings' font | The page's heading takes the shared style | Either |
| #1078, motion | It changes the top bar's dark switch, and this unit doesn't change the bar | Either |
| #1061, #1071, #1079, #1081 | None. The page has no code, table, image or swatch, and names no new icon | Either |

## Not read

- Firefox and WebKit, for Typedoc's link.
- The composed output with the new page. AL3 reads it.
