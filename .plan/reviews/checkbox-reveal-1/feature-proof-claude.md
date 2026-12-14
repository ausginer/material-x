# #750, #741 r1, a checkbox's mark animates in only on a change: feature proof

**Files read at `e776904e0`**, the head of `material-x/checkbox-reveal-1` and of #750, in slot d. It is the last commit that changes source. Written by the reviewer on 2026-12-14, on the coordinator's task.

**Governing records:** #741 r1, read with `node .scripts/finding.ts 741 r1`, its properties 1 to 5 and its mutation witness. The architect's [ruling](../../checkbox-reveal-1/ruling.md) at `1bc072378`. [`repo:RD-139`](../../decisions/RD-139.md) and [`repo:RD-143`](../../decisions/RD-143.md) on `main`. The implementer's [report](../../checkbox-reveal-1/report.md) and its `checks/`.

**Verdict: accepted at `e776904e0`.** `verify` passes on the head. Properties 1 to 5 hold in the three engines. The finding's mutation witness fails the rows of properties 1, 2 and 5 and the fixture's rows in each engine, and passes property 3's. One finding of tier B stands. It changes no behavior, so it doesn't block:

- **`reviewer-1`, tier B:** no row reads that a reveal's state leaves at the reveal's end. Without the `animationend` and `animationcancel` listeners, every row passes in the three engines. Yet a box hidden after or during its reveal plays the reveal again when it shows, against property 5's second sentence.

## Scope

- **Read:** the diff from `origin/main` to `e776904e0`: `checkbox.ts`, its `main.styles.css`, `checkbox.mdx`, the checkbox's browser and visual rows, the reduced-motion sweep, `tests/browser.ts`, and the site's fixture page, `snapshot-fixture.node.test.ts` and `tests/support/snapshot.ts`. Also the report, the ruling and their `checks/`.
- **Ran,** in slot d at `e776904e0`, one engine at a time. Other sessions ran on the host, and its load average was between 16 and 26 for most of the runs. Where that ended a run before its rows, the run is named and was repeated:
  - **unmutated, in Chromium:** `tests/checkbox/` and the reduced-motion sweep in the `browser` and `spec` projects: 3 files, 160 rows passed. Then the site's whole suite, because `tests/support/snapshot.ts` changed: 295 of 298 rows passed. The three that failed timed out in `gates`, `search` and `spec-page`, which use nothing that the unit changes. They passed when run alone ([transcript](checks/unmutated-chromium.txt));
  - **five mutations of the checkbox's rows, and M1 of the fixture's rows, in the three engines** ([checkbox](checks/mutations-checkbox.txt), [fixture](checks/mutations-fixture.txt));
  - **probes P1 and P2 in the three engines,** P2 also under M5 ([P1](probes/review-probe-p1.browser.test.ts.txt), [P2](probes/review-probe-p2.browser.test.ts.txt), [readings](checks/probes.txt)).
