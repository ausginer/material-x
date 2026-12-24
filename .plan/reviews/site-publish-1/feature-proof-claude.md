# Feature proof of the site at the Pages root (#1054)

**Status: complete, with no blocking finding. The accepted head is `debd522d9`, whose code is `014c5a6e0`.** Of the four findings, none blocks: feature-proof-1 and feature-proof-2 are with an architect already, and feature-proof-3 and feature-proof-4 are new.

- **Read at** `014c5a6e0`, on `repo/site-publish-1`, 2026-12-24. The Chromium run and the mutations are at `debd522d9`, which adds only records to it.
- **Against** `repo:RD-235`, `repo:RD-236` and the [plan](../../site-publish-1/site-publish-plan.md) (PB1 to PB7). The [report](../../site-publish-1/site-publish-report.md) was read as a claim.
- **Evidence:** [readings](checks/readings.txt), [mutations](checks/mutations.txt) and [probes](probes/), and `verify`'s full run 51395238875 on `014c5a6e0`.

## Findings

### A change of the board can fail the `docs` job of every run (feature-proof-1, tier B, not blocking)

- **Current behavior.** The `docs` job now builds from the board as it is at that moment. The site's build fails when a page names an icon that the committed font doesn't hold. The font holds the icons that the pages named when it was last written. Two entries of `roadmap.json` have icons outside it: #659 Dialogs (`web_asset`) and #521 Navigation rail (`view_sidebar`). They aren't drawn today, because eight and twelve entries shipped after them and the page shows six.
- **Reproduction.** With #659 reopened and _In progress_, or #521 reopened and _Not urgent_, the recipe's rules accept the reading, and the build exits with 1. With the reading unchanged it exits with 0.
- **Why it is a problem.** The recipe succeeds, so the fallback to the committed reading doesn't apply. `docs` then fails in every pull request, in the merge queue and on `main`, with no change of the repository, and nothing deploys until someone commits a new font or moves the issue on the board. Before this pull request, a new reading came in a diff, and that diff's own run failed instead. The next `just fonts` leaves out the icon of every entry that isn't drawn then, so the two entries aren't the only possible ones.
- **Required property.** A state of the board that the recipe accepts doesn't fail the `docs` job. `RD-236` says that a failure of the recipe never fails it, and doesn't say what a reading that the build refuses does. That is the architect's call.
- **Not blocking,** because it needs one of the two issues to be reopened, and today's board builds.

### An older commit can deploy over a newer one (feature-proof-2, tier A, there before this pull request, not blocking)

- **Current behavior.** `deploy` runs one at a time, in the order in which the `docs` jobs end, and compares no commits. The merge queue can land two commits within seconds. In 4 of the last 100 deployments, the older commit deployed after the newer one, 4 s to 2 min 28 s later. The latest is `46329d5ca` after `a260ad349`, on 2026-12-23, and both jobs succeeded.
- **Why it matters here.** If the commit before this one on `main` deploys after it, Storybook is back at the root, and `/storybook/` and the site's pages get 404, until the next deploy. It is unlikely: the `docs` job of a commit without the site takes about 2 min 20 s, and this one's 4 min 37 s. If the commit after this one is overtaken, the site is only a commit behind.
- **Required property.** The commit that Pages serves is never older than one that it has served.

### No row reads one of the size chart's two repairs (feature-proof-3, tier C, not blocking)

- **Current behavior.** `.size-chart li` has `grid-template-columns: minmax(0, 1fr)`. Without it, all 16 rows of `publish` pass in the three engines.
- **What it does.** At 1200px, _checkbox_ is wider than its column. Without the rule, the label passes the column by 3.2px on the right alone, and its bar is 52.8px wide beside bars of 49.6px. With it, the label passes by 1.6px on each side, and the bars are equal.
- **Why it is a problem.** The plan's witness for PB7 is _each repair removed_, and this one fails nothing. The report's mutations don't list it.
- **Required property.** P7 holds with and without the rule: no label breaks inside a word, and none is over another. Either equal bars are a property that a row reads, or the plan's witness is wider than P7.

### The plan's first witness for PB1 can't fail its row (feature-proof-4, tier C, on the plan, not blocking)

- **Current behavior.** The plan names `location.assign` for `location.replace` as a witness. In the head, all 16 rows pass with it in the three engines, and Back leads to the page before, also after a real press on a link and after a typed address.
- **Why.** A page that hasn't loaded replaces its history entry with either call, as the report says. The report is right, and the plan is wrong.
- **The row does read the history.** With `assign` in a task after the load, it fails in the three engines.

## What holds

