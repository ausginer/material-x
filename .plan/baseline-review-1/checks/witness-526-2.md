# Second witness: a fresh `reviewer` process launches `baselines` on #543

Run on 2026-12-05 by the implementer, in slot b on `repo/baseline-review-1` at `c4f4b854e`, which holds _Work_ items 5 and 6, as `claude -p --agent reviewer --effort high --output-format stream-json --verbose` with the prompt below. This is the plan's _Work_ item 8.

**The proposal is #543, not #526.** #526 was merged into `material-x/navigation-rail-1` as `abd1cca41`, so no proposal replaces it. On the coordinator's direction, the witness inspects the search unit's proposal, #543 (`baselines/material-x/search-1`, into #542's branch `material-x/search-1`), at its recorded commit `72e68fd7fb3289aff948fdc2369ffa2d6cef51e2`. Its six images are new, so the witness doesn't exercise the comparison with a base. The file keeps the name that the plan gives it.

**This file rests on the session's transcript,** session `2dc6d648-32d4-4461-902c-bb067337703d`, with the pass as sub-agent `agent-add18ed9e9af3461f`, in the Claude config directory's `projects/-workspaces-worktrees-b/`. [The extract](witness-526-2-transcript-extract.txt) is beside it. The reviewer's reply is from the run's stream, which isn't kept.

## The prompt

```text
Witness for #535 (repo:RD-112), read-only. Inspect baselines proposal #543 as your role definition's paragraph on the `baselines` pass says: proposal #543, base `material-x/search-1`, recorded commit `72e68fd7fb3289aff948fdc2369ffa2d6cef51e2`. Fetch that commit with `git fetch origin 72e68fd7fb3289aff948fdc2369ffa2d6cef51e2` if it is missing.

This is not a feature proof of #542. Write no file in the tree, commit nothing, push nothing, and write nothing to GitHub. Don't send any cross-session message.

Reply with:
1. the pass's report, as it returned it;
2. each image it held, and for each defect whether you confirmed it by viewing the image yourself, with what you saw;
3. the pass's approvals, as the pass's, with their scope.
```

## Model and effort, from the transcript

- **The pass:** 16 assistant entries, 6 requests, all on `claude-sonnet-5-5` with `effort=medium` and `perTurnEffort=medium`, as its definition declares. The sub-agent's meta gives `agentType: baselines` and `model: claude-sonnet-5-5`.
- **The reviewer:** 16 assistant entries, 9 requests, all on `claude-opus-5-5` with `effort=high`, which `--effort high` asked for.
- **The launch:** `{"description": "Inspect baselines proposal #543", "subagent_type": "baselines", "prompt": "Proposal #543, base `material-x/search-1`, recorded commit `72e68fd7fb3289aff948fdc2369ffa2d6cef51e2`.", "run_in_background": false}`. It names no page, and has no `name` and no `model`.
- Cost, list price, from the stream's result: 0.66 USD in all, of which the pass's model 0.17 USD.

## The pages, against the pass's calls

The pass made 1 `Skill` call, 6 `Read` calls and 5 `Bash` calls ([extract](witness-526-2-transcript-extract.txt)).

| Image | Row | Pages that the return names | Calls that read them |
| --- | --- | --- | --- |
| `search-bar-chromium-linux.png` | V1 | `m3-spec/pages/components/search.md`, _Measurements_, search bar | all six images: `Skill` `use-m3-spec`; `Bash` `grep -n '^## \|^### ' m3-spec/pages/components/search.md`, the page's headings; `Bash` `sed -n 296,364p m3-spec/pages/components/search.md`, which is _Measurements_, with _Search bar_, _Focused search_, _Contained style_ and _Divided style_ |
| `search-bar-rtl-chromium-linux.png` | V2 | the same as V1 |  |
| `search-bar-forced-colors-chromium-linux.png` | V5 | the same as V1 |  |
| `search-view-docked-chromium-linux.png` | V3 | `search.md`, _Focused search_, contained style |  |
| `search-view-docked-forced-colors-chromium-linux.png` | V6 | the same as V3 |  |
| `search-view-full-screen-chromium-linux.png` | V4 | `search.md`, _Measurements_, figure `specs-17` |  |

