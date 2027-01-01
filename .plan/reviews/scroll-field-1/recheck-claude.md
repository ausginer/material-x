# Recheck of the scroll field after its repairs (repo:RD-225, #956, #1205)

**Verdict at `52271849e`: not accepted.** The four findings of the [feature proof](feature-proof-claude.md) are repaired as the plan's rows describe them, and every affected file passes in the three engines. But three findings of tier A and one of tier B are open. `recheck-1` breaks a sentence of property 6 word for word: in Chromium, a zoom that changes while a notch glides throws the value to a number that nobody chose. `recheck-2` came with the repairs. `recheck-3` was there before them, and the feature proof missed it.

**Read at** `52271849e396930f3904efdbb1745e222f6db59a`, with `main` at `6e7add69e` merged. **Contract:** the fourth amendment of [`RD-225`](../../decisions/RD-225.md), properties 6 and 11 with their known limits, and the plan's [_The feature proof's findings_](../../scroll-field-1/scroll-field-plan.md#the-feature-proofs-findings) with S23 to S27 and the stricter S6, S8, S11 and S14. The [report](../../scroll-field-1/production.md#the-repairs-after-the-feature-proof) was read as a claim.

**Scope:** what changed outside `.plan/` after `7fd2974db`: the field's source and rows, and both merges of `main`. **Not covered:** a real phone, trackpad or Safari, Firefox's page zoom during a notch, and the other parts of `main`, which have their own reviews.

## Findings

### recheck-1 (A): in Chromium, a zoom that changes while a notch glides moves the value by itself

**Current behavior.** The browser goes on with its glide in the old zoom's pixels, and the field takes the place where that ends as the user's choice, with `input` and `change`.

| What changes the zoom | List | The value goes |
| --- | --- | --- |
| The page sets a CSS `zoom` of 1.5, 30ms or 60ms after a notch | 0 to 10000 | from 5000 to 3335 or 3334, in 8 of 9 runs |
| The same with 0.8 | 0 to 10000 | from 5000 to 6252 or 6253, in 6 of 6 runs |
| The same with 1.5, after 60ms | 0 to 59 with `loop` | from 40 to 8, in 3 of 3 runs |
| **The page sets 1.5 in the field's own first `input`** | 0 to 10000 | from 5000 to 3335, in 3 of 3 runs |
| **The user's page zoom, Control and `=`,** 60ms or 120ms after a notch | 0 to 10000 | from 5000 to 4548, in 2 of 2 runs |

At 120ms after a notch, a CSS zoom of 0.8 ended at 6253 in 1 of 3 runs. The other runs, and those with 1.5, came back to 5002 after an `input` for the wrong number. At 200ms, when the glide is over, all runs are right. After a key all are right. A transition of the zoom that starts 60ms after a notch gave 5000, 5000 and 5008. Firefox and WebKit are right in each of these CSS cases, and end within the notch's 3 numbers.

**Why it is a problem.** Property 6: _"When a zoom changes while the field is drawn, at once or in a transition, the number is in the middle again afterwards, the value is the same […] A movement that is under way then ends on the number that it has reached, with its `change`."_ Property 11 gives `input` to changes by the user. The fourth row is a field that sets the page's own zoom, and there each notch of a wheel can meet it.

**The browser has a part in it.** A plain scroll container jumps the same way in Chromium, to row 3334.87. In Firefox it does too, and there the field repairs it.

**Evidence.** The rows `during:` and `page zoom:` of [`probes/recheck-traces.ts`](probes/recheck-traces.ts) in [`checks/recheck-traces.txt`](checks/recheck-traces.txt), and _change: during a notch_ in [`checks/recheck-chromium.txt`](checks/recheck-chromium.txt). S23 has no case with a wheel under way.

**Required property.** As the decision has it. **For the architect:** if the page's own zoom can't be met, because `currentCSSZoom` doesn't tell it, whether that part becomes a known limit.

### recheck-2 (A): under a CSS zoom of 0.5 in Chromium, a second notch goes two numbers too far, and the third goes back first

**Current behavior,** with a real wheel. A notch that comes during the field's own way counts by the event's `deltaY` divided by the zoom, which is 240px. Chromium scrolls 120px.

- **Two notches 420 to 500ms apart** end on 48 in 9 of 9 runs. The browser's place is at row 45.3, so 46 is the first number that isn't before it, and 47 is the most that the property allows.
- **Three notches 440ms apart** go 13 numbers in 26 of 26 runs, for the 6.9 rows that a plain container goes. In between, the value goes from 48 back to 45, and the scroll position goes back by up to 64px.
- Without a zoom, the same three notches go 9 numbers and never back, in 12 of 12 runs.
- **WebKit at 0.5 can end short,** with Playwright's wheel: two notches 340ms apart ended on 48 in 1 of 3 runs, where a plain container is at row 49.2, and three notches 330ms apart went 13 numbers in 1 of 4 for 13.8 rows. WebKit doesn't tell its zoom, so the field asks for less than the browser scrolls. The known limit has a stop and one number more, and not a place that is too short.

**In Chromium it came with the repairs.** With the division taken out, the three notches go 9 numbers and the two go 6, and nothing goes back. The division is right in Firefox, which multiplies its `deltaY` by the zoom. By the numbers, the defect begins at a zoom below about 0.58. I read 0.5, 0.8 and 2, and 0.8 and 2 are right.

**Why it is a problem.** Property 6: the field goes _"never back"_, and under a CSS `zoom` the place _"is the browser's own, and the field can go one number farther"_. S25 reads one notch at rest, so no row sees it.

**Evidence.** The rows `two:` and `three:` in [`checks/recheck-traces.txt`](checks/recheck-traces.txt), the same without the division at the end of [`checks/recheck-variants.txt`](checks/recheck-variants.txt), and `zoom series` in `checks/recheck-*.txt`.

**Required property.** As the decision has it, also for a notch during the field's own way.

### recheck-3 (A): in Firefox, a page's listener that reads `deltaMode` makes a notch stop and go back

**Current behavior.** A page has a `wheel` listener in the capture phase, on the window or an ancestor, that reads `event.deltaMode` before `deltaY`. Firefox then gives every later listener lines and not pixels: 6 in place of 126. The field takes the notch for a step of 6px. It stands still for 238ms at row 42.42, goes back by 22px and rests on 42, and not on 43, in 7 of 7 runs. Chromium and WebKit give pixels in either case.

**Why it is a problem.** Property 6: after a notch the field goes on _"never back (Q7)"_ and to _"the first number that isn't before the place that the notches asked for"_. Another script on the page decides whether that holds. It is the smallest of the three, because only a listener in the capture phase comes before the field's, and the field still ends on a right number with its events.

**It isn't the repairs' defect.** The line that reads `deltaY` was there at `d027aed9d`.

**Evidence.** `lines:` in [`checks/recheck-traces.txt`](checks/recheck-traces.txt) and `deltaMode:` in [`checks/recheck-firefox.txt`](checks/recheck-firefox.txt).

**Required property.** A notch has the same result whatever another listener has read. **For the architect:** or a known limit.

### recheck-4 (B): six parts of the repairs can be taken out with every row green, and a user sees each

I took out more than the author's record has. Each of these passes the file that holds its rows in the three engines, and changes what a user gets ([mutations](checks/recheck-mutations.txt), [effects](checks/recheck-variants.txt)):

| What is taken out | What a user then gets |
| --- | --- |
| The comparison of the zoom at a scroll event | Firefox: the value goes from 5000 to 5019 in a transition of the zoom, and to about 3335 when the zoom changes after a notch or a key |
| The comparison at a key and a press | Firefox: a key in the same task as the change goes from 5000 to 3334 |
| The observer's `device-pixel-content-box` | Firefox: with `loop`, the field stays 3,333 rows from its number after the zoom becomes 1.5, so it draws none |
| The guard at a scroll event of a disabled field | Chromium with a real wheel: the disabled field goes on from 41 to 43 or 45, with `input` |
| That guard's scroll back to the number | Chromium with a real wheel: the disabled field rests four rows from its number after three notches, and in 1 of 3 runs changed its value |
| The release of the finger when the field gets disabled | Chromium: `change` waits until the finger is lifted, and not at most 200ms |

**Why it is a problem.** The code is right today. S23 has a transition, and S27 has three notches and a finger, so the rows look as if they held these. S27's wheel has no glide in a suite in Chromium and Firefox, so nothing is left to scroll after the field is disabled. S23's observer case passes in the suite's page and fails in the probe's.

**Two more survive, and I read no effect of them:** the comparison on each frame, and the check for a disabled field at the end of the 200ms.

**Required property.** A row fails with each of the six.

## The questions of the task

**Firefox's prevented notch holds against properties 6 and 11,** as the code treats it. A plain container scrolls by such a notch too, so it is a wheel that the browser scrolls by, and the known limit _"the browser scrolls and the field follows"_ covers it. Each reading ends on a right number with one `change`. Two things for the architect:

- **The cause is recorded wrongly,** in that limit, in `production.md` and in the comment on `dropPrevented`. It isn't the glide. Firefox still scrolls by a prevented notch 700ms and 1,200ms after the one before, when nothing moves any more, and no longer at 1,700ms. Chromium's event can't be prevented at 300ms and can at 700ms. So a page that prevents the wheel only some of the time sees the field move for more than a second after the last free notch. The code doesn't depend on the cause, because it goes by the scroll position.
- **During the field's own way, such a notch goes back by up to half a row.** At 700ms the field went to row 45.42 and then back to 45, because it is taken as a scroll and not as a notch. The property's _"never back"_ is about notches, and the limit could say it.

**A pause that no text names, and I don't count it as a finding:** when the page prevents the first of two notches 60ms apart and not the second, the field stands still for 217 to 252ms before its last step, in the three engines, and ends on the right number. In WebKit the same comes when the second is prevented 60ms after the first. The prevented notch stays in the sum until the field has stood still. **For the architect:** whether `RD-225` names it.

**The exception in `RD-125` is right.** `main`'s seventh, from #1210, is unchanged, and this unit's is the eighth in the amendment's line, in property 2 and in `production.md`. No other text gives this exception a number, and `useRemovedFocus.ts` names the seventh, which is #1210's.

## What holds

- **`proof-1`.** The review's `zoom.ts` gives 354 readings in the three engines, at CSS zooms and at the page's zoom: each number is within 1px of the middle, and none has an event. So do 61 factors in both lists, 9 changes at 5 moments each, and transitions. A zoom on the field itself or on the root, one of 0.01, a transition of 3s and one in steps, a change while the field is hidden and one that is taken back in the same task are right too.
- **A press** goes to its number under a turn of 90°, −30°, 45° and 200°, a skew, a mirror and a perspective, inside and on each side outside, in the three engines, and by a tap in Chromium.
- **`proof-2`.** A prevented wheel at rest or after a key changes nothing. With Shift, the field moves only in WebKit on Linux, where a plain container does.
- **`proof-3`.** With a real wheel, a key and a finger, no `input` follows and one `change` comes, within the 200ms also under a finger that stays. A field that is enabled again during the movement ends on a right number.
- **`proof-4`.** Each of the four mutations fails its row, in the engines where it shows.
- **The rare stop** didn't come: 60 series of 20 notches in Firefox all end on 89, with a longest pause of 41ms, and 60 in Chromium on 87, with 34ms. None goes back.
- **The wheel's other probes** have the results of S16 and S17: `way-back-control.ts` with 80 series of 20 notches and 120 single ones, none back and none stopped for 100ms; `second-notch.ts` with no lost notch in 96 runs; `step-in-own-way.ts` with none of 48 series back, and single steps that go against the wheel by at most 36px, as in the author's record; `going-on.ts` with at most 55ms after 8 notches. In `firefox-finger.ts` each fling ends with one `change` and no jump back.

## The merge with `main`

`git diff 6e7add69e` outside `.plan/` and the field's own directories has 35 files, and each change is this unit's. Nothing in `src/slider/` differs. **The counts are right:** 37 components, because the carousel and the side sheets of #1181 and #1164 were in the 36 already, and the map, the roadmap's rows and the category table say so. The lists of elements have both `main`'s new elements and this one.

**`main` has gone on since,** to `2f1dc80bd` with the FAB menu (#1157), #1223 and #1229. A trial merge conflicts in one file, `packages/site/tests/rows/roadmap.node.test.ts`. That merge isn't read here.

**The site's rows** (`components`, `roadmap`, `spec-page` and `home`): CI passes them in Chromium on this head. Here 476 passed and 1 failed in Firefox, and 469 and 0 in WebKit. The one is CC4, a load of `#accessibility-title` that arrives in parts. It passes alone, and #1075 is open for these rows on a busy machine, so it isn't this unit's.

## The images (#1206)

Its 8 images were approved at the feature proof. #1206 is still at `55eede46c`. The repairs change one rule of the sheet that an image could show, `.target`, and it paints nothing. I didn't compare the images again: the visual rows are CI's, and they run against them once #1206 is merged. If one differs then, it is recorded and inspected again.

## Tests, mutations and engines

- **`verify`** fails on this head, as expected ([run 52343377379](https://github.com/ausginer/material-x/actions/runs/52343377379)): the only failures are the 8 visual rows, _"No existing reference screenshot found"_. Its other jobs pass, the site's in Chromium included. Firefox and WebKit are skipped there. **Nothing is accepted until it passes.**
- **Unmutated, one engine at a time:** the field's five files without the visual one, `axe`, `traits-baseline`, `forwarded-slots`, `forwarded-children`, `reduced-motion`, `forced-colors` and `core/hidden`: 1,482 passed in Chromium, 1,288 and 192 skipped in Firefox, 1,065 and 415 skipped in WebKit. None failed.
- **Mutations repeated in the three engines:** the 30 of [`checks/recheck-mutations.json`](checks/recheck-mutations.json), for S23 to S27, S6, S8, S11 and S14. 22 fail a row in at least one engine, and 8 in none (`recheck-4`). Where one shows in some engines alone, the cause is known: `offsetHeight` and the second selection in WebKit, the placing after a zoom and the comparison at the end of the 200ms in Firefox, and the division by the zoom and Shift not in WebKit, which has no `currentCSSZoom` and scrolls with Shift.
- **Read from the author's record alone:** none of the repairs' mutations.
