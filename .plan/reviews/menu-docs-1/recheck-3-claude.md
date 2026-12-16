# #798's third recheck: the centring that the tooltips' pages advise

The reviewer's recheck of pull request #798, of the repair of recheck-2 of the second [recheck](recheck-2-claude.md), and of nothing else. It reads branch `material-x/menu-docs-1` at **`2f54a27dac3de08d00015bd6f16d79323940332d`**, against #772 r3 and the required property of recheck-2.

**Verdict: accepted, with no finding.** The pages now say which cards `inset: 0` and `margin: auto` stretch, what those cards need, and where the size can still differ. With that advice, both tooltips are in place in each card that was read, in Chromium, Firefox and WebKit. With the second recheck, which accepted the rest, #798 is accepted at this head.

**`verify` run [49781921701](https://github.com/ausginer/material-x/actions/runs/49781921701) on `2f54a27da` passes,** its `docs` job included.

## Scope

- **Read:** the text from _"Centre the card with"_ to _"Mozilla's bug 1993692"_ in section _Placement_ of `tooltip.mdx` and `rich-tooltip.mdx`, which is the same on both pages; the plan's paragraph on recheck-2; the implementer's [probe](../../menu-docs-1/probes/centred-card-sizes.browser.test.ts.txt) and [reading](../../menu-docs-1/checks/centred-card-sizes.txt). In `packages/`, only that text changed since `0fa0409af`.
- **Run, in slot c, one engine at a time:** a [probe](probes/recheck-advised-centring.browser.test.ts.txt) of the advice as the pages word it, with `fit-content` only for the size that the card doesn't have, in the three engines; and the implementer's probe in WebKit, which its reading doesn't have ([readings of both](checks/recheck-advised-centring.txt)). Another worktree's tests ran on the machine for a part of the time.
- **No mutation and no baselines:** the change has no row and draws nothing.
- **Not covered:** everything else on the branch; Safari; a vertical writing mode.

## The sentences

The probe has 16 cards, each in a window of 1280px by 720px, in one of 360px by 640px, and in a right-to-left page of 1280px by 720px. That is 48 cases in each engine, and the three engines agree on which cases keep the card as it was.

| Sentence | Reading |
| --- | --- |
| Centre the card with `inset: 0` and `margin: auto` instead | Holds. With the advice, both tooltips are at their place in the 48 cases in each engine. With the transform, Firefox has neither at its place in any of them |
| If the card has no height or no width of its own, those two stretch it | Holds in the three engines. WebKit agrees with the implementer's reading of Chromium and Firefox in each of its 64 rows, but for the height of a line of text |
| Add `height: fit-content` or `width: fit-content` | Holds. The card has the size and the place that it had with the transform in 34 of the 48 cases. The other 14 are the next row's and the observation's |
| With `width: fit-content`, a long text can make the card wider than it was with the transform | Holds. It is so in 7 cases, such as 1280px where it was 640px, and the card is centred in each |
| A `max-width` limits that | Holds. With `max-width: 400px`, the card is 400px wide with either centring in the window of 1280px. In the window of 360px, it is 360px where it was 180px, so the limit works only where it is less than the window's width |
| Firefox's fault is Mozilla's bug 1993692 | Holds, and the sentence now can't be read as naming the stretched card |

**A card with neither size needs both declarations.** The pages join them with _or_, after _"no height or no width"_ in the same order, so each declaration belongs to its own missing size. Only `height: fit-content` on such a card leaves it as wide as the window.

## An observation, not a finding

**A card wider than the window isn't centred by `margin: auto`.** It starts at the window's start edge, and the transform cuts it off equally at both edges. A card of 400px in a window of 360px is 20px to the side of where it was. This is the other 7 of the 14 cases, in the three engines alike. The card keeps its size, both tooltips are in place, and the page already doesn't fit its window with either centring, so the text doesn't owe a condition for it. A card taller than the window stays centred with both.

## Next

Nothing is owed to this review. The architect's acceptance of #772 for closure is next.
