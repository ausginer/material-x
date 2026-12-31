# PR #1093, the examples on the component pages and the FAB that opens down: feature proof

**Files were read at:** `2d4de74a2`, the head of `repo/site-component-examples-1` and of PR #1093, in slot d. **Change reviewed:** against `main`, from `156c5c149`.

**Governing records:** #1086 r1, #1088 r0, and the [plan](../../site-component-examples-1/site-component-examples-plan.md), with the decisions at `c3a91d918`.

**Lens:** feature proof.

**Verdict: accepted at `2d4de74a2`, with no findings.** The five properties of #1086 and the two of #1088 hold in the three engines, and `verify` run `51652072487` passes in full on this head. Q1 of #1086 is with the owner. The branch implements the plan's choice (a), and this verdict judges that choice alone.

## Scope

- **Read:** the diff of the site's source and of its rows, the plan, and the implementer's [report](../../site-component-examples-1/site-component-examples-report.md) with its readings.
- **Chromium, locally:** `components.node.test.ts` and `home.node.test.ts`, on the run's own build. [317 of 317 rows pass](checks/unmutated.txt).
- **Firefox and WebKit, unmutated:** from `verify` run `51652072487` on this head. Both files pass in both jobs. The rows that they skip are none of #1086's or #1088's.
- **Mutations repeated in the three engines:** eleven, which hold every state of the implementer's record, the state before the repairs taken apart by property. Three more of this review ran in Chromium alone. **Read from the implementer's record alone:** none.
- **Probes of this review:** the tiles and the two links at many widths, and the page of the extended FAB with its HTML held in many places and with nothing held.
- **Pictures:** the four tiles, the two links, the note on Switch and the row _Directions_, viewed in Chromium at 360px and 1280px, in the light and the dark scheme by turns.
- **Baselines:** no visual row changes and no proposal is recorded. No inspection is owed.
- **Not covered:** a phone, Safari itself and a screen reader. Forced colors and disabled scripts were read from the implementer's readings and not repeated.

Other sessions kept the machine under load during the local runs, with a load average of 24 to 67 at most readings of it.

## The properties of #1086

| Property | What was read | Result |
| --- | --- | --- |
| 1, the select's label | _Fruit_ is drawn above _Apple_, inside the tile | holds |
| 2, a real snackbar, whole from 360px | Whole at each width read from 360px to 1600px, its text 16px from the start and in the middle, on one line or two. It is in the tile's `inert`, `aria-hidden` preview | holds |
| 3, the cards' own padding and color | Equal to the same markup outside a tile. Both cards are whole at each width read | holds |
| 4, previous and next in one row | Side by side, equally wide and each title inside its padding, on the 28 pages at each width read from 360px to 1600px. The row is 80px to 112px high | holds |
| 5, no control for `error` that draws nothing | Of the 28 pages, only Checkbox, Text fields and Menus have the control. Switch, Radio button and Sliders have the note | holds |

The [widths](checks/widths.txt) are 91 in Chromium, and 42 in Firefox and in WebKit.

## #1088, and how many runs this reading rests on

The fault is random when nothing is held, so each reading below was also made on a build without the repair. [All readings](checks/fab.txt).

| Reading | Engine | Without the repair | The head |
| --- | --- | --- | --- |
| The new row, which holds the HTML at one place | Chromium | 10 runs of 10 fail | 20 of 20 pass |
| The HTML held at each of the 148 tag ends of the row _Directions_, and laid out there | Chromium | _Down_ is cut off at 33 | 0 at any |
| The same | Firefox, WebKit | not read | 0 at any |
| Loads with nothing held, 4 at a time | Chromium | _Down_ is cut off in 5 of 400 | 0 of 400 |
| The row of the pen that can't hover, which found the fault | Chromium | not read | 20 of 20 pass |

- **Property 1 holds,** and it doesn't rest on the random reading. The held readings give the same result each time, and they cover the whole row and not only the place that the new row holds. Alone, 0 of 400 would be weaker evidence: at the rate without the repair, it comes by chance in fewer than 1 of 100 such readings.
- **Property 2 holds:** the existing rows of #853 are unchanged and pass in the three engines.
- **The 20 runs of the pen's row prove little alone,** because the fault is rare. They show that the row passes under load.

## The mutations

The table has the failed rows of the property's own. [All runs](checks/mutations.txt).

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| No smallest block size (#1088) | 1 of 1 | 0 | 0 |
| No rule for the closed snackbar | 2 of 2 | 2 | 2 |
| The snackbar's host alone is styled, not its `impl` part | 2 of 2 | 2 | 2 |
| The `impl` part stays fixed | 2 of 2 | 2 | 2 |
| The host stays fixed, of no size | 2 of 2 | 2 | 2 |
| The `impl` part stays transparent | 2 of 2 | not run | not run |
| No reset of the tile's card values | 1 of 1 | 1 | 1 |
| No reset of the color alone, or of the padding alone | 1 of 1 each | not run | not run |
| The links' columns as on `main` | 1 of 2, at 360px | 1 | 1 |
| Two equal columns without the smaller title | 1 of 2, at 360px | 1 | 1 |
| Two columns, not equal | 2 of 2 | 2 | 2 |
| The six entries as on `main` | 4 of 4 | 4 | 4 |
| No control for `error`, and no note | 1 of 1 | 1 | 1 |

- **The first survives in Firefox and WebKit,** as #1088 says: only Chromium has the fault on this page, so its witness is owed there alone.
- **The two at 360px alone** pass at 599px because two columns of 200px, and every title at the large size, fit there.
- **Two equal columns without the smaller title** fail by the links' unequal widths, and not by a title outside its padding, as the implementer's report says. The card grows past its column to hold the word. The row still fails for the cause that property 4 names.

## Findings

None.
