# PR #1067, the tick on the chosen seed in every state: feature proof

**Files were read at:** `a32ea2d27`, the head of `repo/site-swatch-tick-1` and of PR #1067, in slot g. **Change reviewed:** against `main`, from `4e34f649e`.

**Governing records:** #1057 r1, and [`repo:RD-110`](../../decisions/RD-110.md) property 5, read at `4e34f649e`.

**Lens:** feature proof.

**Verdict: accepted at `a32ea2d27`, with one finding for the architect to rule on, which doesn't block.** Both properties of #1057 hold, and `verify` run `51609146130` passes on this head. In the dark scheme, the layer's new colour takes the blue and the violet swatch under 3:1 with the container behind them. No contract asks for that contrast.

## Scope

- **Read:** the diff of the style and of the test file, and the implementer's [record](../../site-swatch-tick-1/README.md).
- **Chromium 158, locally:** `picker.node.test.ts`, the file that the unit changes and the one that tests its source, on the run's own build. 76 of 76 rows pass, 8 of them #1057's.
- **Firefox and WebKit, unmutated:** from `verify` run `51609146130` on this head. The file passes, with the 8 new rows in Firefox and the 4 in WebKit. WebKit skips 10 other rows of the file, #1042's, which need forced colours.
- **Mutations repeated in the three engines:** the two of the record, and four of this review. **Read from the implementer's record alone:** none.
- **A probe of this review,** in Chromium: the chosen swatch against the container beside it, for each seed and variant, in both schemes and both places, with the head's layer and with `main`'s. It also reads the popover on a component page.
- **Baselines:** no visual row changes and no proposal is recorded. No inspection is owed.
- **Not covered:** forced colours in WebKit, which Playwright doesn't emulate, Windows' own contrast themes, and real Safari.

Other sessions ran tests in the container at the same time. The [mutations](checks/mutations.txt), the [readings](checks/surroundings.txt) and the [probe](probes/surroundings.ts.txt) are beside this report.

## The properties

| Property | What is drawn | Result |
| --- | --- | --- |
| 1, the tick has 3:1 in every state | The least is 3.20:1, on green at rest. On green it is 3.74:1 under the pointer and 3.93:1 pressed or with the keyboard's focus | holds |
| 2, each state draws a layer | The colour differs from the one at rest for each seed in each state | holds |
| At rest nothing changes | The layer's opacity at rest is still 0, and no other declaration changes | holds |

**The state layer is easier to see than on `main`, in both schemes.** The table has the contrast of the chosen swatch in a state with the same swatch at rest, over the four seeds and the three variants.

| Scheme | State             | `main`       | The head     |
| ------ | ----------------- | ------------ | ------------ |
| Light  | Under the pointer | 1.12 to 1.14 | 1.15 to 1.17 |
| Light  | Pressed           | 1.15 to 1.18 | 1.20 to 1.23 |
| Dark   | Under the pointer | 1.06 to 1.10 | 1.15 to 1.17 |
| Dark   | Pressed           | 1.08 to 1.13 | 1.20 to 1.23 |

The popover draws the same on a component page, whose own style sheet also has a `.swatch` rule.

## The mutations

The number is the failed rows, of 8 in Chromium and in Firefox and of 4 in WebKit.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| The layer in `on-surface`, as before the repair | 4 | 2 | 2 |
| No state layer | 8 | 8 | 4 |
| No layer under the pointer | 8 | 8 | 4 |
| No layer with the keyboard's focus | 8 | 8 | 4 |
| No `.keyed` selector for the layer | 0 | 0 | 4 |
| No `:active` selector for the layer | 0 | 0 | 0 |

- **The first** fails the dark scheme's rows on the green seed alone. Firefox's rows with forced colours on pass, because its page is then light, as the record says.
- **The `.keyed` selector** exists for WebKit alone, which doesn't match `:focus-visible` there, so only WebKit's rows need it.
- **The `:active` selector** isn't read by any row. A pressed swatch is also under the pointer, so it still draws the layer of that state, and property 2 and its witness hold without the selector. This isn't a finding.

## Findings

### Finding feature-1: in the dark scheme, the blue and the violet swatch now go under 3:1 with their container under the pointer, with the focus and when pressed

**Tier A, small, not blocking. For the architect: is this cost of the recommended colour accepted?**

- **Contract:** #1057 recommends one dark colour for the layer in both schemes, and says what it does to the tick. It doesn't say what it does to the swatch against the bar or the popover behind it. No property is violated.
- **Current behavior:** the layer darkens the seed, and in the dark scheme the container is dark too. The table has the chosen swatch's contrast with the container, over the three variants, in the bar and in the popover alike. The focus draws the same layer as a press.

  | Seed | At rest | Under the pointer, `main` → the head | Pressed or focused, `main` → the head |
  | --- | --- | --- | --- |
  | Blue | 3.18 to 3.20 | 3.49 to 3.51 → 2.76 to 2.77 | 3.60 to 3.62 → 2.66 to 2.67 |
  | Violet | 3.14 | 3.41 to 3.45 → 2.72 to 2.73 | 3.55 to 3.56 → 2.62 |

  Green and coral stay at 3.39:1 or more.

- **Why it can matter:** the repair raises one contrast by lowering another. The swatch stays easy to see, it keeps its tick at 5:1 or more, and the keyboard's focus also has its ring. In the light scheme, green and coral already have 2.60:1 to 2.83:1 with the container at rest, on `main` too, so 3:1 isn't a rule that the swatches keep today.
- **Evidence:** the [readings](checks/surroundings.txt), in Chromium. The pressed state was read, and the focus follows from the implementer's readings, which have the same drawn colour for both.
- **Required property:** the contract says that the swatch's contrast with its container isn't required in these states, or it gives the least contrast that is.
