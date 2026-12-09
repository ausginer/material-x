# #654, the builds of one test run draw the GitHub button from one star count (#652 r1): feature proof

**Files read at `a34aeb4d2`**, the head of `site/github-star-count-1` and of #654, detached in slot c because slot b holds the branch. The diff reviewed is `origin/main...a34aeb4d2`:

- the implementation `8399b87a5`: `packages/site/src/github.ts` and `packages/site/tests/support/build-site.node.ts`;
- the records `a34aeb4d2`: the [report](../../github-star-count-1/report.md), `witnesses.sh` and `checks/witnesses.txt`.

Written by the reviewer on 2026-12-09.

**Governing records:** #652 r1, read with `node .scripts/finding.ts 652 r1`, decisions at `b37b76aa1`: `repo:RD-139` property 8, and PL-7 of `repo:RD-143`'s plan.

**Verdict: accepted at `a34aeb4d2`.** No finding. `verify` run 48192437645 passed on the head in full mode ([CI](checks/ci.txt)).

- **Property 1 holds,** and its witness reads as #652 r1 says. Under `varying`, the three PL-7 rows fail at `b37b76aa1` and pass at the head.
- **`RD-139` property 8 holds for the site's own build.** With no variable, `just build` reads the network once and draws the API's count.
- **The variable adds no public surface,** and no deployed build changes ([below](#the-variable-and-the-deployed-build)).
- **No baselines proposal is owed.** The unit changes no visual row.

## Scope

- **Read:** the diff; `run` and `astroBuild` in `build-site.node.ts`; `verify.yml`'s `docs` and `deploy` jobs and the root `Justfile`'s `docs-build`; the repository's mentions of `MX_STAR_COUNT`.
- **Ran,** in slot c, after rebuilding `vite-custom-element-assets` and `@ydinjs/core` at the head, because the slot's builds were left from another branch ([transcripts](checks/runs.txt), [site](checks/site.txt)):
  - the implementer's [`witnesses.sh`](../../github-star-count-1/witnesses.sh) at the head, `varying`, and `base varying`;
  - the reviewer's [`no-share`](probes/no-share.sh) mutation;
  - `packages/site`'s whole suite;
  - `just build` with no variable, and `astro build` with an empty variable and with `1234`.
- **Engines.** The site's rows are node rows, and only `verify`'s `chromium` job runs them, so the engines rule asks for no Firefox or WebKit run.
- **Not read:** a build in which GitHub's API fails. By reading, `readStarCount` is unchanged and gives `null` on any failure, which the setup passes on as the empty value. Every build then draws _GitHub_, as the empty-variable build does.

## The required property

**Property 1: the builds of one test run draw the GitHub button from one count. Holds.**

- **The mechanism.** `build()` imports `github.ts` once, after material-x's build and before the first Astro build. It then sets `process.env.MX_STAR_COUNT` to the count, or to `''` for `null`, unless the variable is already set. `run` spawns every build with `{ ...process.env, … }`, so the site's build, `site-astro` and the fixture's four builds all see the same value. `github.ts` takes the count from the variable when it is defined, so no build reads the network again.
- **The witness, in Chromium.**

  | Tree | The snapshot file's 30 rows |
  | --- | --- |
  | head | 30 passed |
  | head, `varying` | 30 passed |
  | `b37b76aa1`'s two files, `varying` | 3 failed: the three PL-7 rows that compare `dist` with `site-astro` |
  | head, `no-share` (the setup's two lines removed), `varying` | 3 failed: the same rows |

  `no-share` keeps `github.ts`'s branch for the variable and removes only what passes one count to the builds. So the setup's two lines are what the rows witness. These match the implementer's [`witnesses.txt`](../../github-star-count-1/checks/witnesses.txt).

- **After the suite,** `dist/404.html` and `site-astro/404.html` both draw _GitHub 5_.

**`RD-139` property 8: holds for the site's own build.** With `MX_STAR_COUNT` unset, `aube exec just build` exits 0 and draws _GitHub 5_, the count that GitHub's API gave at the time. With the variable empty, an Astro build draws _GitHub_. With `1234`, it draws _GitHub 1,234_.

**PL-7: unchanged.** No row of `tests/snapshot.node.test.ts` changes, and the serialization's source is untouched.

## The variable and the deployed build

- **No new public surface.** `MX_STAR_COUNT` is read in one place, `packages/site/src/github.ts`, in `@ydinjs/site`, which is `"private": true` and isn't published. It is named only there, in the test setup's comment, and in the unit's record. No README, document, workflow or recipe sets or names it. It is the channel through which the test setup gives one count to the builds that it spawns, and #652 r1 asks for exactly that.
- **No deployed build changes.** `deploy` publishes the `docs` job's artifact, `.docs`. The `docs` job runs `just docs-build`, which builds Storybook and the API reference and not `packages/site`. No workflow builds the Astro site for publication. The site's own build, `just build` in `packages/site`, sets no variable, so it reads the network once, as at `b37b76aa1`.

## CI

`verify` run 48192437645 on `a34aeb4d2`, event `pull_request`, ran in full mode and concluded **success**. Every job passed, except `records` and `deploy`, which were skipped. In the `chromium` job, all 8 site files pass. They include `tests/snapshot.node.test.ts` (30), whose three PL-7 rows pass, and `tests/rows/snapshot.node.test.ts` (63). The job reads `Test Files 322 passed (322)`.

## Limits

- **The slot's builds.** The first local runs failed in setup, because slot c's built plugin was another branch's, and three focus rows of `tests/rows/snapshot.node.test.ts` failed, because its `@ydinjs/core` build was stale. The focus rows failed the same way with the two changed files as at `b37b76aa1`. After rebuilding both packages at the head, everything passed. The transcripts are from after the rebuilds.
- Safari, Firefox and WebKit don't run the site's rows.
