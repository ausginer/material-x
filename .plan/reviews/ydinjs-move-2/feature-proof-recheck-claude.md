# Recheck of the site's move to `ydinjs.ausginer.com` (#1270, A2 of #1212)

**Verdict at `ef6474eab`: proved. Nothing holds the merge.** The five redirects of [`repo:RD-276`](../../decisions/RD-276.md) property 8 work in Chromium, Firefox and WebKit, and the merge of `main` is right. One finding, a line of a record (C).

**Read at** `ef6474eab`, for what changed since the [feature proof](feature-proof-claude.md) at `e72094053`: `90457f11f` to `dfa2b035c`, and the merge. **Contract:** property 8, and rows A-8 to A-10 of the [plan](../../ydinjs-site-1/ydinjs-site-plan.md#the-answers-to-the-feature-proof-of-a2).

**`verify`** passed on this head in Chromium (52804109487), and in a full run that this recheck started by hand (52804373433).

**Not covered:** the live site after the merge, which the plan gives to the implementer; real Safari; and the review of #1258 and #1273 themselves, of which only the addresses were read. The change has no visual row and no baselines proposal.

## The earlier findings

- **reviewer-1: closed.** Property 8 names the five addresses that lead on and the ones that are given up, and the code does what it says.
- **reviewer-2: closed, with the coordinator's check still to make.** The live sitemap equals the fixture, read twice today, last at 18:25 UTC. The plan has it compared again just before #1270 is armed.

## Findings

#### recheck-1 (C): the report of #1258 names an address that gives 404 after this merge

- **Current behavior.** [`ydinjs-colors-report.md`](../../ydinjs-site-1/ydinjs-colors-report.md), under _To look at the pages_, says to open `http://localhost:4321/material-x/projects/drag/`. The site's base is now `/`, so the page is at `/projects/drag/`. The recipe's own comment in the `Justfile` was corrected in the merge.
- **Why it is a problem.** Someone who follows the report gets the page for an unknown address. No visitor and no check is concerned.
- **Required property.** The instruction names the address that the recipe serves.
- **It doesn't hold the merge.**

## What holds

- **Every address of the plan leads to its page.** The 115 earlier redirects are the same bytes as the ones that were proved. The five new ones open their real pages with the query and the fragment, without the last slash and with scripts disabled, and Back leads to the page before. An address of Storybook with `?path=` opens that entry.
- **What property 8 gives up** gives 404.
- **No page links a redirect,** and none is in the sitemap or the search.
- **The merge.** Both sides of the two conflicts are kept. Nothing of `main`'s five commits is lost.
- **The pages and rows of #1258 and #1273** have the new addresses. No row of the site opens an old address, except the ones that test the redirects.
- **PL-7 and SP13,** which reached a time limit in the implementer's run, pass in both runs on GitHub.

## Mutations

**Repeated in the three engines,** with the same rows failing in each: the five left out, the query dropped, the fragment dropped, an entry added with `pushState`, no refresh, no link, no canonical address, one in the sitemap, and one in the search. **Added there:** `location.assign` after the load event, and a redirect to another page.

To save runs on the loaded machine, most of them share a run, each at another of the five addresses, because each address has its own rows. So those were seen at one address and not at all five.

**Repeated in Chromium alone:** A-1 to A-5, because their redirects haven't changed since the proof repeated them in the three engines, and A-10, because `docs-smoke` runs only there.

**Read from the implementer's record alone:** none for A-8 to A-10. A-6 and A-7 weren't repeated, because their part of the rule is the same; A-7's check ran in `docs-smoke`.

## For the pull requests that merge after this one

The plan names #1205, #1178 and #1275 as having rows with old paths. #1286 is another: it opens `spec/…` in three places, which would pass through the redirects without a conflict.

## Evidence

[Readings](checks/recheck-readings.txt), and the probes for the [real pages](probes/copy-addresses.ts), the [built output](probes/scan-links.mjs) and the [mutations](probes/mutate-recheck.mjs).
