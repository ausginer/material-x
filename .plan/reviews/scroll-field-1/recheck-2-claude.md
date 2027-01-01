# Second recheck of the scroll field (repo:RD-225, #956, #1205)

**Verdict at `0bb5762b1`: one finding holds the unit, `recheck-2-1`, and it goes to the owner.** When the page writes the value or the list while a finger drags the field, the field stops following that finger. It came with the repairs, needs no zoom, and shows in Chromium and Firefox. By the letter of the plan's list, three rarer cases end wrongly too: `recheck-2-2`, `recheck-2-3` and `recheck-2-4`. None of them came with the repairs, and I propose each as a known limit or an issue. Everything else in the scope is as the plan and the fifth amendment say.

**Read at** `0bb5762b101c52d76dabbeb13144be9092522d39`, with `main` at `2b1ffdacf` merged. **Contract:** the fifth amendment of [`RD-225`](../../decisions/RD-225.md), and the plan's [_When the rechecks end_](../../scroll-field-1/scroll-field-plan.md#when-the-rechecks-end). The [report](../../scroll-field-1/production.md#the-repairs-after-the-recheck) was read as a claim. _Before_ below is the field with `useScrolling.ts` of `52271849e`, the head of the [first recheck](recheck-claude.md).

**Scope:** what changed after `52271849e`, which outside `.plan/` and the merges is `useScrolling.ts` and two files of rows; S23, S25, S27, S28 and S29 with their mutations; the probe of the pairs; and the merge of `main`. **Not covered:** a finger in WebKit, because nothing here can give it one, a real phone, trackpad or Safari, and Firefox's page zoom. The plan's probes of S16 and S17 weren't run again. The author's output of them was read.

## The finding that holds the unit

### recheck-2-1 (A): a field whose page answers an `input` stops following the finger

**What a user meets.** Someone drags the number with a finger. The page writes the value during that drag, for example to keep it at 42 or below, or changes the field's `max`. The field then stands still under the moving finger. It follows again only after the finger is lifted, or has rested for 200ms.

The finger starts at 40, and 5 rows are 260px. Each case is 3 of 3 runs unless it says otherwise, and Chromium and Firefox end on the same number:

| What the page does in `input` | The finger drags | Before | Now |
| --- | --- | --- | --- |
| Nothing | up by 5 rows, then back by 8 | 37 | 37 |
| Keeps the value at 42 or below | up by 5 rows, then back by 8 | 34 | **42** |
| Sets `max` to 45 when the value is 42 | up by 5 rows | 45 | **42** |
| The same | up by 5 rows, then back by 8 | 37 | **42** |
| Sets another `max` each time | up by 5 rows | 48 | **41** |
| Writes the next even number | up by 5 rows | 56, and 54 in one run in Firefox | **42** |

A page that writes the same value or the same `max` again doesn't cause it, and neither does one that writes the value back 60ms later. In the last row, the field went too far before, so that case was wrong in both. **A wheel is affected less.** Each notch is a new act, so the field moves again, but only until the page's next answer. When the page sets another `max` in each `input`, five notches 120ms apart end on 45, one number for each notch. Before, they ended on 53 to 55. Small steps, as of a trackpad, end as before.

**Why it holds the unit.** It is worse than before without a zoom. In the rows with `max`, the page asked for no number and the user asked for 45, 37 or more, so the value is one that neither asked for. The plan's list also told the implementer to stop and return if _"the hold keeps a finger or a key of the user's from its effect"_. The report names the behavior in one line, _"A finger that is already down is held too, until it stands still"_, and doesn't name it as that condition.

**What speaks for the code.** Property 6 can be read this way: what the browser scrolls _"by an earlier act"_ chooses nothing until the field has stood still, and the finger came down earlier. The number in the middle is the value in each case. So it is a finding on the decision as much as on the code: property 6 doesn't say whether a finger that still moves is an earlier act. The probe of the pairs doesn't have the state, because each of its fingers comes down after the page's write.

**For the owner's question:** the cause is the field's own hold and not a browser. Option (b), the field that makes the wheel's whole way itself, could change the wheel's part of this finding, and not the finger's, which is the larger one. No row reads this case. With the hold taken away under a finger that is down, no row fails for that in any engine (_own: a finger that is down is not held_).

