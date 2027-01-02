# The site's rows that time out on a busy machine: the report

**Implemented 2027-01-01 by the architect, on `repo/patient-rows-1`,** from `6f0d77d17`, by [the plan](patient-rows-plan.md). #1375 r1 and #1376 r1 have the causes, the properties and the witnesses. The readings are in [`readings.txt`](checks/readings.txt). Only tests of `packages/site` change.

## What changed

- **PC1 and the four rows of the labels have a limit of 120 s.**
- **[`support/search.ts`](../../packages/site/tests/support/search.ts) has the limit of a search, 15 s,** and a helper that searches for a word and returns each result's address and section. The five rows of SP13, CG2 and RM11 use the helper in place of their three copies.
- **The twelve rows of `search`, `api` and `highlight` take the same limit.** In `search`, one function polls the status for all of its rows. The two rows of #1095 waited 30 s for a status, as long as the row itself had, and now they wait as the others do.
- **Each row that searches once has a limit of 60 s, and each that searches twice has 90 s.**
- **SP13 no longer takes `/material-x/spec/` out of its results.** Both rows look for another page among the results, so it changed nothing.

No other poll has a new limit, and the default limits stay.

## Witnesses, in Chromium

| Finding | Case | Result |
| --- | --- | --- |
| #1375, property 1 | The limits in the code | 120 s, against the 76 s that it asks for |
| #1375, property 2 | PC1's server never sends what follows `</main>` | The row fails after 30 s with _page.goto: Timeout 30000ms exceeded_ and the page's address. Before the repair it failed with _Test timed out in 30000ms_ |
| #1375, property 3 | `testTimeout` of the site's projects | 30 s, unchanged |
| #1376, property 1 | Each file under `pagefind/` 1.5 s late | The 17 rows pass, in 11 to 24 s each. Before the repair, 15 fail, and the two of #1095 pass |
| #1376, property 2 | The files under `pagefind/` never come | The 17 rows fail after 16 to 20 s with what the poll read. Before the repair, the two of #1095 failed with _Test timed out in 30000ms_ |

With nothing late, the eight files pass but for one row of CC4, _"should draw as selected only the tab of the section shown in each frame of a load of #accessibility-title that arrives in parts, with the script held"_. The unit doesn't change it, and it failed with the message that #1075 records for the twelve rows of that title. #1075 has it in Firefox and WebKit, and this failure is in Chromium.

## Shared files

- `spec-page.node.test.ts`, with #1384's unit: the imports and the describe of SP13.
- `components.node.test.ts` and `highlight.node.test.ts`, with #1380: the imports, and the rows of CG2 and SH4's search. Its rows are elsewhere in both files.

## Not read

- Firefox and WebKit, which the review and the merge queue run.
- The rows' times with the new limits on a machine as busy as the one of #1375's reading.
