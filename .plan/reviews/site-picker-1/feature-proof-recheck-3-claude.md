# #732, the site's seed picker (S6): feature proof, third recheck

**Files read at `8dd7f0be2`**, the head of `repo/site-picker-1` and of #732, from `origin`, in slot b. The change is `57df06565..8dd7f0be2`: the merge `87e084d70` of `main` at `cbb7c627d`, and the remediation `8dd7f0be2`. The reviewer wrote this record on 2026-12-15, on the coordinator's task. It rechecks the [second recheck](feature-proof-recheck-2-claude.md) at `72c0e5909`.

**Governing records:** [`repo:RD-170`](../../decisions/RD-170.md), its [plan](../../site-picker-1/site-picker-plan.md), the implementer's [report](../../site-picker-1/site-picker-report.md#remediation-of-the-second-recheck-and-the-merge-of-main), and the earlier rounds here.

**Verdict: not accepted at `8dd7f0be2`, for one row.** The three points of the task hold: `recheck-4` is repaired, the merge kept both units' content, and PK3's opening row is sound. `verify` passes on the head. The site's behaviour has no finding. The runs found one finding of tier B in a row that earlier rounds accepted:

- **`recheck-5`, tier B:** PK3's placement row at 1280px compares a fractional edge exactly. In Firefox it failed 3 times in 80, unmutated.

## Scope

- **Read:** the remediation's diff; `picker.ts` and `palette.ts`; the merge against its two parents and against the automatic merge of them.
- **Ran,** in slot b at `8dd7f0be2`, one engine at a time, on a machine shared with other slots:
  - **unmutated, in Chromium:** the site's whole suite, because the merge changes the layout that every page uses. 369 rows in 13 files pass ([output](checks/recheck-3-unmutated-and-ci.txt));
  - **the remediation's script, unchanged, in the three engines:** PK3 and PK10 20 times unmutated, M-open, M-close and M-pointer;
  - **two more mutations in the three engines,** M-expanded for PK3's poll and M-keyed for the new row ([script](probes/recheck-3-mutations.ts.txt); output in [Chromium](checks/recheck-3-mutations-chromium.txt), [Firefox](checks/recheck-3-mutations-firefox.txt) and [WebKit](checks/recheck-3-mutations-webkit.txt));
  - **probes** ([output](checks/recheck-3-probes.txt)): P14, P16, P11 and P13 of the second recheck, unchanged, and [P17](probes/recheck-3-p17.node.test.ts.txt), [P18](probes/recheck-3-p18.node.test.ts.txt) and [P19](probes/recheck-3-p19.node.test.ts.txt), in the three engines;
  - **what failed in the long unmutated runs:** more runs with Playwright's call log, and [P20](probes/recheck-3-p20.node.test.ts.txt), in Firefox and Chromium ([output](checks/recheck-3-stalls.txt)).
- **No mutation is read from the implementer's record alone.**
- **Not covered:** Safari; the Roadmap's own contract, which #735's review covers; the sizes, which the report says it didn't measure again; and `main` after `cbb7c627d`. It is at `e148763e1` now, and it merges without a conflict.

## `verify`

