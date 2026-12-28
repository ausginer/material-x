# Second recheck: the merge of `main` with the carousel into `mx-fab-menu` (#883, #1157)

By the reviewer, on the coordinator's task, 2026-12-28.

**Verdict: I accept `153e5f9fa`.** The merge is right, and RM5 is written as ruled. `verify` passes on this head, with the nine visual rows. There is one finding, tier C, on RM5's rows: two of the map's status texts can change places and every row passes. The site is right today, so it doesn't hold the merge. Whether it is repaired, and where, is the architect's to say.

- **Read at** `153e5f9fa`, against `585bae549`, the head of the [first recheck](recheck-claude.md).
- **Contract:** the [ruling on RM5](../../site-roadmap-1/site-roadmap-plan.md#rm5-without-a-component-that-has-no-elements) and its list for #1157.

## Finding

### reviewer-1: no row reads that a status of the map has its own text

**Tier C.** It is a finding on the ruling, which the rows follow.

- **Current behavior:** the row on the fixture's page takes the expected text from `STATUS_LABELS`, as the page does. The row on the rule reads the statuses and no text. The row on the counts reads only _available_ and _in progress_.
- **The evidence:** with the texts _planned_ and _not started_ in each other's place in `STATUS_LABELS`, RM5's four rows pass in the three engines. So do all 150 rows of `roadmap` and `home` in Chromium, the two pages that draw the map ([mutations](checks/recheck-2-mutations.txt)). No other row names `STATUS_LABELS` or these texts: the Components page has labels of its own. By reading, RM5 before the ruling fails here, because it compared the page with _planned_ and _not started_ as written texts.
- **Why it is a problem:** the text is what a screen reader reads of a glyph, and the legend explains each glyph by it. A wrong text would give the planned components as not started, with every check green.
- **Required property:** a row fails when a status of the map has another status's text.

## What the merge had to do

| Item | Result |
| --- | --- |
| `forwarded-children.browser.test.ts` and `visual-contracts.node.ts` | **Right.** Both sides stay. The imports of `browser.ts` are joined, and the names and the imports have the same order |
| RM5 in `roadmap.node.test.ts` | **As ruled:** the rule with a mapping of the row's own, the page with the site's mapping, and the counts with no number |
| The fixture's `roadmap.json` | **As ruled:** issue 2 has the time pickers, issue 5 the date pickers, and issue 3 stays the FAB menu |
| CC1 | **32,** and it passes |
| `traits-baseline.json` | **The six lines and no other,** each `false` |
| The second merge, of `47bb695bf` | **Records only** |

**No file of `src/fab-menu/` changes,** and nothing that the FAB menu imports from `src/core/` does. The carousel uses none of the shared code that this branch changes: `revealItem.ts` and the two hooks that close on `Tab` and on an item's `click`. I found no other place that merged without a conflict and is wrong.

## The witness that differs from the ruling

**It holds.** The ruling says that _in progress_ before _available_ fails one row. I read the same as the author:

- **With the change in place, the site's build stops,** because a component in progress has no page and has a content entry. So `verify` fails, and no row runs.
- **Against pages built without the change, the row on the rule fails** in the three engines. It calls `readStatuses` itself and needs no build, so it does see the change. The row on the page fails there too, because the page then has the old rule.

The ruling's count of one is therefore true of neither run. The author's record says what happens, and nothing else is owed for it.

## The mutations

**Nine, each repeated in the three engines,** with the same result in each ([record](checks/recheck-2-mutations.txt), [script](probes/recheck-2-mutations.mjs.txt)).

- **The author's six** fail the rows that he names.
- **Three of mine:** the date pickers drawn as planned, and the texts of _in progress_ and _planned_ in each other's place, both fail. The third is the finding.

**Read from the implementer's record alone:** the second half of his note 2, on the fixture's page alone.

## Runs

**The affected files, unmutated,** run locally at `153e5f9fa`, one engine at a time, while other sessions used the machine. The first row is 48 files: `tests/fab-menu`, `tests/fab`, `tests/carousel`, `tests/support`, forced colors, and the sweeps and rows of `tests/core` that name either component, without the visual ones. The second is the site's `roadmap`, `home` and `components`.

| Files      | Chromium      | Firefox                | WebKit                 |
| ---------- | ------------- | ---------------------- | ---------------------- |
| material-x | 3275 pass     | 3025 pass, 250 skipped | 2824 pass, 451 skipped |
| The site   | from `verify` | 389 pass, 2 skipped    | 381 pass, 10 skipped   |

**`verify`** [52353611695](https://github.com/ausginer/material-x/actions/runs/52353611695) passes on `153e5f9fa`. It ran Chromium only.

**The images** are those that the fourth proof approved. The merge doesn't change them, and the nine rows match them.

## Scope

**Not covered:** the source that #1181, #1210, #1214 and #1217 brought, which has its own reviews; the size in bytes; Safari itself and a screen reader. Firefox and WebKit are Playwright's.

**`main` moved to `8325b2dff` (#1223) during this recheck.** It merges into this head without a conflict. I ran nothing on that result.
