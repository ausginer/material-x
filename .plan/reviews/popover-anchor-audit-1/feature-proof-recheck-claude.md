# #773's recheck: the popover audit after proof-1 to proof-5, and RD-178

The reviewer's recheck of pull request #773. It reads branch `material-x/popover-anchor-audit-1` at **`d92553008424ba171d86957153268fa34eec9648`**, the change `01a16cfb4..d92553008`, against the [feature proof](feature-proof-claude.md), [`repo:RD-178`](../../decisions/RD-178.md), #775 r0, #776 r0, #771 r1, #774 r1, #428 r4, #768 r2 and #365 r4. The change is records only, and the source is `e148763e1`'s. The owner's answer (a) to `RD-178`'s Q1 isn't under review.

**Verdict: proof-1 to proof-5 are closed, and `RD-178` follows from its readings in Chromium, Firefox and WebKit.** Three findings are new. None changes a property of `RD-178`:

- **#776's witness can't pass in Firefox by `RD-178` alone** (proof-6, tier A). With the order applied, <kbd>End</kbd> on its 15-item menu leaves the last item cut. The fault is on `main` already.
- **#775's witness names a place where today's Chromium passes,** in the usual reading of its words (proof-7, tier C).
- **`RD-178` cites a reading of `mx-menu` that its probes don't have** (proof-8, tier C). I read that place, and the property holds there.