- **The affected files, unmutated, in Chromium:** `publish`, `output`, `roadmap`, `home`, `chrome` and `components` pass, 392 of 392 rows.
- **The size chart between the rows' widths:** at every fourth pixel from 320px to 1920px, in the three engines, no label breaks inside a word and none is over another.
- **The artifact.** The one that CI's run built has the site at its root, `storybook/` and `api/`. I served it at `https://ausginer.github.io/material-x/` in Chromium, with Pages' own rules: a 301 to a directory's slash that keeps the query, which I read on the live site, and `404.html` with the status 404 at every depth.
- **Links.** Of 41361 links in all its HTML and Markdown files and `llms.txt`, the API reference's inner pages included, none is dead and none needs the redirect.
- **Old addresses.** Storybook's 292 ids are those of the live one. `?path=` opens the same page with its query, theme, `args` and `full`, also percent-encoded, after `index.html`, with `path` second, and without the base's slash. Back leads to the page before. With a fragment that the page doesn't have, Back can need two presses. Storybook opened directly does the same, so the redirect isn't the cause.
- **404 pages.** `/nope`, `/nope/deep/er/`, `/storybook/nope`, `/api/nope`, `/index.json` and the old `/iframe.html?id=…` draw the site's page with its styles, fonts and elements.
- **The board's step.** A refusal, a failure half way and a request that never ends each leave the step green, with one warning and the committed reading. The last one takes 62 s. The star count is empty with a refused token.
- **The workflow.** `docs` keeps `contents: read`, which its new steps need. `deploy` keeps its permissions, its order and its condition, and publishes only from `main`. In a run where both reads time out, the job adds 2 min to its longest 4 min 37 s, under its limit of 10.
- **Firefox and WebKit,** unmutated, from run 51395238875: `publish` (16 of 16), `output`, `roadmap`, `home`, `components` and `chrome` pass in both jobs, and in `chromium`'s.
- **The merge with `main`.** It merges cleanly with `29c2de1b7`, `main`'s head at the end of this review.
  - Both sides change `verify.yml` and the root's `Justfile`. Merged, `verify` needs and checks both `windows` and `docs`, and `docs` keeps its new steps and its limit.
  - On that merge, `publish`, `output`, `roadmap` and `home` pass in Chromium, 122 of 122 rows, with `main`'s new rows for forced colours.
  - `docs-build` and `docs-smoke` ran on the earlier merge with `458ef2d87`: 410 of 410 pages pass. A first `docs-build` failed on a 30 s limit in the site's snapshot, at a machine load near 100. They didn't run on the merge with `29c2de1b7`.
- **Baselines.** The unit changes no visual baseline, and there is no proposal to inspect.

## Mutations

**Repeated in the three engines,** each alone on `publish.node.test.ts`, with the same result in each engine:

| Mutation | Rows that fail |
| --- | --- |
| The redirect removed | The same page of Storybook; Back leads to the page before; nothing of Home is drawn |
| `replace` in the load event | Nothing of Home is drawn |
| `assign` in the load event | Nothing of Home is drawn |
| `assign` in a task after the load event | Back leads to the page before; nothing of Home is drawn |
| `assign` in the head | None: finding feature-proof-4 |
| `overflow-wrap: anywhere` back on the chart's labels | PB7's chart at 1200px |
| `grid-template-columns` removed from the chart's items | None: finding feature-proof-3 |
| `align-content: start` removed from the roadmap's cards | PB7's links at 840px, 1280px and 1920px |
| `404.html` in the sitemap | PB2 |

**Read from the implementer's Chromium record:** the fragment dropped, the test of the leading `/` removed, the script on every page, `roadmap/` left out of the sitemap, and PB3's four.

## To read on the live addresses after the merge

1. **The deployment's commit.** The newest `github-pages` deployment is of `main`'s newest pushed commit, and its `deploy` job is the last one that ran. If an older commit's ran last, finding feature-proof-2 has happened, and `verify` started by hand on `main` deploys the newest again.
2. **The `docs` job of the push's run** has no _Roadmap_ warning, and gives `MX_STAR_COUNT` a number.
3. **After 10 minutes,** which is how long Pages lets a browser keep a page:
   - `/material-x/` is Home, with the star count;
   - `/material-x/?path=/docs/button-regular--docs&globals=theme:dark` opens that page at `/storybook/`, dark, and Back leads to the page before;
   - `/material-x?path=/docs/button-regular--docs`, without the slash, does the same;
   - `/storybook/`, `/api/` and `/api/box-quad/` answer 200;
   - `/roadmap/` has the date of the deploy, and _Now_ has what the board has in progress;
   - `/nope/deep/` answers 404 with the site's page, drawn with its styles;
   - `/llms.txt`, `/sitemap.xml` and `/spec/components/buttons.md` answer 200, the last as `text/markdown; charset=utf-8`;
   - the search on Home finds _buttons_, and its first result opens.
