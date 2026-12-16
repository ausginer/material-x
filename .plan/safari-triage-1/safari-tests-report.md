# The Safari tests' repairs: the report

Implementation of the [plan](safari-tests-plan.md) in pull request [#806](https://github.com/ausginer/material-x/pull/806), for #650, #788, #789, #790, #791, #792, #793 and #796. The contract is [`repo:RD-12`](../decisions/RD-12.md), as amended on 2026-12-16. No file under `src` and no baseline changes.

**The result:** `spec/material-x/safari` passes whole, where 282 rows failed on 2026-12-14. `browser/material-x/safari` fails 17 rows, where 114 failed: the plan's 16, and one more row of #365 that fails on some runs. The other five projects pass.

| What | Reading |
| --- | --- |
| Last commit that changes more than records | `4a50d0931`, the [merge of `main`](#the-merge-of-main-at-86a880f47) at `86a880f47`. Before it, `1a1a2ab70`, with the [rulings on the feature proof](#the-rulings-on-the-feature-proof) |
| `verify` on `1a1a2ab70` | [49853413816](https://github.com/ausginer/material-x/actions/runs/49853413816), passed. The run on the merge is in #806's checks |
| Head that Safari run 2 read | `5db52f674`. The rows that changed after it have no reading in Safari, [below](#the-rows-without-a-reading-in-safari) |
| Safari run 1 | [49794968152](https://github.com/ausginer/material-x/actions/runs/49794968152) on `8a4387c2f`, 36 minutes: 18 rows failed |
| Safari run 2 | [49820021429](https://github.com/ausginer/material-x/actions/runs/49820021429) on `5db52f674`, 36 minutes: 17 rows failed |
| The owner's Safari runs | 2 used of the 4 that were left. Two more starts on `5db52f674` got no runner and read nothing |

[`safari-tests-runs.txt`](checks/safari-tests-runs.txt) has every failed row of both runs by name.

## The failed rows

- **In both runs, the plan's 16:** #787's 13 and #365's 3.
- **In run 1 only, 2 rows of #650,** repaired before run 2. Each was tagged `playwright` and ran in Safari all the same. `it.skipIf(condition)` gives the row a `skip` of its own, also when the condition is false, and it wins over the tag's. The condition is now on a `describe`. Since `1a1a2ab70`, Safari's setup skips such a row too. With the tag's `skip` set in Chromium for a check, none of the 457 tagged rows runs.
- **In run 2 only, 1 row that the plan doesn't expect:** _"should scroll the active option into the menu’s view after End (#365)"_ of `select.browser.test.ts`. The option's bottom is at 1193 and the menu's at 619. The cause is #365's: its property 3 says that WebKit loses the reveal of `End` on some runs, so the row is skipped in Playwright's WebKit. It passed in the run of 2026-12-14 and in run 1, and failed in the triage's run 49564829746. It isn't limited here. The rows of #365 that can fail in Safari are therefore 4, until #805 repairs them.
- **Run 1's temporary step** failed with the setup file's error: _"Safari's scroll bars take 17px of a page"_. After the job's setting, no file has that error.
- **No other error** names a command that needs Playwright, `InvalidStateError`, `StrictSelectorError` or the scroll bars. No window stayed cut off.

## The 18 newly limited rows

All are skipped in both Safari runs, and all run and pass in Chromium. The skipped rows of 11 files grow by these 18, and no other file's grow.

| Rows | File | What Safari's driver lacks |
| --- | --- | --- |
| 2 | `dialog.spec` | Emulated forced colours |
| 1 | `snackbar.spec` | Emulated forced colours |
| 1 | `rich-tooltip.spec` | Emulated forced colours |
| 1 | `tooltip.spec` | Emulated forced colours |
| 1 | `dialog-motion` | Emulated reduced motion |
| 1 | `snackbar-motion` | Emulated reduced motion |
| 2 | `tooltip-motion` | Emulated reduced motion |
| 2 | `press` | A native drag |
| 2 | `list-item-press` | A native drag |
| 2 | `sortable-list`, the link item's own drag | A native drag |
| 1 | `sortable-list`, the text selection | A text selection by the mouse |
| 2 | `select`, Alt with an arrow | The arrow's `key` while Alt is held |

One row of `chip.browser.test.ts` left a skipped `describe` and now runs in Safari: the ripple of a pressed elevated chip without reduced motion.

## The witnesses in Chromium

- **The refusal:** with an untagged `emulateForcedColors(false)` in a top-level `afterEach` of `badge.spec`, its 21 untagged rows fail and its 2 tagged rows pass.
- **#791's comparisons:** with the press kept from focusing the package's elements, the rows of the interactive card (6), the button groups (7, and 2 more that press), the slider's labels (3), the search bar (1) and the rich tooltip (1) fail.
- **The tags:** each tagged row calls one of the three commands, so no tag skips a row that doesn't need it.
- **Other runs:** the changed files pass in Chromium. In Playwright's WebKit, the files that emulate a media feature and were at risk from the later reset pass.

## What differs from the plan

- **`RD-149`'s row of #650 doesn't exist any more.** #692 removed it before the triage, with the rule that it read (`repo:RD-153`). The row in its place sets reduced motion, so it is tagged.
- **Four rows that #798 brought to `main`** press a button and expect its focus back on Escape, which is #791's cause. They open the menu with Enter now, through `pressEnter` of `menu-opener.ts`. They are in `chip`, `menu-anchor` (2) and `split-button`, and pass in run 2, as do #798's other rows and #777's.
- **Titles that changed,** so that a comparison by name with an older run misses them: the slider's three label rows, the rich tooltip's page button, the switch's two checkbox rows, the chip's ripple, and the two rows that run 1 found.
- **The 17th failed row,** above.

## The rulings on the feature proof

The plan's [five points](safari-tests-plan.md#what-the-implementer-owes), on the [feature proof](../reviews/safari-triage-1/feature-proof-claude.md), are in `1a1a2ab70`. The [readings](checks/rulings-witnesses.txt) are in Chromium, and each edit was taken out again.

| Point | What changed | Its witness |
| --- | --- | --- |
| 1, #650 | In Safari, a `beforeEach` in `playwright-commands.ts` skips each row with the tag. The tag keeps its own `skip`. The comment on a row's condition is gone | With Safari simulated, the review's probe has its 6 tagged rows skipped, and its untagged row runs. Without the hook's skip, the 4 rows with their own condition fail |
| 2, #791 | `mx-assist-chip`, `mx-button`, `mx-icon-button` and `mx-split-button` each have a row that opens the menu by a press, closes it with Escape, and expects focus where a press focuses a native button | With a press that gives the package's elements no focus, the 4 rows fail and the 4 rows with a key pass |
| 3, #791 | The three chip rows also expect the events of their click | With `clickCentre` pressing nothing, the three fail |
| 4, #790 | The comment of `capture()` names the descendant that the picture can misplace | Read |
| 5 | `RD-12`'s status, and this report | Read |

- **No row is newly skipped in the gate.** For every file, in Chromium, Firefox and WebKit, `verify` skips as many rows on `1a1a2ab70` as it did on `5d3da9cca`, 1179 in all. Only the files of the four new rows grow, by those rows.
- **Which of today's rows Safari skips doesn't change.** The tag's `skip` and the tagged rows are the same, and the hook does nothing for an untagged row. So no run of the reserve was needed, and none was started.
- **The new rows don't depend on focus after a press.** With a press that focuses nothing, a native button included, as in Safari, they pass in Chromium.

### The rows without a reading in Safari

The first scheduled run after the merge of #806 reads these 9 rows, on a Monday at 05:00 UTC. A failure there brings the row's finding back. The same run is the first to read the 63 rows that [`main` brought](#the-merge-of-main-at-86a880f47).

| Rows | File | Titles |
| --- | --- | --- |
| 1 | `chip` | _"should return focus into the chip at Escape after a press, where a press focuses a native button"_ |
| 2 | `menu-anchor` | _"should return focus into the button at Escape after a press, where a press focuses a native button"_, for `mx-button` and `mx-icon-button` |
| 1 | `split-button` | _"should focus the trailing button at Escape after a press, where a press focuses a native button"_ |
| 3 | `chip` | _"should keep selected at a real click"_, twice, and _"should leave the chip in the document after remove"_ |
| 2 | `chip` | _"should keep selected"_ at Enter and at Space. They share the body of the two rows with a click, so they expect the events too |

## The merge of `main` at `86a880f47`

`4a50d0931` merges #809, #779 and #743. The one conflict was the import of `tests/browser.ts` in `rich-tooltip.browser.test.ts`. Both sides are kept: #809's two imports of the menu's modules, and this unit's `pressFocuses`. No row changed on either side. In Chromium, the files of the tooltip and the search and `menu-anchor` run with 476 rows passed and 2 skipped.

**None of the new rows has a cause that this unit repairs,** by a reading of their code and not in Safari, so none changed. None calls a Playwright command, captures a picture or presses the pointer.

| Rows | File | Why the causes don't apply |
| --- | --- | --- |
| 3 | `tooltip.browser.test.ts`, #809 | They focus the button through `tabOnto`, which presses Option-Tab in Safari. Two then open the menu or the popover with Enter, and the third opens its popover by script. So the focus that returns doesn't depend on a press (#791) |
| 2 | `rich-tooltip.browser.test.ts`, #809 | The same as the first two of the plain tooltip |
| 58 | `search-view-window.browser.test.ts`, #779 | They open the view by a key or by script, and focus buttons by script. The rows that read the window's edges and its size rely on the job's scroll bars (#793) and on the window that grows after `page.viewport` (#796), which this unit has for every file |

**These 63 rows have no reading in Safari.** Whether Safari matches `:focus-visible` on the button that gets its focus back, which #809's rows need, isn't read either. Run 2 also read the older rows of the tooltip and the search view before #809 and #779 changed those components. #743 adds only the site's rows, which no Safari project runs.
