# PR #1115, a line around each seed swatch: feature proof

**Files were read at:** `d6b46553b`, the head of `repo/site-seed-line-1` and of PR #1115. **Change reviewed:** against `main`, from `a9eb83e08`.

**Governing record:** #1071 r2.

**Lens:** feature proof.

**Verdict: accepted at `d6b46553b`, with one tier C finding on a comment, which doesn't block.** The four properties of #1071 hold in the three engines, and `verify` run `51819523030` passes on this head.

## Scope

- **Read:** the diff of the style and of the test file, and the implementer's [record](../../site-seed-line-1/README.md) with its four pictures.
- **Chromium 158, locally:** `picker.node.test.ts`, the file that the unit changes and the one that tests its source, on the run's own build. 84 of 84 rows pass, 8 of them #1071's.
- **Firefox and WebKit, unmutated:** from `verify` run `51819523030`, a full run, on this head merged with `main` at `a0ddea9b5`. The file passes: 84 rows in Firefox, and 70 in WebKit, which skips the other 10.
- **Mutations repeated in the three engines:** the 11 in the table below. **Read from the implementer's Chromium record:** a line of 49px, one of 46px, the line cut off by the shape, and a seed of 41px.
- **A probe of this review,** in the three engines, for what the rows don't read: other window widths, a component page, the seed's place, the focus ring, smaller scales, the turn, and forced colors in Chromium and Firefox.
- **Baselines:** no visual row changes and no proposal is recorded. No inspection is owed.
- **#1091:** its branch at `ccc529271` merges with this head without a conflict, and doesn't change `controls.styles.css`. The rows wait for the popover's animations. The merged tree wasn't run.
- **Not covered:** real Safari, and forced colors in WebKit, which Playwright doesn't emulate.

Other sessions ran tests in the container at the same time. The [mutations](checks/mutations.txt), the [readings](checks/readings.txt) and the [probe](probes/line.ts.txt) are beside this report.

## The properties

| Property | Result | What shows it |
| --- | --- | --- |
| 1, the line in `outline` around each swatch, 1 to 2px wide, in each state | holds | The rows, and the probe at rest in 402 readings of four swatches each: one color all around, 1.00 to 1.75px |
| 2, 3:1 or more with the bar or the popover | holds | The rows for the twelve themes. In the default theme the drawn line has 3.64:1 in the light scheme and 4.53:1 in the dark one |
| 3, the line follows the theme | holds | The rows, which choose each seed in turn |
| 4, nothing else of a swatch changes | holds | The rows for the box, the fill and the spaces. #1057's and #1042's rows pass unchanged. The focus ring's pixels are the same as on the base |

- **The rows read Home at one window width, and the line is as even at the others.** The probe reads 35 widths of Home's window from 320px to 2560px in Chromium and Firefox, and 22 from 320px to 1921px in WebKit, where the swatches are at different fractions of a pixel. It also reads the popover of a component page.
- **The line and the shape turn together** when a swatch is chosen. 60ms into the turn, both are at the same angle, and the line is 1.00 to 1.75px wide.
- **At one image pixel to a CSS pixel,** which the contract doesn't ask for, the line's edge is mixed with the colors beside it. In the light scheme, green and coral then have about 3.6:1 at the median angle, and 2.89:1 at the least. From 1.5 image pixels up, every angle has 3.37:1 or more.

## The new turn at rest

**The shape looks the same with it, and it isn't in exactly the same place.** The polygon of `cookie-9-sided` isn't centered in its box: its center is 0.46px lower than the box's, at 44px. So a turn around the box's center also moves the shape.

| Swatch | Turn, base → head | How far the seed's drawing moves |
| --- | --- | --- |
| Chosen | 40deg → 80deg | 0.30 to 0.32px in each engine |
| Not chosen | 0 → 40deg | 0.30 to 0.35px in each engine, and in Chromium's bar 0.16px at a window of 1280px and 0.63px at 1281px |

These are the readings at four image pixels to a CSS pixel. The larger one in Chromium's bar has a second cause, which the style's comment names: Chromium draws a box with a transform from a whole pixel. The seed keeps its size: its drawn area changes by less than 0.1%. This is under a CSS pixel, and none of the measures that property 4 lists changes, so the property holds.

## The mutations

The number is the failed rows, of 8.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| No line, as before the repair | 4 | 4 | 4 |
| A layer over the line under the pointer, when pressed and with the focus | 4 | 4 | 4 |
| The default theme's light `outline` in every theme | 4 | 4 | 4 |
| `outline-variant` in place of `outline` | 4 | 4 | 4 |
| The line doesn't turn | 4 | 4 | 4 |
| The chosen swatch's line stays at 40deg | 4 | 4 | 4 |
| The line takes a grid row of its own | 4 | 4 | 4 |
| A swatch of 50px | 2 | 2 | 2 |
| A seed of 43px | 6 | 6 | 6 |
| A box of 47px in place of the scale | 4 | 4 | 0 |
| No turn at rest | 2 | 0 | 0 |

The last two don't show a gap in the rows, because the engines that pass them draw the line correctly:

- **A box of 47px:** WebKit draws an even line in all 64 readings of the probe with this mutation. Chromium and Firefox draw 0.46 to 2.41px.
- **No turn at rest:** the comment in the style says that this turn is for Chromium.

## Findings

### Finding feature-1: the style's comments say more than the engines and the shape do

**Tier C, small, not blocking.**

- **Current behavior:** two comments in `packages/site/src/picker/controls.styles.css` are wider than what is drawn.
  - _"a turn by a multiple of 40deg leaves its outline the same"_: the outline keeps its form and moves by up to 0.35px for each lobe, as the section on the turn says. `main` has a similar comment for the chosen swatch. The record and the pull request's description repeat it.
  - _"the engines round a box or an inset of half a pixel"_: WebKit doesn't round the box of 47px. The record names only Chromium for the box and Firefox for the inset.
- **Why it matters:** the comments are the reasons for the scale and for the turn at rest. A developer who changes either would take the turn as free of any effect, and would look for a rounding in WebKit that isn't there.
- **Evidence:** the [readings](checks/readings.txt) of the seed's place and of the box of 47px.
- **Required property:** each comment states what holds: that the turn keeps the outline's form to within a fraction of a pixel, and which engines round.
