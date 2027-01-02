# Plan: the site's rows that time out on a busy machine (#1375, #1376)

**Decided 2027-01-01 by the architect,** on the coordinator's task for #1375 r0 and #1376 r0, from `origin/main` at `6f0d77d17`. The two findings are the contract: they have the causes, the properties and the witnesses, and this plan restates none of them. It mints no decision.

**Amended 2027-01-01 by the architect,** on the coordinator's answer to this plan's question: the site's other rows that wait for a search join the unit, and #1376 r1 names them. The approach's item 2, the rejected whole-file limit and the work list have them. [The amendment](#the-amendment) says what the plan said before.

**Amended 2027-01-02 by the architect who accepts the closure,** for reviewer-1 of the [feature proof](../reviews/patient-rows-1/feature-proof-claude.md): item 2's reason no longer says that the files' other polls wait for no file. The choice stands. [The second amendment](#the-second-amendment) has the old text.

**One session does the whole unit,** as [`agent-workflow.md`](../../.agents/docs/agent-workflow.md#one-architect-session-for-a-whole-unit) allows: only rows of `packages/site` change, and each repair is one that the package already has.

| Repair | Where the package has it |
| --- | --- |
| A poll that waits for files has a limit of 15 s, below the limit of its row, so the row fails with what the poll read | `POLL_TIMEOUT` in [`picker.node.test.ts`](../../packages/site/tests/rows/picker.node.test.ts), from #1345 |
| A row that opens several pages has a limit of its own, and the default stays 30 s | `COMPARISON_TIMEOUT` in [`snapshot.ts`](../../packages/site/tests/support/snapshot.ts), from #836, and the rows of #1261 in the picker's file |

## The approach

1. **PC1 and the four rows of the labels have a limit of 120 s,** as #1375 recommends. Nothing else in them changes. Playwright ends a navigation and a wait for the first paint after 30 s, so a page of PC1 that never comes ends the row first, with the page's address.
2. **The three copies of the search become one helper in `tests/support/`,** which opens the search of a page, types a word, waits up to 15 s for the results and returns each one's address and section. The five rows of `spec-page`, `components` and `roadmap` use it.
   - **The twelve rows of `search`, `api` and `highlight` keep their own reading** and take the same limit from the helper's module. They read more than an address and a section, such as an excerpt or its marks, which the other rows don't need.
   - **The limit is the helper's poll's own,** and not the file's as in the picker. These files have other polls, and many wait for no file, such as the one for the focus that comes back to the search bar. A longer limit there would make a row that is wrong hold its job longer, and hide a slow answer. Six rows have polls that do wait for a file, the one of a page's Markdown, and [#1407](https://github.com/ausginer/material-x/issues/1407) gives those a limit.
3. **A row with one search has a limit of 60 s, and a row with two has 90 s.** Each search comes after a page that the row opens. In #1375's reading, all three pages of PC1 together took up to 22 s under load, and these rows open one such page for each search. With 15 s for the results, one page and its search can take 37 s, which is over the default limit, and two can take 74 s.

**No row here reads a speed.** PC1 compares a page's first paint with the server's pause of 700 ms, and that comparison stays. The rows of the labels and of the search read what the page shows.

**Rejected:**

- **`vi.setConfig` for the files that search,** as the picker's file does, for the reason in item 2.
- **A limit for every poll in the site's projects.** It would reach rows whose limit of 1 s is their subject, such as those of the first paint in `fonts.node.test.ts`.
- **The default limit of 30 s for the rows with one search.** The page's load under load can leave less than 15 s, and the row then ends with its own timeout.

## The work

1. `packages/site/tests/`: the helper, and the eight files `page-change`, `spec-rendering`, `spec-page`, `components`, `roadmap`, `search`, `api` and `highlight` in `rows/`.
2. The witnesses of both findings in Chromium, with a probe that makes the files late, holds them for ever, and holds the end of PC1's pages for ever. The review runs the other engines.
3. The links of both findings that lead to a merged branch go to `main`.

## Not in this unit

**The site's polls that wait for something other than a search,** with the default limit of 1 s. #1376 leaves them out. Those that wait for a page's Markdown are [#1407](https://github.com/ausginer/material-x/issues/1407)'s, and nobody has read the others with late files.

## The amendment

The plan left the other searching rows out. It said: _"Other rows of the site wait for a search with the default limit of 1 s too, and #1376 doesn't name them: rows of `search.node.test.ts`, AL2 in `api.node.test.ts`, and the search row in `highlight.node.test.ts`. The probe reads which of them fail with the late files. Whether they join this unit is a question to the coordinator."_ The [readings](checks/readings.txt) show that ten of the twelve fail with the late files, and that the other two end in their own timeout when the files never come.

## The second amendment

Item 2 said: _"These files have other polls, which wait for no file, such as the one for the focus that comes back to the search bar."_ That is false for four rows that the review found and two more, in `spec-page.node.test.ts` and `highlight.node.test.ts`, which the [reading](checks/markdown-rows.txt) with late files has. _Not in this unit_ said: _"Nobody has read them under load, and #1376 leaves them out."_
