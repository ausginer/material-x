# The site's rows that time out on a busy machine: feature proof

The reviewer's feature proof of pull request #1388, against [#1375](https://github.com/ausginer/material-x/issues/1375) at revision 2, [#1376](https://github.com/ausginer/material-x/issues/1376) at revision 1 and [the plan](../../patient-rows-1/patient-rows-plan.md). Files were read at **`e09a1e518`** on `repo/patient-rows-1`, against the base `6f0d77d17`. The readings are in [`checks/readings.txt`](checks/readings.txt), and the probe in [`probes/`](probes/rows.config.mts.txt).

**Verdict: accepted at `e09a1e518`. No finding blocks.** Each property of both findings holds in the three engines. Three Tier C findings are on a sentence of the plan, a sentence of a JSDoc and a witness of #1376. One Tier B finding, which the unit doesn't cause, is proposed for registration.

## Properties

| Property | Result | Evidence |
| --- | --- | --- |
| #1375, 1: a limit of at least 76 s | Holds | PC1 and the one `it` that makes the four rows of the labels have 120 s. At a load of 42 to 48, the four rows took 13 to 17 s in Firefox and 15 to 19 s in WebKit, and PC1 took 9 s in WebKit |
| #1375, 2: a page that never arrives or is never drawn is what the row names | Holds | With the page's end held for ever, PC1 fails with _page.goto: Timeout 30000ms exceeded_. With a first paint that never comes, it fails with _page.waitForFunction: Timeout 30000ms exceeded_. The base's row fails with _Test timed out in 30000ms_ in both cases. Read in WebKit and Chromium, because Firefox skips PC1 |
| #1375, 3: the default limit stays 30 s | Holds | `testTimeout` of the site's projects is `30_000`, and the file isn't in the diff |
| #1376, 1: the results may come 15 s late | Holds | With each file under `pagefind/` 1.5 s late, every row passes: 17 in Chromium, and 16 in Firefox and in WebKit. The base's rows fail, but for those of #1095. Each row's limit leaves 15 s for each of its searches |
| #1376, 2: a search without an answer fails with what the poll read | Holds | With those files held for ever, every row fails after 16 to 25 s with what its poll read, such as _expected '' to match /result/u_. The base's rows of #1095 end in _Test timed out in 30000ms_ in the three engines |

**SP13's removed filter loses nothing.** It took `/material-x/spec/` out of the results, and both rows look for another page among them.

## Findings

### reviewer-1: the plan says that no other poll of these files waits for a file, and at least four do

Tier C, on the plan. It doesn't block.

- **Current text.** The approach's item 2 keeps the limit off the files' other polls: _"These files have other polls, which wait for no file, such as the one for the focus that comes back to the search bar."_
- **Why it is a problem.** The reason is false for two polls of SH5 in `highlight.node.test.ts` (lines 447 and 494) and two in `spec-page.node.test.ts` (lines 250 and 306). They wait for the page's `.highlighted.txt`, which `src/spec/view.ts` fetches when Markdown is chosen. A reader of the plan takes those polls for sound.
- **Evidence.** With that file 1.5 s late, the four rows with these polls fail in Chromium.
- **Required property.** The plan's reason is true of the polls that it leaves out. The choice itself stands: the limit belongs to the search, and #1376 leaves the other polls out.

### reviewer-2: four rows of the Markdown view wait 1 s for a file

Tier B, not caused by this unit. Proposed for registration, to the architect.

- **Current behavior.** These rows choose Markdown and poll for its text, or for any text, with the default limit of 1 s:
  - `highlight.node.test.ts`, SH5: _should request the highlighted file when Markdown is first chosen, once, and the .md file never_, and _should show the raw HTML of a page as text_.
  - `spec-page.node.test.ts`: _should show the Markdown file in the article’s place, and bring the article back_, and _should copy the file’s text as Markdown after Markdown was chosen_.
