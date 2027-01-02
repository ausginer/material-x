# A scrolled tab bar keeps its position in WebKit when a tab upgrades before its container: the report

Contract: [#1173](https://github.com/ausginer/material-x/issues/1173) r3 and [`repo:RD-270`](../decisions/RD-270.md) properties 5 and 6, with its ruling of 2027-01-01, at `2a9fae9a7`.

## What a visitor sees

Scrollable tabs that the visitor scrolled before the page's script ran stay where they are through the upgrade in WebKit too, when an element around them is a size container. It holds for both elements, in both directions of text, in both orders of the definitions, and also in the frames between the two definitions.

## What moves the bar

**In a size container, WebKit lays the bar out once without the boxes of the items that have just upgraded.** The bar then has nothing to scroll, and it goes to its start. It happens when the document has a listener for a pointer event, even one on an unrelated element that isn't in the document ([readings](checks/cause.txt)). A `click` or a `slotchange` listener doesn't cause it, and a box that keeps the bar's content wide prevents it. The engine's source wasn't read.

The ripple of each tab has such listeners, and so can any other code of the page. So no other order of steps in the tab's upgrade keeps the bar in place, and the read that the ruling allows is needed.

## How it works

`keepPrerenderedBar` in [`utils.ts`](../../packages/material-x/src/tabs/utils.ts) runs in each item before its root replaces the declarative one.

- **The first item reads the bar's position,** and the others find that it is kept. Only a bar of a container that is scrollable, has a declarative root and hasn't upgraded is read. Any other item reads no layout.
- **A container that upgrades in the same task takes that position** and doesn't read the bar itself.
- **A container that upgrades later reads its own bar.** At the end of the items' task, a microtask puts the bar back and forgets the position. The visitor then sees no jump between the two definitions, and a place to which they scroll the bar meanwhile counts.

## For the architect: the item also writes

The ruling lets an item read the position and pass it to the container. It names no write, and the microtask scrolls the container's bar. I chose it because passing alone breaks property 5 when the two definitions are in different tasks. The container can't tell a bar that WebKit moved to its start from one that the visitor scrolled back there, so it would move the second one away, in every engine. Two rows hold this, and they fail in Chromium and WebKit when the kept position outlives its task. The write costs one layout, only for a bar that was scrolled.

## Rows

In [`snapshot-fixture.node.test.ts`](../../packages/site/tests/rows/snapshot-fixture.node.test.ts), for `mx-link-tabs` and for `mx-tabs` in right-to-left text, each in a size container:

- the containers defined first;
- the items defined first;
- the items defined 30 frames before the others, which also reads the frames between;
- the items defined first, where another element's slot passes them on.

One more row for each element reads that a bar stays at its start when the visitor scrolls it back between the two definitions. It has no size container.

| Rows | Read on | Result |
| --- | --- | --- |
| the whole file, in Chromium and WebKit | `2a9fae9a7` with the repair | 176 pass, 2 skipped |
| the rows of #1173, in Chromium and WebKit | `dada144ed`, with `main` at `ced11b9c0` | 32 pass |
| material-x, `tabs` and `link-tabs`, in Chromium | the same | 140 pass |

The architect's probe reads the same with the repair in the three engines: every position stays ([readings](checks/size-container-repaired.txt)).

## Mutations

With [`mutate.mjs`](probes/mutate.mjs), in Chromium and WebKit ([output](checks/mutations.txt)).

| Mutation | Rows that fail |
| --- | --- |
| no item reads the bar, as before the repair | in WebKit, the 6 with the items first |
| the container reads only its own bar | in WebKit, the 4 with both definitions in one task and the items first |
| the bar that waits for its container isn't put back | in WebKit, the 2 with the items 30 frames before |
| the kept position outlives its task | in both engines, the 2 of the visitor who scrolls back |
| another element's slot isn't followed | in WebKit, the 2 with that slot |

**One row was wrong during these runs.** The row of `mx-link-tabs` with another element's slot failed in every run in both engines, also without a mutation, because its setup lost the element's margin. So for that row alone the mutations say nothing. I repaired the setup after them, and the row passes in the run of the whole file. The same row of `mx-tabs` shows each mutation.

## Found, and not repaired here

**In WebKit, the page itself moves when tabs in a size container above the view upgrade.** A page that is scrolled past such tabs went from 200 to 256 in this fixture, with no bar scrolled ([readings](checks/page-move.txt)). It also happens without the repair, in both orders, and not without the size container. With the items first it was 247 before the repair and is 256 with it. The rows read property 6 with the tabs in view, where the page stays.

## Limits

- Safari itself and touch weren't read. The new rows weren't run in Firefox.
- Only `container-type: inline-size` was read.
- An element in a tab, such as an icon, that upgrades after the tab and before the container wasn't read.
