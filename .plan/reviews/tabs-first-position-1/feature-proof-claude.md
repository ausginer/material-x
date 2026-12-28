# PR #1241, the tabs' indicator and the bar's first position (#1233, #1234): feature proof, UNFINISHED

**This review is unfinished and has no verdict.** The owner paused the work on 2026-12-28. The findings below are what I read until then, and the rest is in [What is next](#what-is-next).

**Files were read at:** `57e475cfd`, the head of `material-x/tabs-first-position-1` and of #1241. The base is `f22b69630`. Mutations and probes ran in the slot, and the source is restored.

**Governing records:** [#1233](https://github.com/ausginer/material-x/issues/1233) and [#1234](https://github.com/ausginer/material-x/issues/1234) at revision 0, [`repo:RD-160`](../../decisions/RD-160.md) property 8 with its second ruling of 2026-12-28, and [`repo:RD-270`](../../decisions/RD-270.md) properties 2 to 4 with its ruling of that day. The [report](../../tabs-first-position-1/tabs-first-position-report.md) was read as a claim.

**`verify` passes on this head,** in Chromium ([run 52399681402](https://github.com/ausginer/material-x/actions/runs/52399681402)). It isn't reduced, although the last commit has `[noci]`, because the branch changes source. Its Firefox and WebKit jobs are skipped, so those engines are read locally.

## Findings so far

### The bar takes a visitor's position for its own, and leaves it

**proof-1, tier A. This unit causes it.**

- **Current behavior,** for both elements in the three engines. The visitor has scrolled the bar to 300px, before the upgrade or before the bar has a selected tab. In one task, the page selects a tab that is in view there, then replaces it with a selected one, or leaves it and appends a selected one. The bar goes to the new tab, at 946px to 1093px. On `f22b69630` it stays at 300px.
- **Evidence:** the cases "visitor" and "scrolled by the visitor" of the [readings](checks/readings.txt), by two probes ([one](probes/first-position.browser.test.ts.txt), [two](probes/upgrade.browser.test.ts.txt)). Without the page's selection, the bar stays at 300px on both commits.
- **Cause:** `revealSelected` in `useBarScroll.ts` records `bar.scrollLeft` as the bar's own also when the bar didn't move.
- **What it contradicts:** `RD-270` property 3, and #1174's promise. The ruling's _"A position that the bar took before that frame isn't the visitor's"_ doesn't cover it, because the bar took no position.
- **Required property:** a place where the visitor scrolled the bar stays the visitor's when a selection of the page doesn't move the bar.

### A bar whose content gets shorter before its first position cuts off the selected tab

**proof-2, tier A. On `f22b69630` too, and not worse here. It is routed to the architect.**

- **Current behavior,** for both elements in the three engines. In a drawn bar without a selected tab, the page selects the last of 20 tabs, and in the same task replaces them with eight new ones, the first selected. The browser moves the bar to its new end, at 174px. The bar takes that for the visitor's place, and the first tab stays cut off by 174px.
- **Evidence:** the cases "shorter" of the [readings](checks/readings.txt). Without the first selection, the tab is shown.
- **What it contradicts:** `RD-270` property 2 with its ruling. The report's case 2 repairs the same sequence only where the content doesn't get shorter.
- **Required property:** the ruling's sentence also holds when the browser has moved the bar from the place that it took.

### A new row failed once in WebKit, probably because WebKit drew the tab without its sheet

**proof-3, tier B, on the row. The cause isn't confirmed.**

- **What I read:** in the unmutated suite, _should show a selected tab that the page appends in the task in which it selected another and left it_ failed for `mx-link-tabs`, with 721px cut off ([run](checks/suites.txt)). The machine's load average was about 25.
- **What I infer:** by the widths of the other readings, a tab with its sheet would be cut off by about 748px at the bar's former place. The difference, 27px, is how much narrower WebKit draws this tab without its sheet. The bar then waits, as `RD-270` rules, but the row reads the first frame alone.
- **Why it is a problem:** the merge queue runs this row in WebKit, where it could fail at random.
- **Required property:** the row passes whether or not WebKit's first frame has the tab's sheet.

### No row fails when a read keeps a `latest` that has left the bar

**proof-4, tier B, on the rows and the report. Read in Chromium alone.**

- **What the report says:** two rows fail with this mutation. That reading is of `2c4676569`.
- **What I read:** at the head all 175 rows pass with it ([mutations](checks/mutations.txt)). The observer no longer sets `latest`, so those two rows don't reach it.
- **Not read:** what a page sees with the mutation. The case to try is a page that selects a tab, removes it while it is selected, and appends a selected one.
- **Required property:** a row fails without that line, or the line isn't needed.

### A tab counts as drawn before the frame is drawn, when the page corrects it in a resize observer

**proof-5, tier A, narrow. On `f22b69630` too. It is routed to the architect.**

- **Current behavior,** for both elements in the three engines: a page adds a container with the first tab selected, and selects the third in its own `ResizeObserver`, which it created after the container. The motion starts at the first tab, which no frame drew (the case "observer" of the [readings](checks/readings.txt)).
- **What it contradicts:** `RD-160`'s second ruling, read literally.
- **Required property:** the ruling and the code agree on this case.

## What holds so far

- **The coordinator's cases.** The five of the report have rows, and those rows fail on the source of `f22b69630`, but for the smooth scroll. That one fails in WebKit alone by the report, which I haven't repeated.
- **An upgrade.** The motion starts at the markup's tab, the fourth, in the three engines: when all modules run in one task, and when the tabs' module runs frames after the container's or before it.
- **#1174 after an upgrade.** The bar stays at 300px, and a tab that the page selects out of view is shown.
- **WebKit without the sheet.** Of 32 pages in which the page created both tabs before the container, 13 drew them without their sheets, and none stays cut off. On `f22b69630`, each of the 9 such pages does.
- **The two older rows that wait now.** Each still fails in Chromium when the tab's own motion counts in its place or goes on, which is what their titles say ([mutations](checks/mutations.txt)). I haven't compared this with `f22b69630`.

## Runs

The report's 15 files, unmutated, at the head ([totals](checks/suites.txt)):

| Engine   | Passed | Skipped | Failed       |
| -------- | -----: | ------: | ------------ |
| Chromium |   1382 |       0 | 0            |
| Firefox  |   1191 |     191 | 0            |
| WebKit   |   1185 |     196 | 1, `proof-3` |

**Mutations:** all 22 in Chromium, the first ten in Firefox, none in WebKit. The ten fail the same number of rows in both engines.

## What is next

1. Repeat the row of `proof-3` in WebKit under load, with the tab's sheet in the reading, and the older rows that append a tab and read the first frame.
2. Finish the mutations in Firefox, from _a read keeps a latest item that left_, and run them in WebKit: `node .plan/reviews/tabs-first-position-1/probes/mutate.mjs <output file> firefox,webkit`. A third argument selects them by name.
3. Read what a page sees with the mutation of `proof-4`.
4. Compare the two older motion rows with `f22b69630`: which mutations of `TabCore.ts` each caught there, and which now. Run the tests of `f22b69630` on the head's source, and judge each row that fails.
5. Read each new row in WebKit first in a page of its own, and repeat the probes of #1228's reviews there.
6. Run the site's six rows of #1173 in the three engines, with `material-x` built from the head.
7. Give the verdict.

## Not read

- Safari itself, and the painted pixels.
- Whether a tab without its sheet beside a selected tab that has one occurs in WebKit by itself. When a probe takes the sheet away, the selected tab ends cut off by 26px to 41px. In 24 WebKit pages it didn't occur, but the control drew no sheet in only 1 of 24 there.
