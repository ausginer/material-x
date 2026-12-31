# PR #1181, the carousel: third recheck, with the edge in forced colors, the row on moved children and the changed image of #1182

**Files were read at:** `5848d465d`, the head of `material-x/carousel-1` and of PR #1181. The proposal #1182 was read at `82b820678`, recorded at `5848d465d`. Runs, mutations and probes were made in slot q, on 2026-12-28.

**Governing records:** the [plan](../../carousel-1/carousel-plan.md#the-second-rechecks-findings), its row C40, [`repo:RD-222`](../../decisions/RD-222.md), [`repo:RD-123`](../../decisions/RD-123.md) and the [row's plan](../../parent-child-1/parent-child-plan.md#rows). The [report](../../carousel-1/implementation-report.md) was read as a claim.

**Verdict: I accept `5848d465d` for merging,** once #1182 is merged into it and `verify` passes on the head that results.

- **recheck-3, recheck-4 and recheck-5 are closed.**
- **All 13 images of #1182 are right,** and it can merge.
- **Of the author's two remarks, the one on `largemaxwidth` is a finding,** recheck-6, tier A, for the architect. It was there before this repair. The source does what `RD-222` property 4 says, and the case needs a `largemaxwidth` below about 90. So I don't hold the merge for it, and it can outlive the branch as an issue.
- **The one on the mutations isn't a finding on this unit.** `H-no-update` alone leaves a small one on `main`, recheck-7, tier C.

## What was asked

| Subject | State | How |
| --- | --- | --- |
| recheck-3, the label in forced colors | **Closed** | In Chromium and Firefox each label has the same opacity and place with and without forced colors, in 500 of 500 states, over 25 widths and ten values of `largemaxwidth` in two layouts ([readings](checks/recheck-3-forced-colors.txt), [more](checks/recheck-3-narrow-large.txt)). C40's 12 rows pass in both, and fail with its two mutations |
| recheck-4, the time of the row on moved children | **Closed** | In WebKit the carousel's row takes 14.4 seconds in the run of all the affected files, at a load of 18 to 27. It timed out at 60 before. The slowest link takes 14.7. `H-no-release` still fails 7 of 11 links in the three engines, as without the groups |
| recheck-5, two parts without a row | **Closed** | Both rows pass in the three engines, and W5 and W6 each fail their own row in all three |
| The other 12 images | **The same files** | Byte for byte as at the second recheck ([list](checks/recheck-3-images.txt)) |

## Findings

### With a small `largemaxwidth`, the large items lose their labels

**recheck-6, tier A,** for the architect. It is there with and without forced colors, and all earlier reviews missed it.

- **Current behavior,** the same in the three engines but for one width at 64 ([readings](checks/recheck-3-narrow-large.txt), [probe](probes/recheck-3-narrow-large.spec.browser.test.ts.txt)). The numbers are Chromium's, for `multi-browse` at rest, at 25 widths of the carousel from 320 to 1280:

  | `largemaxwidth` | Large labels hidden | Partly transparent | Example |
  | --: | --: | --: | --- |
  | 64 | 2 widths | 15 |  |
  | 70 | 1 | 10 | 400px wide: four large items of 54px, a medium one of 57 and a small one of 55. No large item shows its label |
  | 75 | 0 | 4 | 1080px: the large items are 68px and the medium one 72. The large labels are at 0.75 |
  | 80 | 0 | 2 | 1240px: 74 and 78, at 0.82 |
  | 84 | 0 | 1 | 1280px: 77 and 79, at 0.91 |
  | 90 and more | 0 | 0 |  |

  In `hero`, the large labels are hidden at 3 of the 25 widths with 64 and with 70, and at none from 75 on.

- **Contract:** `RD-222` property 5: _"The widths of the items that aren't large fall away from the large ones, on both sides."_ Property 8: _"The label fades out as the item narrows from the medium to the small width"_. In forced colors, `RD-123` property 2 asks for no `opacity` below 1.
- **Why it is a problem:** the items that the layout presents as large have no text, or faint text, while the medium one beside them has it. The documentation gives `largemaxwidth` no lower limit.
- **Cause:** property 4 itself. It asks for the fewest large items that keep to the limit, in whole pixels, and gives the medium item the remainder. With a small limit the large items come out near the small width, and the medium one, which takes the remainder, gets wider than they are. The label fades by the medium width, so a large item below it is faded. The source follows property 4 exactly. By its formula the large item is wider than the medium one at every width from 300 to 1600 once `largemaxwidth` is 96 or more.
- **Required property:** at every width, a large item at rest shows its label as the medium one does, or a decision and the documentation name the smallest `largemaxwidth` for which this holds.

### One line of the shared child link has no row

**recheck-7, tier C,** on `main` and not of this unit. `useChildren.ts` is the same file there.

- **Current behavior:** with `H-no-update`, which takes `update?.(children)` out of a release, none of 1722 rows fails in Chromium ([mutations](checks/recheck-3-mutations.txt)). The row's plan says that the row fails with it, and the button groups' link did when [that unit was reviewed](../parent-child-1/recheck-2-claude.md).
- **Why it is a problem:** either the line does nothing that shows any more, because the former parent's own read follows, or it does and no row would see it break. I didn't find which.
- **Required property:** a row fails without the line, or the line and the plan's sentence go.

**The rest of the author's remark is covered.** The carousel's, the chip set's and the toolbars' rows read the tab stop, which the new parent's next read writes again, so those three mutations leave the right value there. The rows aren't empty: all four fail when `slotchange` isn't read, and the carousel's also when a release takes no value back. For the chip set and the toolbars that last fault fails rows of `parent-child` and `toolbar/`.

## The images of #1182

- **`carousel-forced-colors`:** the `baselines` pass approves it. It read it against `m3-spec/pages/components/carousel.md`, which says nothing on forced colors, so its verdict rests on row C40 and on what the image shows. It opened none of the page's figures. Both labels moved 1px outwards, to where they are without forced colors, and nothing else changed but the smoothing of the corners. I viewed both versions, and agree.
- **The other 12** are the files that the pass approved in the first recheck.
- **All 13 are what `5848d465d` draws on GitHub's runner:** `verify`'s run on that head drew the same files, byte for byte.

## Runs

**The affected files, unmutated,** one engine at a time: `tests/carousel/` and `forced-colors/` without the visual rows, `forwarded-children`, `roving-children`, `parent-child-sequences` and `private-properties`.

|          | Passed | Failed | Skipped |
| -------- | -----: | -----: | ------: |
| Chromium |    704 |      0 |       0 |
| Firefox  |    684 |      0 |      20 |
| WebKit   |    455 |      0 |     249 |

WebKit skips every row in forced colors, which Playwright doesn't emulate there.

**`verify`, run 52295930286, on `5848d465d`:** 17463 rows pass, and the 13 visual rows of the carousel fail, each without a reference. Every other job passes, the site's among them. It has Chromium alone.

**The mutations repeated** ([table](checks/recheck-3-mutations.txt)): W5, W6 and `H-no-release` in the three engines, C39's three and C40's two in Chromium and Firefox, and C9, whose edit follows the new sheet. C9's row runs in Chromium alone, and fails there. `H-no-update`, `H-stale-list` and four of my own ran in Chromium.

**Read from the records:** every other mutation, as the three earlier reviews read them. The repair changes nothing in the component but the edge.

## Not read

- A real contrast theme of Windows, a real device, Safari and a screen reader.
- The site's rows in Firefox and WebKit.
- `tests/tabs/`, `toolbar/` and `chip/` in Firefox and WebKit, which the second recheck ran. No source of theirs changed.
- The time of the row on moved children on GitHub's runner in WebKit.