**Passed on `8dd7f0be2`:** run [49469867829](https://github.com/ausginer/material-x/actions/runs/49469867829). `records` and `deploy` were skipped. The site's 11 files of `tests/rows` pass in the `chromium`, `firefox` and `webkit` jobs, `picker.node.test.ts` with its 39 rows.

## `recheck-4`: repaired

`.keyed` is removed at `beforetoggle`. That event is dispatched inside `showPopover()`, and `palette.ts` focuses the swatch after that call returns, so no arrow key can come between them. At the closing, it removes the class as `toggle` did.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| M-open: the listener back on `toggle` | new row | new row | new row |
| M-close: the popover doesn't remove `.keyed` | reopening row | reopening row | reopening row |
| M-pointer: the press doesn't remove `.keyed` | pointer row | pointer row | pointer row |
| M-keyed: an arrow key adds no `.keyed` | new row | new row | ring row and new row |
| M-expanded: `aria-expanded` isn't set | PK3's opening row | PK3's opening row | PK3's opening row |

The cells name the rows that fail. The first four mutations ran PK10's rows, and M-expanded ran PK3's.

- **M-pointer now fails the pointer row in WebKit,** and no other row. That is what the second recheck required.
- **P14 in WebKit** dispatched the arrow key before the `toggle` on 6 of 12 fresh pages, as it did then. All 12 now keep `.keyed` and draw the ring. In Chromium that order came on 4 of 20 reopenings, and `.keyed` stayed in each.
- **P16 in WebKit,** the ring row's steps alone: 30 of 30 draw the ring. The second recheck read 29.
- **P11 and P13** read what they read before in each engine, so the repair of `recheck-1` stands.

**The new PK10 row is sound.** It dispatches the key from the swatch's `focusin`, so the order that was a matter of chance is now fixed: the key always comes before the `toggle`. It then waits for `aria-expanded`, which the `toggle` sets, before it reads the ring. It fails under M-open in each engine, where the ring row needed WebKit and luck. Its key is synthetic and moves no focus, as its comment says. So the swatch that the press's opening focused doesn't match `:focus-visible`, and the ring that the row reads is `.keyed`'s in all three engines. M-keyed shows that.

## The merge `87e084d70`

**Both units' content survived.** Three files were changed on both sides. Outside the two that conflicted, the merge equals the automatic merge, `chrome.ts` included.

- **`RD-139.md`:** against each parent, the only difference is the other unit's dated note, whole.
- **`Page.astro`, the Roadmap's side:** `readRoadmap`, its import and the icon list built from the entries are as on `main`. The list gains `check` and `palette`, and its comment names the picker.
- **`Page.astro`, the picker's side:** the stored theme's script, the palette icon and the popover are as before the merge. The fixed icon list is replaced by the Roadmap's built one.
- **In a page (P17, the three engines):** `/roadmap/` has its 15 cards and 5 headings. The icon request is sorted and has every icon that the page and the picker use. Picking the blue seed there recolours the Roadmap's shipped icons with the page's primary colour, and a reload keeps it.

## PK3's opening row

**The poll is right, and the row still discriminates.** `palette.ts` sets `aria-expanded` in the popover's `toggle`, a task after the popover shows, so one read could come too early. With the attribute never set (M-expanded), the poll runs out and the row fails in each engine. The focus that the row reads next is set in the opening's own task, so it needs no poll.

## Findings

### PK3's placement row at 1280px compares a fractional edge exactly: `recheck-5`, tier B

- **Current behavior.** _"should be below the top app bar at the inline end at 1280px"_ expects `box.right` to be exactly `box.width - 16`. The popover's width comes from its content and is fractional, such as 328.95. Firefox sometimes gives the right edge as 1263.9999694824219, and the row fails on `toBe(1264)`.
- **Evidence.** In four unmutated Firefox runs of PK3, 20 repeats each, the row failed 3 times in 80, each time with that value ([output](checks/recheck-3-stalls.txt)). P19 read 1264 on 100 of 100 fresh pages in Firefox. In Chromium it read two widths, 328.96875 on 97 pages and 328.953125 on 3, with the right edge at 1264 for both. So the width isn't the same on every load. What changes it isn't established. The row is from `faa96e827`, the unit's implementation, and not from this remediation.
- **Why it is a problem.** The popover is where it should be, and the difference is far below a pixel. But `verify` runs this row in Firefox for each pull request that runs the site's suite, and the gate fails when it does. It passed in this head's run. The unit adds the row, so the branch is where it is repaired. It is of the same kind as `recheck-4`: an instrument whose result isn't the same on every run.
- **Required property.** PK3's placement row gives the same result on every run in the three engines while the popover is at the inline end, 16px from the edge, and still fails when it isn't there.

## Observed, and not a finding of #732

**The site's rows load Google Fonts from the network, and a stall there can time a row out.** In the long unmutated runs, 8 repeats of PK10's rows timed out at 30 s: 4 in the Firefox run of the remediation's script, which has no call log, and 4 in two call-logged runs. The call log puts every step over 3 s in `page.goto`, before the page has loaded and before any picker code runs. The other 4 are taken to have the same cause. P20 timed each request of 800 loads: 7 took over 3 s, and in each the slowest requests were to `fonts.googleapis.com` or `fonts.gstatic.com`, for up to 50 s. The picker isn't the cause: PK10's reopening row alone passed 100 of 100 in each engine, and P18 timed no step of it over 0.8 s.

Every row that opens a page of the site has this dependency, and `main` has it too. The stall was read on this machine's network, after many loads in a row, and not in CI. It is proposed to the architect as an observation, for whether the site's rows should need the network.

## Baselines

**No proposal exists at `8dd7f0be2`, and none is owed.** The site has no visual row, and #732 has no `record-baselines` label. The `baselines` pass wasn't launched.

## Next

`recheck-5` returns to the implementer on this branch. It is one row's comparison and needs no decision. The recheck of it reads that row's diff, runs it repeatedly in Firefox with a mutation that moves the popover, and reads `verify` on the new head. Nothing else of the unit is open.
