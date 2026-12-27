# The API reference's list as a page of the site (#1080, `repo:RD-242`): recheck

**Files read at `51348fb87`**, the head of `repo/site-api-list-1` and of #1089, in slot f. Written by the reviewer on 2026-12-25, on the coordinator's task. **Change reviewed:** what changed since `1a0582f72`, which the [feature proof](feature-proof-claude.md) read: the merge of `main`, `6645765e1` and `51348fb87`.

**Verdict: the unit is accepted at `51348fb87`.** `reviewer-1` and `reviewer-2` are closed, `/api/` has the description that #1066 requires, and `verify` passes on this head in all its jobs. There are no new findings.

## The two findings

| Finding | State | Evidence |
| --- | --- | --- |
| `reviewer-1`, tier B: Storybook's _Reference/API_ page sent a reader to the component pages for attributes and events | closed | Read in the built Storybook. Its _Docs_ pages have the five tables that the sentence names for each of the 57 elements. All 28 component pages have a playground, tokens and accessibility notes, 13 have variants, and each links a Storybook page ([readings](checks/recheck-readings.txt), [probe](probes/storybook-tables.mts.txt)) |
| `reviewer-2`, tier C: a false reason for the smaller heading, and no row that reads it | closed | The comment now agrees with the measure at 320px: _reference_ is 283px wide in a box of 272px in Chromium and Firefox, and 263px in WebKit. The plan says that no row reads the rule, and why, and its figures are right |

**The amendments of `RD-242` and the plan** say what the pages have. No property changes, and `RD-242` keeps the replaced text.

## The merge and the description

- **The merge has no conflict and no change of its own.** Its second parent is `8bbc48fc7`, one commit after the `6933cd4c3` that the task and the report name. That commit changes only records.
- **The description** is _"The TypeScript reference of the ydinjs packages, generated from their source."_, the page's first sentence, from the same constant. The page has all the preview data of `RD-240` property 4, and no other page has its title or its description.
- **The composed docs:** `docs-smoke` passes with 409 of 409 pages, and finds `api/core/` and `api/box-quad/` from the list.

## Mutations

**Repeated in the three engines,** each alone with a fresh build, with `descriptions` and `api` ([transcript](checks/recheck-mutations.txt)):

| Mutation | What fails |
| --- | --- |
| `/api/` with `description={null}` | SD1, and SD3's row on Markdown |
| `/api/` with the description of `/components/` | SD2 |
| `/api/` with a sentence that the page doesn't have | nothing |

The property left out altogether fails the site's type check.

**The third isn't a finding.** SD3 reads the source of a description only for component pages and `/spec/` pages, as its plan says, and on `/api/` one constant is both texts.

In the first mutation, AL2 also failed in Firefox. The search result didn't arrive within the row's wait, as below. AL2 passed in Firefox with the other two mutations, and in CI.

**Read from the implementer's record alone:** none. The mutations of the feature proof weren't repeated, because the code that they change is the same.

## Runs

- **Firefox and WebKit, from `verify`:** [run 51792968779](https://github.com/ausginer/material-x/actions/runs/51792968779) on this head. `api`, `descriptions`, `output`, `chrome`, `search`, `home`, `components` and `publish` pass in both. `components` skips two tests in each, and `home` two in WebKit.
- **Chromium, local:** the same eight files, 445 of 448. Three rows that wait 1 s for a search result failed: one of G9 in `search` and two of CG2 in `components`. They failed again when run alone at a load average of 70 from other sessions' runs. On a fresh build at a load of 44, one failed, and with a wait of 20 s all pass. CI passes them in Chromium too, so I read this as the machine's load and not as a defect of the unit.
- **Not one at a time in one case:** the first run of the rows outlived its limit, so the heading's probe ran beside its last minutes. The probe's figures are the feature proof's.
- **Baselines.** The unit changes no visual baseline and has no proposal, so the `baselines` pass doesn't apply.

## Not covered

- **What `main` brought,** apart from where it meets `/api/`. Those units have their own reviews.
- **`docs-dev`,** and the look of the page, which is the owner's to judge.
