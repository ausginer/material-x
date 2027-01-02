# The page that moves in WebKit when prerendered elements upgrade in a size container: the plan

For [#1412](https://github.com/ausginer/material-x/issues/1412), on `material-x/page-anchor-1` at `9266b44ec`.

**Result: the library gets no repair.** It is a bug of WebKit that is already repaired there, and the only repair in the library that holds breaks other pages. [`repo:RD-300`](../decisions/RD-300.md) has the decision, the rejected approaches and one question about the site.

## What moves the page

**WebKit lays the page out once while the replaced trees have no boxes.** Three things have to come together ([readings](checks/trigger.txt), [the ways to take a tree](checks/reduced.txt)):

1. **A size container is around the elements.** WebKit lays it out before it resolves the styles inside it.
2. **The trees inside have lost their boxes.** `attachShadow` over a declarative root does it, and so does any other replacement of the nodes, also when the same nodes are put back. A root whose nodes stay doesn't move the page.
3. **The page's style has changed in the same task,** outside the size container or on it. A listener for a pointer or a touch event, `CSS.registerProperty`, a style on the root and an element added to the body each do it. The same listener added some frames earlier does nothing.

**So it isn't a size that an element really has for a moment,** and `useShadowDOM` does nothing wrong. An element whose host has a height of its own, such as `mx-top-app-bar`, keeps it without its tree and doesn't move the page. The other elements that don't move it weren't looked at.

**#1173 is wrong about the trigger.** It says that the document has a listener for a pointer event. The listener has to be added in the task of the upgrade, and other changes of the style do the same.

**The layout has three effects** ([readings](checks/symptoms.txt)):

| Effect | WebKit 26.0 | WebKit 27.2, the repository's | WebKit with the repair |
| --- | --- | --- | --- |
| The page is scrolled by the lost height, by scroll anchoring | No | Yes | No |
| A page near its end is cut short | Yes | On the site, not on the reduced page | No |
| A scroller inside the container goes to its start, as in #1173 | Yes | Yes | No |

## WebKit's repair

- **[Bug 328099](https://bugs.webkit.org/show_bug.cgi?id=328099),** reported on Safari 27.0.1, repaired by `326257@main` on 2026-11-10 ([the change](https://github.com/WebKit/WebKit/pull/79925)). Its text describes the same layout.
- **Safari 27.3 of 2026-12-14 doesn't have it.** The code of the repair isn't in the public branches `safari-7626` and `safari-7626.1.17`. The notes of the beta of 27.4 don't name it.
- **The test engines get it with Playwright.** The nightly of 2027-01-01 has a WebKit based on `1d4a0dfca40a` of 2026-12-29, in which nothing moves.

## On the site

The scripts were held back, the page was scrolled to each tenth of its height, and the scripts were let go ([readings](checks/real-load.txt)). Only _Get started_ and Home have size containers around prerendered elements.

| Run, 20 places a page | _Get started_ | Home |
| --- | --- | --- |
| As it is | 7 places, up to 806px | 4 places, up to 1672px |
| Without listeners for pointer and touch events, the nearest to Safari's builds | 0 | 4 places, up to 1728px |
| WebKit with the repair | 0 | 0 |
| The library restores the position | 0 | 0 |
| `overflow-anchor: none`, for the upgrade or always | 7 places, up to 965px | 4 places, up to 1672px |
| Each element keeps its height, 0.4 to 2 s a load | 4 places, up to 403px | 2 places, up to 204px |
| No size container around the elements | 0 | 0 |

- **The 1007px of #1412** were read with the definitions held back and the page's own scripts already run. In a real load, _Get started_ moved by 806px at most, and not at that place.
- **How frequent:** a visitor has to have Safari 27, and to scroll that far before the scripts arrive. Nobody counts the site's visitors by browser here, so there is no number.
- **Why pointer listeners don't count in Safari:** WebKit's preference `AlwaysUseTouchEventRegions` is on only for its Linux ports. This is from the source on WebKit's main branch and not from a run.

## What follows

- **#1410 stands.** The bar is lost without the pointer listeners too, and in WebKit 26.0 ([readings](checks/real-bar.txt)). Its comment in `keepPrerenderedBar` owes the bug's address and the right trigger, by `RD-300` property 2.
- **`RD-270`'s ruling of 2027-01-02** has the wrong trigger too. The architect corrects it on #1410's branch.
- **#1412 waits for Safari.** Once the repository's Playwright has a WebKit with the repair, `symptoms.ts` and the run of `real-load.ts` read no move there. Once the current stable Safari has it, #1412 is closed and the workaround goes.

## Not read

- Safari itself. The repository's run in Safari on macOS could read `symptoms.ts`'s cases, and it needs a run in CI. A phone can't be read here.
- A page with a scroller of its own around the elements.
- Whether another bug of WebKit's scroll anchoring moves the page in a case without a size container. None was seen.