**Evidence.** `corrected: a finger` in [`checks/recheck-2-chromium.txt`](checks/recheck-2-chromium.txt), with dispatched touches, and in [`checks/recheck-2-firefox.txt`](checks/recheck-2-firefox.txt), with a native finger. The probes are [`probes/recheck-2.ts`](probes/recheck-2.ts) and [`probes/recheck-2-firefox-finger.ts`](probes/recheck-2-firefox-finger.ts).

**Required property.** For the architect: what the field does with a finger that goes on after the page wrote its value or its list.

## Rarer cases that also end wrongly

### recheck-2-2 (A): in Chromium, a key or a press right after a page's write can go up to 3 numbers too far

**Current behavior.** Three notches glide, the page writes 500, and ArrowDown or a press on the next number follows at once. 501 is due.

| After the write | A key that ends on 502 to 504 | A press that ends on 503 or 504 |
| --- | --- | --- |
| 0ms | 23 of 38 runs | 14 of 32 |
| 10 to 30ms | 6 of 38 | 12 of 38 |
| 40 to 120ms | 0 of 18 | 0 of 18 |

After one notch in place of three, 1 of 48 runs ends on 502. The value, the number in the middle and the events agree. Firefox and WebKit end on 501 in each of 48 runs. The share differs from run to run: in one series of 24 keys and 24 presses, all were right. The outputs are `after a write` in the three `checks/recheck-2-*.txt` of the engines.

**Why.** Property 6 lets the browser add the rest of the earlier scroll to a notch and a step, and not to a key or a press. The known limit names those two as well.

**It is better than before.** At 0ms, the code before the repairs ended past 501 in 20 of 20 runs with a key and in 20 of 20 with a press. A person would have to press within about 30ms of the write, while a wheel still glides. **Proposed:** the known limit on a page's write names a key and a press too.

### recheck-2-3 (A): a page that changes the list in `input` gets no `change` for the user's number

**Current behavior.** ArrowDown goes from 40 to 41, and the page sets another `max` in that `input`. The value stays 41, which the user chose, and no `change` fires. That is so in the three engines, also for a wheel, small steps and a finger.

**Why it is a problem.** Property 11 gives `change` when the user's number comes to rest. A page that saves at `change` misses it. When the page writes the _value_, the missing `change` is right, because the number is then the page's.

**It isn't the repairs' defect.** It was so before in Chromium and Firefox, and both earlier reviews missed it. A change of the list isn't among the plan's acts. **Proposed:** an issue, or a known limit.

**Evidence.** `a page that sets another max in each input` in the three outputs.

### recheck-2-4 (A): in Firefox on a busy machine, quick keys that turn back lose some of their count

**Current behavior.** 20 ArrowDown and then 12 ArrowUp from 40 should end on 48. On this machine, with a load of 40 to 57 on 12 cores, Firefox ended on 49 to 51 in 7 of 11 runs, and on 52 in another series. The row _should follow a turn back in the middle of its way_ fails by it. It passed in this review's run of the suites, and it never failed in Chromium or WebKit.

**It isn't the repairs' defect.** With the code from before them, 5 of 11 runs in turn with these failed too. The user sees the number that the field ends on, and the value agrees with it.

**A second consequence is of tier B:** the row can fail in Firefox in the merge queue when the runner is busy, for a unit that has nothing to do with it. **Proposed:** an issue for both.

**Evidence.** [`checks/recheck-2-quick-keys.txt`](checks/recheck-2-quick-keys.txt).

## A finding on the texts

### recheck-2-5 (B): three sentences of the decision and the plan don't agree with the code

- **The division of `deltaY`.** `RD-225`'s fifth amendment says that it _"goes"_, and so does point 2 of the plan's list. The code keeps it for a zoom above 1, and the code is right (below).
- **The way back under a zoom.** The known limit says that the position can go back _"by a few pixels"_. Three notches 440ms apart went back by 46 and 47px in 2 of 5 runs in Chromium at a zoom of 2, and by 58px in 1 of 5 in Firefox at 3, and ended right. Before, Chromium went back in none of 5 at 2.
- **S19** says that the site has 37 components. It has 35, by `RD-272`.

## The implementer's two differences from the trial

**Both are right.**

