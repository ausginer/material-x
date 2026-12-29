# The focus after a dialog, with no focus moved at a `click`: work list

**On hold since 2026-12-28** with #1170, by the [split](split-work-list.md) of #1189. Nobody implements this list.

By the architect on 2026-12-28, for the implementer of [#1170](https://github.com/ausginer/material-x/issues/1170) r7, on `material-x/focus-and-state-1`. It answers proof-6 to proof-9 of the [second recheck](../reviews/focus-and-state-1/recheck-2-claude.md) and replaces the [last list](lent-focus-work-list.md). The properties are in [`repo:RD-155`](../decisions/RD-155.md) properties 8, 11 and 12, as amended a twenty-fifth time, and in [`repo:RD-263`](../decisions/RD-263.md), as amended a third time. The witnesses are in #1170. This list restates neither.

**The approach:** the element that has the focus keeps it through the `click`. When a dialog closes the tooltip or the menu around it, the closed part keeps its content focusable, unseen, until the browser gives the focus back, and then focuses the anchor or the element that opened the menu. The [form](probes/kept-focus.patch.txt) does it in the three engines ([readings](checks/kept-focus.txt)). It is one form that works, not a draft of the code. It is shorter than the code that it replaces.

1. **The rich tooltip:** the code of `useActionClickFocus.ts` goes whole, with its rules for the keys and for `mousedown`. A hook with a name of its own does the new part, for each slotted text and action. The plain tooltip's text takes no focus, so it needs none.
2. **The menu:** `useItemClickFocus.ts` goes the same way, and `useMenuKeyboard` clicks the item itself again, as on `main`.
3. **What the form found out:**
   - In WebKit, a dialog that closes a popover fires no `beforetoggle` and no `toggle`. The closed part must therefore be able to keep its content focusable without either. The form sets its state when the focus enters, where it has no effect while the part is open.
   - The tooltip's own `focus()` on the anchor at a close is a `focusin` too, and must not end the state. The dialog takes the focus right after it.
   - A closed part that keeps its content focusable can also keep the focus. The first form of the menu had that when a page's own element passed the items on. The platform returns no focus from those.
   - The `focusin` on an action of a closed transient tooltip must not show the tooltip. The anchor's own focus does that, by property 4 of `RD-155`.
4. **The state is internal.** If the menu needs a custom state on its host, it isn't documented, as `has-action` of the rich tooltip isn't.
5. **The rows of #1170 r7.** With the form, 15 rows of #1170 fail, listed in the readings, and no other row of the four suites. Each expects the focus or the key where the old form had it, or a press on a `<span>`. #1170 says what replaces them. A row that reads only a rule that is gone goes with it.
6. **The documentation:** `menu.mdx`, `rich-tooltip.mdx` and the JSDoc of both elements lose the sentences on the focus during a `click`, on the action that has it again, and on a canceled `mousedown`. They say what is on the anchor or on the menu's button after a dialog. `rich-tooltip.mdx` adds that in Safari a press on a `<button>` gives it no focus, so none comes back after its dialog.
7. **The texts for `accessibility.md`** in the [report](implementation-report.md#for-the-architect):
   - For the tooltips: _"A modal dialog that opens while an action has focus returns focus to the anchor too (`repo:RD-155` property 8)."_
   - For `mx-menu`: _"A modal dialog that opens while an item has focus returns focus there too (`repo:RD-263`)."_
   - The third text, on a key that clicks an action, goes. No rule stands behind it any more, so the question of how wide it is goes too.
8. **The report, and the description of #1189:** what changed, the rows' failures, and the limits of `RD-155` property 12 and `RD-263` in place of the present ones.
9. **The status sentences** of the two amendments, _"**Implemented** by #1189."_

**proof-9** owes no row: the three rules that it names are gone.

**Beside the four suites,** the package-wide rows on custom states, axe, first paint and reduced motion run, because a closed part has a box while a dialog is open. The architect didn't run them.

**Not in this unit:** [#1203](https://github.com/ausginer/material-x/issues/1203), which now also has the page's own action whose `keydown` clicks it and whose `click` closes the tooltip.
