# The site at the Pages root: the implementer's report

Written on 2026-12-23, on `repo/site-publish-1` from `c45856ba2`, for #54, [`repo:RD-235`](../decisions/RD-235.md) and [`repo:RD-236`](../decisions/RD-236.md), against the [plan](site-publish-plan.md). **Step 1 of the order of work is done.** Steps 2 to 4 wait for #963.

## Step 1

- **The redirect** (PB1): `src/home/open-storybook-page.ts`, which the layout puts first in Home's head script. Chromium, Firefox and WebKit parse no more of Home once `location.replace` is called there, so Home gets no body and draws nothing. A scratch probe read that in the three engines, with Storybook's answer held for 3 s.
- **`sitemap.xml`** (PB2): `src/sitemap.ts`, an integration that writes the pages that Astro gives it at the end of the build. It lists 112 addresses, for 113 HTML files with `404.html`.
- **The roadmap** (P5): the six entries, and a reading of 2026-12-23. _Now_ holds #682, #936, #939, #937 and #938. #883 is in _Later_, because it is _Waiting on owner_, and #882 has shipped.
- **Get started's _API_ card** (P6): _"The TypeScript reference of core and box-quad."_
- **The two drawings** (P7):
  - The size chart's labels break only after a hyphen. A label that is wider than its column goes past both of its edges, by 1.6px for _checkbox_ at 1200px, in gaps of 8px.
  - A roadmap card that is taller than its content keeps its rows at their heights. It stretched them, and the issue links with them.

## Rows

PB1, PB2 and PB7 are in `packages/site/tests/rows/publish.node.test.ts`, 16 rows. The chart's rows also read 1200px, which the plan doesn't name: there the columns are narrowest, at 49.6px for a label of 52.8px. In Playwright's full Chromium, _checkbox_ broke at 1200px to 1240px and fitted from 1260px by 0.6px. The plan's probe read a break from 1280px in Playwright's headless shell.

PB6, read on the built page: on `/components/`, date pickers, time pickers, bottom sheets, side sheets and the carousel are _In progress_, and the FAB menu is _Not started_. The map has 30 of 36 available and 5 in progress.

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

**The plan's first witness can't fail its row.** By the HTML standard, `location.assign` replaces the history's entry when the page that calls it hasn't loaded and has had no press of the visitor's. A script in the head always meets that, so the two calls do the same there. The code keeps `replace`, which says what `RD-235` property 2 asks for. The second mutation shows that the row reads the history.

## Verification

- The site's whole suite in Chromium, `just test --project rows`: 24 files and 824 rows pass, in 14 minutes on a loaded machine. An earlier run failed two rows. One was PB1's own, since rewritten. The other was G9's search for _shipped_, whose wait of 1 s ran out at a load average near 60. It passed alone right after, and in the final run.
- `fmt`, `lint` and `typecheck` are clean in `packages/site`.

## Not read

- Firefox and WebKit, for the rows: CI's jobs run them once the pull request opens.
- PB3, PB4 and PB5, which belong to steps 2 and 3.