**`deltaY` is still divided by a zoom above 1.** Without the division, each notch that comes during the field's own way goes too far, because Firefox multiplies the event's pixels by the zoom. With a real wheel from 40, notches 440ms apart:

| Zoom | Engine | Two, with the division | Two, without | Three, with | Three, without |
| --- | --- | --- | --- | --- | --- |
| 2 | Chromium | 44 | 45 | 46 | 48 |
| 2 | Firefox | 45 or 46 | 48 | 48 | 53 |
| 2.5 | Chromium | 42 | 44 | 43 | 47 |
| 2.5 | Firefox | 45 or 46 | 49 | 48 | 48 to 55 |

One notch and five quick ones end the same with and without it. Two rows hold the division in Chromium and Firefox.

**`scrollend` compares the zoom.** Without it, S28's row for a zoom fails in Firefox, and in no other engine.

## What holds

- **The pairs.** The author's `pairs.ts`, 3 runs a pair, marks none in the three engines. The known limits that it names are those that the plan decides ([output](checks/recheck-2-pairs.txt)).
- **Acts at random moments.** One to five notches, and 0 to 300ms after the last a write, a disabling, one that ends in the same task or after 50ms, a zoom, two zooms, or a write with a zoom. 280 of 280 runs end right in Chromium and 280 of 280 in Firefox, with no `input` after the act. In WebKit 255 of 280 do. The other 25 are movements that go on after a CSS `zoom`, by up to 4 numbers, which is WebKit's known limit, and the value, the number and the events agree.
- **`recheck-1` to `recheck-3`** of the first recheck are repaired. **`recheck-4`** has its rows: each of the six parts now fails one, or is gone from the code.
- **A page that corrects the value under a wheel** is better than before. Five notches with the next even number ended on 70 or 72 in Chromium, and end on 50 now.

## The merge with `main`

`origin/main` has nothing that the branch lacks. `git diff 2b1ffdacf` outside `.plan/` and the field's own directories has 34 files, and each change is this unit's. The baseline of the elements' shapes has the field's line in each element, the FAB menu's included. The site's rows pass in Chromium in `verify`. I didn't run them in Firefox and WebKit.

## The images (#1206)

#1206 is still at `55eede46c`, and its 8 images were approved at the feature proof. The repairs change `useScrolling.ts` alone: no sheet, template, token or visual row. The rows draw fields at rest, and the number in the middle keeps its place to the pixel in S23's and S28's rows. So the repairs give no image a reason to change, and none was inspected again. The visual rows are CI's, and they run against the images once #1206 is merged.

## Tests, mutations and engines

- **`verify`** fails on this head as expected ([run 52427813098](https://github.com/ausginer/material-x/actions/runs/52427813098)): the only failures are the 8 visual rows, _"No existing reference screenshot found"_. Firefox and WebKit are skipped there. **Nothing is accepted until it passes.**
- **Unmutated, one engine at a time:** the field's five files without the visual one, `traits-baseline`, `fieldset-disabled`, `entered-value`, `form-state-restore`, `validatable`, `default-keywords`, `aria-own-value`, `axe` and `reduced-motion`. 976 passed in Chromium, 772 with 202 skipped in Firefox, and 756 with 216 skipped in WebKit. None failed. Other sessions ran on the machine at the same time.
- **Mutations repeated in the three engines** ([list](checks/recheck-2-mutations.json), [output](checks/recheck-2-mutations.txt)): 23 of the author's 24. Each fails a row in at least one engine. Those of the zoom fail none in WebKit, which has no `currentCSSZoom`, and three of S23 show in Firefox alone. The two about a finger show in Chromium, the one engine whose suite has touches.
- **Six of my own.** Four fail a row. Two survive: the finger of `recheck-2-1`, and `devicePixelRatio` left out of the zoom. The second can't have a row, because a suite can't set the page's zoom. The pairs with the page's zoom read it in Chromium.
- **Read from records alone:** _the row's height by offsetHeight_, which the first recheck ran in the three engines on the same `rows.ts`.
- **One more row failed once** under a mutation that can't reach it, in WebKit: _should go to the nearest number when a small step follows it_. It passed without a mutation, and fails in WebKit otherwise only under the mutation that keeps a notch held, which it reads.
