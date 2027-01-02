# A scrolled tab bar keeps its position in WebKit when a tab upgrades before its container: the report

Contract: [#1173](https://github.com/ausginer/material-x/issues/1173) r5 and [`repo:RD-270`](../decisions/RD-270.md) properties 5 and 6, with its rulings of 2027-01-01 and 2027-01-02, at `09b1a8ba6`.

## What a visitor sees

Scrollable tabs that the visitor scrolled before the page's script ran stay where they are through the upgrade in WebKit too, when an element around them is a size container. It holds for both elements, in both directions of text, in both orders of the definitions, and also in the frames between the two definitions.

## What moves the bar

**In a size container, WebKit lays the bar out once without the boxes of the items that have just upgraded.** The bar then has nothing to scroll, and it goes to its start. This is WebKit's [bug 328099](https://bugs.webkit.org/show_bug.cgi?id=328099). It happens when the page's style also changes in the task of the upgrade.

- **A listener for a pointer event that is added in that task is such a change,** even one on an unrelated element that isn't in the document ([readings](checks/cause.txt)). One that was added earlier isn't.
- **A registered property or a style on the page's root does the same.** A `click` or a `slotchange` listener doesn't.
- **A box that keeps the bar's content wide prevents it.**

The ripple of each tab adds such listeners, and any other code of the page can change the style too. So no other order of steps in the tab's upgrade keeps the bar in place, and the read that the ruling allows is needed. The ruling of 2027-01-02 says where the readings of the trigger are, and `repo:RD-300` says when this workaround goes.

## How it works

`keepPrerenderedBar` in [`utils.ts`](../../packages/material-x/src/tabs/utils.ts) runs in each item before its root replaces the declarative one.

- **The first item reads the bar's position,** and the others find that it is kept. Only a bar of a container that is scrollable, has a declarative root and hasn't upgraded is read. Any other item reads no layout.
- **A container that upgrades in the same task takes that position** and doesn't read the bar itself.
- **A container that upgrades later reads its own bar.** At the end of the items' task, a microtask forgets the position, and puts the bar back if it was scrolled and has moved since. The visitor then sees no jump between the two definitions, and a place to which they scroll the bar meanwhile counts.
- **A bar that hasn't moved isn't written to,** because a write ends a scroll that is under way, even at the bar's own position. In WebKit, the visitor's scroll would stop where the tab is defined ([readings](checks/scroll-under-way.txt)).

## Why the item also writes

The ruling of 2027-01-02 allows it. Passing the position alone breaks property 5 when the two definitions are in different tasks. The container can't tell a bar that WebKit moved to its start from one that the visitor scrolled back there, so it would move the second one away, in every engine. Two rows hold this, and they fail in Chromium and WebKit when the kept position outlives its task. The second read, at the end of the task, costs one layout, only for a bar that was scrolled.

## Rows

In [`snapshot-fixture.node.test.ts`](../../packages/site/tests/rows/snapshot-fixture.node.test.ts), for `mx-link-tabs` and for `mx-tabs` in right-to-left text, each in a size container:

- the containers defined first;
- the items defined first;
- the items defined 30 frames before the others, which also reads the frames between;
- the items defined first, where another element's slot passes them on.

Two more rows for each element have no size container:

- a bar stays at its start when the visitor scrolls it back between the two definitions;
- a scroll that is under way when the items are defined ends where it ends without the definition. In WebKit the row also reads that the scroll was under way. In Chromium and Firefox, Playwright's wheel scrolls in one step, so there the row can't show the property.

| Rows | Read on | Result |
| --- | --- | --- |
| the whole file, in Chromium and WebKit | `2a9fae9a7` with the repair, without the check and the rows of a scroll under way | 176 pass, 2 skipped |
| the rows of #1173, in Chromium, WebKit and Firefox | this unit's code, with `main` at `b8fbd5ef8` | 18 pass in each |
| material-x, `tests/tabs/`, in Chromium | the same | 380 pass |
| the same, in WebKit | the same | 334 pass, 46 skipped |
| the same, in Firefox | the same | 373 pass, 7 skipped |

**On a busy machine, the visitor's scroll can be over in the first frame that reads it.** In one run the bar was 3px before its end then. In WebKit the row of that scroll therefore turns the wheel again, up to four times, until a scroll is under way when the items are defined. It never does so because a bar stopped early.

The architect's probe reads the same with the repair in the three engines: every position stays ([readings](checks/size-container-repaired.txt)).

## Mutations

With [`mutate.mjs`](probes/mutate.mjs), in Chromium and WebKit ([output](checks/mutations.txt)).

| Mutation | Rows that fail |
| --- | --- |
| no item reads the bar, as before the repair | in WebKit, the 6 with the items first |
| the container reads only its own bar | in WebKit, the 4 with both definitions in one task and the items first |
| the bar that waits for its container isn't put back | in WebKit, the 2 with the items 30 frames before |
| a bar that hasn't moved is written to as well | in WebKit, the 2 of the scroll that is under way |
| the kept position outlives its task | in both engines, the 2 of the visitor who scrolls back |
| another element's slot isn't followed | in WebKit, the 2 with that slot |

Without a mutation, all 36 pass. The mutation of the bar that hasn't moved was run again after its rows got the repeated turn of the wheel, and fails the same two.

## Found, and not repaired here

**In WebKit, the page itself moves when tabs in a size container above the view upgrade.** A page that is scrolled past such tabs went from 200 to 256 in this fixture, with no bar scrolled ([readings](checks/page-move.txt)). It also happens without the repair, in both orders, and not without the size container. With the items first it was 247 before the repair and is 256 with it. The rows read property 6 with the tabs in view, where the page stays.

## Limits

- Safari itself and touch weren't read.
- Only `container-type: inline-size` was read.
- An element in a tab, such as an icon, that upgrades after the tab and before the container wasn't read.
