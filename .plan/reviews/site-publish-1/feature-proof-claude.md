# Feature proof of the site at the Pages root (#1054), in part

**Status: in part, stopped for a restart of the container. No blocking finding so far. The head isn't accepted yet:** the local Chromium run of the affected files and the mutations in the three engines are left, as [_What is left_](#what-is-left) says.

- **Read at** `014c5a6e0`, on `repo/site-publish-1`, 2026-12-24.
- **Against** `repo:RD-235`, `repo:RD-236` and the [plan](../../site-publish-1/site-publish-plan.md) (PB1 to PB7). The [report](../../site-publish-1/site-publish-report.md) was read as a claim.
- **Evidence:** [readings](checks/readings.txt) and [probes](probes/), and `verify`'s full run 51395238875 on this head.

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

## What holds

- **The artifact.** The one that CI's run built has the site at its root, `storybook/` and `api/`. I served it at `https://ausginer.github.io/material-x/` in Chromium, with Pages' own rules: a 301 to a directory's slash that keeps the query, which I read on the live site, and `404.html` with the status 404 at every depth.
- **Links.** Of 41361 links in all its HTML and Markdown files and `llms.txt`, the API reference's inner pages included, none is dead and none needs the redirect.
- **Old addresses.** Storybook's 292 ids are those of the live one. `?path=` opens the same page with its query, theme, `args` and `full`, also percent-encoded, after `index.html`, with `path` second, and without the base's slash. Back leads to the page before. With a fragment that the page doesn't have, Back can need two presses. Storybook opened directly does the same, so the redirect isn't the cause.
- **404 pages.** `/nope`, `/nope/deep/er/`, `/storybook/nope`, `/api/nope`, `/index.json` and the old `/iframe.html?id=…` draw the site's page with its styles, fonts and elements.
- **The board's step.** A refusal, a failure half way and a request that never ends each leave the step green, with one warning and the committed reading. The last one takes 62 s. The star count is empty with a refused token.
- **The workflow.** `docs` keeps `contents: read`, which its new steps need. `deploy` keeps its permissions, its order and its condition, and publishes only from `main`. In a run where both reads time out, the job adds 2 min to its longest 4 min 37 s, under its limit of 10.
- **Firefox and WebKit,** unmutated, from run 51395238875: `publish` (16 of 16), `output`, `roadmap`, `home`, `components` and `chrome` pass in both jobs, and in `chromium`'s.
- **The merge with `main`.** It merges cleanly with `458ef2d87` and with `2461bf4ea`. On the merge with `458ef2d87`, `docs-build` passes and `docs-smoke` passes 410 of 410 pages. A first `docs-build` failed on a 30 s limit in the site's snapshot, at a machine load near 100.
- **Baselines.** The unit changes no visual baseline, and there is no proposal to inspect.

## Mutations

- **Repeated in the three engines:** none yet.
- **Read from the implementer's Chromium record:** all of the report's, for PB1, PB2, PB3 and PB7.

## What is left

1. The affected files, unmutated, in Chromium: `publish`, `output`, `roadmap` and `home`.
2. In the three engines, one at a time, on `publish.node.test.ts`:
   - the redirect removed;
   - the redirect after Home's load, with `replace` and with `assign`;
   - `assign` in the head, which the report says no row can fail;
   - `overflow-wrap: anywhere` back on the chart's labels, and `grid-template-columns` removed;
   - `align-content: start` removed from the roadmap's cards.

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
