# The site at the root of GitHub Pages: S7, the last unit of v1

**Status: decided as [`repo:RD-235`](../decisions/RD-235.md) and [`repo:RD-236`](../decisions/RD-236.md), with no question open. An implementer can start.** Written by the architect on 2026-12-23, on the coordinator's task for #54, on `repo/site-publish-1` from `origin/main` at `9f9e94be3`. The implementer continues on this branch, and the plan and its implementation share one pull request.

## The answer in short

- **Nothing that v1's records ask for is missing except S7 itself.** S1 to S6 have merged, and the owner's eight findings are closed (#848 to #855). The built site has 113 pages. Each loads with no error, and the only links that don't resolve are those to `/storybook/` and `/api/`, which S7 creates.
- **One thing would be wrong on the day it goes live:** the roadmap. Its reading is of 2026-12-13, and four components that are being built have no entry. S7 repairs it, and the deploy then keeps the reading fresh (`RD-236`).
- **No component that isn't built has to be there first.** 30 of Material's 36 are available. The other six have a placeholder and their status, and no page of the site uses one.
- **#765, #689, #242 and #55 come after.**
- **The owner's merge is the launch.** S7 changes `.github/`, so its pull request is his to merge (`coordinator.md` §Arm a pull request).

## What visitors get

| Address | Before S7 | After S7 |
| --- | --- | --- |
| `https://ausginer.github.io/material-x/` | Storybook | The site's Home |
| `…/material-x/?path=/docs/button-regular--docs` | That Storybook page | The same page, at `/storybook/` |
| `…/material-x/storybook/` | Not found | Storybook, whole |
| `…/material-x/api/` and below it | The API reference | The same |
| `…/material-x/components/`, `/spec/`, `/roadmap/`, `/get-started/` | Not found | The site's pages |
| `…/material-x/llms.txt`, `/sitemap.xml` | Not found | The files for agents and for crawlers |

## Readings

In [`readings.txt`](checks/readings.txt), with the [probes](probes/README.md), in Chromium alone:

- **The site as built:** 113 pages with no error, no sideways scroll at 1280px, and one `<h1>` each.
- **The composition, tried:** the site at the root, Storybook built for `/storybook/` and the API reference at `/api/`. 410 of 410 pages load from an origin that isn't a secure context, as `docs-smoke` opens them. The redirect opens the right Storybook page and keeps its theme.
- **Three links break in it:** those of Storybook's _Reference/API_ page to the API reference. `withDocsBase` in `.storybook/docs/paths.ts` puts them under Storybook's own base.
- **GitHub Pages serves `.md` as `text/markdown; charset=utf-8`,** read on two other sites that it hosts. That answers the note of the [review of S2](../reviews/site-spec-1/feature-proof-claude.md). The site's own files are read once they are deployed.
- **The `docs` job** takes about 2 min 20 s of a limit of 5 min. The site adds material-x's build, its own and 113 pages of `docs-smoke`.

## What v1 still lacks

| Gap | Holds S7? | Where it goes |
| --- | --- | --- |
| The site isn't deployed, Storybook is at the root, and there is no redirect and no `sitemap.xml` (`RD-139` property 10) | It is S7 | `RD-235` |
| The roadmap's reading is ten days old: _Now_ holds the theme picker, which has shipped, and the map says that nothing is in progress | Yes | S7, `RD-236` and P5 |
| Date pickers, time pickers, side sheets and the carousel are in progress on the board and have no entry, so the site says _Not started_. The FAB menu and the toolbars have none either | Yes | S7, P5 |
| The API reference's pages call Storybook the canonical documentation, and Get started's _API_ card promises _"Properties, events, slots, CSS."_, which `/api/` doesn't hold | Yes, a few words | S7, P6 |
| On Home, the size chart breaks its label into _checkbo_ and _x_ from about 1280px. On `/roadmap/`, some issue links are up to 53px high beside others of 30px, from 840px | No. S7 takes both, because each is small and is on a page that every visitor sees first | S7, P7 |
| No page has a `<meta name="description">` or a preview for a shared link | No. No record asks for one, and a search engine takes its excerpt from the text | An issue, proposed below |
| The published version's documentation apart from `main`'s (#765) | No. material-x has no release, and Home and Get started say so. `@ydinjs/box-quad` 1.0.0 is on npm, and its API reference already describes `main` today | Due with material-x's first release. The root can then hold the released version and another path `main`'s, so no address of S7 has to move |
| Storybook's `.mdx` pages (#689) | No. Every component page links one, and `RD-235` keeps them all | #689, now that the site exists |
| A page with the accessibility checks (#242) | No. Each component page has its accessibility notes | #242 |
| Documentation and examples (#55) | No. Get started and the component pages cover the first use | #55 |
| Date pickers, time pickers, bottom sheets, side sheets, the carousel and the FAB menu aren't built | No. Every component of `repo:RD-110`'s set has merged | Each one's issue. Its page and tile appear with it |
| #1000 and #1027, two faults of the site's tests | No. A visitor sees neither | #1001 is armed for #1000 |
| The hero's row of shapes | No. It is outside v1 (`repo:RD-108` property 5), and Home keeps its room | The owner's |

## What S7 builds

`RD-235` and `RD-236` state the properties. The plan adds three, which no decision needs:

- **P5. The roadmap's entries are current at the merge.** `roadmap.json` has an entry for each of #936 (`components/date-pickers`), #937 (`components/side-sheets`), #938 (`components/carousel`), #939 (`components/time-pickers`), #883 (`components/fab-menu`) and #882 (`components/toolbars`), with the icon that `src/components/icons.ts` gives the page. The committed reading is newly written by the recipe.
- **P6. What the pages say of each other is true.** The API reference's pages name the site's component pages as the components' documentation, and Storybook as their stories. Get started's _API_ card says what `/api/` holds: the TypeScript reference of core and box-quad.
- **P7. Two drawings.** On Home, no label of the size chart breaks inside a word, and a break after a hyphen is allowed. On `/roadmap/`, every issue link has the same height.

**It doesn't build** anything that the table gives to another issue, any change of material-x, or a change of `deploy`, which publishes what `docs` uploads.

## Rows

| Row | Property | Read by |
| --- | --- | --- |
| PB1 | `RD-235` property 2: with `?path=/docs/x--docs&globals=theme:dark#y`, Home requests `/storybook/` with the same query and fragment, draws nothing first, and Back leads to the page before. With no `path`, with `?path=x`, and on `/components/?path=/docs/x--docs`, the page stays | The site's rows, in each engine's job |
| PB2 | `RD-235` property 6: the addresses of `sitemap.xml` are exactly those of the build's HTML files but `404.html` | The site's rows, over the build's files |
| PB3 | `RD-235` properties 1, 4 and 5: every page loads and every link under the base resolves | `docs-smoke` |
| PB4 | `RD-235` property 3: a second `docs-build` leaves no file of the first, and Pagefind's index has no page of Storybook | By hand, in the report |
| PB5 | `RD-236` properties 1 to 3: a run whose recipe fails is green, has the warning, and builds with the committed date | The pull request's run, and one run of the step by hand with the network refused |
| PB6 | P5: no component whose issue is _In progress_ on the board is _Not started_ on `/components/` | By hand on the built page, in the report |
| PB7 | P7: at 320px, 840px, 1280px and 1920px, the chart's labels and the issue links' heights | The site's rows, in each engine's job |

**Witnesses,** each a mutation that fails its row:

- **PB1:** `location.assign` for `location.replace`; the fragment dropped; the test of the leading `/` removed; the script on every page.
- **PB2:** one page left out of the list, and `404.html` put in.
- **PB3:** Storybook built for `/material-x/`; `withDocsBase` as it is at `9f9e94be3`, which leaves three dead links; one component's Storybook id changed; the API reference's links to `../?path=` kept, which only the redirect repairs.
- **PB7:** each repair removed.

**Dated 2026-12-24 by the architect, on `main` at `d44576a9a`:** two of these witnesses are corrected, on the [feature proof](../reviews/site-publish-1/feature-proof-claude.md) of #1054. No property and no row changes, and no work is owed.

- **PB1 (finding feature-proof-4).** `location.assign` in place of `location.replace` can't fail the row. The script runs in the head, and a page that hasn't loaded replaces its entry in the history with either call. The witness is `location.assign` in a task after the page's load, which fails the row in the three engines. The code keeps `replace`, because it says what `RD-235` property 2 asks for.
- **PB7 (finding feature-proof-3).** _Each repair removed_ is wider than P7. The witnesses are `overflow-wrap: anywhere` put back on the chart's labels, and `align-content: start` removed from the roadmap's cards. The third rule, `grid-template-columns: minmax(0, 1fr)` on the chart's items, isn't a repair that P7 needs: without it, no label breaks inside a word and none is over another. It stays, because it keeps a label that is wider than its column in the middle and the bars equally wide. At 1200px, the bar of _checkbox_ would otherwise be 3.2px wider than the others. No row reads that, and a difference that small needs none.

**A feature proof is asked for,** because S7 changes what the gate checks and what is public.

## Order of work

1. **Now, on this branch:** the redirect (PB1), `sitemap.xml` (PB2), P5, P6's card and P7. No open pull request changes these files.
2. **After #963 merges,** the branch merges `main`. Then Storybook's base and its links, `docs-build`, `docs-smoke` and the API reference's pages (PB3, PB4). #963 moves `docs-smoke.ts` and `docs-api.ts` to `.scripts/docs/`.
3. **The workflow** (PB5): `RD-236`'s two steps and the job's limit. The limit is first 15 minutes, and then twice the longest of the pull request's runs, rounded up to a whole minute. The Windows unit adds a job to the same file. The two changes don't depend on each other, and whichever merges second resolves the conflict.
4. **The report,** with the job's times and what the recipe did in each run, and the status sentences of `RD-235` and `RD-236`.
5. **The feature proof,** and then the owner's merge.
6. **After the merge,** the coordinator reads `deploy` and the live addresses of [_What visitors get_](#what-visitors-get), with the type of one of the site's own `.md` files. A fault that visitors meet is undone by reverting the pull request: the next deploy puts Storybook back at the root.

## Stop for the architect if

- the recipe fails in more than one of the first three runs of the `docs` job, because the runners' shared address has used up GitHub's limit. The next step is then the job's token for it, and whether GitHub accepts that token for an organization's public board isn't known;
- the `docs` job takes more than 10 minutes;
- a page of the site or an entry of Storybook fails only in the composition;
- a property can't be met without a change of material-x.

## Issues to propose

- **A description and a link preview for each page of the site,** medium: a search result or a shared link shows no text that the site chose.
- **For the board:** #682, bottom sheets, is _Queued_, and slot `m` has the branch `material-x/bottom-sheets-1`. If that unit runs, its status is _In progress_, and the roadmap follows the board.
- **#765 already applies to one package.** The task says that none is released, and `@ydinjs/box-quad` 1.0.0 is on npm. `/api/box-quad/`, which its README links, describes `main`.

## Not read

- Firefox and WebKit, for the redirect and the composition. PB1 and PB7 run in CI's three engines.
- The `docs` job's time with the site in it, on GitHub's runners.
- Whether the runners' shared address leaves the recipe enough of GitHub's limit. It makes about ten requests.
- The recolouring, the search and the keyboard on the built pages, which S1's, S4's and S6's rows and feature proofs read.
