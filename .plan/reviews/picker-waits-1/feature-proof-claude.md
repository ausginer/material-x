# The picker's rows wait for the page's elements: feature proof

The reviewer's feature proof of pull request #856. It reads branch `repo/picker-waits-1` at **`99691a7f0d01e563b1db19a5b4e1eb3564c0373d`** against #831 r2, which names no decision, and the unit's [report](../../picker-waits-1/picker-waits-report.md) and its readings.

**Verdict: accepted at this head.** Both properties of #831 hold in Chromium, Firefox and WebKit, and the review has no finding. `verify` passes on the head.

## The properties

| Property | Result | What it rests on |
| --- | --- | --- |
| 1: the six rows pass when `networkidle` never comes | Met | With one request of each page held at its `DOMContentLoaded`, the six rows pass in each engine. With the old wait, all 18 runs end at the 30 s limit |
| 2: the rows read the page 500 ms after its elements are defined, and fail when it has asked too early | Met | Each of the finding's three mutations fails its rows at their own assertions in each engine, within 3.3 s, with and without the held request. No row ends at the limit |

**Each row in the three engines reads the same lines as the implementer's record**, in each of the four states. The one difference is the old wait with the held request: the `/components/` row passed in Firefox in the implementer's run, and timed out in mine. The implementer's [reading](../../picker-waits-1/checks/idle-before-held.txt) explains it: in 1 of 12 loads, Firefox reported `networkidle` before the page sent the held request.

## What the wait does in each engine

I removed each part of `waitForEarlyLoads` in a copy of the file, under the 200 ms import ([readings](checks/mutations.txt)). These mutations change the test and not the site. CI doesn't run them, and #831 doesn't ask for them.

| The wait | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| As it is | HM9's three rows fail at their first read | The same | The same |
| Without the 500 ms | The stored-theme row passes. The other two fail at their read after _Dark_ | The variant row fails at its read after _Dark_, and the other two at their first read | Each fails at its first read |
| Without the wait for the definitions | Each fails at its first read | The same | The same |
| Nothing | As without the 500 ms | Each fails at its first read | The same |

So the 500 ms catches the late import in Chromium, and in one row of Firefox. In Firefox and WebKit, the late import had mostly reached the server when the rows' earlier wait ended, which is `waitForChrome` after the page's `load` event. Why it had wasn't read. Property 2 holds in each engine by reading: `waitForEarlyLoads` waits 500 ms after its check of the definitions in every engine. The wait for the definitions is the property's other half. No mutation shows that it is needed, because on these pages no element was undefined when `waitForChrome` ended, in each load of the probe below.

**The check for the definitions sees all of the page's undefined elements.** It reads the document and not its shadow trees. On Home, `/components/` and `/roadmap/`, no shadow tree has an undefined element when the rows read the page: 5 loads of each page in each engine ([readings](checks/shadow-trees.txt)).

## Scope

- **`verify`:** run [50099213550](https://github.com/ausginer/material-x/actions/runs/50099213550) on the head passes in full. It tested the merge of the head into `39354707a`, which is `main`, and `main` changes nothing of `packages/site` after `16b3ec282`. `tests/rows/picker.node.test.ts` passes, 58 rows, in its `firefox` and `webkit` jobs, read in their logs.
- **Run in Chromium, unmutated:** `tests/rows/picker.node.test.ts`, 58 passed. The unit changes no source, so no other file is affected.
- **Repeated in the three engines,** one engine at a time ([readings](checks/mutations.txt), [probe](probes/review-831.mjs.txt)): the held request with the new wait and with the old one; the finding's three mutations, the picker's module imported at the top of `chrome.ts`, at the top of Home's entry, and 200 ms after the page's elements are defined, each also with the held request; and the three mutations of the wait above.
- **Read from the implementer's record and not repeated:** none.
- **A probe of my own,** in the three engines: [the shadow trees](probes/review-shadow.node.test.ts.txt).
- **Baselines: none to inspect.** The unit draws nothing and has no proposal.
- **The report and the pull request's description** are true. Their counts, 17 of 18 runs and 4.7 s, are the implementer's run. The report's link to its readings works.
- **Not covered:** a busy machine, as in the implementer's record; the held request stands in for it, as the finding's witness says. Safari.

## Findings

None. The review found nothing that contradicts #831 r2, the report or the pull request's description.

## Next

The coordinator can propose #856 for merging at `99691a7f0`, on the gate of `verify` that it has passed. Nothing is left for the implementer or the architect.
