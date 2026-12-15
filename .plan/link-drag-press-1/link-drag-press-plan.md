# A pointer's press ends when the browser starts a drag from the control — plan

**Status: decided as [`repo:RD-166`](../decisions/RD-166.md), with no question open. The work below is ready for an implementer.** Written by the architect on 2026-12-12, on the coordinator's task for #722, on `material-x/link-drag-press-1` from #721's head `49256110c`. Where `RD-166` and this plan differ, the decision governs. #722's body holds the witnesses. Size: medium. It changes the shared press module and adds rows to two files.

## Input

- **#722:** in WebKit, a link that the pointer drags off stays pressed after the drag.
- **#721** (`repo:RD-164`), open and under review. It moves the button family's press module to `packages/material-x/src/core/animations/press/press.ts`, and gives `mx-list-link-item` the same press.

## Where the unit is

**Stacked on #721.** The branch starts at `49256110c`, and its pull request's base is `material-x/spring-list-press-1`. Two things that the unit changes exist only on #721's branch: the module's place in `src/core/`, and `mx-list-link-item`'s press. On `main`, the unit would edit `src/button/press.ts`, which #721 moves, and it couldn't cover the list link item. After #721 merges, the stack procedure of [`agent-workflow.md` §Stacks](../../.agents/docs/agent-workflow.md#stacks) applies.

- **#723's unit is also stacked on #721.** It changes `list/styles/item/interactive-box.styles.css`, `tests/list/sortable-list.browser.test.ts` and `tests/list/list-item-press.spec.browser.test.ts`. This unit changes none of them, so the two don't conflict.
- **This branch already changes `RD-164`**, by its paragraph _Superseded in part_ after the decision's first paragraph. If #721 changes those lines before it merges, the merge of #721's branch into this one keeps both texts.

## Readings

All under Playwright 2.10.0, with a real mouse press on the `<a>`, then a move of 400px in 5 steps, then the release.

- **At `f59553231` and `49256110c`** ([probe](https://github.com/ausginer/material-x/blob/749d2dcb4/.plan/press-findings-1/probes/link-drag.browser.test.ts.txt), [output](https://github.com/ausginer/material-x/blob/749d2dcb4/.plan/press-findings-1/checks/link-drag.txt), at `749d2dcb4`, #724): in WebKit, `mx-link-button` and, at `49256110c`, `mx-list-link-item` keep a press target of 1 after the move and after the release. The window gets `pointerdown`, `dragstart` and `dragend`, and no `pointercancel` or `pointerup`. A later press and release elsewhere dispatches only `pointerup`, which ends the press. In Chromium and Firefox, `pointercancel` follows `dragstart`, and the target is 0 after the move.
- **At `49256110c`** ([probe](probes/drag-cancel.browser.test.ts.txt), [output](checks/drag-cancel.txt)), `mx-link-button`:
  - **The drag runs:** Chromium dispatches `dragstart`, `pointercancel`, `drag` and `dragend`; Firefox dispatches `dragstart`, `pointercancel` and `dragend`, with no `drag`; WebKit dispatches `dragstart`, `drag` and `dragend`. In a task after the dispatch, `defaultPrevented` is `false`.
  - **A listener on the document cancels `dragstart`:** in each engine, `pointerup` follows at the release and no `pointercancel` comes. The target is 1 after the move and 0 after the release. In a task after the dispatch, `defaultPrevented` is `true`.

## The design

- **One listener for `dragstart` on the press's target,** in `usePress`. When a pointer holds the press and the `dragstart` isn't cancelled once its dispatch is over, the press ends as `onPointerEnd` ends it for a `pointercancel`: the pointer's document listeners are removed, `pointerId` is cleared, a pending touch delay is cleared without a press, and `stop('pointer')` runs. Reading `defaultPrevented` in a task queued from the listener is one way to read it after the dispatch. The reading shows that it gives the right value in the three engines.
- **The pointer's later `pointerup` or `pointercancel`** reaches no listener of the press, because the end removed them.
- **A `dragstart` while no pointer holds a press** does nothing.

## Work

1. `packages/material-x/src/core/animations/press/press.ts`: the listener and the end, as the design says. The JSDoc of `usePress` names the new end, with `repo:RD-166` beside `RD-156` and `RD-164`.
2. `packages/material-x/tests/button/press.browser.test.ts` and `packages/material-x/tests/list/list-item-press.browser.test.ts`: #722's rows, each under `repo:RD-166` and the property that #722 names.
3. `packages/material-x/tests/list/list-item-press.browser.test.ts`: the comment above the row _"a pointer held off mx-list-button-item"_ says that the drag of a link cancels the pointer. WebKit doesn't, so the comment says instead that the drag of a link ends the press (`repo:RD-166`), which is why that row presses the button item only.
4. `RD-166`'s status sentence, after the pull request opens, as [`documentation.md` §6](../../.agents/docs/documentation.md#a-decisions-status) says.
5. The report, in this directory: the rows, #722's mutations in the three engines, the affected suites in each engine, and the size readings.

## Size

`size-limit --json` on the head and on `49256110c`, on the same machine. The listener lives in the shared module, so each entry that imports it grows by the same few bytes.

## Stopping conditions

Stop and report to the architect, without changing the decision, when:

- an engine dispatches `dragstart` at the target and then neither `drag` nor `dragend`, so the drag didn't start;
- a page's `preventDefault` on `dragstart`, in a listener on the host or on the document, is read as `false` in a task after the dispatch, in any engine;
- an existing row of `RD-156` property 3 or `RD-164` properties 3 and 9 fails;
- an entry of `size-limit` grows by more than 100 B of Brotli.

## Not read

- Safari itself, outside Playwright. A drag by a pen or by touch, which Playwright doesn't drive.
- `mx-link-icon-button`, which takes the same module as `mx-link-button`.
- Whether the press wave stays drawn in WebKit after a link's drag. It has its own listeners, and `RD-166` doesn't change it.
- `mx-link-fab` and `mx-link-card`, which don't take the press module. Whatever pressed style they draw after a link's drag is the browser's `:active`, which `RD-166` doesn't cover.