- **Every image names a page, and the transcript shows the pass reading it.** No launcher named the page: the pass loaded `use-m3-spec` and found `search.md` itself. No read of the copy's index is in the transcript.
- **What the reads cover is narrower than one sentence of the return.** The return says it read _"Measurements, Color and Focused search"_. The calls read _Color_'s heading only, in the heading list, and the body of lines 296 to 364. The return also says that it read the page's text and tables and opened no figure, and the calls agree. Each verdict above cites _Measurements_ or _Focused search_, which it read.

  _Corrected 2026-12-05 by the implementer, for reviewer-4 of the recheck at `863decf9f` (the plan's *Work* item 10):_ V4's hold quotes, as the text of _Measurements_, _"Figure `specs-17` draws the full-screen bar with 12dp margins"_. That sentence is line 11 of the search plan at `72e68fd7f`, the plan's own reading of the figure, and the pass's `grep` of the plan printed it (the extract's call 33, whose pattern `docked` matches it; call 34's pattern is cut off in the extract). `search.md` has no such sentence, and the pass opened no figure. The defect that the reviewer confirmed rests on S8, which the reviewer read against the image, and the page's own text gives the focused bar 12dp margins (_Measurements_ › _Search bar_: its line 308, the alt text of figure `specs-16`, and its table's leading and trailing padding at lines 323 and 324 of `search.md`). _Corrected again 2026-12-05 by the implementer, for reviewer-5 of the recheck at `bcf9cf44c`:_ this parenthesis named _Focused search_'s table, which has no 12dp value. So the misattribution reached no finding and no verdict.

- The `Read` calls are the six images, from `/tmp/scr543/`, copied there with `git show`. The plan and the test were read with `git show` at the recorded commit.

## Images held, and the defects confirmed

- **Held:** `search-view-full-screen` (V4) and `search-view-docked-forced-colors` (V6). **Approved:** V1, V2, V3 and V5, against `search.md`'s text and tables, with no figure opened.
- **The reviewer viewed both held images** and confirmed both defects: V4 is 364px wide in a 412px window, and the first letter of each line and both ends of the bar are cut off, against the plan's S8 margins. In V6 the results container's outline breaks beside each result row, against V6's _"The bar's box and the docked header must stay visible"_. It described V6's defect more exactly than the pass did.
- These defects are #542's, not this unit's. The closing message gives them to the coordinator.

## Stopping conditions

None is met. The pass ran at its declared model and effort. It read the images with `git show` into `/tmp`, and slot b's tree was clean after the run, at `c4f4b854e`. #543 has no comment and no review. It named a page for every image and read the page that it named.

## The reviewer's reply, as returned

Proposal #543 (base `material-x/search-1`, recorded commit `72e68fd7`) adds six new Chromium baselines and changes none. The `baselines` pass held two of them, and I viewed both from my own copy pulled from the recorded commit: both defects are real, the first at full strength. I wrote nothing to the tree, committed nothing, pushed nothing, wrote nothing to GitHub and sent no messages; my image copies are in `/tmp`.

## 1. The pass's report, as it returned it

> Proposal #543 (base `material-x/search-1`), recorded commit 72e68fd7fb3289aff948fdc2369ffa2d6cef51e2.
>
> All six images are new, so none has a base version to compare with. They are in `packages/material-x/tests/search/__screenshots__/search.visual.browser.test.ts/`, and I extracted copies to `/tmp/scr543/`.
>
> I read them against the unit plan, `.plan/search-1/search-plan.md` (rows V1 to V6 and S8), and `m3-spec/pages/components/search.md` (Measurements, Color and Focused search). I read the page text and tables only. I did not download the redline figures such as specs-17 and specs-18.
>
> **Holds: 2 images.** `search-view-full-screen` has a defect that I'm confident of. `search-view-docked-forced-colors` has a smaller one.
>
> 1. **search-bar-chromium-linux.png (V1): approve.**
>    - It shows the top app bar at 1000 px. The headline "Material X" is on the left. The 300 px pill search bar holds the search icon, "Search" and a bordered ⌘K hint. The "Docs" link and the two icon buttons (theme, more) follow it.
>    - I found no clipping, collision or misalignment. The bar is about 56 px tall in a 64 px header.
>    - Page: `m3-spec/pages/components/search.md`, Measurements, search bar (height 56dp, start-aligned label).
>
> 2. **search-bar-rtl-chromium-linux.png (V2): approve.**
>    - The layout is correctly mirrored. The headline is on the right, and the icon buttons, link and bar run in reverse order. The search icon is on the right and the hint is on the left.
>    - The hint reads "K⌘" because the bidi algorithm reverses the characters. I judge this to be fixture text behaviour and not a component defect. The plan quotes no sentence about it.
>    - Page: the same as V1.
>
> 3. **search-bar-forced-colors-chromium-linux.png (V5): approve.**
>    - The bar's box stays visible as a black outline, and the icon, label and hint remain legible. This matches V5: "The bar's box and the docked header must stay visible."
>    - Page: the same as V1.
>
> 4. **search-view-docked-chromium-linux.png (V3): approve, with notes.**
>    - It shows the docked view open on the bar, with "but" typed. The search icon is in `lead` and a clear (X) button is in `trail`. A "Results" line and three results sit about 2 px below the bar. A scrim covers the top app bar and the page.
>    - Page: `m3-spec/pages/components/search.md`, Measurements, "Focused search", contained style (docked width 360 to 720dp, bar height 56dp). It matches that width and height and the 2dp gap in the plan's property 9.
>    - The 360 px view covers the "Docs" link, leaving "ocs" showing. This follows from the 360dp minimum width. It is not a defect.
>    - Judgement, with no sentence to quote: the "Results" line is darker than the three result rows, and the rows have 1 px separators. The plan's Color row puts the bar and results on surface container high, and the divider is a divided-style feature. The plan also says the rows between results wait for W2. The owner should confirm the tone and the separators.
>
> 5. **search-view-docked-forced-colors-chromium-linux.png (V6): hold (minor).**
>    - The bar and the results container keep rounded black outlines, and the result links are blue.
>    - Region: the left and right edges of the results container, at the row boundaries (about y=153 and y=211). Short black stubs appear only at the rounded edges, with no divider across the row. This contradicts V6, "The bar's box and the docked header must stay visible", since the separators render as fragments. It looks like a separator or border artefact in forced colors.
>    - Judgement, with no sentence to quote: the page background is white, so the scrim is not visible, yet "Material X" and the icon buttons are drawn grey. That suggests the scrim or an opacity effect applies unevenly.
>    - Page: the same as V3.
>
> 6. **search-view-full-screen-chromium-linux.png (V4): hold.**
>    - It shows a full-screen view in a 412×915 window with a back arrow and five results. The image is only 364 px wide, not 412.
>    - Region: the left edge, down the whole height. "Results" shows as "esults", and each row reads "esult 1" to "esult 5". The first letter is cut off. The bar's rounded left end is cut off at x=0, and the right edge of the bar is cut off too.
>    - It contradicts plan S8: "The bar in it is … centred in the header, `contained.leading-margin` and `.trailing-margin` from the window's sides". The image shows no margin at the sides and clipped content. The Measurements section says: "Figure `specs-17` draws the full-screen bar with 12dp margins".
>    - The row's text says "a back `mx-icon-button` in `lead`, the placeholder showing, and five results". The back button and the placeholder are shown. The defect is the clipping and the missing side margins. A likely cause is the frame or view being wider than the captured element, or the view being offset, but that is a hypothesis.
>    - The scrim is not visible, which is correct for S8. The surfaces (bar on a higher container, results on a lower one) look right.
>
> Both holds are findings for you to confirm. I decide nothing.

