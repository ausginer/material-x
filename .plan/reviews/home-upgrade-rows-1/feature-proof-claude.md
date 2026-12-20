# #876, Home's upgrade rows under load (#863): feature proof

**Files read at `b09e5e378`**, the head of `repo/home-upgrade-rows-1` and of #876, in slot l. Written by the reviewer on 2026-12-19, on the coordinator's task. **Change reviewed:** `7b7887074..b09e5e378`, two commits. `cce2f3982` is the architect's reading. `b09e5e378` is the repair: `compareWithUpgraded` and `compareImages` in `packages/site/tests/support/snapshot.ts`, one comment in `packages/site/tests/rows/home.node.test.ts`, `@blazediff/core` 2.0.3 as a devDependency of `@ydinjs/site`, and the record in [`.plan/home-upgrade-rows-1/`](../../home-upgrade-rows-1/home-upgrade-rows-repair.md).

**Governing records:** #863 revision 4, read with `node .scripts/finding.ts 863 r4`, and `repo:RD-139` property 4 read at `7b788707483d2fb81fd03d643b34eac5ab1a9dba`. `repo:RD-89` is read at the same commit for the reason that #863's _Why it is a problem_ cites.

**Verdict: the unit is accepted at `b09e5e378`.** Each of #863 r4's three properties holds. My own repeat of property 1's witness passes 20 of 20 runs with the repaired instrument, and fails 3 of 20 with the old one, under the same load. Each witness mutation of property 3 fails all 10 rows in Chromium, Firefox and WebKit. `verify` passed on the head. The review has no finding. Three observations follow for the architect, and none of them blocks the merge.

## Scope

- **Covered:** #863 r4's properties 1 to 3 on Home's 10 rows (SR2 of `/` at 599px and 1280px, PL-3 of `/` at 412px, 800px and 1280px, off and held). The six row files that call `compareWithUpgraded`, unmutated, in Chromium. The window that holds each page of those files, in the three engines. What the antialiased edge's allowance passes. The lock file's change. `verify` on the head.
- **Not covered:** Firefox and WebKit under load. Neither the finding nor this review reads a failure there, and their rows pass in CI. The other pages' rows of the same kind under load (Get started's SR2, `/components/`'s PL-3 and CC comparison, RM10, SP16 and the fixture's), which #863 leaves under _Not read_. Their unmutated runs are below.
- **Baselines:** no proposal is owed. The unit changes no visual row and no baseline, and #876 has no `record-baselines` label, so the `baselines` pass wasn't launched.

## The properties

