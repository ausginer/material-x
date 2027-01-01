# Last recheck of the scroll field (repo:RD-225, #956, #1205)

**Verdict at `a0fdd9d38`: nothing holds the unit. It goes to the owner for his acceptance.** `recheck-2-1` is repaired. A field whose page writes the value or the list during a drag goes on from the page's number and follows the finger, in Chromium and in Firefox. There are two small findings, and neither comes from the repair: `recheck-3-1` is a rare case that was there before, and `recheck-3-2` is a row that failed once on a busy machine.

**Read at** `a0fdd9d38e6b9463d908e15a757e114455c98003`, against `20ec0fcae`. **Contract:** property 6 of [`RD-225`](../../decisions/RD-225.md) with its amendments of 2026-12-29, and the plan's [list for (c)](../../scroll-field-1/scroll-field-plan.md#the-implementers-list-for-c), [_After the last repair_](../../scroll-field-1/scroll-field-plan.md#after-the-last-repair) and [_When the rechecks end_](../../scroll-field-1/scroll-field-plan.md#when-the-rechecks-end). The [report](../../scroll-field-1/production.md#the-repair-after-the-second-recheck) was read as a claim. _Before_ below is the field with `useScrolling.ts` of `20ec0fcae`.

**Scope:** the change of the field since `20ec0fcae`, which is one listener in `useScrolling.ts` and five rows; S30 with its mutations; the probes of the list's step 4; and the images of #1206. **Not covered:**

- a real phone, where a browser can send the finger's moves less often, and a finger in WebKit, which nothing here can give;
- the probes of the wheel, a key and a press, because the new listener runs at a finger's move alone;
- what `main` brought with the merge, beyond the field's own files. Its units have their own reviews.

## The repair

**Property 6 holds at any moment of the drag.** The finger goes 6 rows from 40, and the page acts once on the way, at 40 moments for each act. Right means: the end is the page's number and the finger's way after it, that number is in the middle, and each run with an `input` after the act ends with one `change`.

| The page's act, in Chromium             | Before   | Now      |
| --------------------------------------- | -------- | -------- |
| Writes 500, and the finger goes on up   | 10 of 40 | 40 of 40 |
| Writes 500, and the finger goes on down | 10 of 40 | 40 of 40 |
| Sets another `max`                      | 10 of 40 | 40 of 40 |
| Both                                    | 10 of 40 | 40 of 40 |

**A native finger in Firefox** gives the same at seven moments of a drag of 5 rows, with and without a way back of 8, for a write and for another `max`: 84 of 84 runs end within a row of what is due ([output](checks/recheck-3-firefox.txt)). Those of Chromium are in [`checks/recheck-3-chromium.txt`](checks/recheck-3-chromium.txt).

**What the hold is for still works,** in Chromium, 5 of 5 runs each:

- a finger that rests, or trembles by 1px, stays on a written 500 with no event, also when a notch still glides as it comes down;
- three notches glide, a finger comes down, the page writes 500 and the finger goes on by a row: 501;
- a change of the zoom and a write in one `input`: 500, with no event;
- after a change of the zoom, a finger that has rested and goes on is followed.

**The finger's moves come often enough.** The plan told the implementer to stop if they come too seldom. On the busy machine, the median between two was 69ms and the longest 233ms, and no run ended more than a row from what was due.

**The author's probes give what the plan's tables say.** A page that writes the next even number ended on 56 in each run here, in Firefox too, where the plan's table has 50 to 54. The known limit of `RD-225`, 50 to 58, covers it. `pairs.ts` with `finger` marks none.

## Findings that don't hold the unit

### recheck-3-1 (A): after a page disables the field and enables it again under a finger, the field moves by itself under that finger

**Current behavior.** A finger drags the field, the page disables it at 42 and enables it 50ms later, and the finger stays down. The field follows the finger. But each time that the finger rests between two numbers for 200ms, the field goes to the nearest number under it, by 0.38 of a row here, and fires `change`. The user hasn't lifted the finger, and gets a `change` at each such rest: 3 in each run.

**Why it is a problem.** Property 6 says that the field _"never moves by itself under a finger that the engine tells it of"_. A page that saves at `change` saves numbers in the middle of a drag.

**Why it doesn't hold the unit.** It isn't worse than before: at `20ec0fcae` the field does the same, in 5 of 5 runs with 3 `change` each. The value, the number in the middle and the events agree, and each `change` is for a number that the user chose. The page has to do two acts during one drag. The repair makes one part better: the field now follows the finger as soon as it is enabled, and ends on 45 for 5 rows, where it ended on 42.

**No row reads a finger on a field that is enabled again.** A mutation of my own, by which a finger's move doesn't end the hold while a `change` is owed, survives. It differs from the code in that case alone, because a page's write clears the owed `change`.

**Evidence.** The lines _disabled_ in [`checks/recheck-3-chromium.txt`](checks/recheck-3-chromium.txt). **Proposed:** a known limit, or an issue.

### recheck-3-2 (B): a row of the events can fail in WebKit on a busy machine

**Current behavior.** _should be one change for 40 notches 100ms apart, after the field has stood still_ failed once in this review's WebKit run, with a load of 56 on 12 cores. It expects at least 195ms between the last `scroll` event and the `change`, and read 178. The one `change` and its number were right.

**It isn't the repair's.** Nothing sends WebKit a touch here, so the new listener doesn't run. With a load of 6 to 9, the row passed in 6 of 6 runs with the repair and in 6 of 6 without it. I didn't read the cause.

**Why it is a problem.** WebKit runs in the merge queue, so the row can stop a pull request that has nothing to do with the field, as #1272 and #1277 can.

**Evidence.** [`checks/recheck-3-suites.txt`](checks/recheck-3-suites.txt). **Proposed:** an issue, or a line in #1277.

## The images of #1206 haven't changed

**All 8 are the same bytes at this head.** `verify`'s `chromium` job drew the eight rows at `a0fdd9d38` on GitHub's runner and uploaded them, and each file is identical to the one of #1206 at `55eede46c` ([hashes](checks/recheck-3-images.txt)). So neither this repair nor the earlier ones nor `main` changed them. The feature proof's approval stands, and no image needed another inspection.

## Tests, mutations and engines

- **`verify`** fails on this head as expected ([run 52635862084](https://github.com/ausginer/material-x/actions/runs/52635862084)). In `chromium`, 438 of 439 files pass, and the 8 failures are the visual rows with _"No existing reference screenshot found"_. The site, `static`, `docs`, `windows` and `measurements` jobs pass. Firefox and WebKit are skipped there, so both were read locally. **Nothing is accepted until `verify` passes,** which needs #1206.
- **Unmutated, one engine at a time,** the field's five files without the visual one: 315 passed in Chromium. 299 passed and 14 were skipped in Firefox. In WebKit 282 passed, 28 were skipped, and one failed (`recheck-3-2`).
- **Mutations repeated in the three engines** ([output](checks/recheck-3-mutations.txt)): S30's three. Each fails the rows in Chromium that the report names. Firefox and WebKit skip those rows, because their suites have no finger, so there the native finger is the evidence for Firefox and nothing is for WebKit.
- **Repeated in Chromium alone:** S28's mutation on a new touch, which fails the fifth row as the report says. My second mutation, by which a move ends the hold of a zoom in place of a write's, fails all four rows of S30.
- **None read from the record alone.** The other mutations are of code that this repair doesn't change, and the second recheck ran them.
- **The known failures came up under mutations that can't cause them:** the row of #1277 twice in Chromium, and the row of #1272 twice in Firefox. Neither failed without a mutation.
