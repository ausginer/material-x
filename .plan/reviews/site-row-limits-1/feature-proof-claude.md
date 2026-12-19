# #837 (Closes #836 r0): feature proof

**Files read at `3b2ef0e34`**, the head of `repo/site-row-limits-1` and of #837, in slot f. The branch's base on `main` is `c71a1d9f7`.

Written by the reviewer on 2026-12-17, on the coordinator's task.

**Governing record:** [#836](https://github.com/ausginer/material-x/issues/836) revision 0, read with `node .scripts/finding.ts 836 r0`. It names no decision.

**Verdict: #837 is accepted at `3b2ef0e34`.** The three properties hold with their witnesses, the rows assert what they asserted before, and the pull request's description is true. One finding, `reviewer-1` (tier C), is older than the unit and doesn't hold it.

## Scope

- **Read:** the whole diff against `c71a1d9f7`, the architect's [reading](../../site-row-limits-1/checks/row-times.txt), the implementer's [transcript](../../site-row-limits-1/checks/limits.txt), and the pull request's description.
- **From CI:** `verify` run [50056520502](https://github.com/ausginer/material-x/actions/runs/50056520502) on this head. Every job passed, except `records` and `deploy`, which were skipped. `spec-page.node.test.ts` passes with 39 rows in each of the `chromium`, `firefox` and `webkit` jobs. `snapshot.node.test.ts` passes with 32 rows in `chromium`, the only job that runs it.
- **Ran locally:** both files whole in Chromium, 71 of 71 rows, and the mutation below in the three engines ([transcript](checks/runs.txt), [script](probes/batch.sh.txt)).
- **Not run:** the rest of the site's suite, which is CI's. I didn't check the architect's table of 55 jobs row by row.
- **No baselines proposal is owed:** the unit changes no drawn output.

## The properties

| Property | Reading |
| --- | --- |
| 1. Each of the twelve rows has a limit of at least 62 s | **Holds.** Each has 120 s. The longest time in the reading is 30.6 s. All twelve pass in the `chromium` job, the slowest in 22.4 s |
| 2. A comment in `snapshot.node.test.ts` gives the reason | **Holds.** The comment on `SITE_PARSE_OPTIONS` gives the time without coverage, the job, the coverage and the slowest machine, as the property words them |
| 3. The default limit stays 30 s | **Holds.** `testTimeout` of the site's rows in `.scripts/vitest-config.ts` is `30_000`, and the unit doesn't change the file |

**The mutation, repeated in the three engines.** It removes the limits that the unit adds, and the default is lowered to 1 ms so that only a row with its own limit passes. `snapshot.node.test.ts` runs in Chromium alone.

| Engine   | With the limits                                | Without them    |
| -------- | ---------------------------------------------- | --------------- |
| Chromium | The 12 rows pass, and the fixture's 4 time out | All 16 time out |
| Firefox  | The section's 8 rows pass                      | All 8 time out  |
| WebKit   | The section's 8 rows pass                      | All 8 time out  |

No mutation is taken from the implementer's record alone. The Chromium reading with the limits agrees with that record.

**The assertions are unchanged.** A [script](probes/same.mjs.txt) compares the tokens of each `it()` call at `c71a1d9f7` and at this head. All titles and bodies are equal in both files, and the options are the only difference, on the five calls that make the twelve rows.

**A limit of this evidence:** the `chromium` job of this run had an AMD EPYC 9V74, not the EPYC 7763 on which the row failed. The new limits haven't been read on the slowest processor. The longest time there, 30.6 s, is about a quarter of the limit.

## Findings

### Tier C, `reviewer-1`: a comment beside the new limits gives an old number of pages

- **Current behavior.** In `snapshot.node.test.ts`, the comment above the two rows that serialize the site again says _"The site's 85 pages, 79 of them the spec copy's"_. The build at this head has 112 pages. The comment came with #717, and this unit doesn't change it.
- **Why it is a problem.** A reader who judges those rows' limit by the comment judges it for a smaller site.
- **Evidence.** `find packages/site/dist -name '*.html' | wc -l` after the local run, and `git log -S` on the comment.
- **Required property.** The comment is true of the site as it is built.

## An observation for the architect

The same two rows, _"should serialize the site to the same bytes …"_, already had a limit of 120 s, so #836 doesn't name them. Their time also grows with the number of pages. In five `chromium` jobs on an EPYC 7763, the slower one took 72.6 to 73.6 s (runs 50039380666, 50013598196, 50019349511, 50035762843 and 50019906014). That is 1.6 times under the limit, less than the factor of two that #836 asks of its own rows. Nothing fails today, and no contract covers it.