| Property | State | Evidence |
| --- | --- | --- |
| 1. Each row of SR2 and of PL-3 of `/` passes on every run of an unchanged head | holds | **My repeat** ([readings](checks/load-repeats.txt)): 20 rounds in Chromium, each running the 10 rows once with the repaired instrument and once with `cce2f3982`'s, while one loop of the site's whole rows project ran from slot l. 1-minute load 18 to 55 on 12 cores. **Repaired: 20 of 20 runs pass. Before the repair: 3 of 20 fail**, on images of `mx-top-app-bar #0` with `mx-link-button #2 a #0` (twice) and of `mx-connected-button-group #0` (once), the reading's two kinds. **The implementer's record** ([`upgrade-repeats.txt`](../../home-upgrade-rows-1/checks/upgrade-repeats.txt)) agrees: 20 of 20 against 2 of 20 under one loop, at the load that the witness names. Each record names the runs, the load and each run's load average. The rows passed in `verify`'s three browser jobs |
| 2. The record names the cause | holds | The [reading](../../home-upgrade-rows-1/home-upgrade-rows-reading.md) names the readings that differed (images), the elements (`mx-top-app-bar #0` with `mx-link-button #2 a #0`, and `mx-connected-button-group #0` with `mx-switch #0`) and the reason: Chromium draws those parts in two ways at different moments on a page that is higher than its window. Its probes and their readings are committed. The [repair's record](../../home-upgrade-rows-1/home-upgrade-rows-repair.md) cites it. Every failure before the repair in both records is one of those two kinds. With the antialiased edge's allowance removed (MA below), Chromium also shows the reading's two differences of a window that holds the page: `mx-switch #0` at 412px and 599px, and `mx-link-card #5` at 800px |
| 3. Each row still fails for the fault that it guards | holds | [Mutations](checks/mutations.txt), each repeated in the three engines: a move of 1px once the elements are defined (M1), a track colour only before they are defined (M2), and the track's outline in `outline-variant` in place of `outline` only before they are defined (M3). Each fails all 10 rows, at each width, off and held, in Chromium, Firefox and WebKit. M1 reads `mx-switch #0` in boxes and images, and M2 and M3 read it in images |

## How the repair reads the pages

- **The window that holds the page.** `compareWithUpgraded` reads the upgraded page's `scrollHeight` in the row's window, then opens both pages of each pair in a window of that height and takes a screenshot of the window. My [probe](probes/holding-window.ts.txt) opens each page and width that a row of the six files compares in that window ([readings](checks/holding-window.txt)). In each engine, `innerHeight` equals `scrollHeight` on and off, so no page scrolls, and no page grows with its window. Each screenshot is taken, the spec page's windows of 16,182 to 18,467px included.
- **The antialiased edge's allowance.** `compareImages` passes a differing pixel only when `antialiased` (`@blazediff/core` 2.0.3) classes it as antialiased in either image and it differs by at most 32 levels in each channel. The call matches the function's signature in the installed `dist/index.mjs`: the image's data, the coordinates, the size, then the image's own 32-bit view and the other's. Only Chromium needs the allowance: without it (MA), Chromium fails 5 rows, and Firefox and WebKit pass all 10.
- **A small change of colour still fails.** My mutation M4 recolours the switch's 2px outline by about 10 levels a channel, below the ceiling, only before the elements are defined. All 10 rows fail in the three engines.
- **The visual comparator is unchanged.** The lock file adds `@blazediff/core` 2.0.3 under `packages/site/node_modules` and keeps 1.10.0 at the root. In slot l's install, `@vitest/browser` resolves its own 1.10.0, which `repo:RD-89` read.

## Mutations

The runs are my own, in a scratch worktree of `b09e5e378` against slot l's build of the head, one engine at a time ([transcript](checks/mutations.txt)). A scratch line in `openState` added each style, as the implementer's did, and the worktree was removed afterwards. The 10 rows pass unmutated in each engine locally.

- **Repeated in the three engines:** M1, M2 and M3, the witnesses of property 3. Their mechanisms are custom-element timing, layout rounding and antialiasing, which engines implement differently. M4, which I doubted, and MA, which removes the antialiased edge's allowance. Every mutation but MA is caught in each engine. MA is caught in Chromium only, as the reading predicts.
- **Chromium only:** the instrument before the repair under load, the mechanism of property 1 removed, in my repeat above. The failure that it guards is a Chromium drawing, and #863 leaves Firefox and WebKit unread. It wasn't repeated in Firefox or WebKit.
- **Read from the implementer's record:** its runs of both instruments under one and two loops ([`upgrade-repeats.txt`](../../home-upgrade-rows-1/checks/upgrade-repeats.txt)), its M1 to M3 in Chromium ([`mutations.txt`](../../home-upgrade-rows-1/checks/mutations.txt)), which I repeated in the three engines, and its reading of the allowance's margin ([`aa-margin.txt`](../../home-upgrade-rows-1/checks/aa-margin.txt)).

## The affected files, unmutated

The six row files that call `compareWithUpgraded` ([readings](checks/chromium-unmutated.txt)):

- **Run 1,** `aube exec just test` with its build, during a load that another slot's suites raised to about 75: 330 passed and 51 failed. 50 of the failures are timeouts or a navigation aborted under the load, across rows of every kind, such as CC12 and #838. One is SP16, observation 2 below.
- **Run 2,** the same files against the same build, at a load of 9 to 25: 376 passed. The 5 failures are rows that read a failing build's output, which the setup without a build doesn't provide. They passed in run 1. Every row that calls `compareWithUpgraded` passed, SP16 included.

## `verify` on the head

Run [50517654464](https://github.com/ausginer/material-x/actions/runs/50517654464) passed on `b09e5e378`, a full run ([readings](checks/ci-verify.txt)). The six affected files pass in its `chromium`, `firefox` and `webkit` jobs. In `firefox` and `webkit`, `snapshot-fixture.node.test.ts` skips the 2 tests of #778's Chromium-only block, which calls no `compareWithUpgraded`.

## Findings

None. No property of #863 r4 fails, and no row in the affected files fails at the head except under a load that also times out unrelated rows.

## Observations for the architect

These aren't findings and carry no tier. Each names something that the record leaves open, with its evidence.

1. **Timeouts under two load loops,** the case that the implementer's note raises and #863 doesn't name. My readings show no row that takes longer with the repair. Alone, each of the 10 rows took 2.0 to 3.0 s with the repaired instrument and 2.3 to 6.5 s with the old one ([readings](checks/row-times.txt)), while other sessions raised the load from about 10 to 26. A screenshot of the window replaces a full-page capture, which seems to offset the extra page, but that is inferred. At a load of about 75, run 1 timed out rows of every kind, so the timeouts belong to the load and not to the instrument. Whether property 1 covers a load beyond its witness's is the architect's call, as the implementer asked.
2. **One screenshot of the window wasn't taken under heavy load.** In run 1, at a load of about 75, SP16's _"should draw the section's elements on /spec/components/navigation-rail/ at 1280px, held, as upgraded"_ failed with `page.screenshot: Protocol error (Page.captureScreenshot): Unable to capture screenshot`, from `snapshot.ts` line 537 in `read`. The window was about 16,200px high. The row passed in run 2 and in `verify`'s three engines, and my probe took that window in each engine. Not reproduced, and #863 names no such row.
3. **What the 32 levels pass.** My [probe](probes/aa-line.ts.txt) gives `compareImages` a straight line one pixel wide and changes only the line's level ([readings](checks/aa-line.txt)). Between a brighter and a darker area, a change of up to 32 levels passes, and 33 counts. With the same area on both sides, a change of 8 levels counts. That is `repo:RD-89`'s case, bounded by the ceiling that the reading recommends. The record and the comment above `ANTIALIASED_CEILING` say that a colour change of an area, or of an outline two pixels wide, counts at any difference. Neither names this case. No property of #863 r4 asks for it, and M3 changes its outline by more than the ceiling.

## Next

The coordinator: the unit is accepted at `b09e5e378`, with `verify` passed there. The architect's acceptance for closure of #863 and the ruling that the implementer asked for on timeouts (observation 1) are the architect's.
