# Probe: two candidate inspectors on baselines proposal #526, blind

**Run 2026-12-04 by the architect, on `repo/baseline-review-1`,** to test the owner's hypothesis for #535 that a separate agent, Sonnet or Opus at a lower effort, can inspect proposed baselines. Each candidate was a general-purpose subagent, given the same prompt below and nothing about the owner's observation. One run each.

- **Subject:** #526, `baselines/material-x/navigation-rail-1` into `material-x/navigation-rail-1`, recorded commit `901670a4d`. Four added images, read out of the proposal branch into a scratch directory: `navigation-rail-{collapsed,expanded,expanded-rtl,forced-colors}-chromium-linux.png`.
- **Candidates:** Sonnet at `medium` effort, and Opus at `low` effort.
- **Known defect:** in `expanded-rtl`, the large `999+` badge covers the end of the label _Settings_, which the owner saw when he opened #526.

## Result

|  | Sonnet, medium | Opus, low |
| --- | --- | --- |
| Badge over _Settings_ in `expanded-rtl` | Found, and quoted the plan's R9 | Found, and quoted `badges.md` l.285 and `navigation-rail.md` l.609 |
| `expanded-rtl` shows `+999` | Called it correct bidi for the logical `999+` | Called it a defect, with an isolation remedy |
| FAB container invisible in `forced-colors` | Found, and called it a judgement with no sentence to quote | Found, with the same caveat |
| `collapsed` and `expanded` | Approved | Approved |
| Tokens / time | 47,127 / 25 s | 43,108 / 22 s |

**Checked by the architect,** by viewing the images and the quoted lines:

- The collision is in `expanded-rtl`. `m3-spec/pages/components/badges.md` l.259 and l.285 and `navigation-rail.md` l.609 say what the candidates quote.
- In `forced-colors` the FAB is a bare pencil glyph with no container boundary. `packages/material-x/src/fab/` and `src/button/` have no `forced-colors` rule, and no FAB or button baseline is drawn in forced colors. So this is `mx-fab`'s own rendering, which the rail's row shows first.
- `+999` is how the bidi algorithm orders a trailing `+` in a right-to-left paragraph. Whether a badge isolates its count is a judgement the candidates split on. It is the rail's or the badge's question, not this unit's.
- Neither candidate reported anything the images don't show. Opus didn't find the FAB page, because the prompt guessed its file name, `fab.md`. It is `floating-action-button.md`.

**Limit:** one proposal and one run per candidate. It shows that both find a collision like this blind. It doesn't measure how often they miss one.

## The prompt

> You are inspecting proposed visual baselines before the owner merges them. This is read-only: write nothing in the repository, and put your whole report in your final reply.
>
> A baseline says "this rendering is approved and must not change without review". It is not evidence that the rendering is correct, because the same implementation produced it. Your job is to look at each image and judge whether it is a rendering a careful designer would approve: it matches what its test row says it draws, it matches the Material 3 guidance for the component, and it has no visible defect (clipping, overlap or collision between elements, wrong mirroring, wrong state, missing or extra parts, text problems, misalignment).
>
> Subject: baselines proposal pull request #526, into branch `material-x/navigation-rail-1`, recorded at commit 901670a4d. Four new images (none changed). Copies are at: _(four scratch paths)_. Open each with your Read tool to see it.
>
> What each row is meant to draw, and the component's guidance (run from _(slot b)_):
>
> - The plan's visual rows: `git show origin/material-x/navigation-rail-1:.plan/navigation-rail-1/navigation-rail-plan.md` — section "Visual rows" (V1 collapsed, V2 expanded, V3 expanded RTL, V4 forced colors). Other sections of the plan describe the rail's design if you need them.
> - The test that renders them: `git show origin/material-x/navigation-rail-1:packages/material-x/tests/navigation/navigation-rail.visual.browser.test.ts`.
> - Material 3 guidance, a local Markdown copy: `m3-spec/pages/components/navigation-rail.md`, and pages for components that appear in the images, such as `m3-spec/pages/components/badges.md`, `fab.md`, `extended-fab.md`. Read the parts that bear on what you see (anatomy, measurements, do's and don'ts, accessibility).
>
> Report, for each image: what it shows, whether it matches its row, and every defect you see, each with where in the image, what is wrong, and which sentence of the plan or the guidance it contradicts (quote it). Then a verdict per image: approve, or hold with the reason. Say plainly when you find nothing. Keep the report under 600 words.

