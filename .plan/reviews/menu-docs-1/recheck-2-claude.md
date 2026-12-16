# #798's second recheck: the tooltips' sentences on Firefox's transforms

The reviewer's recheck of pull request #798, of the sentences that answer recheck-1 of the first [recheck](recheck-claude.md), and of nothing else. It reads branch `material-x/menu-docs-1` at **`0fa0409af578c6bc84ee629bbfb219387a1c1128`**, against #772 r3, the seventh amendment of [`repo:RD-155`](../../decisions/RD-155.md) with its limit in property 12, and the [plan](../../menu-docs-1/menu-docs-plan.md), _After the recheck_.

**Verdict: not accepted yet, for one sentence that both tooltips' pages have.** Every other sentence in the scope holds in Chromium, Firefox and WebKit, and recheck-1 is answered.

| Finding | Tier | Whose |
| --- | --- | --- |
| recheck-2: the centring that _Placement_ advises stretches a card that has no height of its own to the window's height | B | The implementer's. #772 r3 doesn't need to change |

**`verify` run [49765348775](https://github.com/ausginer/material-x/actions/runs/49765348775) on `0fa0409af` passes,** its `docs` job included.

## Scope

- **Read:** `bc4cc1c0c`; `tooltip.mdx`, sections _Anchors_, _Layout_ and _Placement_; `rich-tooltip.mdx`, sections _Anchors and layout_ and _Placement_; #772 r3; the amendment; the plan's section and its two differences; Mozilla's bugs 1993692 and 2059841.
- **Run, in slot c, one engine at a time:** a [probe](probes/recheck-centred-card.browser.test.ts.txt) of both tooltips under transforms and in centred cards, in the three engines ([readings](checks/recheck-centred-card.txt)). Other worktrees' processes ran on the machine.
- **No mutation and no baselines:** the change has no row and draws nothing.
- **Not covered:** the merge of `a1a4504b2` and everything else on the branch since `5cccabf65`; Safari; a window other than 1280x720; Firefox with the repair's preference on, which is the architect's reading.

## The sentences

| Sentence | Reading |
| --- | --- |
| _Anchors:_ the tooltip is at its anchor, and styles on the anchor itself can separate the two, and so can Firefox | Holds, and it names neither as the only cause |
| _Anchors:_ _Layout_ says which styles and how to move the two together, and _Placement_ says where Firefox misplaces a tooltip | Holds. _Placement_ has both of Firefox's faults, the direction and the transform, so the wider reference is right |
| _Layout:_ no transform on the tooltip, as _Placement_ says | Holds, and the two sections agree |
| _Placement:_ Firefox ignores a transform on the tooltip or around it, and places the tooltip where its anchor would be without it | Holds exactly. In 30 cases, with `transform`, `translate`, `scale` and `rotate` on the tooltip, its parent and its grandparent, the popover is 0px from its place without the transform |
| _Placement:_ in a card centred with `translate(-50%, -50%)`, the tooltip is half the card's width and half its height away | Holds for five sizes of card, but for the case below |
| _Placement:_ centre the card with `inset: 0` and `margin: auto` instead | The tooltip is then at its anchor in each engine. **The card isn't as it was, when it has no size of its own:** recheck-2 |
| _Placement:_ Mozilla's bug 1993692 | Holds. The bug is open, _Take transform of the anchor element into account_. Bug 2059841, which switches the repair on, is fixed for release 164 |

The two pages' bullets are the same text, and agree with `RD-155` and #772 r3.

**An observation on the distance, not a finding.** The rich tooltip changes its side where Firefox's wrong place has no room. With its anchor at the lower end of a card of 700px by 400px, it is 238px and 125px from its place, not 350px and 200px. A card of 900px by 600px has the same difference. The plan's reading had the anchor at the card's start. Nobody acts on the distance, and the sentence before it stays true.

## Finding

### The advised centring stretches a card that its content sizes: recheck-2, tier B

- **Finding:** both pages say _"Centre the card with `inset: 0` and `margin: auto` instead."_ With those two in place of `top`, `left` and the transform, a card with no `height` fills the window's height, and one with no `width` fills its width too.
- **Contract:** #772 r3 asks the page to say that a card centred so is placed right, which is true. The advice to replace one by the other, with no condition, is the plan's example and the pages', and the plan leaves the words to the implementer. The architect's reading had a card of a fixed 700px by 400px.
- **Why it is a problem:** `translate(-50%, -50%)` is the usual way to centre a card whose size the page doesn't know, so the advice fails for the cards that need it most. Its reader repairs a tooltip in Firefox and breaks the card in every browser.
- **Evidence:** the card in each engine, in a window of 1280px by 720px:

  | The card's own size | `translate(-50%, -50%)` | `inset: 0` and `margin: auto` |
  | --- | --- | --- |
  | 400px by 200px, 700px by 400px, 900px by 600px | Its size, centred | Its size, centred |
  | `width: 400px` and no height | 400 by 71 to 80, centred | **400 by 720** |
  | No width and no height | 155 to 167 by 71 to 80, centred | **1280 by 720** |

  With `fit-content` for the size that the card doesn't have, the last two keep their size, are centred, and have both tooltips at their place in each engine.

- **Required property:** the centring that the pages advise keeps the card as it was, or the pages say which cards it is for.
- **Whose:** the implementer's, on both pages.

## Next

The implementer repairs the sentence on both pages. The repair owes a recheck of that sentence only.