**`verify` run [49508140573](https://github.com/ausginer/material-x/actions/runs/49508140573) on `d92553008` passes.** It is the reduced run of a records change: `scope` and `records` ran, and the engines' jobs were skipped. The last full run is [49495083129](https://github.com/ausginer/material-x/actions/runs/49495083129) on `8c8f00802`, whose source is the same.

## Scope

- **Read:** the diff, the seven issues with `node .scripts/finding.ts`, `repo:RD-72`, `repo:RD-91` property 4, the select plan's Q5, reading 5 and rulings 4 and 9, the menu plan's `MN-D2`, and each `position-try-fallbacks` in `packages/material-x/src`. The 23 relative links that the change adds resolve, with their anchors, by a scratch script.
- **Run, in slot h, one engine at a time:** the architect's three probes in the three engines ([comparison](checks/recheck-reproduction.txt)), and the reviewer's two ([places](probes/recheck-places.browser.test.ts.txt), [End and scroll](probes/recheck-end-and-scroll.browser.test.ts.txt)). The source was restored after each patched run.
- **Mutations: none.** The change adds no test and no mechanism. None was repeated, and none was read from a record.
- **Baselines: none owed.** The unit draws nothing, and there is no proposal.
- **Not covered:** what `RD-178` names as not read: the widths of #768, right-to-left menus and items with supporting text in these places, and Safari.

## Proof-1 to proof-5

| Finding | Closed by |
| --- | --- |
| proof-1 | #775 r0, with the cause, and the plan's list of failures |
| proof-2 | #776 r0, and the plan's list of failures |
| proof-3 | #771 r1, whose property 1 names no place and whose property 2 adds the assist chip's page; #774 r1, #428 r4, `RD-171`'s correction, and the plan's _Limits_ on 24 24 |
| proof-4 | #768 r2, which names both rules and the readings of each |
| proof-5 | The plan's paragraph on the places that only the feature proof read, its list of what is placed, and its _Limits_ |

## RD-178 against its readings

| Probe | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `fallback-limit`, 40 lines | identical | identical | 5 identical |
| `base-size`, 25 lines | identical | identical | 6 identical |
| `answered-order`, 29 lines | 28 identical | 28 identical | 23 identical |
| The existing rows, with #365's running in WebKit | 156 pass, 1 skipped | 156 pass, 1 skipped | 156 pass, 1 skipped |

- **No line differs in a menu's place.** WebKit's lines differ by less than 10px, in the menu's height and the edge that follows from it, and by 1px in scroll positions. The probes read while the entry motion still runs there. Read after the motion, WebKit's boxes equal the two others' ([readings](checks/recheck-places.txt)). The one line that differs in Chromium and Firefox reads the boxes during the opening, and differs by less than 0.5px.
- **Property 1 holds for the other popovers today:** the plain tooltip has one fallback and the rich tooltip three. The menu has five and the select nine.
- **Property 2 holds in the three engines, with the form that the architect read last,** also where his probes don't read it: the four places with a menu 300px wide and 2, 5 and 60 items, for both elements; 134px, 136px and 138px below the button, where the side changes at three items' 136px; a 740x360 window; and `mx-menu` where no side has room.
- **An open menu follows the page's scroll.** With the order applied, the menu goes to the other side when its own side loses the room for three items, stays within the window, and keeps its scroll position, in the three engines. As shipped, Chromium leaves a select's menu up to 72px past the window there ([readings](checks/recheck-end-and-scroll.txt)).
- **Property 3's readings hold,** with bounds of 100px and 300px.
- **The rejected minimum by `:host(:has(…))`** fails in Chromium as the decision says, and works in Firefox and WebKit.

**The notes of partial supersession agree with `RD-178`:** `RD-72`'s, the select plan's at Q5 and the menu plan's at `MN-D2`. `RD-72`'s note also retires property 5's sentence on the limit of #365, which `RD-178` doesn't list. The sentence itself ends _"until it is repaired"_, so the two don't conflict.

**#365 r4 is true with `RD-178`.** Its five rows pass in WebKit with the order applied, the `End` and `ArrowDown` rows 20 times in a row and the three others 5 times.

## Findings

### #776's witness can't pass in Firefox by RD-178 alone: proof-6, tier A

- **Finding:** in Firefox, when <kbd>End</kbd> or <kbd>ArrowUp</kbd> moves focus to a menu item that is already mostly in view, the menu doesn't scroll, and the item stays cut at the menu's edge.
- **Current behaviour or contract:** #776 requires a row with a menu of 15 items, the button 40px from the window's bottom, in a 1280x720 window, which reads _"that after <kbd>End</kbd> the last item is in view"_, in each engine. It names `RD-178` properties 1 and 2 as the repair.
- **Why it is a problem:** a repair that does all that `RD-178` asks fails the row in Firefox, and the body doesn't name the cause. For a person, the focused item and its focus indicator are cut. The cut is small, and the label stays readable.
- **Evidence:** [`recheck-end-and-scroll.txt`](checks/recheck-end-and-scroll.txt), the last item after <kbd>End</kbd>:

  | Source | Menu | Chromium and WebKit | Firefox |
  | --- | --- | --- | --- |
  | Patched | 15 items above the button, 0 to 656 | 610 to 654, scrolled 8 of 8 | 618 to 662, scrolled 0 of 8, 3 of 3 times |
  | Patched | 16 items above the button, 0 to 656 | 610 to 654 | 610 to 654 |
  | Shipped | 8 items below the button, 370 to 720 | 674 to 718, scrolled 6 of 6 | 680 to 724, scrolled 0 of 6 |
  | Shipped | 15 items below the button, 64 to 720 | 674 to 718, scrolled 8 of 8 | 682 to 726, scrolled 0 of 8 |

  With 28px left to scroll, Firefox scrolls, and I read nothing between 8px and 28px. `menu.ts` moves the focus by `focus()` alone and leaves the scroll to the browser. The select isn't affected: its last option is in view in each engine.

- **Required property:** #776's witness and its stated repair agree in Firefox. An item that the keys focus is whole in the menu's view in the three engines, or the limit is ruled on. The fault predates this branch, so it outlives it unless #776 takes it.

### #775's witness names a place where today's Chromium passes: proof-7, tier C

- **Finding:** #775 asks for rows _"with 60 options, the field 140px from the window's bottom"_, and says that each fails in Chromium at `e148763e1`. That is true with the field's top edge 140px from the bottom, as _What happens_ has it. With its bottom edge there, as #776 measures its button, the row passes today.
- **Why it is a problem:** the second reading has 140px of room below, where three options fit in 136px, so it isn't the failure's place.
- **Evidence:** [`recheck-places.txt`](checks/recheck-places.txt), shipped, Chromium: with `top: 580px`, the menu is 2644px high over the field. With `bottom: 140px`, it is 140px high below the field, scrolls, and has its last option in view after <kbd>End</kbd>.
- **Required property:** the witness gives a place where the row fails at `e148763e1`, in one reading.

### RD-178 cites a reading of mx-menu that its probes don't have: proof-8, tier C

- **Finding:** `RD-178` says that the first reading _"has the select and the menu at each of the four places and in a window where no side has room"_. In that window, `base-size.txt` and `answered-order.txt` have the select alone.
- **Why it is a problem:** a reader takes property 2's last line as read for `mx-menu`.
- **Evidence:** I read it: in a window 260px high, with 118px on each side, a menu of 3 and of 60 items is below its button, 118px high, at either inline edge, in the three engines. With 60 items, the last one is in view after <kbd>End</kbd> ([`recheck-places.txt`](checks/recheck-places.txt)).
- **Required property:** the sentence matches the reading, or cites this one.

## Next

The architect takes proof-6 to proof-8: an amendment of #776 and of #775, with a ruling on where Firefox's cut item is repaired, and one sentence of `RD-178`. The pull request's description still says that `RD-178` proposes the order and asks the owner about it, and the decision is made.