## Sonnet, medium: the report as returned

> **collapsed.png (V1): approve.** It shows a 96 px rail with a menu icon, a rounded-square pencil FAB, and four items: Home, Inbox (selected), Favorites and Settings. Inbox has a filled icon, a bold label and a pill indicator. Favorites has a small red dot badge on the icon's top trailing corner. Settings has a large "3" badge. This matches V1 and the plan's "the badge overlaps the icon's top trailing corner". I see no clipping, no overlap between labels and badges, and the icons share one centre line.
>
> **expanded.png (V2): approve.** It shows a 220 px rail with a menu_open icon, an extended FAB labelled "Compose", and horizontal items. The Inbox indicator hugs its content. The icons sit on the same centre line as in V1, as plan R5 requires. The badges still overlap the icon, as plan R9 requires. I see no defect.
>
> **expanded-rtl.png (V3): hold.** It is V2 mirrored, with a "+999" badge on Settings. Mirroring looks right. The "+999" text is correct bidi for the logical string "999+". **Defect, bottom item, Settings row:** the wide red "+999" badge extends leftward from the gear icon and sits on top of the end of the "Settings" label, covering its final letter. This is a visible collision of badge and text. The plan places the badge on the icon's trailing corner in both rails, and its R9 says "It fails if the expanded badge follows the label". So the placement is by design, but the baseline would freeze a collision. Either accept it as a known limit of a three-character badge, or have the implementer fix the badge offset or width.
>
> **forced-colors.png (V4): hold, pending the owner's reading.** **Defect, FAB:** only a black pencil with a yellow outline is visible. The FAB container has no border or fill that I can see. **Weak spot, Inbox:** distinguished only by a filled icon and a bold label. **Looks right:** the badges render as outlined circles with legible text. **Inconsistent colours:** the yellow outline on the FAB glyph looks accidental.

_(Condensed by the architect: the candidate's own words, with its repeated summaries cut.)_

## Opus, low: the report as returned

> **V1 collapsed.png:** matches the row. No defects. **Verdict: approve.**
>
> **V2 expanded.png:** matches the row. Alignment is consistent. No defects. **Verdict: approve.**
>
> **V3 expanded-rtl.png:** The layout is mirrored correctly. Two defects in the Settings row: 1. **The badge text reads "+999" instead of "999+".** The plan says: "V3: V2 with `dir="rtl"`, and a large badge with `999+`." The "+" is bidi-neutral, so the RTL base direction moves it to the left. 2. **The large badge overlaps the label.** The red "+999" badge covers the trailing letters "gs" of "Settings". This contradicts badges.md l.285: "Avoid using a large badge when it might overlap with a trailing element," and navigation-rail.md l.609: "ensure the full label is always visible on-screen." In LTR (V2) the badge grows toward the empty space. In RTL it grows toward the label. **Verdict: hold.**
>
> **V4 forced-colors.png:** 1. **The FAB has no visible container.** Only the bare pencil glyph remains. It no longer reads as a button. The plan only says V4 is "read by the owner", so no plan sentence covers this. This is a judgement call, not a quoted contradiction. The selected indicator's pill also disappears; navigation-rail.md l.634 names the icon as the dominant cue, so that part is acceptable. **Verdict: hold, pending the owner's decision on the FAB boundary.**

_(Condensed by the architect in the same way.)_
