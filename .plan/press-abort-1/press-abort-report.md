# A press releases its document listeners from the document it added them to: the report

**Implemented 2026-12-14 by the implementer, on `material-x/press-abort-1`,** on the coordinator's task for #751 r1, decisions at `e1be99747`, from `origin/main` at `e1be99747`. The witnesses are in [`witnesses.txt`](checks/witnesses.txt). Every reading is Chromium's. Firefox and WebKit are CI's `verify`.

## The owner's edit

The task hands this unit the owner's uncommitted edit of `press.ts`: the parameter `element` renamed `boxOwner`, and `host.ownerDocument` inlined. Its saved patch didn't apply (`git apply` reported a corrupt patch at line 53). So the edit was made by hand, and its diff was checked to be identical to the main checkout's working-tree diff of `press.ts`. The JSDoc's two mentions of `element` now name `boxOwner`. The rewrite below replaces the inlined lines.

## What changed

- **`src/core/animations/press/press.ts`.** A pointer's press in progress is one state, `pointerPress`, the `AbortController` that the press creates at its `pointerdown`. The pointer's id and the `onPointerEnd` listener are that press's own constants. The press adds `pointerup` and `pointercancel` to `host.ownerDocument` in the capture phase with the controller's signal. Aborting the signal releases them from that document, wherever the host is by then. `resetPointer` aborts the controller and clears the touch delay. Every end of a pointer's press goes through it: the release or cancel, the start of a drag, `end` and the disconnection. The `dragstart` check ends the press only when `pointerPress` is still the controller that it read at the `dragstart`. `press.ts` calls no `removeEventListener`.
- **`tests/button/press.browser.test.ts`,** property 1's row. A pointer presses an `mx-button`, a script moves the button into a same-origin iframe's document, the pointer is released and presses the button there, and a `pointerup` with that pointer's id is dispatched at the first document. The row reads the press's target after the second press, after the dispatch and after the real release: `[1, 1, 0]`. The iframe takes copies of the page's styles. After the move, the button's root takes copies of its adopted sheets made in the iframe's window, because a sheet that the first document constructed doesn't style a root in another document, and without them the ripple's `--_ripple-duration` doesn't resolve. The row removes the button from the iframe's document before teardown, because removing the iframe doesn't disconnect it.
- **`tests/list/list-item-press.browser.test.ts`,** property 4. `watchDocument` spies on `addEventListener` alone. It reads each added listener's options and whether its signal is aborted. The three rows read `pointerup` and `pointercancel` added with `{ capture: true, signal }`, the signals not aborted while the press is held, and aborted when it ends: at the release, at the disconnection and at the start of the link's drag. _"should add no listener at construction"_, _"should add no listener for a press by Space"_ and `repo:RD-166` property 3's row are unchanged.

## Witnesses

- **Property 1.** The row passes at the head. It fails at `e1be99747`'s `press.ts` (M0), and with M1, the head with the listeners removed from `host.ownerDocument` read at the controller's abort, which is the issue's mutation. Each reads `[1, 0, 0]`.
- **Properties 2 and 3** are for the review to read in `press.ts`. `repo:RD-166` properties 2 and 3's rows pass.
- **Property 4** and the decisions' rows: `press.browser.test.ts`, `press.spec.browser.test.ts` and `list-item-press.browser.test.ts` pass 137 rows in three runs. Format, lint and typecheck pass on the changed files.

## Size

`complete` is 29 B smaller after Brotli, and 11 rows that hold the press move by −84 to +20 B, from one session's `aube exec just size --json` against `press.ts` at `origin/main` ([`witnesses.txt`](checks/witnesses.txt)). Each press allocates one controller and one listener closure at its `pointerdown`. No row has a ceiling here.

## Limits

- Firefox and WebKit run property 1's row in CI's `verify` only.
- The row dispatches the release at the first document. Whether a real pointer's release can reach it while a press in the iframe holds the pointer isn't read, as #751's _Not read_ says.
- A control moved into another document loses its shadow root's constructed sheets. That is outside #751, and the row works around it.