- **Why it is a problem.** It is #1376's fault with another file. A row that fails on a site that is right can hold up a pull request or the merge queue.
- **Evidence.** The first of them failed once in WebKit, in my run of the eight files at a load of about 37, with _expect.poll() function didn't resolve in time_. It then passed alone, with the head's file and with the base's. With the file 1.5 s late, all four fail in Chromium. The unit changes none of them. The rows that wait for the `.md` file that _Copy as Markdown_ loads weren't read with that file late.
- **Required property.** Each of the four rows passes on a site that is right when the file comes late, and fails with what the poll read when it never comes.

### reviewer-3: a sentence of `SEARCH_TIMEOUT`'s JSDoc is false for a search that finds nothing

Tier C. It doesn't block. The `comments` pass found it, and I confirmed it in the code.

- **Current text.** `tests/support/search.ts`, lines 16 and 17: _"Otherwise a search without results ends in the row's timeout, and not in what the search view shows."_
- **Why it is a problem.** Read plainly, a search without results is one that finds nothing. Such a search shows _No results_, which `searchSite`'s poll accepts at once, so the helper returns an empty list and no limit is reached. The sentence is meant for a search whose results never come.
- **Evidence.** `describeCount` in `src/search/search-results.ts` returns _No results_ for a count of 0, and the helper waits for `/result/u`.
- **Required property.** The sentence names the case in which the limit is reached.

### reviewer-4: #1376's first witness asks for seventeen rows in the three engines, and one runs in Chromium alone

Tier C, on the contract. It doesn't block.

- **Current text.** _"The seventeen rows pass in the three engines with every file under `pagefind/` 1.5 s late"_.
- **Why it is a problem.** The row of #1095 that drives a composition has `it.runIf(ENGINE === 'chromium')`, because it uses the Chrome DevTools Protocol. The witness can't be met as written: Firefox and WebKit have sixteen rows.
- **Required property.** The witness names the rows that each engine runs.

## Engines

The eight changed files, unmutated, one engine at a time, at a load of 25 to 42:

| Engine   | Passed | Failed | Skipped |
| -------- | ------ | ------ | ------- |
| Firefox  | 583    | 12     | 7       |
| WebKit   | 587    | 5      | 10      |
| Chromium | 599    | 3      | 0       |

**Every row that the unit changes passes in each engine that runs it.** The failures are in rows that it doesn't change:

- **Eleven rows of CC4,** 10 in Firefox and 1 in WebKit, with the two messages that [#1075](https://github.com/ausginer/material-x/issues/1075) records.
- **Two rows of SP16 in Firefox,** of the navigation rail's page at 1280px. The box of the page's card differed from the upgraded page's. The describe then passed four times alone, twice with the head's file and twice with the base's. The cause wasn't read, and I propose no finding on one occurrence.
- **One row of SH5 in WebKit,** which is reviewer-2.
- **Three rows that read a build's refusal,** in WebKit and in Chromium. My setup causes them: those two runs reused the Firefox run's builds and had no output of a failed build to read. They pass in Firefox, which made the builds, and in `verify`'s Chromium run. They read no browser. I have no reading of them in WebKit.

**`verify`** passes on `e09a1e518`, run 53198225649, with Chromium alone.

**Mutations repeated in the three engines:**

- each file under `pagefind/` 1.5 s late, with the head's rows and with the base's;
- the files under `pagefind/` held for ever, with the head's rows, and with the base's for those of #1095;
- the end of PC1's pages held for ever, and a first paint that never comes, each with the head's row and with the base's. Firefox skips PC1, so these are in WebKit and Chromium.

**Mutations read from the implementer's record alone:** none.

## Scope

- **The `comments` pass** read `tests/support/search.ts` whole, and the changed parts of `page-change`, `spec-rendering`, `spec-page`, `components`, `search`, `highlight`, `api` and `roadmap`. Its growth report says: _No JSDoc of an exported declaration or its member changed._ Its one finding is reviewer-3.
- **No baselines proposal is owed,** because the unit changes only tests of the site, which have no visual row.
- **The branch merges without a conflict** with `main` at `6144ffed1`. The merged tree wasn't run.
- **Not read:** the rows with results that come between 11 and 15 s after the word. That the poll allows them is read from its limit of 15 s, which starts after the word is typed.
