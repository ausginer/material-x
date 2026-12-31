# PR #1178, `mx-modal-date-picker`: fifth feature proof

**Files were read at:** `86def4f64`, the head of `material-x/date-pickers-1` and of PR #1178, with `main` merged through #1283 (`8e2c928db`). The proof covers the repairs since `d0b64e3ec`, which answer proof-19 to proof-25 of the [fourth proof](feature-proof-4-claude.md).

**Governing records:** [`repo:RD-217`](../../decisions/RD-217.md), [`repo:RD-218`](../../decisions/RD-218.md) through its eighteenth amendment, and the [plan](../../date-pickers-1/date-pickers-plan.md), with its section [_What holds in place of the stopping rule_](../../date-pickers-1/date-pickers-plan.md#what-holds-in-place-of-the-stopping-rule). The [report](../../date-pickers-1/implementation-report.md#the-rows-that-repeat-a-try) was read as a claim.

**Verdict: one case goes to the owner as a question, and the unit isn't accepted before his answer. Everything else that I read holds.**

- **In Chromium, the calendar can stay between two months** after a wheel across and a wheel downward, on a busy machine (proof-26). It stays so until the user moves it. The plan sends such a case to the owner, because its end is wrong. The known limits that he accepted end at a month.
- **The last repair didn't bring it.** The months' code of `d0b64e3ec` does the same.
- **The fourth proof's findings are repaired,** in the three engines.
- **The inspection of #1179's 22 images still holds** for this head.

## Findings

### In Chromium, a wheel downward can leave the calendar between two months

**proof-26, tier A. For the owner, by the plan.**

- **Contract:** `RD-218` property 10: _"Every scroll of the months ends at a month, by one rule"_, and _"It doesn't matter who started the scroll, or what stopped it."_ The plan: a case goes to the owner _"if the months stand still off a month's place for more than a second"_.
- **Current behavior:** right after the opening, the user turns the wheel across by a part of a month, and turns it downward a moment later. The calendar stays 72 or 144px off its place, with parts of August and September in view. The header names the nearer month. It was still so 5s later. The next button then goes to the right month, and _OK_ gives the selected date unchanged.
- **Evidence** ([readings](checks/runs-5.txt), part 2). The third proof's wide probe, in two test files side by side, on 12 cores. The counts are of the 96 tries with a wheel across and then one downward:

  | Code | Cores for the run | Load at the start | Stays between two months |
  | --- | --- | --: | --: |
  | This head | all | 29 | 15 |
  | This head | all | 8 | 0 |
  | This head | 4 | 39 | 20 |
  | This head, with a trace | 3 | 16 | 27 |
  | The months' code of `d0b64e3ec` | 3 | 36 | 29 |

- **How long it stays:** the first run read the calendar after 900ms without a movement. The other runs read it again 5s later, and each of the 76 bad tries was unchanged.
- **The cause is traced,** and the 27 tries with a trace all show it. After 200ms of standing still, the picker calls its smooth `scrollTo()`. The wheel downward reaches the page before that scroll's first step, and no `scroll` event follows. 200ms later the picker finds the months where they were when it sent them on, so it takes the place for the nearest one that the browser can reach, and ends the scroll. `settle()` in `useScrollPool.ts` compares `position !== sentFrom` for this.
- **The same end without a busy machine,** with the browser's snapping turned off as DP-65 does (part 3). When a script stops the picker's scroll before its first step, the calendar stays off its place in 16 of 16 tries in each of the three engines. A wheel downward does it in 2 of 16 in Chromium, and in none in Firefox and WebKit.
- **It is probably what fails DP-65.** In one of my two whole runs, at a load of 74, two of that row's tries failed in Chromium. They are the same act. I didn't trace them.
- **Where it didn't come:** in the runs of part 4, which look for it in other ways, mostly with one file alone. So it needs a slow page, and I can't say how often a user meets it. A page that is slow while its dialog opens is the likely place.
- **Why it isn't one of the known limits:** the calendar doesn't stand at a month. The seventeenth and the eighteenth amendment both end at one, in its place.
- **Required property:** a scroll that is stopped before its first step ends at a month too, or the owner accepts the case and `RD-218` names it.

### A row of DP-64 can fail in WebKit

**proof-27, tier B. It doesn't block.**

- **The row:** _"should leave the button's scroll for a wheel that turns the months back"_, in right-to-left. It already repeats a try that a busy machine undoes.
- **Evidence** ([readings](checks/runs-5.txt), part 1): it failed in 1 of 5 runs of the three amended groups of rows in WebKit, at a load of 29. It failed once more in a run whose mutation, `scrollend` alone, didn't fail it in the two other runs.
- **It didn't come again** in 26 further runs of the row, or in 120 traced tries of the same act. WebKit's report has no text of the assertion, so I don't know what was wrong, and I can't say whether the picker or the row is at fault.
- **Why it is a problem:** `verify` runs this row in WebKit, so the job can fail with nothing changed.
- **Required property:** the row passes on a busy machine, or the record says why it can fail.

### The description of #1178 is out of date

**proof-28, tier B. It doesn't block.**

- It says that `main` is merged at `cef71505a`, and that _"the images aren't recorded for this repair's head yet"_. The head has `main` with #1283, and #1179 is recorded from it.
- It says _"Each scroll of the months ends at a month, whoever started it and whatever stopped it"_, which proof-26 contradicts.

## The fourth proof's findings

| Finding | Result | Evidence |
| --- | --- | --- |
| proof-19, a page zoom in WebKit | **Repaired** | 40 of 40 tries keep August, from 0.8 to 1.5 and after the return to 1. Chromium's device scale factor: 24 of 24 |
| proof-20, the `display` of an element around the picker | **Repaired** | The fourth proof's probe has no bad try in the three engines. DP-71 |
| proof-21, a direction that changes at rest | **Repaired** | The same probe. DP-72, and DP-75 for a change there and back |
| proof-22, a second finger | **Repaired** | Its probe, and DP-73, in Chromium |
| proof-23, `content-visibility: hidden` | **Repaired** | Its probe, and DP-74 |
| proof-24, a CSS `zoom` in WebKit | **Repaired** | Its probe, and DP-70 |
| proof-25, records that name less than what happens | **Answered** | `RD-218`'s twelfth to eighteenth amendments, and the element's page without the pattern to avoid |

**A new probe** ([`new-5`](probes/new-5.browser.test.ts.txt)) changes the direction, turns the window and zooms in moments that the rows don't have: behind the years, behind the input view, in a closed picker, during a key's scroll, and after a tap or _OK_. It has no bad try in the three engines.

**#1283's text field** is right in the input view, in the three engines. The label is raised with a text or the focus and at rest without them, also after a reopening and after a value that the page writes.

**Known limits that I met,** and don't report as findings:

- A wheel that the page hears of 215 and 284ms after the last scroll event is undone, in 2 of 40 tries in Chromium. This is the seventeenth amendment's limit.
- A fast swipe goes on for one to three months, and ends in its place.
- A diagonal trackpad in WebKit ended one to three months further in 4 of 8 tries, in its place. The third proof read the same.

## The images of #1179

**The inspection holds.** #1179 is recorded at `d40c4db96` from `86def4f64`. Its 22 images are the same files as at `cca349c77`, by their hashes. Between `cca349c77` and this head, the visual rows, `m3-spec` and tproc's tokens don't change. The third proof's `baselines` pass approved 19 of them, and the fourth proof's pass approved the other three. No image is new or changed, so no pass ran again.

## Runs

**Unmutated,** one engine after another ([readings](checks/runs-5.txt), part 1):

| Files | Chromium | Firefox | WebKit |
| --- | --: | --: | --: |
| The picker's eight behavior and spec files | 364, 2 failed | 336, 30 skipped | 332, 34 skipped |
| The same again, at a load of 12 | 366 | not run | not run |
| The shared suites: axe, reduced motion, `traits-baseline`, `core/hidden`, the default keywords | 743 | 561, 182 skipped | 561, 182 skipped |

**`verify`** (run 52807616886, on this head) fails. The job `chromium` has 22 failing rows, all in the picker's visual file, each with _No existing reference screenshot found_. Its other 441 files pass. **`firefox` and `webkit` didn't run,** so the two engines were read here alone. Nothing is accepted until `verify` passes on the head that has the images.

**Mutations repeated in the three engines** ([results](checks/mutations-5.txt)). The numbers are failed rows, and a dash means none.

| Change | Rows | Chromium | Firefox | WebKit |
| --- | --- | --: | --: | --: |
| The month and the track in container units | DP-70 | – | – | 4 |
| The same, and a jump at rest stays | DP-71 | – | – | 10 |
| A jump at rest stays | DP-72, DP-75 | 22 | 24 | 26 |
| The directions aren't compared during a scroll | DP-72 | 4 | – | 2 |
| A scroll from rest keeps the direction before | DP-72 | 2 | 2 | 2 |
| The picker's own scroll doesn't record its direction | DP-72 | 3 | 3 | 3 |
| The watch ends while the months have no size | DP-74 | 8 | – | – |
| A jump is taken back after a wheel too | DP-76 | 2 | 2 | – |
| Only a scroll that code started is watched | DP-65 | 28 | 24 | 12 |
| 3.6px counts as in place | DP-65 | 4 | 4 | 4 |
| A jump forgets its month | DP-66 | 6 | 6 | 3 |
| The focus stays where the redrawn days put it | DP-66 | 2 | 2 | 2 |
| The focus is taken from where the user moved it | DP-66 | 2 | 2 | 2 |
| A return places no month | DP-67 | 6 | 5 | 2 |
| The month at rest holds until a wheel or a finger | DP-69 | 2 | 2 | 2 |
| A place by the calendar's width | DP-37, DP-62, DP-63 | 32 | 24 | 16 |
| The month is placed at each new size | DP-37, DP-63 | 5 | – | – |
| `scrollend` alone ends a scroll | DP-64, DP-65 | 7 | 12 | – |
| Every wheel takes the scroll over | DP-64 | 1 | – | – |
| No wheel takes it over | DP-64 | 3 | 3 | 2 |
| No wheel with Shift does | DP-64 | 1 | 1 | – |
| A calendar that isn't drawn is placed | DP-61 | 1 | 1 | 1 |

- **In Chromium alone,** because their rows need its protocol for a finger: each finger on the screen counts (DP-73, 2 rows), a resting finger is standing still (DP-64, 2 rows), and a touch starts the wave at `pointerdown` (DP-68, 2 rows).
- **Every change fails a row in at least one engine.** In the fourth proof, `scrollend` alone and every wheel also failed rows in WebKit. Now they don't, in three runs of each, but for the failure of proof-27. I don't know why.
- **Read from the records and not repeated:** 361px in the sheet, a place by the width with no placing at a return, and the ripple's other changes. The [fourth proof](feature-proof-4-claude.md#runs) repeated the last two.

**My probes** are in [`probes/`](probes/), with the ending `-5`. Other sessions used the machine during the runs.

## Not read

- Safari itself, a real phone, a real trackpad, a pen, a zoom by a pinch, a screen reader, and a page in React.
- A finger in Firefox and WebKit.
- How often proof-26 comes on a user's machine, and its end after more than about 6s.
- The whole of material-x's suite in Firefox and WebKit, and the site's rows there. `docs-build`, `docs-smoke`, the size and the site's rows in Chromium, other than in `verify`.
