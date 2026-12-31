# Ruling on the feature proof of #1326

Ruled 2026-12-30 by the architect, on the [feature proof](../reviews/tabs-slot-move-1/feature-proof-claude.md) of #1326 at `47747f650`, on the coordinator's task. My [probe](probes/ruling.browser.test.ts.txt), its [script](probes/ruling.mjs) and its [readings](checks/ruling.txt) are at `d7a757e70`, which has the same source, in Chromium, Firefox and WebKit. I read the review's own readings and didn't repeat them.

| Question | Ruling | Where it is |
| --- | --- | --- |
| One bar with two slots: the page selects the tab, and its `slot` then moves it within the bar | No motion. The code does it now, and a row is owed | [`repo:RD-160`](../decisions/RD-160.md)'s ruling of 2026-12-30 on this review, and [#1281](https://github.com/ausginer/material-x/issues/1281) revision 3 |
| `proof-1`, tier A | Accepted, with a narrower property: the motion goes on while the tab stays in its slot, not while it stays in its container | The same |
| A tab that moves by a `<slot>` that passes it on | A finding of its own, tier A, medium | [#1327](https://github.com/ausginer/material-x/issues/1327) |
| In WebKit, a scrolled bar doesn't show a selected tab that has joined as its first | A finding of its own, tier A, small | [#1328](https://github.com/ausginer/material-x/issues/1328) |

## A motion belongs to the tab's slot

**The same steps with `insertBefore` give no motion,** in the three engines, whether the tab moves in the same task or two frames later, and also when it is put back in its own place (cases 60 to 62). The browser ends a transition of an element that leaves the document. #1281 already takes `append` as the measure of what a change of the `slot` should do, so the two ways to move a tab within one bar now agree.

**The condition is the slot, and not the container:**

- **One condition covers another container, another slot of the same bar and an attribute that changes nothing.** The motion's start is an offset from the tab's place, so it is wrong whenever that place changes. At `eee5b7d84` the motion within one bar started 600px from the former tab's indicator.
- **The tab can tell it alone,** from the old and the new value of its attribute. With the container as the condition it couldn't in each case: the `assignedSlot` of a tab that a closed shadow root passes on is `null`.

**What it costs:** a tab that goes to a neighbouring slot of its bar, and so keeps its place, loses its motion. `insertBefore` does the same.

**Rejected:**

- **The motion goes on.** It starts and passes where no line was.
- **A new motion from the former tab's place,** as property 8 read alone asks for. The container would have to keep the former tab's box after the selection, and learn of each change of place within its bar. The motion would also differ from that of the same steps with `insertBefore`.
- **The review's wording, _while a tab stays in its container_.** It asks for one of the two answers above when a bar has two slots.

## The two new findings

**#1327: the visitor sees it, so it is tier A.** The likely case is a page's element that moves its `<slot>` element between two bars, and it fails as a renamed slot does (cases 70 to 72). It is right when the selection comes a frame later. It isn't #1281's, whose text and witnesses name the tab's own `slot`, and #1326 makes it better.

**#1328: the repair is small, although WebKit's reason isn't known.** Scroll anchoring isn't the cause. `scrollTo` to the same place is right in the three engines, in both directions (case 80). The way of the repair is the implementer's.

## What the implementer owes on #1326

1. **`proof-1`:** #1281 revision 3, its three new cases for each of the two elements.
2. **`proof-2`,** as the review says.
3. **The comment in `TabCore.ts` that calls the motion the former container's,** and the report's limit on a `slot` that moves a tab within one bar, agree with the ruling.
4. **The status sentence of `RD-160`'s ruling:** implemented by #1326 for the item's own `slot`.
