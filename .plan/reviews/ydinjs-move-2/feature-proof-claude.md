# Feature proof of the site's move to `ydinjs.ausginer.com` (#1270, A2 of #1212)

**Verdict at `e72094053`: proved, with one question for the architect before the merge.** Each of the old site's 117 addresses leads to its page, in Chromium, Firefox and WebKit. Two findings, both on the plan and none on the code. `reviewer-1` is the question: addresses that have worked at the new domain since the owner's steps stop working. `reviewer-2` is a check to make just before the merge.

**Read at** `e72094053`, against the merge base `413bec902`. **Contract:** A2 in the [plan](../../ydinjs-site-1/ydinjs-site-plan.md), with rows A-1 to A-7, and [`repo:RD-276`](../../decisions/RD-276.md). The implementer's note in the plan was read as a claim.

**Scope.** The source, the scripts and the rows that the diff changes, a clean build, the old address simulated with GitHub's redirect, and the live site as it is before the merge. **Not covered:** the live site after the merge, which the plan gives to the implementer; how the longer addresses look, which the owner reads on the built site; real Safari; and 95% of Storybook's entries in Firefox and WebKit, which `docs-smoke` opens in Chromium. The unit changes no visual row and has no baselines proposal.

**`verify`** passed on this head in Chromium (52629666590), and in a full run that this review started by hand (52640490926).

## Findings

#### reviewer-1 (A, on the plan): the addresses that the new domain has today outside Material X's pages give 404 after the merge

- **Current behavior.** Since the owner's steps, each page at the new domain links `/material-x/roadmap/`, `/material-x/api/` and `/material-x/storybook/`, which A1's copy answers. A2 removes the copy and writes no redirect there. Those three, the pages under them, `/material-x/llms.txt` and `/material-x/theme.css` then give 404.
- **Why it is a problem.** They are what a visitor has had in the address bar at the new domain since the evening of 2026-12-29, for the roadmap, the API reference and each page of Storybook. A bookmark or a shared link from that time loses its page. The longer the merge waits, the more there are.
- **What the contract says.** `RD-276` property 7 has this pull request remove the copy, so the code does what is decided. Property 4 protects the old site's addresses only. Neither the decision nor the plan names these addresses, so the loss isn't recorded as accepted.
- **Evidence.** [Readings](checks/readings.txt), _The live site_ and _Old addresses_.
- **Required property.** Each page address that the new domain has served leads to its page, or the decision says that these are given up.
- **Does it hold the merge?** That is the architect's call. The addresses of `ausginer.github.io` aren't concerned: they all lead on.

#### reviewer-2 (B, on the plan): a page that reaches `main` before this merge gets an old address with no redirect, and no check fails

- **Current behavior.** The list of redirects and A-1's fixture are both the sitemap of 2026-12-29. A page that is deployed before this merge is public under `/components/` or `/spec/`, and is in neither. A-1 reads the fixture alone, so it passes. The list's comment says that a later page "never had such an address", which is then wrong.
- **Why it is a problem.** Two open pull requests add such a page: #1205 _Scroll fields_ and #1178 _Date pickers_. If one is deployed first, `/components/scroll-fields/` or `/components/date-pickers/` works and then gives 404.
- **Evidence.** [Readings](checks/readings.txt), _Pages that open pull requests add_. The live sitemap still had the fixture's 117 addresses on 2026-12-30 at 01:26 UTC, after #1240's deployment.
- **Required property.** At the merge, each address in the live sitemap has its redirect or keeps its path.
- **Not blocking today.** It holds as long as #1270 merges before both, or the live sitemap is compared with the fixture just before the merge.

## FN3 in WebKit

**The change has no part in it.** I opened FN3's six pages in WebKit from `main`'s deployed files and from this head's, in turns, on this machine at a load of about 45. `main` misses the limit of 1 s in 19 of 60 openings and the head in 21 of 60, with medians of 778 and 807 ms. On both sides Home, `components/` and the spec page of the navigation rail miss it most. On GitHub's runner all six rows pass on both, and each takes less time on the head. The limit depends on the machine's load, as earlier reports of the site also say.

## What holds

- **A-1.** Each old address ends at the real page with its heading, also without its last slash, through a 301 like GitHub's.
- **A-2.** The query and the fragment arrive unchanged, and Back leads to the page before.
- **A-3.** All 117 lead on with scripts disabled, not only the two that the row opens.
- **A-4.** An old Storybook address leads to the same page of Storybook, and `/` to Material X.
- **A-5.** The search finds the sitemap's 117 pages and no redirect, and each redirect names its canonical address.
- **A-6 and A-7.** `docs-smoke` reports a link to an old address in each form that I tried, and a file with the old host. It accepts a link to `/` on a page of the site, which is right, because `/` is ydinjs's Home in `RD-276` property 1.
- **The new site.** 138 pages open without an error in each engine, and no link that they have is dead or leads to a redirect. An unknown address gives 404. box-quad's published README link still works.
- **The rows.** The changed rows read the new paths, and I found none that reads less than before.
- **Slot e's `.docs`** has the same bytes as a clean build of this head, so the owner is looking at what the merge deploys, apart from the time in one file of Storybook.

## Mutations

**Repeated in the three engines:** the author's witnesses for A-1 to A-5, on the built redirects. Each fails the same rows in the three.

**Added, in the three engines:** a redirect to another page, the query dropped, and `location.assign` after the load event. Each fails.

**Survives in the three engines:** `location.assign` in place of `location.replace`, as the plan says for Chromium. The plan's reason holds in Firefox and WebKit too: Back still leads to the page before, so nothing differs for a visitor.

**In Chromium, where `docs-smoke` runs:** A-6 with eight links, and A-7.

**Read from the implementer's record alone:** none.

The affected test files are most of the site's, so Firefox and WebKit are read from the full run, as [the rule](../../../.agents/docs/test-architecture.md#engines-in-development-and-in-review) says.

## Evidence

[Readings](checks/readings.txt), and the probes for the [old addresses](probes/old-addresses.ts), the [first paint](probes/first-paint.ts) and the [mutations](probes/mutate.mjs).
