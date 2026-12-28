# PR #1181, the carousel: fourth recheck, with a small `largemaxwidth`, the merge of `main` and the first comparison of the images

**Files were read at:** `f7e7c6bc5`, the head of `material-x/carousel-1` and of PR #1181. Only what changed after `5848d465d` was read. Runs, mutations and probes were made in slot q, on 2026-12-28.

**Governing records:** the plan's [answers to the third recheck](../../carousel-1/carousel-plan.md#the-third-rechecks-findings), its rows C40 and C41, and [`repo:RD-222`](../../decisions/RD-222.md) property 4 as it is amended. The [report](../../carousel-1/implementation-report.md) was read as a claim.

**Verdict: I accept `f7e7c6bc5` for merging.** `verify` passes on it.

- **recheck-6 is closed.**
- **The 13 images of #1182 pass their first comparison** on GitHub's runner.
- **The merge of `main` is right.**
- **One new finding,** recheck-8, tier B, for the architect: the documentation names too few of the cases in which a large item is wider than `largemaxwidth`. The behavior is what property 4 asks for, so I don't hold the merge for it.

## What was asked

| Subject | State | How |
| --- | --- | --- |
| The rule in `Arrangement.ts` | **Holds** | The source itself, computed at each quarter of a pixel from 173 to 4000, with 13 limits and 14 numbers of items: a large item is always wider than the next one, the number of large items never falls, and the items fill the room. Up to 1300, a large item over its limit is at most 93 wide, and property 4 allows 96 ([output](checks/recheck-4-rule.txt), [probe](probes/recheck-4-rule.mjs)) |
| The default limits | **Unchanged** | 661,962 arrangements have the same numbers of items as at `5848d465d`, and widths that differ by at most 1.4e-14 px |
| The same in a browser | **Holds in the three engines** | At 113 widths from 173 to 4000, with four limits in each of the three layouts, no large label is less than opaque, and the order, the number and the room are right ([readings](checks/recheck-4-widths.txt), [probe](probes/recheck-4-widths.spec.browser.test.ts.txt)) |
| The third recheck's probe | **Closed** | In Chromium no large label is hidden or partly transparent at any of its widths and limits, with and without forced colors, and 500 of 500 states are the same with and without them |
| C41, `C41a` and `C41b` | **Pass and fail as they should** | The three rows pass in the three engines. Each mutation fails all three rows in each engine ([output](checks/recheck-4-mutations.txt)) |
| C40's changed case | **Right** | The medium item is the fourth, at 67px. `C40a` still fails both rows on the label, in Chromium and Firefox |
| The documentation's sentence | **Finding** | recheck-8 |
| The merge | **Right** | Below |

## Finding

### The documentation says that the limit is exceeded only where it must be

**recheck-8, tier B,** for the architect. The plan gave the sentence, and the implementer wrote it as asked.

- **Current behavior:** `carousel.mdx` and the JSDoc of `largemaxwidth` say that a large item is wider than the limit _"where it would otherwise not be wider than the items beside it"_. It is also wider at many widths where it would otherwise be the widest by several pixels. In `multi-browse`, from 320 to 1300 ([output](checks/recheck-4-rule.txt)):

  | `largemaxwidth` | Widths over the limit, of 981 | Of these, the limit could be kept | Example |
  | --: | --: | --: | --- |
  | 70 | 860 | 373 | 705px: seven of 70 beside one of 63 would fit, and six of 82 are shown |
  | 75 | 712 | 452 | 899px: nine of 74 beside one of 65, and eight of 83 are shown |
  | 80 | 437 | 353 | 1220px: twelve of 80 beside one of 68, and eleven of 87 are shown |
  | 84 | 141 | 127 | 1220px: the same |

  Chromium draws the 82 and the 87. `hero` does it too with 64 to 75, and `center-aligned-hero` mostly with 64. In a wider carousel, larger limits are exceeded in the same way.

- **Cause:** the rule allows for the most that the rounding can leave, and not for what it leaves at that width. That keeps the number of large items from falling, which property 4 also asks for. So the behavior isn't the fault.
- **Contract:** property 4 has the same gap in its words. It says _"Where the fewest large items that keep to the limit wouldn't be wider, the carousel shows fewer"_, and names no other case.
- **Why it is a problem:** a page's author who sets 80 and sees 87 finds a sentence that doesn't cover it, and takes it for a defect.
- **Required property:** the documentation, and property 4, don't exclude a case in which the limit is exceeded.

## The merge of `main`

- **The three conflicts:** `axe.browser.test.ts` and `visual-contracts.node.ts` keep both sides whole. In `roadmap.node.test.ts`, RM5 has _Date pickers_ in progress and _FAB menu_ planned. Its fixture names the date pickers now, which have no elements. Each side's earlier example, the carousel and the side sheets, has elements after the merge.
- **The snapshot of the traits** gained the side sheet's trait for the carousel's elements, and its row passes in the three engines.
- **The site's count of pages is 31:** both sides had 30, each with one page that the other lacked. The row passes in `verify`.
- **Nothing else** was changed by hand in the merge, by git's own comparison with a merge made anew. The merge of #1182 brought the images alone.

## The images

**The 13 rows of `carousel.visual.browser.test.ts` pass** in `verify`'s Chromium job. In the run on `5848d465d` they failed, each without a reference. The files on the branch are those of `82b820678`, which the first and the third recheck approved, so there was nothing new to inspect, and the `baselines` pass wasn't launched.

## Runs

**`verify`, run 52314718363, on `f7e7c6bc5`,** passes: 17,894 rows in Chromium, with 39 skipped, and the site's 1,159. It merged the head into `169812a68`, so it also covers #1201, which came to `main` after the branch's own merge. It has Chromium alone.

**The affected files, unmutated,** on this machine, one engine at a time: `tests/carousel/` without the visual rows, `forwarded-children`, `roving-children`, `private-properties`, `axe` and `traits-baseline`.

|          | Passed | Failed | Skipped |
| -------- | -----: | -----: | ------: |
| Chromium |    658 |      0 |       0 |
| Firefox  |    463 |      0 |     195 |
| WebKit   |    449 |      0 |     209 |

Of the skipped rows, 175 in each engine are `axe`'s, which runs in Chromium alone.

**The mutations repeated** ([output](checks/recheck-4-mutations.txt)): `C41a` and `C41b` in the three engines, `C40a` in Chromium and Firefox, and one of my own in Chromium, the comparison without its allowance for the rounding, which fails the three rows of C41.

**Read from the records:** every other mutation, as the four earlier reviews read them.

## Not read

- The site's rows and the side sheet's in Firefox and WebKit. The merge queue runs them.
- The size in the pull request's description.
- The author's comparison of the images before and after the repair. `verify`'s comparison stands for it.
- A real device, Safari, touch and a screen reader.
