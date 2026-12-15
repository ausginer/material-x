# The spec page's token copy row presses a button that stays in its place: the report

**Implemented 2026-12-15 by the implementer, on `repo/spec-copy-row-1`,** on the coordinator's task for #753 r1, from `cbb7c627d`. The readings are in [`witnesses.txt`](checks/witnesses.txt).

## Cause

**No click reached the article's listener, because the page moved under the pointer, and the press or the release missed the button.** The row refuses every request to another origin, so the copy's images fail. The press scrolls to the token's button, which requests the lazy images near it, and each one that is refused loses the box of its size or draws its alt text. While the page is moved, either `mousedown` or `mouseup` can land on another element. The browser then sends `click` to an ancestor of both, and `token-copy.ts` finds no `.copy-token`.

- [`read-press.ts`](read-press.ts) caught it without any forcing, in 1 run of 60: `mousedown` on the button, `mouseup` and `click` on `html` 7 ms later, no write, and the button 495 px higher in the document. The page moved after the scroll in 53 of the 60.
- **The press can miss too.** [The review's reading 1](../reviews/spec-copy-row-1/feature-proof-claude.md#readings) has an empty status in 7 runs of 100 with the same probe. In 6 of them the release missed the button. In 1 the press missed it: `mousedown` on `html`, and `mouseup` on the button 1 ms later.
- **The window is short, so the failure is rare.** WebKit scrolls to make up for the move, and the button is at the same place in the viewport in the next reading. A press or a release between the two misses. This order is inferred from the events and the button's places, not read in WebKit's source.
- **The clipboard's write isn't the cause.** It settled within 12 ms in each run of these readings, and within 16 ms in 25 runs under a load of 24 busy processes.
- **The listener isn't late.** In the built page, one chunk, `spec-entry`, defines the four elements that `openSpec` waits for and adds the listener, in one task.

## The finding's questions

- The row's poll has Vitest's default wait, 1000 ms. The site's configuration sets none.
- **The row failed once before:** run 49050679542, `repo/site-picker-1` at `1eb8db7b4`, 2026-12-13, in the `webkit` job with the same empty status, after 2177 ms. Of the 17 failed runs of `verify` read, from 48801388222 to 49332915462, no other shows a failure of this row. One, 48906054918, has no log left.

## What changed

`packages/site/tests/rows/spec-page.node.test.ts`: the row hides the copy's images before it presses the button, so a refused image has no box to lose. The sheet is the one that SP16 used already, now `HIDE_IMAGES`. No wait changed and nothing is retried. The page's source didn't change.

## Witnesses

- **Property 1.** [`force-shift.ts`](force-shift.ts), a preload of the run, makes the row fail with the empty status at `e1be99747`. It holds the refusals until the press, keeps the button down for 300 ms, and turns off WebKit's scroll anchoring, so the page stays moved for the whole press rather than for less than a frame. On one build, `e1be99747`'s row fails in 12 runs of 12.
- **Property 2, the forced cause.** The repaired row passes with the same preload at `73223a12a`, and in 3 runs of 3 on one build, where a refusal was held until the press each time.
- **Property 2, 20 runs.** 20 consecutive local runs of the whole file in WebKit pass at `73223a12a`, each through `just test`, which builds the site again.
- **Property 2, the silent page.** With the `Copied` announcement removed from `token-copy.ts`, the row fails with the empty status.
- The whole file passes in Chromium. `read-press.ts` with the images hidden: the page moved in 0 runs of 60.

## Limits

- **A reader's page also moves when images load.** With the images from Google's storage, the button's place in the document changed after the scroll in 20 runs of 20, and its place in the viewport in none. No press was missed. A reader's press could be lost only in the same short window, and a second press copies the token. Which images move it wasn't read. This unit changes nothing there.
- The row no longer presses the button on a page that shows its images. SP6 reads the images.
- The probe forces the cause in WebKit alone. Chromium and Firefox weren't read.