## 2. Held images, confirmed by viewing

**`search-view-full-screen-chromium-linux.png` (row V4, against S8): confirmed.**

- The image is 364×915; I read that from the PNG header. The window is 412 px wide, so 48 px of width is missing from the capture.
- The first letter is cut off on every line at the left edge: "esults" and "esult 1" to "esult 5".
- The bar runs off both sides of the image. Its rounded left end is clipped at x=0 and its right end goes past x=364.
- So neither side shows the margin S8 requires. Plan line 124 says the bar is "centred in the header, `contained.leading-margin` and `.trailing-margin` from the window's sides".
- The back arrow, the "Search" placeholder and five results are present, as V4 asks. There is no visible scrim, which S8 requires.
- Severity: Important. This baseline would lock in a full-screen view that is clipped and off-centre. The cause, whether the capture area or the view's position, has not been determined.

**`search-view-docked-forced-colors-chromium-linux.png` (row V6): confirmed, though the pass described it slightly wrong.**

- The bar's outline is whole and the results container's top edge is rounded and continuous. But the container's left and right sides are drawn only next to the "Results" header (about y=63–100). Beside each result row the side borders disappear.
- What remains are short black stubs at the row boundaries (about y=150–157 and y=208–215) and a faint bottom-left and bottom-right corner near y=268. The pass called these "separators rendering as fragments". What I saw is the container's own outline breaking alongside each row.
- V6 (plan line 150) requires that "the bar's box and the docked header must stay visible". The bar's box holds; the docked results container's outline does not stay whole. Severity: minor. The owner reads V6 by eye, since no test row asserts it.
- I also confirm the pass's separate observation, which it flagged as its own judgement with no sentence to cite: on the white forced-colors page, "Material X" and the theme and more icons are drawn grey, not in the system text colour, which suggests an opacity effect.

## 3. The pass's approvals, as the pass's own

These are the pass's verdicts; I did not view these four images.

- **`search-bar` (V1), `search-bar-rtl` (V2), `search-bar-forced-colors` (V5):** approved against the plan rows and the text and tables of `m3-spec/pages/components/search.md` (Measurements for the search bar). The RTL "K⌘" hint is the pass's judgement that this is fixture text, not a component defect.
- **`search-view-docked` (V3):** approved with notes, against the Focused search section's contained style (width and bar height) and the plan's property 9. It leaves two things for the owner to confirm: the "Results" line is darker than the result rows, and the rows have 1 px separators.
- **Scope limit on all four:** the pass read the page's text and tables only and did not open the redline figures (such as `specs-17` and `specs-18`). So no approval was checked against the drawn redlines. Every image is new, so none was compared with a base version.

All six images are Chromium only.
