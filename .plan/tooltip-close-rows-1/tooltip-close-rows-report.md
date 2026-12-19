# The tooltips' rows count `close` after its task

**Implements #811 r1,** properties 1 to 3, from `origin/main` at `30cf44fad`. The finding names no decision. No source file of the package changes.

## What changed

The six rows wait with a new fixture, `queuedTogglesFired`, in `packages/material-x/tests/tooltip/tooltip.fixtures.ts`, where they waited one frame.

The fixture shows a `manual` popover of its own and waits for that popover's `toggle`. `toggle` events fire in the order in which they were queued, so a tooltip's earlier `toggle`, and the `close` that it fires, has come by then. It then waits a timer's task, for a `close` that comes later than the `toggle`.

`whenToggledClosed`, the fixture of the long-press row, waits for the tooltip's own `toggle`. It can't serve a row in which none comes, and it reads no second `close` in a later task. The long-press row keeps it, because the finding doesn't name that row.

## The witnesses

[witnesses.ts](probes/witnesses.ts) runs copies of the six rows with the new wait and with the old one.

- **Property 1, in Firefox, 40 ms busy** ([busy-firefox.txt](checks/busy-firefox.txt)): each of the four rows passes in 50 of 50 runs, in each of four runs of the script. With the old wait, _"should close on close(), with one close"_ failed in 1, 4, 15 and 0 of 50. The hide and the "second shows" rows failed in 50 of 50, reading 0 closes. The click row didn't fail with the old wait.
- **Property 2** ([mutations-chromium.txt](checks/mutations-chromium.txt)): each of the two rows fails in 20 of 20 runs in Chromium when the tooltip fires a `close` in a task after the call or the removal. In Firefox, 40 ms busy, each fails in 50 of 50, and with the old wait some runs passed over the late `close`.
- **Property 3,** the same file: each of the four rows fails in 20 of 20 runs when the tooltip fires no `close`, when it fires two in the `toggle`, and when the second comes in a task after it.

## Limits

- The mutation that drops the `isConnected` check from the tooltip's `toggle` listener survives, with both waits, in Chromium. The row of the removal doesn't cover that check there. The finding doesn't ask for it.
- In Chromium, the old wait of the "second shows" row also read 0 closes once in 20 runs, under a mutation that the row doesn't reach. The finding names Firefox.
- Not run in WebKit. CI runs the rows there.