- **From CI:** `verify` run [49306310447](https://github.com/ausginer/material-x/actions/runs/49306310447) on `e776904e0` ([readings](checks/ci-verify.txt)).
- **Not read:**
  - **The size,** read as recorded in [`size.txt`](../../checkbox-reveal-1/checks/size.txt): `checkbox/checkbox` +108 and then +19 brotli bytes, and no other element's row changes. No row has a ceiling.
  - **`content-visibility: hidden`** and other ways of not rendering a box, which the ruling doesn't require.

## `verify`

**Passed on `e776904e0`:** run [49306310447](https://github.com/ausginer/material-x/actions/runs/49306310447). `records` and `deploy` were skipped. In the `chromium`, `firefox` and `webkit` jobs, `checkbox.browser.test.ts` passed with 34 rows, `checkbox.spec.browser.test.ts` with 31, the reduced-motion sweep with 95, and `snapshot-fixture.node.test.ts` with 36, the two #741 rows among them. `checkbox.visual.browser.test.ts` passed in `chromium`. So the affected files pass unmutated in Firefox and WebKit. The menu divider's WebKit row, #754, didn't fail in this run.

## Properties

- **Property 1.** Rows read the box's root on each frame from its connection until the reveal's duration has passed, for the four cases and both states. Each finds no animation in the three engines.
- **Property 2.** A row builds the declarative root that the site's snapshot writes, upgrades the box, and finds no animation in the three engines. The fixture's two rows read the same on a built page, before the definitions load and from the upgrade until the page rests, in the three engines.
- **Property 3.** The three change rows read a running reveal of the new mark, and the reduced-motion sweep's checkbox rows now read the reveal of a change, in the three engines. M1 passes them, as the finding's witness requires.
- **Property 4.** The spec rows pass unchanged in the three engines, and the visual rows in Chromium. The sheet still declares the revealed `clip-path` under `:state(checked)` and `:state(indeterminate)`, without a reveal.
- **Property 5.** Rows change the mark under the box's own `display: none` and under its parent's, for both states, and find no animation on the return, in the three engines. P1 and P2 read the second sentence on a box whose reveal has played or is playing when it is hidden: no animation on the return, in the three engines. No row reads that case, which is `reviewer-1`.
- **The ruling.** The JSDoc and `checkbox.mdx`'s _States_ name property 5's case. A frame is requested only for a change that gives a drawn box a mark, so a box with no change does no added work. `dropHiddenReveal` runs before the frame's style, and `checkVisibility()` keeps the state of a box that is drawn, so property 3's reveals play. The reveal states aren't in the JSDoc's `@state` list, as the ruling's case 3 says.

## Mutations

Each is written into the source, the rows run, and the source restored. All are repeated in Chromium, Firefox and WebKit. The number of rows that fail:

| Mutation | Rows | Chromium | Firefox | WebKit |
| --- | --- | --- | --- | --- |
| none | checkbox, 34 | 0 | 0 | 0 |
| M1, the finding's witness: `main.styles.css` as at `2488572dd` | checkbox, 34 | 15 | 15 | 15 |
| M1 | fixture, 36 | 2 | 2 | 2 |
| M2: no `clearReveals()` at the disconnection | checkbox | 2 | 2 | 2 |
| M3: `isDrawn` set at the connection, with no frame | checkbox | 2 | 2 | 2 |
| M4: no frame for `dropHiddenReveal` | checkbox | 4 | 4 | 4 |
| M5: no `animationend` or `animationcancel` listener | checkbox | **0** | **0** | **0** |

- **M1** fails the 15 rows of properties 1, 2 and 5 and the fixture's two rows, and passes the 19 others, the three change rows of property 3 among them. The finding's mutation witness holds in the three engines.
- **M2 and M3** are the implementer's, repeated because the disconnection's `animationcancel` and the first frame after a connection are mechanisms that engines implement differently. M2 fails its two rows in Firefox and WebKit too, so in no engine does an `animationcancel` clear the state when a box is taken out. In the first Chromium run of M2, the browser's connection closed before any row ran. The two runs after it failed the two rows.
- **M4** is the review's: property 5's mechanism. Its four change rows fail in the three engines.
- **M5** is the review's: the mechanism of property 5's second sentence, which also depends on how each engine dispatches `animationcancel` when a box gets `display: none`. It survives, which is `reviewer-1`.
- **No mutation is read from the implementer's record alone.**

## Findings

### No row reads that a reveal's state leaves at the reveal's end: `reviewer-1`, tier B

- **Current behavior.** A change of the mark on a drawn box sets `:state(check-reveal)` or `:state(indeterminate-reveal)`, and the state leaves at the reveal's `animationend` or `animationcancel`. The comment on `endReveal` gives the reason: a box whose box returns after `display: none` starts its CSS animations again, so a state that stayed would play the reveal again. Without the two listeners (M5), the 34 rows pass in Chromium, Firefox and WebKit. Property 5's no-change row, _"should run no animation on a drawn checked box that is hidden and shown again"_, uses a box that is checked when it connects. That box never has a reveal state, so the row can't see one stay.
- **M5 isn't equivalent.** P2 gives a drawn box its mark, then hides it with `display: none`, either after the reveal (600 ms) or two frames into it. Three frames later it shows the box again with no change. At the head, in the three engines, the state has left after the reveal, and the return runs no animation in either case. Under M5, in the three engines, the state stays, and the return plays `check-reveal` or `indeterminate-reveal` again in all four cases. P1 reads the case during the reveal at the head: each engine dispatches `animationcancel` when the box or its parent gets `display: none`, and the return runs no animation.
- **Why it is a problem.** Property 5: _"A box whose box returns with no change of its mark runs no animation on its mark either."_ The mechanism that gives it for a box that has played a reveal has no row in any engine. The finding's witness for that sentence is met as written, so this is the instrument's gap and not a departure. The head behaves correctly in the three engines, so no consumer sees a difference.
- **Evidence.** M5's lines in [`mutations-checkbox.txt`](checks/mutations-checkbox.txt), and P1 and P2 in [`probes.txt`](checks/probes.txt).
- **Required property.** A row of property 5 hides and shows, with no change, a drawn box that has played the reveal of a change. It fails when the reveal's state stays after the reveal.

## Baselines

**No proposal exists at `e776904e0`, and none is owed.** The sheet's change keeps each state's resting drawing, no baseline image changes, and the checkbox's visual rows pass unchanged in CI's `chromium` job. #750 has no `record-baselines` label. The `baselines` pass wasn't launched.

## Next

#750 can be armed for merging on `e776904e0` as far as this review goes. `reviewer-1` goes to the implementer, on this branch or in a later change to the rows. It needs no decision. If the architect prefers, the finding's witness for property 5's second sentence can name that case.
