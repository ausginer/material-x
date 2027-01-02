# The pack row's limit of 30 s (#1377 r1, #1385): feature proof

**Files were read at:** `effd7193b` (`material-x/npm-pack-limit-1`, slot `s`), PR #1385, on 2027-01-01. **Diff reviewed:** `6f0d77d17..effd7193b`.

**Governing records:** #1377 r1, and the unit's [report](../../npm-pack-limit-1/npm-pack-limit-report.md).

**Verdict: accepted, with no finding.** `verify` passed on this head ([run 53195500105](https://github.com/ausginer/material-x/actions/runs/53195500105)), and the pack row took 1.6 s there.

## What holds

The readings are in [`limit.txt`](checks/limit.txt). They were made at a load of 47 to 62.

- **Property 1: the row passes when `npm pack` takes up to 20 s.** With an `npm` that waits 15 s and then runs npm, the row passes in 21.7 s. npm itself took 6.6 s of that. Without the limit, the same row times out after 5 s.
- **Property 2: the limit is the row's own.** It is the last argument of this one `it`, and no configuration file changes. A second row that never ends, put after the pack row in a copy of the file, still times out after 5 s.
- **A hanging npm still ends the row.** With an `npm` that waits 60 s, the row times out after 30 s.
- **What the row asserts is unchanged.** The diff of the test file has the limit and one comment.
- **The report's readings agree with these.** Its 26.8 s is longer than the 21.7 s here because npm itself was slower in that run.

## What was read

- **The affected file, unmutated:** all 106 rows pass with the usual npm.
- **The engines:** the file runs in Node, in material-x's project `node`, so Chromium, Firefox and WebKit don't apply to it or to the mutation.
- **The mutation repeated:** the limit taken out. None is read from the implementer's record alone.
- **The comment:** _"npm alone can take over 10 s on a busy machine."_ The report's run supports it, where npm took about 12 s. The `comments` pass read `package-entries.node.test.ts` whole, and lines 860 to 905 of `.scripts/vitest/vitest-config.ts`, and has no finding. The growth report: _"No JSDoc of an exported declaration or its member changed."_

## What wasn't read

- The merge with `main` after `6f0d77d17`, which has two more commits. Neither changes this test file.
- **Baselines:** the unit draws nothing, so no proposal is owed and the `baselines` pass wasn't launched.
