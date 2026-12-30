# Feature proof of the site's copy under `material-x/` (#1256, A1 of #1212)

**Verdict at `6a494f5ec`: proved.** The deployed files answer at today's address as before, and at the new domain with every link of today's pages working. Two findings, and neither holds the merge. `reviewer-2` is on the plan, and needs an answer before the owner's step 4.

**Read at** `6a494f5ec`, against the merge base `3d324fb60`. **Contract:** A1 in the [plan](../../ydinjs-site-1/ydinjs-site-plan.md), and [`repo:RD-276`](../../decisions/RD-276.md) property 7. The implementer's note in the plan was read as a claim.

**Scope.** The whole diff, a clean build, CI's artifact, today's address, and the new domain simulated in the three engines. **Not covered:** the real domain, its DNS and its certificate, which don't exist yet; A2; and 95% of Storybook's entries at the new domain, whose files are the same bytes that `docs-smoke` opens. The unit changes no visual row, so there is no baselines proposal to inspect.

**`verify`** passed on this head, in run 52578593729.

## Findings

#### reviewer-1 (C): `docs-smoke` accepts a link to the copy's Home without its last slash

- **Current behavior.** With links to `/material-x/material-x/roadmap/`, `/material-x/material-x/` and `/material-x/material-x` on the roadmap's page, the check reports the first two and not the third.
- **Why it is a problem.** The script's header and the plan's note say that a link into the copy fails. This one leads to the copy's Home. Before this unit the same link failed as dead, so the copy hides it.
- **Evidence.** [Readings](checks/readings.txt), _Mutations_.
- **Required property.** Each link that leads into the copy fails the check, or the texts name the one that doesn't.
- **Not blocking:** no page has such a link, and A2 removes the copy and the rule.

#### reviewer-2 (B, on the plan): the owner's step 5 names a repair that stops working a day after the deployment

- **Current behavior.** Step 5 says: if the domain shows GitHub's 404 page after ten minutes, _"run the `deploy` job of `main`'s last `verify` run again"_. That job publishes the artifact that the run's `docs` job stored. The pinned upload action keeps it for one day, and `verify.yml` sets no other time. `main`'s last run can also be a reduced one, as it is today, with no `docs` job and nothing to deploy.
- **Why it is a problem.** The owner does step 4 when it suits him. More than a day after A1's deployment, the repair fails for a reason that has nothing to do with the domain, and the step's next instruction is to remove the domain.
- **Evidence.** [Readings](checks/readings.txt), _The artifact's life_.
- **Required property.** The repair in step 5 works whenever the owner does step 4, or the step says until when it does.
- **Not blocking:** A1's code isn't concerned, and removing the domain brings the old address back.

## What holds

- **The row.** The output has `material-x/index.html` and the same files under both, in names and bytes: 924 on each side in a clean build, and 922 in CI's artifact, whose upload leaves out two hidden files on each side.
- **Nothing changes at today's address.** The artifact's root has the same 922 files as the one that `main` last deployed, whose Home is the live one byte for byte. 798 are identical, 123 differ only in a commit's id, and one in the time of its build. What is new is the copy at `/material-x/material-x/`, which nothing links, and which the sitemap and the search don't hold.
- **The new domain after step 4.** I served the files at a root, behind a second address that redirects as GitHub does. All 117 pages, the API's two sections, Storybook's manager and 17 of its entries open without an error, both through the old address and in the copy, and no link of theirs is dead. This holds in Chromium, Firefox and WebKit, and in Chromium for CI's artifact too.
- **Flows there.** An old Storybook address leads to its page, the search finds and opens a page, a scheme that is chosen on a page at the root holds in the copy, and an unknown address gives 404. The 79 addresses in `llms.txt` each have a file.
- **The added rule** is sound apart from `reviewer-1`. Without it, a link into the copy would pass as alive.
- **The recipe.** It starts from an empty `.docs`, so a second build doesn't copy a copy. A hidden file at the output's top would be left out of the copy, and the check would then fail.
- **CI.** The `docs` job took 4 min 27 s of its 10. The tar is 170 MB, and Pages takes 1 GB.
- **The decision's status** names #1256 and the part that it implements, as `documentation.md` §6 asks.

## Mutations

**Repeated:** no copy, in the three engines with the probe and in Chromium with `docs-smoke`, which runs in Chromium alone. In Chromium: a file renamed in the copy, one with other bytes, and links into the copy.

**Added:** an empty copy, a file that only the copy has, and the link without its last slash. Each fails the check except the last, which is `reviewer-1`.

**Read from the implementer's record alone:** none.

No test file of the repository reads the recipe or `docs-smoke`, so there was no affected test file to run.

## Evidence

[Readings](checks/readings.txt) and the [probe](probes/new-domain.ts).
