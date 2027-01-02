# A scrolled tab bar keeps its position in WebKit when a tab upgrades before its container: feature proof

**Files read at `c82741907`,** the head of `material-x/tabs-scroll-2` (#1410), against `3d36aef06`. Written by the reviewer on 2027-01-02, on the coordinator's task.

**Contract:** [#1173](https://github.com/ausginer/material-x/issues/1173) r5, with [`repo:RD-270`](../../decisions/RD-270.md) properties 5 and 6 and its rulings of 2027-01-01 and 2027-01-02, at this head. The implementer's [report](../../tabs-scroll-2/tabs-scroll-2-report.md) was read as a claim.

**Verdict: `c82741907` is accepted, and no finding blocks it.** The required properties and the ruling hold in Chromium, Firefox and WebKit, and `verify` passes on this head. `proof-1` is on the ruling's text, which the code follows, so it goes to the architect.

| Finding | Tier | Whose |
| --- | --- | --- |
| `proof-1`: a tab that the page focuses in the task of its definition goes out of view again | A, on the ruling | the architect |
| `proof-2`: a sentence in the JSDoc of `useTabCore` gives its caller nothing to act on | C | the implementer, at the next change |

## Findings

### The items also undo the page's own move of the bar: `proof-1`, tier A

- **Current behavior.** The visitor has scrolled the bar. The page then defines the tab and, in the same task, focuses a tab or scrolls the bar. At the end of the task the items put the bar back where the visitor had it.
- **What a visitor sees.** In Chromium and Firefox, the bar goes from 60 to the focused last tab, and back to 60. The tab has the focus and is wholly out of view: it is 65px wide and its end is 90px past the bar's edge in Chromium, and 69px and 105px in Firefox. Without the items' read, as on `main`, it is in view ([readings](checks/page-moves.txt)).
- **Where it was read:** with the container defined 30 frames later, and in the same task after the page's move, with and without a size container. In WebKit, the focus moves the bar only after the task. So without a size container the unit changes nothing there, and with one the tab is out of view when the container is defined later, and was in view without the unit. A bar that the page moves with `scrollTo` goes back in the three engines.
- **How rare it is.** It takes a visitor who scrolled the bar first, and a page that moves the bar after the tab's definition and before its container's, in one task. A module that imports the tab alone and then focuses one does that. When the container is already defined, `main` also gives the visitor's place priority over such a move.
- **What it contradicts.** The code does what the ruling of 2027-01-02 says: it writes to _"a bar that was scrolled and has moved since"_. That condition is wider than its reason, WebKit's move. `RD-270` says under _Why_ that before the first frame _"nothing but the visitor or a page's own script moves the bar, and both meant it"_.
- **What the architect decides.** Either a move by the page in that task stays, and the ruling's condition and a row say so, or the visitor's place comes first there, and the ruling says that. In each of this review's readings, WebKit's own move ended at the bar's start, and the page's didn't.

### A sentence for no reader: `proof-2`, tier C

The JSDoc of `useTabCore` now ends with _"A tab that upgrades before its container first keeps the place to which the visitor scrolled the container's bar."_ The caller has no condition to meet, no choice and no result to handle there, which `documentation.md` §5.1 asks for. The order that matters is inside the function, and the JSDoc of `keepPrerenderedBar` has it.

## The coordinator's questions

**Does the check act only when the browser moved the bar?**

- **It never acts on a place that the visitor chose.** A visitor's scroll can't change `scrollLeft` inside a task. In the three engines, a task of 150 ms with layouts reads one position while a scroll is under way, the items write nothing, and the scroll reaches its end ([readings](checks/under-way.txt)). After the task, the position is forgotten.
- **It does act on a place that the page chose in that task.** That is `proof-1`.
- **In a size container in WebKit, a scroll that is under way stops where the tab is defined.** The bar stays at 39 or 40 there, and goes to 0 without the unit. WebKit ends that scroll itself, and the ruling says so.

**Can the repeated wheel hide a bar that stops early? No.**

- **The loop reads `from` alone,** the bar's place before the definition acts. It turns the wheel again only when that place is within 1px of the end. A bar that stops early was further away, so its reading is kept and fails.
- **Five turns without a scroll under way fail the row,** because it then requires `from` to be before the end.
- **The mutation that writes to a bar that hasn't moved fails both rows in WebKit,** with the loop.
- **One reading is discarded:** a bar that is at its end and that the definition then moves. The rows with a scroll that has ended read that case.

**Is it acceptable that the row can't show the property in Chromium and Firefox? Yes.** #1173 asks that it fails in the engine where its evidence reads the stop, which is WebKit. I read the property in the other two with a smooth scroll by the page, and in Chromium also with a gesture:

- **With the unit,** every such scroll reaches its end.
- **With a write to a bar that hasn't moved,** Chromium stops the smooth scroll at 16 of 150. So the check also protects Chromium, and no row shows it there. Firefox's scroll isn't stopped by that write.

## What holds

- **Property 5:** the rows for both elements, in both directions of text and both orders, 30 frames apart and through another element's slot, pass in the three engines.
- **Property 6:** the same rows read that the page stays, with the tabs in view.
- **No layout is read without a declarative root,** read in the source. Such an item has no slot in a bar, and the function returns before the read. It also returns for a container that isn't scrollable or has upgraded.
- **The bar is read once for all items,** and a second time at the end of the task only if it was scrolled. With a read by each item, six rows fail in WebKit.
- **The comment of `keepPrerenderedBar`** names the address of the bug and its trigger, as #1173 asks.
- **An icon that upgrades after the tab and before the container** leaves the bar at its end in the three engines, also in a size container ([readings](checks/icon-after.txt)). The report had this as not read.
- **`RD-270`'s status sentence** names #1410, for both rulings.

## Runs

The affected files, unmutated, one engine at a time ([output](checks/unmutated.txt)):

| File | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `snapshot-fixture.node.test.ts`, whole | 91 pass | 89 pass, 2 skipped | 89 pass, 2 skipped |
| material-x, `tests/tabs/` | 380 pass | 373 pass, 7 skipped | 334 pass, 46 skipped |

**All six of the implementer's mutations were repeated in the three engines,** and none was read from the record alone ([output](checks/mutations.txt)). I made them in the built script of the fixture, and each run prints the build that it read. The numbers are failing rows of the 18 of #1173.

| Mutation | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| no item reads the bar | 0 | 0 | 6 |
| the container reads only its own bar | 0 | 0 | 4 |
| the bar that waits for its container isn't put back | 0 | 0 | 2 |
| a bar that hasn't moved is written to as well | 0 | 0 | 2 |
| the kept position outlives its task | 2 | 2 | 2 |
| another element's slot isn't followed | 0 | 0 | 2 |

The differences between engines are WebKit's bug, and for the fourth the wheel, as above. The numbers agree with the report's for Chromium and WebKit.

A mutation of mine also reads the bar of a container that has upgraded. No row fails for it in Chromium or WebKit. #1173 gives that limit to the reading of the source, which has it.

## Comments

The `comments` agent read `TabCore.ts`, `utils.ts`, `tab.ts`, `tabs.ts`, `link-tabs.ts`, `ripple.ts`, `snapshot.ts` and `snapshot-fixture.node.test.ts`, some of them in part. Its growth report:

```text
packages/material-x/src/tabs/TabCore.ts | useTabCore | 30 -> 49 words (+19) | no growth on main before it
```

- **`proof-2` is its finding,** and I confirmed it in the source.
- **It also named the sentences on the bug's trigger in `keepPrerenderedBar`.** That isn't a finding, because #1173 and the ruling require them.
- **No condition is lost.** The old JSDoc of `useTabCore` has three: the template's root is the tab's native element, it is a `<button>` or an `<a>` of class `host`, and the root delegates focus. All three are in the new text. The JSDoc of `readPrerenderedBar` is unchanged.

## Scope and limits

- **Baselines:** the unit changes no image, and no proposal was inspected.
- **Not read:** Safari itself, touch, another size container than `inline-size`, and the rail's own mutation, because the unit doesn't change what it tests.
- **The move of the page itself in WebKit** is #1412, and was not read again.
