# PR #1178, `mx-modal-date-picker`: third feature proof, with the inspection of #1179

**Files were read at:** `841283e43`, the head of `material-x/date-pickers-1` and of PR #1178, with `main` at `994d493ea` merged. The proof covers the repair since `9484da00a`, which answers proof-10 to proof-14 of the [second proof](feature-proof-2-claude.md).

**Governing records:** [`repo:RD-217`](../../decisions/RD-217.md), [`repo:RD-218`](../../decisions/RD-218.md) with its ninth amendment, and the [plan](../../date-pickers-1/date-pickers-plan.md#the-months-at-fixed-places)'s section _The months at fixed places_. The [report](../../date-pickers-1/implementation-report.md#the-months-at-fixed-places) was read as a claim.

**Verdict: the feature isn't proved, and no head is accepted.** The plan's stopping rule applies: with the fixed distance, a scroll still ends off its month (proof-15). I stopped there, so the mutations weren't repeated.

- **The fixed distance does what it was made for.** No turn and no width ended off its month in the unit's rows, in the three engines.
- **What fails is the user's own scroll in Chromium,** when something interrupts the browser while it still brings the months to rest. The code before this repair fails in the same way, so the repair didn't cause it. My second proof missed it.
- **#1179:** the six changed images are approved by the pass. `day-pressed`, which didn't change, waits for a decision (proof-18).

## Findings

### A wheel that turns downward after one that turns across leaves the calendar between two months

**proof-15, tier A. Chromium alone.**

- **Contract:** `RD-218` property 10: _"Every scroll of the months ends at a month."_ The user's own scroll _"ends at a month near the place where the user leaves it"_, and a wheel that turns downward _"takes nothing over"_.
- **Current behavior:** the user turns the wheel across by less than half a month, and the browser brings the months back. A wheel that turns downward in that time stops them. The calendar then stays 1 to 47px off, with a strip of the neighboring month in view.
- **Evidence:** a wheel of 0.4 of a month, and a wheel downward 2 or 5 frames later. In 16 of 32 tries the calendar was still off 5s later, in both directions of the text. The next press of _next_ ends it ([readings](checks/ends-3.txt), part 1).

  | Second wheel   | Left to right | Right to left |
  | -------------- | ------------: | ------------: |
  | 2 frames later |        3 of 8 |        5 of 8 |
  | 5 frames later |        2 of 8 |        6 of 8 |
  | 8 frames later |        0 of 8 |        0 of 8 |

- **Without a fault:** the same after a wheel of 0.8 of a month (0 of 16), and in Firefox and WebKit (0 of 16 in each, with 5 frames).
- **Not caused by the repair:** the code of `7c7e30f5a` does it too, in 1 of 6 tries after such a wheel and in 4 of 6 after a fast swipe (part 3).
- **Why it is a problem:** it is proof-12 again, without the button. A trackpad or a wheel that tilts sends both directions in one movement. I read it with Playwright's wheel alone, and not on a real trackpad.
- **The plan is narrower than the property.** The code watches only a scroll that a button or a key started. For the user's own scroll, the plan and `RD-218` rely on the browser's snapping (_"The browser's snapping isn't the cause"_), and here the browser doesn't finish it. DP-63 and DP-64 have no row for it.
- **Required property:** the user's own scroll ends at a month, also when something stops it on the way.

### A date that is shown while the browser ends a scroll can be lost

**proof-16, tier A, small: the time for it is short. Chromium alone.**

- **Contract:** `RD-218` property 10, as above, and property 11: with Shift, PageDown moves to the next year. The class says that a write of another date replaces the selection in an open dialog.
- **Current behavior:** a jump to a far month is an instant scroll. When the browser is still ending the user's scroll, it goes on after the jump: by the rest of its way, or back to its old place in pixels. The header names the month where it ends.
- **Evidence** ([readings](checks/ends-3.txt), part 2). The page writes `value = '2027-03-05'` 1 or 5 frames after the scroll:

  | The user's scroll | Tries that ended on another month | Where |
  | --- | --: | --- |
  | A wheel of 0.4 of a month | 16 of 16 | February 2027 |
  | A fast swipe of 0.35 | 16 of 16 | February 2027 |
  | A swipe of 0.6 | 3 of 16 | September 2025 |

  Shift+PageDown after the swipe of 0.6 lost its year in 1 of 8 tries, and in 0 of 16 in a later run. In the wider probe, a `min` written during the scroll left the calendar in January 2000 or in December 2100 (part 4).

- **Without a fault:** a press on _next_ during such a scroll, and a year chosen in the list. Firefox and WebKit have none (0 of 32 in each for `value`, 0 of 16 for the key).
- **Not caused by the repair:** `7c7e30f5a` gives the same months (part 3).
- **This is what `RD-218` names as the cause of proof-11:** _"a browser that is still ending the user's scroll goes on to its old place in pixels"_. The fixed distance removes it for a new size, and not for a scroll that code starts. So its sentence _"With a fixed distance there is no such meeting"_ is wider than what holds.
- **Required property:** a date that a key or the page shows stays shown.

### A picker that the page hides during the scroll of a button stays between two months

**proof-17, tier A, small. Read in Chromium alone.**

- **Contract:** `RD-218` property 10: a scroll that a button started _"ends at its month, also when the browser stops it on the way"_.
- **Current behavior:** the page sets `display: none` on the open picker during the scroll of _next_, and takes it away 300ms later. The calendar stands 325px off its month, with the snapping still off.
- **Evidence:** 8 of 8 tries ([readings](checks/ends-3.txt), part 4). At rest, the same change does no harm. The loop that waits for the end stops where the container isn't drawn, and nothing starts it again. Its comment says that such a container _"is scrolled again when it is drawn"_, which holds for the picker's own views and not for the page's change.
- **Required property:** the scroll ends at its month once the picker is drawn again, or the record names the case as a limit.

### A pressed day has no ripple, and no record says so

**proof-18, tier A, for the architect. Found by the `baselines` pass and confirmed.**

- **Contract:** Material's date picker page names the state _"Pressed (ripple)"_, and its figure draws the ripple in an ordinary day. The plan asks for visual rows of _"the states of the page's figure"_.
- **Current behavior:** a pressed day has a flat state layer, `216/217/206` against `219/220/209` when it is hovered. Nothing in `src/date-picker/` draws a ripple in a day or a year.
- **Why it is a finding on the plan:** the package's buttons, cards, chips, list items and tabs draw a ripple at a press. Neither the plan's list of differences from the figures nor `RD-218` says that the picker leaves it out. The first two proofs missed it.
- **Required property:** a pressed day draws what the figure draws, or the record says why not. The answer decides whether `day-pressed` is the right image.

## The second proof's findings

| Finding | Result | Evidence |
| --- | --- | --- |
| proof-10, the months run at a width with a fraction | **Repaired** | DP-62 in the three engines. I didn't repeat the reading at a real page zoom |
| proof-11, a turn after a swipe | **Repaired for a turn** | DP-63 and DP-37. The same cause is left in proof-16 |
| proof-12, a wheel after _next_ | **Repaired for the button** | DP-64. The same fault is left for the user's own scroll, proof-15 |
| proof-13, the image `input-error` | **Repaired** | The row confirms with Enter, and _OK_ has no state layer in the image |
| proof-14, no reliable row for a new height | **Answered** | The property is gone. By the implementer's record, a place that depends on the width fails DP-37 in the three engines |

**The two points that the author names:**

- **200ms and not 100ms:** I found no fault in it. The plan's table and `RD-218` give no number, so no contract changes.
- **A wheel with Shift as the user's own scroll:** it agrees with property 10, because Chromium and Firefox scroll the months by it.

## The inspection of #1179

**The proposal is current:** `c28de9612` was recorded from `841283e43`. Against `684c03c23`, the recording that the second proof read, six images differ and 16 are byte for byte the same, which I checked with `git diff`. The `baselines` pass inspected all 22. I looked at `day-pressed`, `input-error`, `day-selected-focused` and `years`.

| Images | Result |
| --- | --- |
| `input-error`, `day-ordinary-focused`, `day-today-focused`, `day-selected-focused`, `day-disabled-focused`, `years`, which changed | **Approved** by the pass |
| `day-pressed`, which didn't change | **Hold** for proof-18. The second proof's pass had approved it |
| The other 15, which didn't change | **Approved** by the pass |

- **The scope of the approvals:** each image was read against Material's date picker page. It has no figure for right to left, forced colors, a low window or a disabled day with the focus, so there the approval rests on the row and on `RD-218`.
- **#1179 isn't ready to merge:** `day-pressed` waits for proof-18, and a change of the source needs a new recording.

## Runs

**The picker's six behavior and spec files, unmutated,** one engine after another:

| Engine   | Passed | Failed | Skipped |
| -------- | -----: | -----: | ------: |
| Chromium |    249 |      0 |       0 |
| Firefox  |    231 |      0 |      18 |
| WebKit   |    227 |      0 |      22 |

**`verify`** (run 52289290007) failed as expected: the job `chromium` has 22 failing rows, all in the picker's visual file, each with _No existing reference screenshot found_. The other 420 test files pass, and so does every other job that ran, apart from the gate.

**Mutations repeated in the three engines: none,** because of the stopping rule. The witnesses of DP-37 and DP-61 to DP-64 are read from the [implementer's record](../../date-pickers-1/checks/repair-3-mutations.txt) alone. They are owed in the proof of the next repair.

**My probes** are in [`probes/`](probes/): `ends-3-stuck`, `ends-3-engines` and `ends-3-wide`. The runs of `ends-3-engines` in the three engines overlapped in time, and other sessions used the machine.

## Not read

- The shared suites that take the picker, in Firefox and WebKit. In Chromium they passed in `verify`.
- A real page zoom, a real trackpad, a real phone, Safari itself, a screen reader, and a page in React.
- A finger in Firefox and WebKit, and proof-17 in them.
- The unit's other rows, which the first two proofs read and this repair doesn't reach.
