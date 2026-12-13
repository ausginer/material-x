# A pointer's press ends when the browser starts a drag from the control — report

Input: `material-x/link-drag-press-1` at `f025872b1`, stacked on #721's head `49256110c`. Governing records: [`repo:RD-166`](../decisions/RD-166.md), the [plan](link-drag-press-plan.md), #722 r1.

## Outcome

- **The module.** `packages/material-x/src/core/animations/press/press.ts`: `usePress` listens for `dragstart` on its target. When a pointer holds the press, it notes the pointer and, in a task after the dispatch, ends the press if the event isn't `defaultPrevented` and the same pointer still holds it: `forget()` removes the document listeners, clears `pointerId` and clears a pending touch delay without pressing, then `stop('pointer')`. A `dragstart` while no pointer holds the press does nothing. The JSDoc names the end, with `repo:RD-166`.
- **The rows,** under `repo:RD-166` and the property #722 names:
  - `tests/button/press.browser.test.ts`: the drag's start ends the press of `mx-link-button` and `mx-link-icon-button` (witness 1); a listener on the document that cancels `dragstart` keeps `mx-link-button`'s press until the release (witness 3).
  - `tests/list/list-item-press.browser.test.ts`: the same two for `mx-list-link-item` (witnesses 1 and 3); the press's document listeners are removed after the move, before the release (witness 2); no `dragstart` listener is added to the document (witness 4). The helper `watchDocument` moved to module scope and takes the event types, so that the `RD-164` property 9 rows and these share it.
  - The comment above _"a pointer held off mx-list-button-item"_ now says that the drag of a link ends the press (plan, work 3).

## Verification

- **Witnesses** ([`checks/mutations.txt`](checks/mutations.txt)), one engine at a time:
  - The module at `49256110c`: witnesses 1 (all three rows) and 2 fail in WebKit and pass in Chromium and Firefox.
  - The press ends at `dragend`: the same rows fail in WebKit.
  - The press ends at every `dragstart`, read in its own listener: the two witness 3 rows fail in each engine.
  - The press listens for `dragstart` on the document: witness 4 fails in each engine.
- **Suites** ([`checks/`](checks/)): `tests/button/press.browser.test.ts`, `press.spec.browser.test.ts`, `press-wave.spec.browser.test.ts`, `button-disabled-press.browser.test.ts` and `tests/list/`, in the `browser` and `spec` projects: Chromium 1387 passed; Firefox and WebKit 1369 passed and 18 skipped. `tests/button/press.node.test.ts` passed. The existing rows of `RD-156` property 3 and `RD-164` properties 3 and 9 pass.
- **Size** ([`checks/size.txt`](checks/size.txt)): the largest growth is `button/link-icon-button`, +82 B Brotli, under the plan's 100 B stop. `complete` is −46 B.
- `just fmt`, `just lint` and `just typecheck` in `packages/material-x`: clean. `oxfmt --check` on the changed files: clean.
- None of the plan's stopping conditions was met: in every engine the drag ran after an uncancelled `dragstart`, and a cancel on the document was read as `true`.

## Open

- `verify` on the pull request's head: pending when this was written.
- Not read, as the plan says: Safari outside Playwright, and a drag by a pen or by touch.

## Witness 5 (#722 r2)

On `reviewer-1` of #726's [feature proof](../reviews/link-drag-press-1/feature-proof-claude.md), and #722 r2, which adds witness 5. Merged first: #721's head `8544a03b6`, with `RD-166`'s and `RD-167`'s paragraphs both kept in `RD-164.md`, and the reviewer's `4a7fd1429`.

- **The row,** in `tests/list/list-item-press.browser.test.ts`, beside witness 1's row: _"should not press for a touch in its delay when the drag of the link starts, nor after its cancel"_. With `setTimeout` and `clearTimeout` faked, it dispatches a primary touch `pointerdown` on `mx-list-link-item`'s `<a>`, then an uncancelled `dragstart` on the `<a>` 50 ms later, and then advances 200 ms. It expects no press animation after the delay, and still none after the pointer's `pointercancel` on the document. Playwright drives no touch drag, so the row dispatches the events.
- **The witness** ([`checks/witness-5.txt`](checks/witness-5.txt)): under M5, `releasePointer()` in place of `forget()` at the drag's start, the row fails in Chromium, Firefox and WebKit, and it is the only row of the two files that fails. Unmutated, the 64 rows of the two files pass in each engine.
- **Suites on the merged tree:** the button press files and `tests/list/`, in the `browser` and `spec` projects: Chromium 1392 passed; Firefox and WebKit 1374 passed and 18 skipped ([`checks/suites-r2-chromium.txt`](checks/suites-r2-chromium.txt), [`-firefox`](checks/suites-r2-firefox.txt), [`-webkit`](checks/suites-r2-webkit.txt)). `just lint` and `just typecheck`: clean. `oxfmt --check` on the changed files: clean.

## The merge of #730

On the coordinator's task, `origin/main` at `2488572dd`, which holds #730 (`repo:RD-168`), is merged into this branch as `1c259584f`, a merge commit.

- **Conflicts.** `.plan/decisions/RD-156.md` keeps both supersession paragraphs, `RD-166`'s (this unit's) and then `RD-168`'s (#730's). In `press.ts` the one conflicting hunk is `usePress`'s doc: it takes main's text, with `element` in place of the host and the `RD-168` paragraph, and keeps this unit's `repo:RD-166` in the citation. The `dragstart` listener and its doc sentence merged cleanly.
- **`usePress`'s calls.** This unit adds and changes no call of `usePress`. Its source change is the listener in `usePress`'s body, which uses `target`, `pointerId`, `forget` and `stop`, and #730 changed none of them. The calls in `ButtonCore.ts`, `ListInteractiveItemCore.ts` and `switch.ts` are main's, already in #730's form, so no call changed.
- **Checks, Chromium.** `material-x`'s typecheck passes after core's build. `press.ts` is clean under fmt and lint. This unit's two files and the press files that #730 changed pass: `tests/button/press`, `press.spec`, `list/list-item-press`, `list-item-press.spec`, `button-group/button-group`, `core/animations/ripple`, `fab/fab-extended-transition`, `fab/fab-hover` and `settle-animations`, 9 files, 256 tests.
- **Witnesses, Chromium,** on this unit's two files (66 tests unmutated): M5 fails witness 5's row alone. The press ending at every `dragstart`, read in its own listener, fails the two witness 3 rows. The listener on the document fails witness 4. Witnesses 1 and 2 discriminate only in WebKit, which CI runs.
