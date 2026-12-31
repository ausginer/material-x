# A commit older than one that Pages has served is not published

Report for [#1060](https://github.com/ausginer/material-x/issues/1060) revision 2, on `repo/deploy-order-1` from `main` at `d44576a9a`, by the implementer on 2026-12-24. The finding names no decision.

## The change

- **`.scripts/checks/deploy-order.ts`** decides whether `deploy` publishes its commit. It asks GitHub which commits `main` has after it, reads every `github-pages` deployment, and holds the commit back when one of the newer commits has a deployment with a `success` among its statuses. It writes `publish` for the later steps, and names the newer commit in a notice and in the run's summary. A failed read of any of them exits non-zero and writes no `publish`.
- **`deploy` in `verify.yml`** checks out the commit, runs the script, and runs its two Pages steps only when `publish` is `true`. All of it is inside the `pages` concurrency group. The job has two more permissions: `contents: read` for the checkout and the comparison with `main`, and `deployments: read` for the deployments. The checkout leaves no token in the working tree.

## The repair of feature-proof-1

At `2f7841a19` the script listed the newer commits with git, from `origin/main`. The [feature proof](https://github.com/ausginer/material-x/pull/1076#issuecomment-8040501946) showed that the pinned `actions/checkout` sets `origin/main` back to the run's own commit when `main` has moved on. The list was then empty, and the job would have published every older commit. The rows and the reading against the real deployments started from another state, so they passed.

The script now reads the newer commits from GitHub's comparison of the commit with `main`, with the token that it already uses. No state of the checkout can change the answer, and the job needs no history. A third fetch in the job would also repair it, but the answer would still depend on the checkout, and that fetch would have no token.

## Choices

- **Every deployment is read, and not the last page alone.** Only the newer commits' statuses are read, and a commit that is the newest on `main` needs none. The list is 7 requests today and grows by one for each 100 deployments.
- **The newer commits are read from the newest.** A job that holds its commit back probably gets a successful deployment of its own, because the job names the environment. Such a commit always has a newer one that was served, so the commit that the run names is one that was served.
- **A deployed commit that `main`'s history doesn't have is ignored.** 20 of the 612 deployments are of such commits, the last from 2026-08-20.

## Witnesses

The readings are in [`checks/witnesses.txt`](checks/witnesses.txt).

| Property | Witness | Before | After |
| --- | --- | --- | --- |
| 1 | The 100 recorded deployments, replayed in the order in which Pages served them | none held back | the five of the finding held back, and no other |
| 1 | An older commit after another was held back, one between the served commit and a held one, and a served commit past the first page of deployments or of commits | 4 fail | 4 pass |
| 1 | The whole script, in a checkout after the action's two fetches, with `main` past the commit | publishes, also at `2f7841a19` | held back |
| 2 | A newer commit, the same commit twice, and an older one whose newer deployment failed, is running or doesn't exist | pass | pass |
| 4 | A refused comparison, a refused list of deployments and a refused status | 3 fail | 3 pass |

_Before_ is the script made to publish every commit, as the job does today. Property 2's rows pass there too, so mutations show what they catch: counting any newer deployment as served fails two of them, and counting the commit itself as newer fails one. Seven mutations each fail at least one row.

Against the real deployments, after the same two fetches, the script of `2f7841a19` publishes `55e55d362` and `23c7d4e1b`. The repaired one holds both back, and publishes `main`'s newest commit. With a token that GitHub refuses, it exits 1.

**Property 5, for the review:** the next job in the group started at least 4 seconds after the previous deployment's `success` was recorded, in each of the 108 deployments read.

## What only a run on `main` shows

- That `github.token` with `deployments: read` and `contents: read` is enough. If it isn't, `deploy` fails and the site stays as it is. `verify` doesn't need `deploy`, so the gate isn't affected. The first push to `main` that has a `docs` job shows it.
- Property 3: the first run that holds a commit back, which the coordinator reads.
- Whether GitHub records a successful deployment for a job that held its commit back. The script is right either way, and rows cover both. If it does, the repository's page of deployments shows the held commit as the active one, although Pages serves the newer.

## Limits

Property 1 of the finding accepts both.

- **A run from before the merge keeps its own workflow file.** Starting its jobs again publishes without the check. Nothing in the repository can change that. GitHub allows it for 30 days after the run.
- **What was served is what GitHub recorded as `success`.** If a job is cancelled or times out after Pages took its commit, its deployment has no `success`, and an older commit can still follow it.

## For the architect

Property 2 of `repo:RD-14` says that `deploy` holds `pages: write` and `id-token: write`. It now also holds `contents: read` and `deployments: read`, as property 5 of the finding allows. The implementer didn't edit the decision. The architect amended it on 2026-12-24, on this branch.
