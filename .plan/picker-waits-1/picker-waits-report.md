# The picker's rows wait for the page's elements, not for networkidle

**Implements #831 r2,** properties 1 and 2, from `origin/main` at `16b3ec282`. The finding names no decision. No page or script of the site changes.

## What changed

In `packages/site/tests/rows/picker.node.test.ts`, the six rows wait with a new function of that file, `waitForEarlyLoads`, where they waited for `networkidle`. It waits until no element of the page matches `:not(:defined)`, and then 500 ms.

## The witnesses

[witnesses.ts](probes/witnesses.ts) runs the six rows in Chromium, Firefox and WebKit, one engine at a time ([witnesses.txt](checks/witnesses.txt)).

- **No mutation:** the six rows pass in each engine. The longest took 4.7 s.
- **Property 1,** with one request of each page sent at its `DOMContentLoaded` and never answered: the six rows pass in each engine. With the old wait, 17 of the 18 runs end at the 30 s limit. The `/components/` row passed in Firefox.
- **Property 2:** each mutation fails its rows in each engine at their own assertions, within 2.4 s, and none by a timeout:
  - the picker's module imported at the top of `chrome.ts`: PK2's three rows, and HM9's three too;
  - the same import at the top of Home's entry: HM9's three rows;
  - the same import made 200 ms after the page's elements are defined: HM9's three rows.

**The run that passed with the old wait.** [idle-before-held.ts](probes/idle-before-held.ts) opens `/components/` as the first page of a new browser, 12 times in each engine ([idle-before-held.txt](checks/idle-before-held.txt)). In 1 of 12 loads in Firefox, Playwright reported `networkidle` before the page had sent the held request. In the other 35 loads it didn't report the state within 8 s. So the state can also come before `DOMContentLoaded`, and a row that waits for it then reads the page too early. The new wait doesn't depend on the state.

## Limits

- The 200 ms mutation doesn't run in the build's snapshot, which refuses a page whose script adds the import's links to its head. The pages that the rows open run it.
- The finding's failure on a busy machine wasn't reproduced. The held request stands in for it, as the finding's witness says.
