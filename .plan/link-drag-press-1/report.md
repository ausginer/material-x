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
