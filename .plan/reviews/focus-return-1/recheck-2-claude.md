# Focus after a chip's removal, and from a snackbar after the window lost focus: the second recheck

**Files read at `c9940eb96`,** the head of `material-x/focus-return-1` (#1210), in slot k, with `main` at `169812a68` merged. The last commit that changed the unit's code or tests is `accb87d23`. Written on 2026-12-28, on the coordinator's task. The scope is what changed after `918263fa1`, which the [first recheck](recheck-claude.md) read.

**Contract:** [#1207](https://github.com/ausginer/material-x/issues/1207) r5, [#1215](https://github.com/ausginer/material-x/issues/1215) r1 and [#1191](https://github.com/ausginer/material-x/issues/1191) r3, with [`repo:RD-154`](../../decisions/RD-154.md) as it is at `bec8c093e`. The architect's [answers](../../focus-return-1/recheck-answers.md) and the author's [report](../../focus-return-1/focus-return-report.md).

**Verdict: accepted at `c9940eb96`.** `recheck-1` is repaired, `recheck-2` is settled by a narrower property, and the code has no new finding. One sentence of the decision is out of date, which doesn't hold the unit.

| Finding | Tier | State |
| --- | --- | --- |
| `recheck-1`: a chip that the page kept shifts the place | A | repaired |
| `recheck-2`: focus is lost when a dialog closes while another window has focus | A | agreed: property 10 no longer promises it, and the two pages advise the order that avoids it |
| `second-1`: `RD-154`'s seventh amendment says that Q5 is open, and the owner has answered it | C | new, for the architect, doesn't hold the unit |

## `recheck-1`

- **Each case of the finding** ends on the chip in the place, in the three engines ([readings](checks/recheck-2-readings.txt), P1 to P4). So do a kept chip after the removed one, several removals in turn after every chip was kept once, and a run that keeps some elements and makes others again (A2 to A4).
- **The rule is right wherever property 10 promises the place.** I ran the code's own function over every run of one to six chips in which the page adds none and removes only chips that asked. The page removes all or none of the other chips that asked in 9421 of these runs, and each has the right place.
- **The rows** are #1207 r5's witness. With the sixth amendment's rule (P6), its four rows fail in each engine.

## `recheck-2`

**I agree with the narrower property,** after one round. What decided it:

- Neither Chromium nor Firefox fires an event when the dialog gives focus back, as my readings of the first recheck show. When the set next runs, the chip has left. So the set can't learn of it without the read that the owner declined in Q5.
- It still does what #1215 asks. I read the advised order with a real window: the dialog closes when the person answers, the person changes the window, and the page then removes the chip. Focus is on the chip in the place in Chromium, Mozilla's Firefox and WebKit, with `<dialog>` and `mx-dialog`, and also when an earlier removal was cancelled and the page draws its chips again.
- What is given up ends with no element focused, as on `main`.

Both pages give the advice, as #1207 r5's property 1 asks.

## The two points that the author names

- **P8 fails no row, and that is no finding.** It changes only runs that also add chips, and property 10 doesn't promise their place. The limit has a use: when the page removes B and draws A, C, D and a new chip at the end, focus is on C with it and on D without it (A1). I read what the report has by the source.
- **G2 and G3 the other way round are no finding.** Property 10 promises neither, and doesn't say which of the chips that asked the set takes as removed. Neither order is better: over the 13040 runs in which the page removes some of the chips that asked and keeps others, each order is wrong in 1094.

## The decision says that Q5 is open: `second-1`, tier C

- **Current text.** The paragraph on the seventh amendment in `RD-154` says _"Q5 is open, and #1210 doesn't wait for it"_. The section on Q5 in the same file has the owner's answer, (b).
- **Why it is a problem.** A reader who looks for open questions finds one that is answered.
- **Required property:** the decision says in one way whether Q5 is open.

## Runs

- **The 23 behavior and spec files that name a chip, a chip set or a snackbar,** unmutated, one engine at a time: Chromium 2179 passed and 1 skipped, Firefox 1981 passed and 199 skipped, WebKit 1952 passed and 228 skipped. None failed, and the counts are the author's.
- **Mutations repeated in the three engines:** P1 to P8, which are those of the changed code ([counts](checks/recheck-2-mutations.txt)). They are the author's in each engine, but for P3, where my form fails 2 rows and the author's 1.
- **Read from a record:** H, D1 to D4 and C1 to C7 from the author's [readings](../../focus-return-1/checks/place-count-mutations.txt), because the code that they change is as the first recheck read it. The snackbar's S1 to S3 from the [feature proof](checks/feature-proof-mutations.txt).
- **CI:** `verify` passes at `c9940eb96` ([run](https://github.com/ausginer/material-x/actions/runs/52322959554)), with every row in Chromium. Its Firefox and WebKit jobs were skipped.
- **Baselines:** the unit changes nothing that is drawn, and the pull request has no proposal, so there is nothing to inspect.
- **Probes:** [focus](probes/recheck-2-focus.browser.test.ts.txt), [the window](probes/recheck-2-window.ts.txt) and [the model](probes/recheck-2-place-model.ts.txt).

## Not read

- Safari itself, a screen reader, and the two pages in Storybook.
- A chip in another site's `<iframe>` in WebKit, where the probe couldn't give it focus.
- The place when a page draws its chips in another order in the same run. Property 10 doesn't name that case.
- The visual files, and the rest of the package's browser tests in Firefox and WebKit.
