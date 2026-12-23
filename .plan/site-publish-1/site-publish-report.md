# The site at the Pages root: the implementer's report

Written on 2026-12-23, on `repo/site-publish-1` from `c45856ba2`, for #54, [`repo:RD-235`](../decisions/RD-235.md) and [`repo:RD-236`](../decisions/RD-236.md), against the [plan](site-publish-plan.md). **Steps 1 to 4 of the order of work are done,** on #1054. Steps 2 and 3 are on the merge of `a1e07895d`, which has #963.

## Step 1

- **The redirect** (PB1): `src/home/open-storybook-page.ts`, which the layout puts first in Home's head script. Chromium, Firefox and WebKit parse no more of Home once `location.replace` is called there, so Home gets no body and draws nothing. A scratch probe read that in the three engines, with Storybook's answer held for 3 s.
- **`sitemap.xml`** (PB2): `src/sitemap.ts`, an integration that writes the pages that Astro gives it at the end of the build. It lists 112 addresses, for 113 HTML files with `404.html`.
- **The roadmap** (P5): the six entries, and a reading of 2026-12-23. _Now_ holds #682, #936, #939, #937 and #938. #883 is in _Next_, as the board had it when the reading was written anew in step 2, and #882 has shipped.
- **Get started's _API_ card** (P6): _"The TypeScript reference of core and box-quad."_
- **The two drawings** (P7):
  - The size chart's labels break only after a hyphen. A label that is wider than its column goes past both of its edges, by 1.6px for _checkbox_ at 1200px, in gaps of 8px.
  - A roadmap card that is taller than its content keeps its rows at their heights. It stretched them, and the issue links with them.

## Step 2

- **`just docs-build`** empties `.docs`, builds the site and copies it there, and then builds Storybook into `storybook/` and the API reference into `api/`. Nx builds material-x before the site. Pagefind runs in the site's own build, before the other two parts are there.
- **Storybook's base** is `/material-x/storybook/`. `withDocsBase` gives an address one level above Storybook, which on the dev server is still `/api/`. `.storybook/main.ts` no longer copies `.docs/videos`: nothing writes that folder, no story reads it, and the recipe now empties the folder that held it.
- **The API reference's pages** name the site's component pages as the components' documentation, and Storybook as their stories.
  - Their links to Storybook and to the site are those of the deployed docs. Under `just docs-dev`, where Storybook is at the root and there is no site, they lead nowhere. Until now the two links to Storybook worked there.
- **`just docs-smoke`** takes the base and the site's pages from `sitemap.xml`. After each page it reads the `href` of every element of the page, the host of a material-x link included, and checks each one under the server's base or under the deployed one.
- **Left as it is:** Storybook's _Reference/API_ page, `packages/material-x/src/reference/api.mdx`, still says that _"Storybook remains the canonical component reference"_. The plan builds no change of material-x, and #689 decides which `.mdx` pages go.

## Step 3

- **The roadmap's step** runs the recipe in `packages/site` for at most 60 s. When the recipe fails, the step ends with 0 and a warning, which has the exit status, the date of the reading that the site then shows, and the recipe's output.
- **The star count's step** reads it with the job's token, and leaves `MX_STAR_COUNT` empty when it can't.
- **The job's first two runs on GitHub's runners** passed. In both, the recipe read 26 issues with no credential and no warning, the star count was 8, and 410 of 410 pages passed.

  | Run | Head | The job | The recipe | `docs-build` | `docs-smoke` |
  | --- | --- | --- | --- | --- | --- |
  | 51388493962 | `fa5991f4c` | 3 min 52 s | 11 s | 103 s | 81 s |
  | 51391185410 | `2ed1dc669` | 4 min 37 s | 12 s | 119 s | 98 s |

- **The job's limit** is 10 minutes, twice the longer run rounded up to a whole minute.

## Rows

