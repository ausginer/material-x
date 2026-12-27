# The rows of the section bar's script (#1068): feature proof

**Files read at `afd7d93ce`,** the head of `repo/site-tabs-row-1` and of #1070, in slot f. Written by the reviewer on 2026-12-24, on the coordinator's task. **Change reviewed:** `159b844b4..afd7d93ce`, which changes `packages/site/tests/rows/components.node.test.ts` and the [implementer's record](../../site-tabs-row-1/implementation.md).

**Governing records:** #1068 revision 0, and [`repo:RD-202`](../../decisions/RD-202.md) property 1.

**Verdict: accepted at `afd7d93ce`.** The four required properties hold in the three engines, and `verify` passes in full on that head ([run 51618620072](https://github.com/ausginer/material-x/actions/runs/51618620072)). One finding, `reviewer-1` (tier B, low priority), is for the architect and doesn't block.

## The required properties

| Property of #1068 | State | Evidence, in Chromium, Firefox and WebKit |
| --- | --- | --- |
| 1. The rows pass when the page also stops after the script's end tag | holds | With one more cut there, all six pass after a stop of 1 s and of 6 s. With `main`'s recorder, all six fail after 1 s |
| 2. They fail when a frame draws the tabs before the script has run | holds | With the hold's rule taken out, or the one from before `RD-202` in its place, all six fail |
| 3. They fail when no frame was recorded inside the script's text | holds | With the cut removed, all six fail |
| 4. The comments say what each `stage` means for a page that stops after the end tag | holds | Read |

The row in print passes, and the site's sources don't change ([transcript](checks/mutations.txt)).

**The rows still catch a wrong tab after the script has run.** Those frames are now at `after`, so the row's own filter no longer reads them. `readWrongTabs`, which reads every frame, still refuses a tab other than the address's.

## The implementer's second condition is right

The rows also require a frame with only a part of the script's text. Property 3 needs it: without that condition, on a page that never stalls, four of the six rows pass in Firefox. `main`'s rows have the same fault there, where three of the six pass. In Chromium, `main`'s row in print also passes on such a page, and the repaired one fails.

## Finding

### reviewer-1, tier B, low priority: on a heavily loaded machine, a row can still fail in Firefox although the site is right

- **Current behavior.** The server's pause of 1 s starts when it has written the first part, not when the browser has parsed it. When Firefox needs longer than about 1 s to parse that part, no frame has a partial script, and the row fails with `expected [] to not deeply equal []`.
- **Why it is a problem.** #1068 says that the test then _"fails only when a tab is drawn before the script has run"_. This failure is another one, and its message doesn't say that the page never stalled. Property 3 requires the failure, so the implementation follows the contract, and the two sentences of the issue disagree.
- **Evidence** ([readings](checks/load.txt), [probe](probes/load.ts.txt)). `main`'s rows accept the frame with the whole text in these loads, so they pass without having seen a stall.

  | Firefox | The reviewed rows would fail | `main`'s rows would fail |
  | --- | --- | --- |
  | 1, 2 or 4 loads at once on 4 cores, and 2 at once on 2 cores with up to 2 busy processes | 0 of 272 loads | 0 |
  | 2 at once on 2 cores, 4 busy processes | 1 of 40 | 0 |
  | 4 at once on 4 cores, 2 busy processes | 1 of 40 | 0 |
  | 8 at once on 4 cores | 9 of 40 | 0 |
  | 4 at once on 4 cores, 4 busy processes | 13 of 40 | 0 |
  | 4 at once on 4 cores, 8 busy processes | 20 of 40 | 2 of 40, the defect of #1068 |
  | The rows themselves, 4 files at once on 4 cores, 8 busy processes | 1 of 28 rows | 0 of 28 |

  Chromium and WebKit had no such failure in 40 loads each with 4 busy processes. WebKit's lowest count was 2 frames.

- **Why it doesn't block.** The row that failed took 10.4 s. In CI's `firefox` job, these rows took at most 3.9 s in 27 runs, and all pass on the reviewed head. CI runs two of the site's files at once on its 4 cores, and at that load the probe never failed. How early CI's Firefox draws its first partial frame wasn't read, so the margin there isn't known.
- **Required property.** A row that saw no stall can be told from one that saw a tab drawn too early, and the load of the machine doesn't decide whether the row sees the stall. Whether that is worth a change is the architect's to say.

## For the architect's closure

- #1068's four properties are met, and the pull request closes the issue. No decision changes, so no status sentence is due.
- `reviewer-1` needs a ruling: register it, or accept it as the cost of property 3.
- **The issue's inference about the 1 s has more support.** In 26 runs of CI's `firefox` job with `main`'s rows, the rows with the script held or refused took either under 2.95 s or over 3.3 s, about half of them each. So in CI, Firefox often goes on 1 s later, probably when the answer ends. It fails `main`'s row only when it stops between the script and the first section.

## What was run

- **Locally,** one engine at a time: the whole file unmutated in Chromium with a fresh build, 200 of 200. The mutations above in the three engines. The load probe.
- **From CI,** the run above on the reviewed head: the file passes in the `chromium`, `firefox` and `webkit` jobs.
- **Repeated in the three engines:** every mutation of the implementer's record. None is read from that record alone.
- **Not covered:** the format, lint and type checks, which are read from `verify`'s `static` job. No visual row is affected, so the `baselines` pass doesn't apply.
