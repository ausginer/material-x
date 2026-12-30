# The line of a seed swatch has the swatch's own color, with a gap inside it

The plan of #1261, on `repo/swatch-line-1`, from `origin/main` at `cef71505a`. The contract is [`repo:RD-284`](../decisions/RD-284.md): this file has the approach, the rows and the readings.

## One session does the whole unit

The coordinator's task gives one architect session the whole unit, and the plan meets both conditions of [the rule](../../.agents/docs/agent-workflow.md#one-architect-session-for-a-whole-unit):

- **The project already has the solution.** The line of #1071 is a copy of the shape behind it, clipped by the same outline, with the same turn, and scaled from the same box: `.swatch::before` in `packages/site/src/picker/controls.styles.css`. The gap is one more such copy.
- **It is in one package,** `packages/site`.

## What the unit relies on

The coordinator's folder isn't tracked, so what the unit needs from the owner's decision of 2026-12-29 is here and in the decision.

- [`option-8.png`](option-8.png) is the part of the pictures that the owner chose: the four projects, light and dark, at rest and with the keyboard's focus. It is a mock-up in Chromium at 2 image pixels to a CSS pixel, evidence of the look and not a draft of the code. "Moat" in it is the gap.
- By calculation, the line stays inside the focus ring by 2.0px (`drag`), 2.7px (`box-quad`), 3.3px (Material X) and 4.0px (`core`). The contrasts are in the decision's reasons.
- The owner looks at the built pages before the merge, at 360, 700 and 1280px, light and dark. **He accepted the look on 2026-12-30,** relayed by the coordinator.

## The approach

Three copies of the shape lie over one another, from one box of `swatch.size`: the line at the full size, the gap 3px smaller in the panel's color, and the middle 7px smaller. All three have the same clip and the same turn.

- **Copies and not another mechanism,** because one clip gives one outline. A border, an outline or a shadow doesn't follow the clip.
- **Scaled and not sized.** 41px and 37px are half a pixel off the center of the label, and #1071 found that Chromium and Firefox then round the position and make the line uneven.
- **The gap is painted in `surface-container-high`,** which both panels have. A hole in the line would need a second outline inside the first in one clip, for each of the shapes, to gain only a panel of another color, which the site doesn't have.
- **The middle stays the element that has the swatch's color and the state layer,** so the layer can't reach the line, and #1042's and #1057's rows read what they read.

**The [probe](probes/copies.ts) asks whether the widths are even enough** on the four shapes, chosen and not, light and dark. The [readings](checks/copies.txt):

| Shape | Line | Gap | Farthest point of the line from the center |
| --- | --- | --- | --- |
| Material X, `cookie-9-sided` | 0.90 to 1.86px | 1.58 to 2.13px | 22.7px |
| `box-quad`, `square` | 1.46 to 1.78px | 2.00 to 2.39px | 23.4px |
| `drag`, `cookie-4-sided` | 1.03 to 1.86px | 1.43 to 2.47px | 24.1px |
| `core`, `circle` | 1.38 to 1.63px | 1.88 to 2.03px | 22.1px |

Chromium, Firefox and WebKit agree to 0.05px. The line and the gap each have one color all around, and neither is broken anywhere. The focus ring begins at 26px from the center.

## Rows and witnesses

| Property | Rows | Witness: they fail with |
| --- | --- | --- |
| 1, 2, 4, 5 in each state | `picker.node.test.ts`, in place of #1071's four that read the line: a chosen swatch in the four states and one that isn't chosen in three, for each seed, in Home's bar and in the popover, light and dark. They read the drawn pixels of the line, the gap and what is around the line | the style before the unit; the state layer over the line; `black` in both schemes; a gap in another color; no gap |
| 1 to 4 for each project | `project-colors.node.test.ts`: the four swatches of each project at rest, light and dark, with the line's outer edge at the edge of the whole shape | the same; a line 3px larger than the shape; the gap without the shape's turn; the gap sized in place of scaled |
| 4 for each theme | `project-colors.node.test.ts`: the contrast of the line's color with `surface-container-high` in the 48 schemes, light and dark. The rows above show that the drawn color is this one | the swatch's own color in place of the line's |
| the box and the distance | #1071's two rows on the sizes, without the fill of 44px | a swatch of 50px |
| `RD-277` property 5 | B-6's rows, which turn every copy and set every copy's clip | they pass; the rows name the copies, so they gain the new one |
| #1042, #1057 | their rows, unchanged | they pass |
| #1042 for the line and the gap | `picker.node.test.ts`: each swatch in Home's bar and in the popover, light and dark, with forced colors on, has two colors around its check, the visitor's background and the seed's. Chromium and Firefox only, because Playwright doesn't emulate forced colors in WebKit | the line, the gap or both with `forced-color-adjust: none` |

The states are read on Material X alone, because no rule of a state depends on the project.

## Results

The unit's source is `packages/site/src/picker/controls.styles.css`, with one comment in `src/projects/projects.ts`. The rows share a reader, `tests/support/swatch.ts`.

- **The two files of rows pass in the three engines** after the merge of `main` with #1270: 152 rows in Chromium, 151 in Firefox and 133 in WebKit, which skip the rest by their conditions ([readings](checks/forced-colors.txt)). #1042's and #1057's earlier rows are among them, unchanged.
- **Each mutation fails in the rows that the table names** ([`mutations.txt`](checks/mutations.txt)). Two pass where they change nothing: `square` and `cookie-4-sided` are the same after their turn of 90deg, so a gap without the turn is right there, and the popover is a stacking context of its own, so only Home's bar needs the label's. The three mutations in forced colors are in [`forced-colors.txt`](checks/forced-colors.txt), for Chromium and Firefox.
- **A canvas gives the line's color exactly as each of the three engines draws it** ([probe](probes/canvas.ts)): 32 of 32 colors in each. The rows take their expected color from it.

| Built swatches, in Chromium |  |
| --- | --- |
| Each project's popover, light and dark, at rest and with an arrow key's focus | ![The swatches of the four projects](checks/swatches-popover.png) |
| The same at one image pixel to a CSS pixel, at rest | ![The swatches at one image pixel to a CSS pixel](checks/swatches-one-pixel.png) |
| Home's bar at 360, 700 and 1280px | ![Home's bar at three widths](checks/swatches-bar.png) |
| Forced colors, Material X and `drag` | ![The swatches in forced colors](checks/swatches-forced.png) |

**Not read:** forced colors in WebKit; the contrast of the drawn line at one image pixel to a CSS pixel, where its edge is mixed with the colors beside it; real Safari.

## To look at the built pages

```sh
cd /workspaces/worktrees/f/packages/site
aube exec just projects
```

It builds the site with a page of each project, in about two minutes, and serves it. It needs material-x's build, which slot `f` has. Home, with the bar, is at `http://localhost:4321/material-x/`. The palette icon opens the popover on `http://localhost:4321/projects/drag/`, whose links lead to the other three projects.