PB1, PB2 and PB7 are in `packages/site/tests/rows/publish.node.test.ts`, 16 rows. The chart's rows also read 1200px, which the plan doesn't name: there the columns are narrowest, at 49.6px for a label of 52.8px. In Playwright's full Chromium, _checkbox_ broke at 1200px to 1240px and fitted from 1260px by 0.6px. The plan's probe read a break from 1280px in Playwright's headless shell.

**PB3,** in Chromium: 410 of 410 pages pass, with no dead link, in 213 s on a loaded machine. They are the site's 112 pages and `404.html`, Storybook's manager and its 292 entries, and the API reference's index and its 3 sections.

**PB4.** I put a stale file in `.docs`, in its `storybook/` and `api/`, in the site's `dist` and in its `pagefind/`, and ran `docs-build` again. None of the five was left. Pagefind's index has 112 pages, none of them Storybook's or the API reference's.

**PB5,** by hand, with the workflow's two scripts run in a network namespace that has no network: both end with 0. The roadmap's prints the warning, with `getaddrinfo EAI_AGAIN api.github.com`, and leaves the committed reading as it was. The star count's gives an empty `MX_STAR_COUNT`. With the network, it gives 8.

**PB6,** read on the built page: on `/components/`, date pickers, time pickers, bottom sheets, side sheets and the carousel are _In progress_, and the FAB menu, which is _Next_ on the board, is _Not started_. The map has 30 of 36 available and 5 in progress.

**The redirect in the composition,** in Chromium: `?path=/docs/button-regular--docs&globals=theme:dark` opens `/storybook/` with the same query and the title _Button / Regular_, and Back leads to the page before Home.

## Mutations

Each alone, against a build without the snapshot, in Chromium.

| Mutation | Rows that fail |
| --- | --- |
| `location.assign` for `location.replace` | None, see below |
| `location.assign` once Home has loaded | Back leads to the page before; nothing of Home is drawn |
| The redirect once Home has loaded | Nothing of Home is drawn |
| The fragment dropped | The same page of Storybook |
| The test of the leading `/` removed | `/?path=x` stays |
| The script on every page | `/components/?path=/docs/x--docs` stays |
| `roadmap/` left out of the sitemap | PB2 |
| `404.html` in the sitemap | PB2 |
| The chart's labels break anywhere | PB7's chart at 1200px |
| The cards stretch their rows | PB7's links at 840px, 1280px and 1920px |

PB3's mutations, each alone, over nine pages of the composition: Home, `/components/buttons/`, Storybook's manager, two of its docs pages and the API reference's four. The control passes.

| Mutation | What fails |
| --- | --- |
| Storybook built for `/material-x/` | Storybook's manager, on requests that get 404 |
| `withDocsBase` as it was | _Reference/API_, on its three links |
| The title of the button's stories changed, and with it the id | `/components/buttons/`, on its link to Storybook |
| The API reference's links to `../?path=` kept | `api/` and `api/material-x/`, on a link that only the redirect repairs |

**The plan's first witness can't fail its row.** By the HTML standard, `location.assign` replaces the history's entry when the page that calls it hasn't loaded and has had no press of the visitor's. A script in the head always meets that, so the two calls do the same there. The code keeps `replace`, which says what `RD-235` property 2 asks for. The second mutation shows that the row reads the history.

## Verification

- The site's whole suite in Chromium, `just test --project rows`: 24 files and 824 rows pass, in 14 minutes on a loaded machine. An earlier run failed two rows. One was PB1's own, since rewritten. The other was G9's search for _shipped_, whose wait of 1 s ran out at a load average near 60. It passed alone right after, and in the final run.
- On the merged tree, `publish`, `roadmap` and `chrome` in Chromium: 3 files and 126 rows pass.
- `fmt`, `lint` and `typecheck` are clean in `packages/site`. The root's `typecheck` passes, and `oxfmt`, `oxlint` and `eslint` are clean on the changed files outside the packages.

## Not read

- Firefox and WebKit, for the rows: CI's jobs run them once the pull request opens.
- The deployed addresses, which the coordinator reads after the merge.
