# PR #1181, the carousel: fifth recheck, of the two corrected texts on `largemaxwidth`

**Files were read at:** `b79b99bda`, the head of `material-x/carousel-1` and of PR #1181, in slot q, on 2026-12-28. Only what changed after `f7e7c6bc5` was read, which the [fourth recheck](feature-proof-recheck-4-claude.md) accepted.

**Governing records:** the plan's [answer to the fourth recheck](../../carousel-1/carousel-plan.md#the-fourth-rechecks-finding), and [`repo:RD-222`](../../decisions/RD-222.md) property 4 as `ec475c88d` amends it.

**Verdict: I accept `b79b99bda` for merging.** recheck-8 is closed, and there are no new findings.

- **The two texts agree with property 4.** `carousel.mdx` and the JSDoc of `largemaxwidth` have the same three sentences:
  - _"The items always fill the carousel, so they can be wider than that."_ It gives the reason, and doesn't say that the limit is exceeded only where it must be.
  - _"With too few items for its width, all of them are equally wide."_ This is property 4's last point. The architect found this case, and my fourth recheck missed it: three items in a `multi-browse` carousel of 1300 are 417px wide, without the attribute too ([output](../../carousel-1/checks/over-limit.txt)).
  - _"With a small limit, the large items stay wider than the items beside them."_ This is property 4's point on the order of the widths. The texts leave out that it doesn't hold in a carousel less than 173 wide, which the plan doesn't ask them to say.
- **Property 4's new words agree with the source** as the fourth recheck computed it. Its example, 1220 and 1232 with a limit of 80, is right by the formula: twelve items of 80 are beside one of 68 at 1220, and beside one of 80 at 1232.
- **Nothing else outside `.plan/` changed** since `f7e7c6bc5`: those two files alone, and in `carousel.ts` only the comment.
- **`verify`, run 52323531804, passes on `b79b99bda`,** merged into `main` at `1e7e0e20a`: 17,915 rows in Chromium, with 39 skipped and the 13 images of the carousel among those that pass, and the site's 1,159. It has Chromium alone.

**Not run:** no engine on this machine, because no behavior changes. The fourth recheck's runs in the three engines stand. I read the output of the architect's probe, and didn't run it.
