# The keys while an element has the focus for a click: work list

**Replaced 2026-12-28** by the [work list on the kept focus](kept-focus-work-list.md).

By the architect on 2026-12-28, for the implementer of [#1170](https://github.com/ausginer/material-x/issues/1170) r6, on `material-x/focus-and-state-1`. The properties are in [`repo:RD-155`](../decisions/RD-155.md) property 8, as amended a twenty-fourth time, and in [`repo:RD-263`](../decisions/RD-263.md) property 2, as amended a second time. The witnesses are in #1170. This list restates neither.

**The approach:** the tooltip keeps the keys from its anchor while the anchor has the focus for a `click`. The menu gives the focus back when the `click()` that it makes for a key returns. The [form](probes/lent-focus.patch.txt) does both and passes the suites of the tooltips and the menu in the three engines ([readings](checks/lent-focus.txt)). It is one form that works, not a draft of the code.

1. **`useActionClickFocus.ts`:** take out what cancels a `keydown` at an action, which is the kept `keydown`, its listener on the `action` slot and the check of its `eventPhase`. Add the rule at the anchor. The tooltip listens on its host, in the capture phase, so `RD-125` needs no new exception.
2. **`useItemClickFocus.ts`, `useMenuKeyboard.ts` and `menu.ts`:** the return of the focus after the `click` of a key. The menu adds no listener outside its host.
3. **The JSDoc of both hooks** says the new rule and its reason, and no longer the old one.
4. **The rows of #1170 r6.** Each new row fails at `c52e4d715`, or with the change that its witness names. The rows that are there stay and pass.
5. **The [report](implementation-report.md):** what changed, the rows' failures, and the passive listener, which is no longer a limit. The third text for `accessibility.md` stays as it is.
6. **The description of #1189:** the two sentences on the key, and _Known limit_, where the `passive` listener goes and the limits of `RD-155` property 12 and `RD-263` come.
7. **The status sentences** of the two amendments, _"**Implemented** by #1189."_

**Not in this unit:** [#1203](https://github.com/ausginer/material-x/issues/1203), which the same rule closes with one more place where the time begins ([form](probes/lent-focus-close.patch.txt)).
