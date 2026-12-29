# The trial of a list with a handle for touch only

**Status: built on 2026-12-29 by the implementer for #1251, unit E of [the plan](ydinjs-site-plan.md#e-the-trial-on-phones-1251), on `proto/touch-handle-list-1` from `3d324fb60`. The phones are the owner's to read, and none is read yet.** The page is a prototype, and nothing in `@ydinjs/drag` changed.

## Open the page

From `packages/site`:

```sh
aube exec just touch-trial
```

It serves port 6006 on every address of the container, as Storybook does, so open on the phone the address that Storybook has there, with port 16006 and nothing after it. Stop a Storybook that runs on port 6006 first: the command fails when the port is taken. It reads the builds of drag and box-quad, which `aube exec just _test-builds` writes from the repository's root when they are missing.

The bar at the top shows the last touch: orange while a drag runs, violet for a drop, red for a drag that was stopped, green for a scroll without a drag. The buttons **1**, **2** and **3** change the variant and put the rows back in order. The results stay until **Clear all**.

## What to do in each variant

Start in the middle of the list. Do steps 1 to 5 five times each. The page has the same list.

1. **Handle:** drag a row by its handle, up and down.
2. **Row, slowly:** swipe up and down on the text.
3. **Row, fast:** flick up and down on the text.
4. **Row, sideways:** swipe left and right on the text.
5. **Row, diagonally:** swipe on the text.
6. **Long press:** hold the text for 2 seconds and lift. Hold it again and then move. Do the same on the handle.
7. **Second finger:** drag by the handle, and touch and move a second finger on another row.
8. **Edge:** drag by the handle to the top and the bottom of the screen and wait there. **The page isn't expected to scroll:** the library has no scrolling at an edge.

On the desktop, drag rows by the text and by the handle with the mouse, in each variant.

## What to answer

For each phone, and for each of the variants 1, 2 and 3:

- **Handle:** did every drag start, and did it last until you lifted the finger?
- **Swipes up and down:** did the page always scroll? **Did you see the row jump or flash at the start?** The red bar says that a drag started. Only you can say whether it can be seen, and whether it disturbs.
- **Sideways and diagonal swipes:** did a row move with the finger or change its place?
- **Long press:** was any text selected, did a menu open, did the phone vibrate?
- **Second finger and edge:** did the drag go on, and did the page move?

Then press **Results**, **Copy**, and send the text. It has the browser's version and a count for each variant. A screenshot of the results does as well.

## The implementer's readings

**By emulated touch and a real mouse in Chromium 158.0.8127.18 on Linux, not on a phone** ([output](checks/touch-handle.txt), [probe](probes/touch-handle.mjs)). One gesture of each kind:

| Gesture | 1: `none` on the handle | 2: and `pan-y` on the row | 3: `none` on the row |
| --- | --- | --- | --- |
| Touch, handle | drags | drags | drags |
| Touch, row, up and down | **a drag starts and the browser stops it after 5 to 53ms**, then the page scrolls | the same | drags, no scroll |
| Touch, row, sideways | a drag starts and the browser stops it | **drags** until the finger lifts | drags |
| Touch, row, diagonal, 45 degrees or steeper | as up and down | as up and down | drags |
| Touch, row, diagonal, more sideways | as sideways | **drags, and the row changed its place** | drags |
| Touch, second finger during a drag by the handle | the drag goes on, the page doesn't scroll | the same | the same |
| Touch, held at the bottom edge | the drag goes on, the page doesn't scroll | the same | the same |
| Mouse, row and handle | drags | drags | drags |

- **In this emulation neither variant 1 nor variant 2 meets the plan's condition** that no swipe on the row starts a drag. Variant 1 never loses a scroll and never changes the order. Variant 2 changes it.
- **Why a drag starts in variant 1, inferred and not measured:** drag starts after 8px, and Chromium takes a touch for scrolling only after a longer way. In the slow swipes the finger moved by 5px at a time, and the last position that the page got before the browser took the touch was at 20px.
- **Drag has no scrolling at an edge.** No file in `packages/drag/src` scrolls anything, so the plan's _drag by the handle that scrolls the page at its edge_ has nothing to show.
- **Safari reads only `-webkit-user-select`,** and drag's README names `user-select` alone. The page has both. That Safari needs the prefix is from general knowledge and wasn't read here.

**Limits.** The emulation doesn't show a long press's selection, menu or vibration, the phone's own gestures, or Safari and Firefox at all. The durations are of this machine.

## The owner's readings

None yet. The architect decides from them, as the plan says.

| Device         | Browser and version | Variant 1 | Variant 2 | Variant 3 |
| -------------- | ------------------- | --------- | --------- | --------- |
| iPhone         |                     |           |           |           |
| Android phone  |                     |           |           |           |
| Desktop, mouse |                     |           |           |           |
